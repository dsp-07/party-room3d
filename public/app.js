const icons={
 link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
 exit:'M10 4H4v16h6 M10 12h12m-5-5 5 5-5 5',
 mute:'M3 3l18 18M9 5a3 3 0 0 1 6 0v5M9 9v2a3 3 0 0 0 4 3M5 10v1a7 7 0 0 0 12 5m2-4v-2M12 18v4m-4 0h8',
 on:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8',
 dance:'M12 4a2 2 0 1 1 4 0 2 2 0 1 1-4 0 M3 5l4 5 5-2 5 3 4-6 M12 9l-2 5 6 2 2 6 M10 14l-3 5-5 1',
 cup:'M4 7h16l-2 15H6z M4 11h15 M13 7l2-5h5 M3 7h18',
 chat:'M21 11a9 8 0 0 1-9 8l-7 2 1-4a9 8 0 1 1 15-6 M8 11h.1m4 0h.1m4 0h.1',
 note:'M9 17V5l12-3v13M9 9l12-3 M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('')
const id=randomId(),room=/^[\w-]{8,64}$/.test(location.hash.slice(1))?location.hash.slice(1):randomId()
// Keep the anonymous Ably client identity stable across reloads for MAU billing.
function getDeviceId(){
 try{
  let value=localStorage.getItem('party3d.deviceId')
  if(!/^[a-f0-9]{24}$/.test(value||'')){
   value=randomId();localStorage.setItem('party3d.deviceId',value)
  }
  return value
 }catch{return randomId()}
}
const deviceId=getDeviceId()
history.replaceState(null,'','#'+room)
const me={name:'Guest'+Math.floor(Math.random()*900+100),girl:false,color:0,skin:0,...JSON.parse(localStorage.avatar||'{}'),angle:0,x:615+Math.random()*210,y:410+Math.random()*118,mic:false,act:'',walk:false}
const guests=new Map(),peers=new Map(),keys=new Set(),box=$('#box'),section=$('section')
let target,song,stream,connected=false,transport,shutdown,ended=false,timer,seq=0
function toast(s,ms=3200){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',ms)}
function modal(title,html){keys.clear();section.innerHTML='<h2>'+title+'</h2>'+html;box.showModal()}
$('#close').onclick=()=>box.close()
function avatar(){
 $('#username').textContent=me.name
 profileIcon(me)
}
avatar()
$('#profile').onclick=()=>{
 modal('Your avatar','<form><label>Shirt name<input maxlength="12" required id="nickname"></label><div class="row"><select aria-label="Avatar"><option>Boy</option><option>Girl</option></select><select aria-label="Skin tone"><option>Peach</option><option>Tan</option><option>Brown</option><option>Light</option></select></div>Shirt colour<div class="row" style="margin:14px 0">'+shirts.map((v,i)=>'<button type="button" aria-label="Colour '+(i+1)+'" style="background:'+hex(v)+';padding:16px 0"></button>').join('')+'</div><button class="primary">Save avatar</button></form>')
 let name=$('#nickname'),[g,s]=section.querySelectorAll('select'),color=me.color,buttons=section.querySelectorAll('.row button')
 name.value=me.name;g.selectedIndex=+me.girl;s.selectedIndex=me.skin
 buttons.forEach((b,i)=>b.onclick=()=>{color=i;buttons.forEach(a=>a.style.outline=a===b?'2px solid white':'')})
 buttons[color].click();name.select()
 $('form').onsubmit=e=>{e.preventDefault();let data={name:name.value.trim()||'Guest',color,girl:!!g.selectedIndex,skin:s.selectedIndex};localStorage.avatar=JSON.stringify(data);Object.assign(me,data);avatar();box.close();state()}
}
$('#people').onclick=()=>{modal('In the room','');let info=document.createElement('p');info.textContent=(connected?'Connected':'Connection: '+connectionDetail)+' • Room '+room;section.append(info);for(let p of [me,...guests.values()]){let a=document.createElement('p');a.textContent=p.name+(p===me?' (you)':'')+(p.mic?' • Mic on':' • Muted');section.append(a)}}
$('#invite').onclick=async()=>{
 let url=location.href
 if(['localhost','127.0.0.1'].includes(location.hostname)){
 try{let host=await (await fetch('/lan')).text();if(/^[\d.]+$/.test(host))url=url.replace(location.hostname,host)}catch{}
 }
 modal('Invite friends','<p>'+(location.protocol==='http:'?'Share on the same Wi-Fi. Guests need HTTPS for voice.':'Anyone with the link can join and control the music.')+'</p><input readonly aria-label="Room link"><button class="primary">Copy link</button>')
 let field=section.querySelector('input');field.value=url;field.select()
 $('.primary').onclick=async()=>{field.select();try{await navigator.clipboard.writeText(url)}catch{if(!document.execCommand('copy'))return}box.close();toast('Room link copied')}
}
$('#help').onclick=()=>modal('How to play','<p>Drag to look around. Scroll to zoom. Press V to switch between first and third person. Press R to face the stage.</p><p>Click your name to change your look. Tap an emote again to stop. Choose coffee or soda at the bar.</p><p>Use the mic for live voice. Talk is a silent animation. Click the stage to share music. Leave through the open front to explore the lawn. Walk with WASD, the arrow keys or a tap on the floor. Q and E turn the camera.</p><p>Open the site without the # code to start a fresh room.</p>')
function act(a){me.act=me.act===a?'':a;document.querySelectorAll('[data-act]').forEach(b=>b.classList.toggle('active',me.act===b.dataset.act));state()}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act))
function bar(){
 modal('Mini bar','<p>Pick a drink for your avatar.</p><div class="row"><button>Cold soda</button><button>Hot coffee</button></div>')
 section.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{me.coffee=!!i;me.act='';act('Drink');box.close()})
}
controls()
onkeydown=e=>{
 if(box.open||ended||e.ctrlKey||e.metaKey||e.altKey)return
 let key=e.key.toLowerCase()
 if(key==='v'&&!e.repeat)changeView()
 if(key==='r'){yaw=0;pitch=first ? .06:.225;radius=246}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e'].includes(key)){
 e.preventDefault();keys.add(key);target=null
 }
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
let last=0,published=0
function tick(){
 let now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now
 let has=(a,b)=>+(keys.has(a)||keys.has(b))
 let dx=target?target.x-me.x:has('d','arrowright')-has('a','arrowleft'),dy=target?target.y-me.y:has('s','arrowdown')-has('w','arrowup')
 yaw+=dt*2.3*((keys.has('e')?1:0)-(keys.has('q')?1:0))
 if(!target)[dx,dy]=[dx*cos(yaw)-dy*sin(yaw),dx*sin(yaw)+dy*cos(yaw)]
 let dist=Math.hypot(dx,dy),step=Math.min(220*dt,target?dist:Infinity)/(dist||1)
 let x=clamp(me.x+dx*step,-14,1454),y=clamp(me.y+dy*step,105,960)
 // Walk around the side rails via the open front.
 if(y<734){
  if(me.x<116)x=Math.min(x,96)
  else if(me.x>1324)x=Math.max(x,1344)
  else x=clamp(x,163,1277)
  if(x>100&&x<1340)y=Math.max(y,x>985?198:x<458?150:105)
 }
 let moving=x!==me.x||y!==me.y
 if(!moving||dist<1||target&&dist<=220*dt)target=null
 if(moving)me.angle=Math.atan2(dx,-dy)
 me.x=x;me.y=y
 if(moving!==me.walk||moving&&now-published>160){me.walk=moving;state();published=now}
 for(let p of guests.values()){p.x+=(p.tx-p.x)*.39;p.y+=(p.ty-p.y)*.39}
 draw(now/1000)
}
tick();let loop=setInterval(tick,40)
function send(data){if(connected&&!ended)transport({...data,id,room})}
function state(hello=false){send({type:'state',p:me,seq:++seq,hello,song})}
let connectionDetail='Connecting…'
function roomStatus(ok,detail){
 connected=ok
 if(detail)connectionDetail=detail
 $('#count').textContent=ok?(guests.size+1)+' online':connectionDetail
 $('i').style.background=ok?'#50f9bd':'orange'
 $('#people').title='Room: '+room+' • '+(ok?'Connected':connectionDetail)
}
function connectionProblem(error){
 if(ended)return
 const code=error?.code??error?.statusCode??error?.status
 roomStatus(false,code?'Offline ('+code+')':'Offline')
 console.warn('Party connection failed',code??'',error?.message??'Unknown error')
 toast(code?'Multiplayer offline • error '+code:'Multiplayer offline • Check network or hosting configuration',30000)
}
function drop(k){guests.delete(k);let a=peers.get(k);if(a){a.pc.close();a.audio.remove();peers.delete(k)}roomStatus(connected)}
function receive(m){
 if(!m||m.id===id||ended||m.room!==room||!/^\w{24}$/.test(m.id))return
 let k=m.id,p=m.p,old=guests.get(k)
 if(m.type==='bye')return drop(k)
 if(m.type==='rtc'&&m.to===id)return signal(k,m).catch(()=>toast('Voice connection interrupted'))
 if(m.type!=='state'||!p||typeof p.name!=='string'||p.name.length>12||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isSafeInteger(m.seq)||old?.seq>=m.seq)return
 guests.set(k,{...p,angle:Number.isFinite(p.angle)?p.angle:0,x:old?.x??p.x,y:old?.y??p.y,tx:p.x,ty:p.y,seen:Date.now(),seq:m.seq})
 if(!old){toast(p.name+' joined');roomStatus(connected)}
 if(m.hello||!old)state()
 if(m.song&&typeof m.song.id==="string"&&Number.isFinite(m.song.time)&&m.song.time>(song?.time||0)&&validTrack(m.song.id))play(m.song)
 if(p.mic&&!old?.mic&&id>k)state()
 if((p.mic||me.mic)&&id<k&&!peers.has(k))offer(k).catch(()=>toast('Voice unavailable'))
}
setInterval(()=>{state();for(let [k,p] of guests)if(Date.now()-p.seen>35000)drop(k)},8000)
async function connect(){
 const response=await fetch('/api/mode',{cache:'no-store'})
 if(!response.ok)throw Error('Could not determine hosting mode')
 const mode=(await response.text()).trim()
 if(ended)return
 if(mode==='local'){
  const es=new EventSource('/events?r='+room)
  transport=m=>fetch('/send',{method:'POST',body:JSON.stringify(m),keepalive:true}).catch(()=>{})
  shutdown=()=>es.close()
  es.onmessage=e=>receive(JSON.parse(e.data))
  es.onerror=()=>roomStatus(false,'Reconnecting…')
  es.onopen=()=>{if(!ended){roomStatus(true);state(true)}}
  return
 }
 if(mode!=='cloud')throw Error('Unexpected hosting mode')
 // Bundled and pinned to the @ably/pubsub-device v3 SDK; no legacy CDN.
 const {createClient}=await import('./vendor/ably-device.mjs')
 if(ended)return
 const authUrl='/api/token?room='+encodeURIComponent(room)+'&id='+encodeURIComponent(deviceId)
 const client=createClient({
  clientId:deviceId,
  echoMessages:false,
  authCallback:async (_params,callback)=>{
   try{
    const response=await fetch(authUrl,{cache:'no-store'})
    if(!response.ok){
     const error=new Error('Token endpoint HTTP '+response.status)
     error.statusCode=response.status
     throw error
    }
    callback(null,await response.json())
   }catch(error){callback(error,null)}
  }
 })
 const ch=client.channels.get('party:'+room)
 let subscribed=false
 shutdown=()=>setTimeout(()=>client.close(),400)
 transport=m=>ch.publish('event',m).catch(error=>{
  if(!ended){console.warn('Room update failed',error?.code);toast('Room update failed')}
 })
 // Only report online when BOTH the realtime connection and the room
 // subscription are ready. Reannounce after a reconnect.
 function syncReady(){
  if(ended)return
  if(subscribed&&client.connection.state==='connected'&&ch.state==='attached'){
   const wasConnected=connected
   roomStatus(true)
   if(!wasConnected)state(true)
  }else roomStatus(false,'Connecting…')
 }
 client.connection.on(change=>{
  if(ended)return
  if(change.current==='failed'||change.current==='suspended')connectionProblem(change.reason)
  else if(change.current==='connected'||change.current==='update')syncReady()
  else roomStatus(false,'Reconnecting…')
 })
 ch.on(change=>{
  if(ended)return
  if(change.current==='failed'||change.current==='suspended')connectionProblem(change.reason)
  else if(change.current==='attached'||change.current==='update')syncReady()
  else roomStatus(false,'Connecting…')
 })
 try{
  await ch.subscribe('event',msg=>receive(msg.data))
  subscribed=true
  syncReady()
 }catch(error){
  connectionProblem(error)
  client.close()
 }
}
function begin(){connect().catch(connectionProblem)}
toast('Drag to look around  •  WASD to walk  •  V to switch view',5300)
// Voice is peer to peer. Only session descriptions and candidates use the relay.
const pending=new Map()
function peer(k){
 let pc=new RTCPeerConnection({iceServers:window.iceServers||[{urls:'stun:stun.l.google.com:19302'}]})
 let tr=pc.addTransceiver('audio',{direction:'sendrecv'}),audio=new Audio()
 audio.autoplay=true;document.body.append(audio)
 let a={pc,audio,tr};peers.set(k,a)
 if(stream)tr.sender.replaceTrack(stream.getAudioTracks()[0])
 pc.ontrack=e=>{audio.srcObject=new MediaStream([e.track]);audio.play().catch(()=>toast('Tap the room to hear voices'))}
 pc.onicecandidate=e=>{if(e.candidate)send({type:'rtc',to:k,ice:e.candidate})}
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'){toast('Voice blocked by network • TURN may be needed');pc.close();audio.remove();peers.delete(k)}}
 return pc
}
document.addEventListener('click',()=>{for(let {audio} of peers.values())if(audio.srcObject&&audio.paused)audio.play().catch(()=>{})})
async function offer(k){
 let pc=peer(k);await pc.setLocalDescription(await pc.createOffer());send({type:'rtc',to:k,desc:pc.localDescription})
}
async function signal(k,m){
 let pc=peers.get(k)?.pc
 if(m.ice){
 if(pc?.remoteDescription)return pc.addIceCandidate(m.ice)
 let q=pending.get(k)||[];if(q.length<40)q.push(m.ice);pending.set(k,q);return
 }
 if(m.desc?.type==='offer'&&k<id){
 if(pc){pc.close();peers.get(k).audio.remove()}
 pc=peer(k)
 }else if(!pc||m.desc?.type!=='answer')return
 await pc.setRemoteDescription(m.desc)
 for(let ice of pending.get(k)||[])await pc.addIceCandidate(ice)
 pending.delete(k)
 if(m.desc.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());send({type:'rtc',to:k,desc:pc.localDescription})}
}
$('#mic').onclick=async function(){
 if(!navigator.mediaDevices?.getUserMedia)return toast('Open via HTTPS or localhost to use voice')
 this.disabled=true
 try{
 if(me.mic){stream.getTracks().forEach(t=>t.stop());stream=null}
 else stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
 if(ended){stream?.getTracks().forEach(t=>t.stop());return}
 me.mic=!!stream
 for(let a of peers.values())await a.tr.sender.replaceTrack(stream?.getAudioTracks()[0]||null)
 for(let k of guests.keys())if(id<k&&!peers.has(k)&&me.mic)offer(k).catch(()=>toast('Voice unavailable'))
 this.innerHTML=icon(me.mic?'on':'mute')+(me.mic?'Mic on':'Muted');this.classList.toggle('active',me.mic);state()
 }catch{toast('Check your microphone and browser permission')}
 finally{this.disabled=false}
}
const bgm=new Audio()
bgm.loop=true
bgm.volume=.35
bgm.preload='none'
let listening=true
function validTrack(v){
 if(typeof v!=='string'||v.length>1500)return false
 if(!v||v==='party.mp3'||/^[\w-]{11}$/.test(v))return true
 try{let u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&/\.(mp3|ogg|wav|m4a)$/i.test(u.pathname)}catch{return false}
}
function audioTrack(v){return v==='party.mp3'||v?.startsWith('https://')}
function startAudio(){
 const s=song
 if(!s||!audioTrack(s.id))return
 listening=true
 if(!bgm.getAttribute('src'))bgm.src=s.id
 if(Number.isFinite(bgm.duration)&&bgm.duration>0)bgm.currentTime=Math.max(0,(Date.now()-s.time)/1000)%bgm.duration
 bgm.play().then(()=>$('#sound').hidden=true).catch(err=>{
 if(song!==s||ended)return
 $('#sound').hidden=false
 if(err.name!=='NotAllowedError')toast('Audio unavailable. Check the file or direct link.',5000)
 })
}
$('#sound').onclick=startAudio
bgm.onloadedmetadata=()=>{if(listening&&song&&Number.isFinite(bgm.duration)&&bgm.duration>0)bgm.currentTime=Math.max(0,(Date.now()-song.time)/1000)%bgm.duration}
function clearPlayer(){
 $('#playerWrap')?.remove();$('#sound').hidden=true;bgm.pause();bgm.removeAttribute('src');bgm.load()
}
function play(s,local=false){
 clearPlayer();song=s;$('#music').classList.toggle('active',!!s.id)
 if(!s.id)return
 if(audioTrack(s.id)){
 if(local||s.id==='party.mp3'||s.id===approvedTrack){approvedTrack=s.id;startAudio()}
 else{$('#sound').hidden=false;$('#sound').title='Load audio from '+new URL(s.id).hostname;toast('Room music available • Tap Enable music to listen')}
 return
 }
 let wrap=document.createElement('div');wrap.id='playerWrap'
 let start=Math.max(0,Math.floor((Date.now()-s.time)/1000))
 wrap.innerHTML='<iframe title="Room video" allow="autoplay; encrypted-media; fullscreen" src="https://www.youtube.com/embed/'+s.id+'?autoplay=1&loop=1&playlist='+s.id+'&start='+start+'"></iframe><button>Close for me</button>'
 document.body.append(wrap);wrap.querySelector('button').onclick=()=>wrap.remove()
}
let approvedTrack=''
$('#music').onclick=()=>{
 let audio=audioTrack(song?.id)
 modal('Room music','<form><label>Direct audio or YouTube link<input required type="url" placeholder="https://example.com/music.mp3"></label><button class="primary">Play for everyone</button></form><p>Direct audio loops in the background. YouTube stays visible. To use your own file, put party.mp3 in the public folder.</p><button id="fileTrack">Play party.mp3</button>'+(song?.id?'<p>Listening controls</p>'+(audio?'<label>My volume<input type="range" min="0" max="100" value="'+Math.round(bgm.volume*100)+'"></label>':'')+'<div class="row"><button>'+(audio?(bgm.paused?'Listen':'Mute for me'):'Rejoin video')+'</button><button>Stop for all</button></div>':''))
 function share(v){play({id:v,time:Date.now()},true);state();box.close()}
 $('#fileTrack').onclick=async()=>{
 try{let res=await fetch('party.mp3',{method:'HEAD'});if(res.ok&&res.headers.get('content-type')?.startsWith('audio/'))return share('party.mp3')}catch{}
 section.querySelector('p').textContent='Add public/party.mp3 to the host first. Redeploy if using Vercel.'
 }
 $('form').onsubmit=e=>{
 e.preventDefault()
 let u=new URL($('form input').value),host=u.hostname.replace(/^(www\.|m\.|music\.)/,'')
 let v=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?u.searchParams.get('v')||u.pathname.split('/')[2]:u.href
 if(!v||!validTrack(v)){section.querySelector('p').textContent='Use an HTTPS link ending in .mp3, .ogg, .wav or .m4a, or a YouTube video URL.';return}
 share(v)
 }
 if(audio)$('input[type=range]').oninput=e=>bgm.volume=+e.target.value/100
 section.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>{
 if(i)return share('')
 if(!audio)play(song)
 else if(bgm.paused)startAudio()
 else{listening=false;bgm.pause();$('#sound').hidden=true}
 box.close()
 })
}
function leave(){
 if(ended)return
 send({type:'bye'});ended=true;clearInterval(loop);shutdown?.()
 stream?.getTracks().forEach(t=>t.stop());clearPlayer()
 for(let k of peers.keys())drop(k)
}
$('#leave').onclick=()=>{
 leave();modal('You left the party','<button class="primary">Rejoin room</button>');$('#close').hidden=true;$('#close').style.display='none';box.oncancel=e=>e.preventDefault();$('.primary').onclick=()=>location.reload()
}
addEventListener('pagehide',leave)
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

begin()
