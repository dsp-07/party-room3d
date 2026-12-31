// Run ONLY against a deployment you own. Creates two anonymous MAUs.
// Usage: node tests/live-auth.mjs https://YOUR-PROJECT.vercel.app
import { createClient } from '@ably/pubsub-device';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
const base = process.argv[2];
if(!base || !base.startsWith('https://')) throw Error('Provide your HTTPS deployment URL');
const room = 'verify-' + randomBytes(8).toString('hex');
const clients = [];
const timeout = setTimeout(() => { console.error('Live test timed out'); process.exit(1); }, 35000);
try {
  const channelName = 'party:' + room;
  async function guest() {
    const id = randomBytes(12).toString('hex');
    const client = createClient({
      clientId:id,
      ...(process.env.NODE_USE_ENV_PROXY==="1"?{restAgentOptions:{proxyEnv:process.env,keepAlive:true,maxSockets:20}}:{}),
      echoMessages:false,
      authCallback:async (_, cb)=>{
        try{
          const result=await fetch(new URL('/api/token?room='+room+'&id='+id,base),{cache:'no-store'});
          if(!result.ok) throw Error('Token endpoint HTTP '+result.status);
          const request=await result.json();
          assert.equal(request.clientId,id);
          assert.deepEqual(JSON.parse(request.capability), {[channelName]:['publish','subscribe']});
          console.log('PASS: token endpoint returned room-scoped signed request for a guest');
          cb(null,request);
        }catch(e){cb(e,null)}
      }
    });
    clients.push(client);
    await new Promise((resolve,reject)=>{
      client.connection.on('connected',resolve);
      client.connection.on('failed',change=>reject(change.reason ?? Error('Connection failed')));
      if(client.connection.state==='connected') resolve();
    });
    console.log('PASS: guest connected with device SDK v3');
    const ch = client.channels.get(channelName);
    const messages=[];
    await ch.subscribe('event', m=>messages.push(m.data));
    return {ch,id,messages};
  }
  const [a,b] = await Promise.all([guest(),guest()]);
  await Promise.all([a.ch.publish('event',{from:a.id,room}),b.ch.publish('event',{from:b.id,room})]);
  const deadline=Date.now()+7000;
  while(Date.now()<deadline && !(a.messages.some(m=>m.from===b.id)&&b.messages.some(m=>m.from===a.id))){
    await new Promise(r=>setTimeout(r,50));
  }
  assert(a.messages.some(m=>m.from===b.id));assert(b.messages.some(m=>m.from===a.id));
  console.log('PASS: two authenticated guests exchanged messages in the same room');
}catch(error){
  console.error('FAIL:',error?.code??'',error?.statusCode??'',error?.message??'Unknown error');
  process.exitCode=1;
}finally{
  for(const client of clients) client.close();
  clearTimeout(timeout);
  setTimeout(()=>process.exit(process.exitCode??0),400);
}
