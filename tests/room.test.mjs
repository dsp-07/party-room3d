import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const code=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const relay=new Map();
const storage=new Map();
const wait=(ms=25)=>new Promise(r=>setTimeout(r,ms));
function makeGuest(room,deviceStorage=new Map()){
 const elements=new Map();
 function element(sel){
  if(!elements.has(sel))elements.set(sel,{
   textContent:'',style:{},classList:{toggle(){}},append(){},remove(){},insertAdjacentHTML(){},
   showModal(){},close(){},querySelector:element
  });
  return elements.get(sel);
 }
 const doc={querySelector:element,querySelectorAll:()=>[],createElement:()=>element('new'),body:element('body'),addEventListener(){}};
 class AudioMock{pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}getAttribute(){return this.src}removeAttribute(){delete this.src}load(){}}
 const localStorage={getItem:k=>deviceStorage.get(k),setItem:(k,v)=>deviceStorage.set(k,v)};
 let client;
 function createClient(opts){
  assert.match(opts.clientId,/^[a-f0-9]{24}$/);
  const connHandlers=[],chHandlers=[];
  const connection={state:'connecting',on:fn=>connHandlers.push(fn)};
  const ch={state:'initialized',on:fn=>chHandlers.push(fn)};
  let subscriber,channelName;
  const emit=(handlers,current,reason)=>handlers.forEach(fn=>fn({current,reason}));
  client={connection,channels:{get(name){channelName=name;return ch}},close(){relay.get(channelName)?.delete(ch);connection.state='closed';emit(connHandlers,'closed')}};
  ch.subscribe=async(name,fn)=>{
   assert.equal(name,'event');subscriber=fn;
   await new Promise((resolve,reject)=>opts.authCallback({},(err,token)=>{
    if(err)return reject(err);
    assert.equal(token.clientId,opts.clientId);assert.equal(token.room,room);resolve();
   }));
   connection.state='connected';emit(connHandlers,'connected');
   ch.state='attached';emit(chHandlers,'attached');
   if(!relay.has(channelName))relay.set(channelName,new Map());
   relay.get(channelName).set(ch,subscriber);
  };
  ch.publish=async(name,data)=>{
   for(const [other,fn] of relay.get(channelName)||[]){
    if(other!==ch)queueMicrotask(()=>fn({data:JSON.parse(JSON.stringify(data))}));
   }
  };
  client.reconnect=()=>{
   connection.state='disconnected';emit(connHandlers,'disconnected');
   connection.state='connected';emit(connHandlers,'connected');
  };
  return client;
 }
 const timers=[];
 const ctx=vm.createContext({document:doc,$:element,console,URL,crypto:webcrypto,performance,
  localStorage,location:{hash:'#'+room},history:{replaceState(){}},Audio:AudioMock,
  controls(){},profileIcon(){},draw(){},cos:Math.cos,sin:Math.sin,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  yaw:0,pitch:0,first:false,radius:246,addEventListener(){},
  setTimeout:(fn)=>{const t=setTimeout(fn,200);timers.push(t);return t},clearTimeout,
  setInterval:(fn,ms)=>{const t=setInterval(fn,ms);timers.push(t);return t},clearInterval,
  fetch:async url=>url==='/api/mode'?{ok:true,text:async()=>'cloud'}:{
   ok:true,json:async()=>{const q=new URL(url,'https://example.invalid').searchParams;return {clientId:q.get('id'),room:q.get('room')}}
  }
 });
 const module=new vm.SyntheticModule(['createClient'],function(){this.setExport('createClient',createClient)},{context:ctx});
 const script=new vm.Script(code,{importModuleDynamically:async spec=>{
  assert.equal(spec,'./vendor/ably-device.mjs');
  if(module.status==='unlinked')await module.link(()=>{});
  if(module.status==='linked')await module.evaluate();
  return module;
 }});
 script.runInContext(ctx);
 return {run:s=>vm.runInContext(s,ctx),status:()=>element('#count').textContent,
   reconnect:()=>client.reconnect(),close(){vm.runInContext('leave()',ctx);for(const t of timers){clearTimeout(t);clearInterval(t)}client?.close()}};
}
test('cloud bootstrap waits for auth and attachment; same-room guests exchange state, isolated rooms do not',async()=>{
 const a=makeGuest('same-room1',storage),b=makeGuest('same-room1',storage),c=makeGuest('other-room1');
 try{
  await wait(100);
  assert.equal(a.status(),'2 online');assert.equal(b.status(),'2 online');assert.equal(c.status(),'1 online');
  assert.equal(a.run('deviceId'),b.run('deviceId'));assert.notEqual(a.run('id'),b.run('id'));
  a.run("me.name='Mia';me.girl=true;me.x=720;me.y=450;act('Dance');state()");
  await wait();
  assert(b.run("[...guests.values()].some(p=>p.name==='Mia'&&p.girl&&p.act==='Dance'&&p.tx===720)"));
  a.run("play({id:'party.mp3',time:Date.now()},true);state()");
  await wait();
  assert(b.run("song.id==='party.mp3'&&bgm.loop"));
  b.reconnect();await wait();assert.equal(b.status(),'2 online');
  a.run('leave()');await wait();assert.equal(b.status(),'1 online');
 }finally{a.close();b.close();c.close()}
});
