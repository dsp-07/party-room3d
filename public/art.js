// World coordinates: X right, Y up, Z towards the garden.
// All scenery is one static triangle buffer. The party uses a second streaming buffer.
const $=s=>document.querySelector(s),world=$('#world'),sky=$('#sky'),overlay=$('#labels')
const gl=world.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:false})
const hud=overlay.getContext('2d'),skyCtx=sky.getContext('2d')
const sin=Math.sin,cos=Math.cos,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const shirts=[0x8554ff,0xf54680,0x17baa7,0x4188fa,0xf77c32,0x43415b],skins=[0xffd0a4,0xce8558,0x8e5239,0xffdfc7]
const ink=0x18132f,gold=0xffda8a,pink=0xff5eb2,cyan=0x43e4f5,purple=0xa673ff,wood=0x88434c
const hex=k=>'#'+k.toString(16).padStart(6,'0')
let seed=8201
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
let verts=[],local=null
function pt(x,y,z){
 if(!local)return [x,y,z]
 let [a,b,d,u,v]=local
 return [a+x*u-z*v,b+y,d+x*v+z*u]
}
function tri(a,b,d,k,l=1){
 let r=(k>>16)*l/255,g=(k>>8&255)*l/255,f=(k&255)*l/255
 verts.push(a[0],a[1],a[2],r,g,f,b[0],b[1],b[2],r,g,f,d[0],d[1],d[2],r,g,f)
}
function quad(a,b,c,d,k,l=1){tri(a,b,c,k,l);tri(a,c,d,k,l)}
function floorTile(x,z,w,d,y,k){quad(pt(x,y,z),pt(x+w,y,z),pt(x+w,y,z+d),pt(x,y,z+d),k)}
function box3(x,y,z,w,h,d,k){
 let a=pt(x,y,z),b=pt(x+w,y,z),c=pt(x+w,y,z+d),e=pt(x,y,z+d)
 let f=pt(x,y+h,z),g=pt(x+w,y+h,z),i=pt(x+w,y+h,z+d),j=pt(x,y+h,z+d)
 quad(a,b,g,f,k,.83);quad(b,c,i,g,k,.68);quad(c,e,j,i,k);quad(e,a,f,j,k,.76);quad(f,g,i,j,k,1.19);quad(a,b,c,e,k,.51)
}
function trunk(x,y,z,r,h,k,n=7){
 for(let i=0;i<n;i++){
 let a=2*PI*i/n,b=2*PI*(i+1)/n
 tri(pt(x+cos(a)*r,y,z+sin(a)*r),pt(x+cos(b)*r,y,z+sin(b)*r),pt(x,y+h,z),k,.85+.19*cos(a-2))
 }
}
function disc(x,y,z,a,b,k,vertical=false){
 for(let i=0;i<16;i++){
 let P=t=>pt(x+cos(t)*a,y+(vertical?sin(t)*b:0),z+(vertical?0:sin(t)*b))
 tri(pt(x,y,z),P(i*PI/8),P((i+1)*PI/8),k)
 }
}
const neon=[cyan,pink,gold,purple]
// Dark lawn with a full ring of mountains, pines and path lights.
floorTile(-3400,-3400,8200,8200,-2,0x154444)
for(let i=0;i<62;i++){
 let a=i*PI/31,d=2100+rnd()*770
 trunk(720+cos(a)*d,-20,410+sin(a)*d,480,220+rnd()*520,[0x352959,0x483564,0x2e2957][i%3])
}
for(let i=0;i<108;i++){
 let a=i*PI/54,d=1100+rnd()*810,x=720+cos(a)*d,z=430+sin(a)*d,h=110+rnd()*187
 box3(x-8,-4,z-8,16,h*.38,16,0x442545)
 for(let j=0;j<3;j++)trunk(x,h*(.14+j*.19),z,h*(.27-j*.05),h*.49,[0x18414a,0x1d5458,0x246565][j])
}
for(let i=0;i<920;i++){
 let x=rnd()*2400-480,z=rnd()*2000-560
 if(x>95&&x<1345&&z<742&&z>-10)continue
 tri([x,-2,z],[x+11,-2,z+2],[x+4,4+rnd()*8,z-3],i%21?0x29846a:neon[i%4])
}
for(let i=0;i<13;i++)for(let j=0;j<5;j++)floorTile(570+j*61,721+i*51,58,47,-1,0x53617a)
function lamp(x,z,h){
 box3(x-5,0,z-5,10,h,10,ink);box3(x-10,h,z-10,20,24,20,gold);box3(x-13,h+24,z-13,26,4,26,ink)
}
for(let j=0;j<5;j++)for(let x of [538,902])lamp(x,786+j*147,48)
// Open timber pavilion. Each box has six shaded faces.
box3(120,-12,0,1200,12,720,0x482439)
for(let i=0;i<30;i++)for(let j=0;j<10;j++)floorTile(120+j*120,24*i,119,23,1.2,[0x914855,0x93504b,0xa35a54,0x794052][Math.floor(rnd()*4)])
for(let j=0;j<16;j++)box3(120,j*16,-20,1200,15.9,20,j%2?0x5c3048:0x693850)
for(let x of [122,1296]){
 box3(x,0,0,22,33,720,wood)
 box3(x-1,33,0,24,3,720,0xfd9d64)
 for(let z of [0,236,474,697]){
 box3(x,0,z,22,255,22,0x562c40)
 box3(x+2,4,z+2,18,244,18,0x9b514e)
 box3(x-4,148,z-4,30,23,30,gold)
 }
}
for(let z of [0,235,470,700])box3(108,240,z,1224,18,21,0x6a3545)
for(let x=120;x<1320;x+=50)box3(x,258,-20,49.8,9,763,x%100===20?0x67405b:0x523454)
for(let z of [40,256,495,686]){
 for(let j=0;j<60;j++){
 let light=n=>[123+n*20,240-27*Math.abs(sin(n*PI/15)),z]
 let a=light(j),b=light(j+1)
 quad(a,b,[b[0],b[1]-2,z],[a[0],a[1]-2,z],ink)
 if(j%2===0)box3(a[0]-4,a[1]-9,z-4,8,10,8,neon[(j/2+z)%4])
 }}
// Sofa and wall clock
box3(177,0,29,249,31,91,0x65264a);box3(177,28,29,249,42,22,0xc34471)
for(let i=0;i<3;i++)box3(195+i*71,30,53,69,12,65,0xf4738d)
for(let x of [175,407])box3(x,24,30,20,30,90,0xe3597a)
box3(208,42,55,36,27,14,gold);box3(337,42,52,37,30,16,purple)
box3(179,101,0,241,100,11,0xd99164);box3(184,106,11,231,90,3,ink)
// Music wall
box3(537,37,0,366,162,11,purple);box3(542,42,11,356,152,3,0x21133f)
for(let x of [458,912]){
 box3(x,0,10,69,158,59,ink)
 for(let y of [40,116])for(let [i,r,k] of [[0,30,0x493672],[1,24,0x0e0a26],[2,12,0x6845a5]])disc(x+34,y,71+2*i,r,r,k,true)
}
floorTile(367,102,706,534,2.5,0x241a3e)
for(let i=0;i<14;i++)for(let j=0;j<12;j++)floorTile(372+i*50,107+j*44,46,40,3.8,[0x784ed4,0xbc4eac,0x5357bd,0x398fbb,0x9951d6][Math.floor(rnd()*5)])
// Drinks and stools
for(let j=0;j<3;j++){
 box3(1011,35+j*41,0,245,6,25,0xe19864)
 for(let i=0;i<12;i++){
 let x=1020+19*i,y=41+41*j,k=neon[(i+j)%4]
 box3(x,y,8,11,20,12,k);box3(x+3,y+20,11,5,9,6,k);box3(x,y+6,20,11,7,1,0xffedd4)
 }}
box3(1006,0,74,256,66,52,wood);box3(999,66,69,271,9,63,0xf5aa70)
box3(1006,58,126,256,5,2,pink)
for(let x of [1030,1055,1080]){box3(x,75,94,16,16,16,0xffefd4);floorTile(x+2,96,12,12,91.3,0x683528)}
for(let x of [1047,1190]){box3(x,0,159,10,38,10,ink);box3(x-12,38,147,34,10,34,0xeb5578)}
for(let x of [154,445,993,1285]){box3(x-13,0,50,26,25,26,0xc67351);for(let j=-2;j<=2;j++)trunk(x+j*6,25,65,12,51-Math.abs(j)*9,0x46c584)}
const scenery=new Float32Array(verts)
verts=[]
// The same camera basis is used by WebGL, the labels and pointer picking.
const vertexSource=`
attribute vec3 pos;
attribute vec3 rgb;
uniform vec3 eye, rightVec, upVec, forwardVec;
uniform vec2 lens;
varying vec3 color;
void main(){
 vec3 p=pos-eye;
 float d=dot(p,forwardVec);
 gl_Position=vec4(dot(p,rightVec)*lens.x,dot(p,upVec)*lens.y,1.00945*d-32.151,d);
 vec2 room=pos.xz-vec2(720.,340.);
 float shade=1.-.32*smoothstep(200.,760.,length(room));
 vec3 light=vec3(.045,.008,.092)*(1.-smoothstep(70.,475.,length(room)));
 color=mix(rgb*shade+light,vec3(.18,.15,.35),smoothstep(1150.,3000.,d)*.70);
}`
const fragmentSource=`precision mediump float;
varying vec3 color;
void main(){ gl_FragColor=vec4(color,1.); }`
let program,staticBuffer,liveBuffer,uniforms={}
function initGL(){
 program=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
 let shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
 gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 for(let n of ['eye','rightVec','upVec','forwardVec','lens'])uniforms[n]=gl.getUniformLocation(program,n)
 staticBuffer=gl.createBuffer();liveBuffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,scenery,gl.STATIC_DRAW)
}
function submit(buffer,data,stream){
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 if(stream)gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)
 for(let [attr,offset] of [['pos',0],['rgb',12]]){
 let i=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset)
 }
 gl.drawArrays(gl.TRIANGLES,0,data.length/6)
}
let yaw=0,pitch=.225,radius=246,first=false,eye,right,up,forward,W,H,F,drag=null
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
function camera(){
 let s=sin(yaw),k=cos(yaw),v=sin(pitch),w=cos(pitch)
 right=[k,0,s];up=[s*v,w,-k*v];forward=[s*w,-v,-k*w]
 let d=first?0:radius
 if(!first){
 if(forward[2]>0)d=Math.min(d,(me.y-26)/forward[2])
 if(v>0)d=Math.min(d,166/v)
 if(v<0)d=Math.min(d,46/-v)
 }
 eye=[me.x-d*forward[0],(first?67:66)+d*v,me.y-d*forward[2]]
}
function project(a,b,c,direction=false){
 let p=direction?[a,b,c]:[a-eye[0],b-eye[1],c-eye[2]],d=dot(p,forward)
 if(d<(direction ? .001:16))return null
 return [W/2+F*dot(p,right)/d,H/2-F*dot(p,up)/d,F/d]
}
function ray(x,y){return forward.map((v,i)=>v+((x-W/2)*right[i]+(H/2-y)*up[i])/F)}
function pick(x,y){
 let v=ray(x,y)
 if(v[2]<0){
 for(let [z,x1,x2,y1,y2,action] of [[129,995,1270,0,87,bar],[20,998,1272,80,205,bar],[15,451,984,0,209,()=>$('#music').click()]]){
 let d=(z-eye[2])/v[2],a=eye[0]+d*v[0],h=eye[1]+d*v[1]
 if(d>0&&a>x1&&a<x2&&h>y1&&h<y2)return action()
 }}
 if(v[1]>=-.018)return
 let d=-eye[1]/v[1]
 target={x:clamp(eye[0]+v[0]*d,-14,1454),y:clamp(eye[2]+v[2]*d,105,960)}
}
function changeView(){
 first=!first;pitch=first ? .06:.225
 $('#zoom').textContent=first?'3rd person':'1st person'
}
function controls(){
 $('#zoom').onclick=changeView
 world.oncontextmenu=e=>e.preventDefault()
 world.onpointerdown=e=>{
 if(ended||drag)return
 world.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch,moved:false}
 }
 world.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(x,y)<4)return
 drag.moved=true
 yaw=drag.a+x*PI*2/Math.max(W*.93,420)
 pitch=clamp(drag.b+y*3/H,first?-1.38:-.34,first?1.34:1.04)
 }
 world.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let tap=!drag.moved;drag=null
 if(tap&&!ended)pick(e.clientX,e.clientY)
 }
 world.onlostpointercapture=world.onpointercancel=()=>drag=null
 world.onwheel=e=>{e.preventDefault();if(first)changeView();radius=clamp(radius+e.deltaY*.32,122,410)}
}
function resize(){
 W=innerWidth;H=innerHeight;F=H*.79
 let k=Math.min(1,1280/W,850/H)
 world.width=Math.round(W*k);world.height=Math.round(H*k)
 for(let surface of [sky,overlay]){surface.width=W;surface.height=H}
 if(gl)gl.viewport(0,0,world.width,world.height)
}
const stars=Array.from({length:1100},()=>{let a=2*PI*rnd(),h=rnd();return [sin(a)*Math.sqrt(1-h*h),h,cos(a)*Math.sqrt(1-h*h),rnd()*1.7+.5]})
let lastSky=''
function drawSky(){
 let key=[yaw,pitch,W,H].join()
 if(lastSky===key)return
 lastSky=key
 let c=skyCtx,horizon=H*.5-F*Math.tan(pitch),g=c.createLinearGradient(0,horizon-H*.85,0,horizon+60)
 g.addColorStop(0,'#070b27');g.addColorStop(.62,'#252269');g.addColorStop(.88,'#73419c');g.addColorStop(1,'#ee8789')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 c.fillStyle='#fff5dd'
 for(let [x,y,z,r] of stars){let p=project(x,y,z,true);if(p)c.fillRect(p[0],p[1],r,r)}
 let m=project(.42,.4,.86,true)
 if(m){
 let [x,y,k]=m,a=k*.06
 let g=c.createRadialGradient(x,y,0,x,y,a*3)
 g.addColorStop(0,'#ffe5adbb');g.addColorStop(1,'#ffe5ad00')
 c.fillStyle=g;c.fillRect(x-a*3,y-a*3,a*6,a*6)
 c.fillStyle='#fff0c8';c.beginPath();c.arc(x,y,a,0,2*PI);c.fill()
 }
}
function badge(text,x,y,z,size,color,width,pill=false){
 let p=project(x,y,z);if(!p)return
 let [a,b,k]=p
 if(a<-W||a>2*W||b<-H||b>2*H)return
 let h=pill?clamp(size*k,11,18):size*k
 if(h<5||h>H*.34)return
 hud.textAlign='center';hud.textBaseline='middle';hud.font='bold '+h+'px system-ui'
 let w=pill?Math.max(52,text.length*h*.65+15):width*k
 if(pill){hud.fillStyle='#110e28df';hud.fillRect(a-w/2,b-h*.83,w,h*1.66)}
 hud.fillStyle=color;hud.fillText(text,a,b,w)
}
function profileIcon(p){
 let c=$('#face').getContext('2d')
 function r(x,y,w,h,k){c.fillStyle=hex(k);c.fillRect(x,y,w,h)}
 c.clearRect(0,0,34,36)
 r(5,25,24,11,shirts[p.color]);r(6,7,22,19,skins[p.skin]);r(4,4,26,9,ink)
 if(p.girl){r(3,7,4,20,ink);r(27,7,4,20,ink);r(21,0,9,6,pink)}
 r(10,15,3,5,ink);r(21,15,3,5,ink);r(14,22,6,2,wood)
}
function player(p,t){
 let a=p.angle||0,k=shirts[p.color]||shirts[0],skin=skins[p.skin]||skins[0],hair=p.girl?0x56243c:0x282039
 let wave=sin(t*8),dance=p.act==='Dance',step=p.walk?wave*7:0
 let level=p.x>367&&p.x<1073&&p.y>102&&p.y<636?5.4:p.y<720&&p.x>110&&p.x<1330?1.7:0
 let bounce=level+(dance?Math.abs(wave)*8:Math.abs(step)*.25)
 disc(p.x,level+.27,p.y,22,15,0x382947)
 local=[p.x+(dance?wave*5:0),bounce,p.y,cos(a),sin(a)]
 for(let i of [-1,1]){
 let x=i*7-6,l=Math.max(0,step*i)
 box3(x,l+4,-6+step*i,12,20,12,0x2d2b58);box3(x,l,-10+step*i,12,6,17,0xffefd6)
 let raised=dance&&wave*i>0||p.act==='Drink'&&i===1||p.act==='Talk'&&i===-1&&wave>0
 box3(i*19-5,raised?38:21,-6,10,19,12,skin);box3(i*19-5,34,-7,10,11,14,k)
 if(p.act==='Drink'&&i===1){box3(14,54,-14,11,14,11,0xfff8da);box3(14,57,-14.2,11,7,11.5,p.coffee?0x854320:0xff7561)}
 }
 box3(-15,22,-9,30,24,18,k)
 box3(-15,46,-14,30,25,28,skin)
 box3(-16,64,-15,32,10,30,hair);box3(-16,48,11,32,18,5,hair)
 for(let i of [-1,1])box3(i*7-2,54,-15,4,6,2,ink)
 box3(-3,50,-15,6,2,2,wood)
 if(p.girl){box3(4,73,1,13,9,11,hair);box3(3,72,0,15,3,13,pink);for(let x of [-17,13])box3(x,42,-11,5,24,23,hair)}
 let back=pt(0,33,10),toward=(eye[2]-p.y)*cos(a)-(eye[0]-p.x)*sin(a)
 if(toward>25)badge(p.name,...back,6,'white',26)
 local=null
 badge(p.name+(p.act==='Talk'?'  •••':''),p.x,94+bounce,p.y,6,p.mic?'#64ffbd':p===me?'#ffe48b':'white',110,true)
}
function draw(t){
 if(!gl)return
 camera();drawSky()
 hud.clearRect(0,0,W,H)
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 for(let [name,vec] of [['eye',eye],['rightVec',right],['upVec',up],['forwardVec',forward]])gl.uniform3fv(uniforms[name],vec)
 gl.uniform2f(uniforms.lens,2*F/W,2*F/H)
 submit(staticBuffer,scenery,false)
 verts=[]
 for(let j=0;j<38;j++){
 let h=6+44*Math.abs(sin(t*2+j*.52)*cos(j*7+t))
 box3(552+j*9,54,15,6,h,3,j<13?cyan:j<26?purple:pink)
 }
 for(let i=0;i<14;i++)floorTile(372+i*50,107+((Math.floor(t*2)+i*5)%12)*44,46,40,5.1,i%2?0xd07ae6:0x6bceec)
 if(target)disc(target.x,6,target.y,10,10,gold)
 if(eye[2]>22){
 let now=new Date()
 badge(now.toTimeString().slice(0,8),300,166,16,34,'#ffda93',211)
 badge(now.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).toUpperCase(),300,126,16,15,'white',203)
 badge(song?.id?'♫   ON AIR':'♫',720,145,17,song?.id?32:62,'white',252)
 badge('✦   B A R   ✦',1134,187,17,26,'#ffc6dc',226)
 if(eye[2]>142)badge('SODA   •   COFFEE',1134,34,130,17,'#ffe4ba',222)
 }
 for(let p of [...guests.values(),me].sort((a,b)=>dot([b.x-a.x,0,b.y-a.y],forward))){
 if(p===me&&first)continue
 player(p,t)
 }
 submit(liveBuffer,new Float32Array(verts),true)
}
if(gl){
 initGL()
 world.addEventListener('webglcontextrestored',()=>{initGL();resize()})
 world.addEventListener('webglcontextlost',e=>e.preventDefault())
}else{
 document.body.innerHTML='<main style="padding:8vw"><h2>3D graphics unavailable</h2><p>Open this link in Chrome or Edge with graphics acceleration enabled. This version needs WebGL.</p></main>'
 throw Error('WebGL unavailable')
}
resize();addEventListener('resize',resize)
