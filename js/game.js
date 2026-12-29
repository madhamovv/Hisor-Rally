
const T=THREE,$=id=>document.getElementById(id),{sin,cos,abs,max,min,PI}=Math,r=new T.WebGLRenderer({antialias:true});
document.body.append(r.domElement);let audio,muted=false,quality8=innerWidth>700?1:0,dispose=()=>{};
try{let q=localStorage.getItem('hisor-quality');if(['0','1','2'].includes(q))quality8=Number(q)}catch{}
function enableAudio(){
 if(muted)return;
 try{
 if(!audio){
 let ac=new (window.AudioContext||window.webkitAudioContext)(),out=ac.createGain(),lim=ac.createDynamicsCompressor(),tone=ac.createBiquadFilter(),motor=ac.createGain();
 lim.threshold.value=-14;lim.ratio.value=5;out.gain.value=0;out.connect(lim).connect(ac.destination);tone.connect(motor).connect(out);
 let bank=[.5,1,1.004,1.5,2,3,4,6].map((ratio,i)=>{let o=ac.createOscillator(),g=ac.createGain();o.type=i===1?'triangle':'sine';g.gain.value=0;o.connect(g).connect(tone);o.start();return {o,g,ratio}});
 let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),b=buf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
 let src=ac.createBufferSource();src.buffer=buf;src.loop=true;src.start();
 function noise(f,q){let g=ac.createGain(),filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q;g.gain.value=0;src.connect(filter).connect(g).connect(out);return {g,filter}}
 audio={ac,out,bank,tone,motor,wind:noise(560,.58),grit:noise(130,.92),tire:noise(990,10),jet:noise(2400,1.6),buf,gear:0,model:-1,shift:0,hit:false}
 }
 audio.ac.resume()
 }catch{$('audio').textContent='N/A'}
}
function sound(on,speed=0,gas=false,slip=false,level=0,boost=false,wall=false){
 if(!audio)return;
 let A=audio,{ac,out,bank,tone,motor,wind,grit,tire,jet}=A,t=ac.currentTime;
 const set=(p,v,d=.042)=>p.setTargetAtTime(v,t,d);
 set(out.gain,on&&!muted?.39:0,.023);if(!on){A.model=-1;A.hit=false;return}
 function burst(f,gain,d){
 let s=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();s.buffer=A.buf;filter.frequency.value=f;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(filter).connect(g).connect(out);s.start(t);s.stop(t+d)
 }
 if(wall&&!A.hit){burst(420,3,.44);burst(2600,.47,.13)}A.hit=wall;
 let top=[57,53,81,100,92,98][level],steps=[.236,.389,.54,.692,.844,1.06],u=speed/top;
 if(level!==A.model){A.gear=0;A.model=level;A.shift=0}
 let k=A.gear;
 while(k<5&&u>steps[k])k++;while(k>0&&u<steps[k-1]-.038)k--;
 if(k!==A.gear){if(k>A.gear){burst(460,.66,.106);A.shift=t+.088}A.gear=k}
 let power=gas&&!wall,load=power?1:.33,rpm=min(1.08,.135+.811*u/steps[k]+(power?.084:0)+(slip?.048:0));
 let f=[205,162,356,612,305,484][level]*rpm*(1+.003*sin(t*57)+.004*sin(t*31));
 let timbre=[[.29,.37,.11,.06,.13,.1,.04,.02],[.39,.34,.13,.16,.1,.08,.09,.03],[.16,.34,.07,.03,.22,.11,.09,.05],[.09,.29,.06,.018,.21,.14,.11,.08],[.38,.33,.13,.14,.19,.09,.07,.03],[.16,.28,.11,.1,.19,.16,.08,.04]][level];
 bank.forEach(({o,g,ratio},i)=>{set(o.frequency,f*ratio,.032);set(g.gain,timbre[i]*(i>3?load:1))});
 set(tone.frequency,420+f*(power?6:2.9));set(motor.gain,(t<A.shift?.23:1)*(.37+.43*load),.016);
 set(wind.g.gain,.25*u*u);set(wind.filter.frequency,370+speed*15);
 set(grit.g.gain,.19*load+.06*rpm);set(grit.filter.frequency,96+.85*f);
 set(tire.filter.frequency,(level===5?1120:792)+speed*4+sin(t*43)*52);set(tire.g.gain,slip&&speed>4?.56:0);
 set(jet.g.gain,boost&&!wall?.245:0);set(jet.filter.frequency,1530+speed*19)
}
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'OFF':'SFX';if(!muted)enableAudio();else sound(false)}
const events=[
['Monza','ITA',5793,[60,122,88,64,94,61,95,54,98,43,109,28,119,23,129,24,163,35,170,36,174,34,202,38,205,42,199,64,195,66,167,68,113,86,109,89,107,95,101,98,60,172,55,174,49,172,44,165,44,157]],
['Red Bull Ring','AUT',4318,[170,146,112,161,106,155,87,128,57,70,23,32,25,28,55,28,102,36,155,41,159,45,155,54,144,64,131,67,114,66,94,62,84,66,81,74,95,103,102,110,112,110,131,92,140,89,218,89,225,93,232,121,230,126,216,134]],
['Spa-Francorchamps','BEL',7004,[46,154,58,133,59,124,64,118,72,114,94,89,157,44,169,48,180,40,207,62,208,68,202,70,187,58,146,86,144,93,149,105,154,109,191,111,196,116,195,127,199,131,221,136,214,157,204,159,181,153,157,132,139,126,123,126,104,142,79,155,73,146,36,186,32,184,36,170]],
['Daytona','USA',4023,[0,0,-180,-22,-420,-102,-555,-136,-660,-208,-704,-312,-696,-413,-642,-505,-543,-566,-440,-578,440,-578,543,-566,642,-505,696,-413,704,-312,660,-208,555,-136,420,-102,180,-22].map((v,i)=>i%2?-v:v)],
['Bristol','USA',858,[0,0,-93,0,-135,11,-164,43,-173,82,-163,124,-135,153,-94,164,94,164,135,153,163,124,173,82,164,43,135,11,93,0]],
['Martinsville','USA',847,[0,0,-127,0,-153,7,-172,26,-179,52,-172,78,-153,97,-127,104,127,104,153,97,172,78,179,52,172,26,153,7,127,0]],
['Mugello','ITA',5245,[130,128,163,100,219,54,227,53,231,58,228,67,216,86,224,104,218,114,174,141,166,161,121,183,111,183,90,176,66,197,53,203,42,201,26,183,24,172,30,159,53,131,62,127,80,133,89,131,119,91,130,87,137,94,133,104,114,117,103,130,43,162,36,175,40,183,51,186,64,182]],
['Phillip Island','AUS',4448,[119,125,171,96,182,95,193,99,211,119,224,122,232,116,232,104,225,96,188,75,177,73,163,76,140,85,136,82,139,76,160,60,159,53,151,49,124,53,100,68,65,63,55,68,51,80,53,93,59,104,56,107,41,102,32,108,34,135,41,147,54,153,66,151]],
['Valencia','ESP',4005,[84,160,24,160,12,157,17,141,39,119,63,113,78,117,102,131,111,130,139,116,148,108,143,103,101,108,89,105,86,97,93,87,125,73,191,73,199,76,200,83,174,121,174,133,182,139,208,139,213,135,210,99,231,76,239,74,242,80,225,151,220,157,210,160]]
];
function route([name,country,L,coords]){
let pts=[];for(let i=0;i<coords.length;i+=2)pts.push(new T.Vector3(coords[i],0,coords[i+1]));
if(name==="Valencia")pts.splice(1,pts.length-1,...pts.slice(1).reverse());
let curve=new T.CatmullRomCurve3(pts,true);curve.arcLengthDivisions=3000;
let raw=curve.getSpacedPoints(L);raw.pop();
let wrap=i=>(i%L+L)%L;
let smooth=raw.map((_,i)=>{let p=new T.Vector3;for(let j=-10;j<=10;j++)p.addScaledVector(raw[wrap(i+j)],(11-abs(j))/121);return p});
curve=new T.CatmullRomCurve3(smooth,true);curve.arcLengthDivisions=L*2;
let scale=L/curve.getLength(),points=curve.getSpacedPoints(L).map(p=>p.multiplyScalar(scale));
let dir=points.map((p,i)=>points[wrap(i+2)].clone().sub(points[wrap(i-2)]).normalize());
let a=dir.map(p=>Math.atan2(p.x,-p.z)),delta=(i,n)=>{let d=a[wrap(i+n)]-a[wrap(i-n)];return Math.atan2(sin(d),cos(d))};
function at(t,x=0){let j=Math.floor(t),i=wrap(j),f=t-j,p=points[i].clone().lerp(points[i+1],f),d=dir[i].clone().lerp(dir[i+1],f).normalize();return {x:p.x-d.z*x,z:p.z+d.x*x,h:Math.atan2(d.x,-d.z)}}
let bounds=new T.Box3().setFromPoints(points),center=bounds.getCenter(new T.Vector3),size=bounds.getSize(new T.Vector3),k=121/max(size.x,size.z);
let screen=p=>[75+k*(p.x-center.x),85+k*(p.z-center.z)];
let line=new Path2D;points.forEach(p=>line.lineTo(...screen(p)));
// Only measure distance and lateral offset here. Never feed the road tangent into steering.
function locate(X,Z,t){
 let best=Infinity,result;
 for(let j=Math.floor(t)-5;j<=Math.floor(t)+5;j++){
 let i=wrap(j),p=points[i],q=points[i+1],dx=q.x-p.x,dz=q.z-p.z,len=dx*dx+dz*dz;
 let u=max(0,min(1,((X-p.x)*dx+(Z-p.z)*dz)/len)),rx=X-p.x-u*dx,rz=Z-p.z-u*dz,d=rx*rx+rz*rz;
 if(d<best){best=d;result={t:j+u,x:(rz*dx-rx*dz)/Math.sqrt(len),h:Math.atan2(dx,-dz)}}
 }
 return result
}
return {at,line,screen,locate,bend:(t,n=10)=>delta(Math.round(t),n)}
}

const pattern15=new RegExp(Object.keys(words15).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
let language15='uz',refresh15=()=>{};
try{language15=localStorage.getItem('hisor-lang')||'uz'}catch{}
if(!['uz','en','ru'].includes(language15))language15='uz';
function tr15(s){
 if(language15==='uz'||typeof s!=='string')return s;
 return s.replace(pattern15,k=>words15[k][language15==='en'?0:1])
}
const static15=[];
for(const el of document.querySelectorAll('#menu>button small,#solo14,#bots14,#tele12 section span,#hint small,#recover,#slide,#hand,#boost,#fuel small,footer i')){
 for(const node of el.childNodes)if(node.nodeType===3)static15.push([node,node.data])
}
function languageUI15(){
 document.documentElement.lang=language15;
 for(const [node,s] of static15)node.data=tr15(s);
 document.querySelector('[data-k=s]').title=tr15('Tormoz · ushlab tursangiz orqaga yuradi');
 for(const b of document.querySelectorAll('#langs15 button')){
  b.setAttribute('aria-pressed',language15===b.dataset.lang);
  b.onclick=()=>{language15=b.dataset.lang;try{localStorage.setItem('hisor-lang',language15)}catch{}b.blur();languageUI15();refresh15()}
 }
}
languageUI15();
function key15(e){return /^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():e.key.toLowerCase()}

let camera16=0,late16=true;let bots14=false,skill14=1;
function loadTrack(level,index=0){
const circuit=level>=4,race=circuit?events[(level-4)*3+index]:null,course=circuit?route(race):null;

 document.activeElement?.blur();
dispose();sound(false);
const scene=new T.Scene,cam=new T.PerspectiveCamera(59,1,.14,9500);
let seed=73;function rand(){return (seed=seed*16807%2147483647)/2147483647}
function mesh(g,m,p=scene){let o=new T.Mesh(g,m);p.add(o);return o}
const title=['HISOR','QIZILQUM','NEON','SPRINT','F1','NASCAR','MotoGP'][level],accent=['#c7ff3e','#ff933c','#c58aff','#54ebff','#ff5862','#ffcb38','#42eacf'][level];
document.documentElement.style.setProperty('--accent',accent);$('brand').textContent=tr15(title);document.title=title+' / Rally 16';
const desert=level===1,night=level===2,sprint=level>=3,L=circuit?race[2]:[2000,2500,1500,1000][level],width=circuit?(level===5?10.5:9):[7,7.5,6.5,8.5][level],H=()=>0;
const bends=t=>desert?34*sin(t/82)-18*sin(t/43)+7*sin(t/27):night?22*sin(t/46)-11*sin(t/22)+4*sin(t/13):18*sin(t/54)+9*sin(t/29)-9*sin(t/18),path=t=>{if(sprint||t<=380)return 0;let d=t-380,f=min(1,d/60);return f*f*(3-2*f)*bends(d)},slope=t=>(path(t+.1)-path(t-.1))*5;
// Lateral clearances in metres, sampled once and shared by physics and scenery.
const margins=[new Float32Array(L+1),new Float32Array(L+1)];
for(let side of [-1,1]){
 let a=margins[side>0?1:0],extra=new Float32Array(L+1);
 if(level!==3){
 for(let i=0;i<=L;i++){
 let angle=circuit?course.bend(i,17):Math.atan(slope(i+12))-Math.atan(slope(i-12));
 let intensity=min(1,max(0,-side*angle*(circuit?3.9:1.55)));
 if(!intensity)continue;
 for(let u=-33;u<=47;u++){
 let j=circuit?(i+u+L)%L:i+u;if(j<0||j>L)continue;
 let k=max(0,abs(u-7)-9)/31;extra[j]=max(extra[j],intensity*(1-k*k*(3-2*k)))
 }
 }}
 for(let i=0;i<=L;i++)a[i]=level===3?1.55:(circuit?3.65:4.5)+extra[i]*(circuit?9:5.5);
 if(circuit)a[L]=a[0]
}
const weatherNames=['Quruq','Yomg‘ir','Jala','O‘zgaruvchan'],tyres=['SLICK','INTER','WET'];
let weather=0,laps=circuit?3:1,lap=1,compound=-1,wear=100,heat=78,petrol=100,water=0,skyMode=0,tyreNow=0;
let pitSide=level===5?-1:1,pitCenter=0,pitLimit=[80,60,60][level-4],pitClock=0,service=0,serviceLen=0,serviceTyre=0,stopped=false,stops=0,called=false,penalized=false,fine=0,success=0,pitActive=false;
const pitOffset=width+9.7,crew=[],spares=[],pitRed=new T.MeshBasicMaterial({color:0xff2626});
let pitRig,road12,spareBike;
if(circuit){
 let best=Infinity;
 for(let c=145;c<L-130;c+=5){
 let score=0;
 for(let d=-108;d<=108;d+=6)score+=abs(course.bend(c+d,9))*(abs(d)<55?4:1);
 score+=.14*c/L;
 if(score<best){best=score;pitCenter=c}
 }
 for(let z=pitCenter-112;z<=pitCenter+112;z++)margins[pitSide>0?1:0][z]=3.65;
}
function lane12(z){return circuit&&abs(z-pitCenter)<106}
function weatherAt12(n){return weather===3?[0,1,2,1,0][n-1]:weather}
function choice12(){return water<.22?0:water<.68?1:2}
function nextTyre(){return compound<0?choice12():compound}
function init12(){
 lap=1;skyMode=weatherAt12(1);water=[0,.46,.94][skyMode];tyreNow=nextTyre();wear=petrol=100;heat=[81,66,53][tyreNow];
 pitActive=called=penalized=stopped=false;service=pitClock=stops=fine=success=0;
 $('pit12').innerHTML='';
}

function clearance(t,s){
 let a=margins[s>0?1:0],f=circuit?(t%L+L)%L:max(0,min(L,t)),i=Math.floor(f);
 return a[i]+(a[min(i+1,L)]-a[i])*(f-i)
}
function boundary(t,s){return width+clearance(t,s)}

const V=T.Vector3,dir=new V(sprint?-.85:.31,sprint?.82:.247,-1).normalize();
scene.fog=new T.FogExp2(sprint?0xaccce6:night?0x443e78:desert?0xffba87:0xffd1c1,.006);
scene.add(new T.HemisphereLight(night?0x94aaff:0xfff0ff,night?0x9466be:0x9db2ed,night?.98:1.12));
let sun=new T.DirectionalLight(night?0x91ccff:0xffdfae,night?1.2:2.3);scene.add(sun,sun.target);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:155});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.055;sun.shadow.bias=-.0004;sun.shadow.mapSize.set(1024,1024);
let grid=Array.from({length:65536},rand)
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);let q=(u,v)=>grid[((i+u)&255)+256*((j+v)&255)];return (1-b)*(q(0,0)*(1-a)+a*q(1,0))+b*(q(0,1)*(1-a)+a*q(1,1))}
let hdr=new Uint16Array(1024*512*4),high=new T.Color(sprint?0x398ad9:night?0x090e36:desert?0x2479bc:0x34559b),low=new T.Color(sprint?0xc6e1fe:night?0xcc509d:desert?0xffd293:0xff9779),tint=new T.Color;
for(let j=0,n=0;j<512;j++)for(let i=0;i<1024;i++){
let a=(i/1024-.5)*2*PI,b=(j/512-.5)*PI,h=sin(b),x=cos(a)*cos(b),z=sin(a)*cos(b),d=Math.hypot(x-dir.x,h-dir.y,z-dir.z);
let m=1/(.14+max(0,h)),cloud=max(0,noise(x*m*3,z*m*3)+.34*noise(x*m*11,z*m*11)-.78)*max(0,h)*1.4;
tint.copy(low).lerp(high,min(1,max(0,h)*1.69));let glow=(d<.037?5:0)+2*Math.exp(-9*d)+(night&&rand()<.0015?2:0);
for(let v of [tint.r+cloud+glow*(night?.24:1),tint.g+cloud+glow*.64,tint.b+cloud+glow*(night?1:.26),1])hdr[n++]=T.DataUtils.toHalfFloat(v)}
let sky=new T.DataTexture(hdr,1024,512,T.RGBAFormat,T.HalfFloatType);sky.mapping=T.EquirectangularReflectionMapping;sky.magFilter=sky.minFilter=T.LinearFilter;sky.needsUpdate=true;scene.background=scene.environment=sky;
let mountains=new T.Group;scene.add(mountains)
function surface(v,c,idx,mat,parent){let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,mat,parent)}
if(!night&&!sprint){
for(let side of [-1,1])for(let k=0;k<2;k++){
let v=[],c=[],idx=[];for(let j=0;j<=16;j++)for(let i=0;i<=420;i++){
let z=i*10-700,f=j/16,peak=(55+noise(z/130,side+5*k)*106+20*sin(z*.049+side)+rand()*11)*(desert?.55:1),y=f*peak-10+6*sin(z*.14+j*.5);
v.push(side*(83+100*k+f*110+noise(z*.02,j*.1)*45),y,-z);let color=new T.Color(desert?0xc67953:f>.72+rand()*.2?0xfff3ef:0x797fa1);c.push(color.r,color.g,color.b);let n=v.length/3-1;if(i*j)idx.push(n-422,n-421,n,n-422,n,n-1)}
surface(v,c,idx,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),mountains)}
for(let k of [-1,1]){
let v=[],c=[],idx=[];for(let j=0;j<=24;j++)for(let i=0;i<=400;i++){
let f=j/24,u=i-200,h=(490+360*noise(i/16,k)+140*cos(i*.55)+rand()*70)*(desert?.55:1);
v.push(u*27,h*f-75+rand()*38,-k*(k===1?L+1100:1600)-k*f*700+150*sin(.31*u+j*.05));let col=new T.Color(desert?0xda9064:f>.69+rand()*.18?0xffe3da:0x8d8baf).lerp(scene.fog.color,Math.max(.18,1.-f));c.push(col.r,col.g,col.b);let n=v.length/3-1;if(i*j)idx.push(n-402,n-401,n,n-402,n,n-1)}
surface(v,c,idx,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,fog:false}),mountains)}}
let field=new Float32Array(512*512),albedo=[],rough=[],norm=[];
for(let i=0;i<field.length;i++){let x=i%512,y=i>>9;let track=abs((x+18)%128-64)<10;
field[i]=noise(x/16,y/16)*.5+noise(x/4,y/4)*.18+rand()*.14-(track&&((y+abs((x+18)%128-64)*.6)%10)<5?.18:0);
let f=field[i],wet=noise(x/64,y/64)*.7+noise(x/16,y/16)*.3;
let val=(.53+f*.57-(track?.095:0))*(.86+wet*.23);if((night||desert)&&(x<10||x>501)&&x>3&&x<508)albedo.push(1,1,1,1);else albedo.push(val,val,val,1);rough.push(1,min(1,max(.08,(wet-.19)*1.48)),1,1)}
for(let i=0;i<field.length;i++){let n=new V(field[i]-field[(i+1)%field.length],field[i]-field[(i+512)%field.length],.56).normalize();norm.push(.5+n.x*.5,.5+n.y*.5,.5+n.z*.5,1)}
function data(a){let tex=new T.DataTexture(Uint8Array.from(a,v=>min(255,v*255)),512,512);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.needsUpdate=true;return tex}
let normalMap=data(norm),roughnessMap=data(rough),map=data(albedo),mirror=new T.WebGLRenderTarget(512,256),refcam=cam.clone(),matrix=new T.Matrix4(),ground=[];
if(!circuit)for(let row of [[-width,width],[-130,-50,-25,-20,-width-.5,-width],[width,width+.5,20,25,50,130]]){
let v=[],c=[],idx=[],uv=[],m=row.length,road=m===2;
for(let t=-35;t<=L+60;t++)row.forEach((x,i)=>{let a=abs(x),y=a<=width?0:a<=20?-.09:(a-20)*noise(t*.045,x)*.26;
v.push(path(t)+x,y,-t);uv.push(road?i:x/11,t/11);let color=new T.Color(sprint?(road?0x414755:0x518d64):road?night?0x484357:desert?0x907669:0xc4d2e6:night?0x373851:desert?0xffad6b:0xffffff);c.push(color.r,color.g,color.b);let n=v.length/3-1;if(i&&t>-35)idx.push(n-m-1,n-m,n,n-m-1,n,n-1)})
let mat=new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(sprint?.12:.46,sprint?.12:.46),roughness:road?(night?.42:.95):1,vertexColors:true,envMapIntensity:.36});
mat.onBeforeCompile=s=>{
s.uniforms.reflectMap={value:mirror.texture};s.uniforms.projMirror={value:matrix};s.uniforms.source={value:dir};
s.vertexShader='uniform mat4 projMirror; varying vec4 projected;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nprojected=projMirror*modelMatrix*vec4(transformed,1.);');
s.fragmentShader='uniform sampler2D reflectMap;uniform vec3 source;varying vec4 projected;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
vec2 st=projected.xy/projected.w*.5+.5+normal.xy*.005;
float weight=(1.-smoothstep(.08,.7,roughnessFactor))*${road?(sprint?'0.06':night?'0.59':desert?'0.095':'0.27'):'0.0'};
outgoingLight=mix(outgoingLight,texture2D(reflectMap,clamp(st,.001,.999)).rgb,weight);
vec3 lightV=mat3(viewMatrix)*source;
float through=pow(max(0.,dot(normalize(vViewPosition),-normalize(lightV+normal*.19))),4.);
outgoingLight+=diffuseColor.rgb*vec3(1.,.59,.32)*through*${night||sprint?'0.0':desert?'0.09':'0.37'}*(1.-abs(dot(normal,lightV)));
if(${road&&(night||desert)?"true":"false"}){float edge=min(vMapUv.x,1.-vMapUv.x);outgoingLight+= (1.-smoothstep(.007,.011,abs(edge-.023)))*${night?"mix(vec3(.04,.84,1.),vec3(1.,.04,.41),step(.5,vMapUv.x))":"vec3(.74,.58,.31)"};}
#include <opaque_fragment>`)}
mat.customProgramCacheKey=()=>String(road);
let o=surface(v,c,idx,mat);o.receiveShadow=true;o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ground.push(o)}
let sets={},dummy=new T.Object3D;
function inst(type,color,x,y,z,w,h,d){let key=type+'-'+color+'-'+Math.floor(x/140)+'-'+Math.floor(z/140);let a=sets[key]??={type,color,list:[]};dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();a.list.push(dummy.matrix.clone())}
if(level!==3){
for(let s of [-1,1]){
 const start=circuit?0:-25,end=circuit?L:L+30;
 let verts=[],cols=[],ids=[],uvs=[];
 let baseCol=new T.Color(circuit?0x636974:night?0x3c3752:desert?0xbc865d:0x98a9bd);
 let stripe=new T.Color(level===5?0xf6be32:night?s>0?0xff3099:0x00faff:0x078d83);
 let edgeCol=new T.Color(0xf6fcff),dark=new T.Color(0x303848);
 const rows=[];
 for(let i=start;i<=end;i++){
 let w=boundary(i,s),k=w-width,outer=max(0,min(1,(k-4)/5));
 let A=circuit?course.at(i):{x:path(i),z:-i,h:0};
 let dx=cos(A.h)*s,dz=sin(A.h)*s;
 rows.push({w,A,dx,dz});
 let row=[[width-.025,.002,baseCol],[width+.97,.002,baseCol],[w-1.65,.002,baseCol],[w-1.63,.002,edgeCol],[w-1.49,.002,edgeCol],[w-1.48,.002,stripe],[w-.56,.002,stripe],[w-.55,.002,edgeCol],[w-.43,.002,edgeCol],[w-.42,.002,dark],[w+.18,.002,dark]];
 for(let j=0;j<row.length;j++){
 let [x,y,c]=row[j],n=verts.length/3;
 verts.push(A.x+dx*x,y,A.z+dz*x);uvs.push((x-width)/10,i/10);
 let shade=j<3?1-.11*outer:1;cols.push(c.r*shade,c.g*shade,c.b*shade);
 if(i>start&&j){let m=row.length;ids.push(n-m-1,n-m,n,n-m-1,n,n-1)}
 }}
 let apron=surface(verts,cols,ids,new T.MeshStandardMaterial({map,roughness:.95,vertexColors:true,side:T.DoubleSide}));
 apron.geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));apron.receiveShadow=true;ground.push(apron);
 function span(i,j,offset,y,w,h,color){
 let a=rows[i],b=rows[j],x=a.A.x+a.dx*(a.w+offset),z=a.A.z+a.dz*(a.w+offset),
 X=b.A.x+b.dx*(b.w+offset),Z=b.A.z+b.dz*(b.w+offset);
 dummy.rotation.y=Math.atan2(X-x,Z-z);
 inst(0,color,(x+X)/2,y,(z+Z)/2,w,h,Math.hypot(X-x,Z-z)+.1)
 }
 for(let i=0;i<rows.length-1;i+=2){
 let j=min(i+2,rows.length-1);
 if(circuit&&s===pitSide&&lane12(i)&&abs(i-pitCenter)>=54)continue;
 span(i,j,.2,.51,.4,1.02,i%36<18?0x303950:0xdce3e9);
 span(i,j,.2,1.073,.41,.11,accent)
 }
 dummy.rotation.y=0
}}

if(!sprint){
 for(let j=-15;j<L+10;j++){
 let k=path(j+1)-path(j),d=Math.hypot(k,1),cx=path(j)+.5*k;
 dummy.rotation.y=-Math.atan(k);
 if((j+24)%12<4)inst(0,night?0xd4edff:desert?0xffedc0:0x667387,cx,.013,-j-.5,.16,.021,d+.012);
 for(let side of [-1,1]){
 inst(0,night?(side>0?0xff4388:0x25ddff):0xfbfaff,cx+side*(width-.18),.014,-j-.5,.16,.02,d+.045);
 inst(0,(Math.floor(j/3)%2)?0xce2e39:0xf1f2f4,cx+side*.45+side*width,.017,-j-.5,.83/d,.032,d+.17)
 }
 }
 dummy.rotation.y=0
}

if(circuit){
scene.fog.density=.0039;
let grass=mesh(new T.PlaneGeometry(10000,10000,128,128),new T.MeshLambertMaterial({color:level===6?0x789844:0x579057}));grass.rotation.x=-PI/2;grass.position.y=-.15;grass.receiveShadow=true;
let v=[],c=[],idx=[],uv=[];
for(let i=0;i<=L;i++)for(let side of [-1,1]){
let p=course.at(i,side*width),n=v.length/3;v.push(p.x,0,p.z);c.push(.155,.175,.205);uv.push(side<0?0:1,i/12);
if(i&&side===1)idx.push(n-3,n-2,n,n-3,n,n-1)}
let road=surface(v,c,idx,new T.MeshStandardMaterial({map,normalMap,roughnessMap,vertexColors:true,roughness:.92,envMapIntensity:.32,side:T.DoubleSide}));road.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));road.receiveShadow=true;ground.push(road);
road12=road;
for(let u=-106;u<106;u++){
 let z=pitCenter+u+.5,q=abs(u);
 block(z,pitSide*(width+9),.001,11,.026,1.19,0x4a5564);
 block(z,pitSide*(width+14.2),.52,.34,1.09,1.21,0x182636);
 block(z,pitSide*(width+14.2),1.09,.36,.12,1.21,0xffbd27);
 block(z,pitSide*(width+4.05),.024,.17,.026,1.19,0xffbf26);
 if(q>53&&q<104){
 let shift=(104-q)/51;
 block(z,pitSide*(width+9.7*shift),.022,.29,.029,1.21,0xffc225);
 }else if(q<54&&u%6<3)block(z,pitSide*pitOffset,.032,.151,.02,1.13,0xeeeeee)
 if(u===-54||u===53)block(z,pitSide*(width+9),.038,10.2,.019,.58,0xfbfaff);
}
function block(t,x,y,w,h,d,color,type=0){let p=course.at(t,x);dummy.rotation.y=-p.h;inst(type,color,p.x,y,p.z,w,h,d)}
for(let s of [-1,1]){
for(let i=0;i<L;i+=3){
let d=min(3,L-i),t=i+d/2;
block(t,s*(width-.19),.014,.19,.026,d+.14,level===5&&s<0?0xffc328:0xffffff);
block(t,s*(width+.49),.01,1.02,.06,d+.34,level===5?0x495364:i%6?0xe82336:0xffffff);
let b=boundary(t,s)+.2;
 if(!(s===pitSide&&abs(t-pitCenter)<135)){
  for(let n=0;n<3;n++)block(t,s*b,1.65+n*.88,.038,.031,d+.09,0x465060);
  if(i%24===0){
   block(t,s*(b+1),5.4,.16,10.8,.16,0x323c4c);
   block(t,s*(b+.18),10.72,1.9,.14,.19,0x293143);
   block(t,s*(b-.74),10.51,.49,.39,2.36,0xeaf7ff)
  }
 }
if(!(s===pitSide&&abs(t-pitCenter)<135)&&i%12===0){block(t,s*b,2,.09,3.9,.09,0x293044);if(level!==5&&i%36===0){let h=5+rand()*7;block(t,s*(b+6+rand()*4),h*.46,2.8,h,2.8,0x214e40,1)}}
if(level===5&&i%12===0)block(t,0,.012,.14,.02,4,0xffffff)
}
for(let t=-57;t<=90;t+=3){
if((level===5&&s<0)||(s===pitSide&&lane12(t)))continue;
for(let j=0;j<7;j++){
let a=boundary(t,s)+1.4+j*1.1,h=1.7+j*.76;
block(t,s*a,h/2,1.18,h,3.4,0x4d5972);
for(let q=-1;q<=1;q++){
 let shirt=[0xf94745,0xffbf39,0x3388dc,0xeeeeff,0x273550][Math.floor(rand()*5)],offset=t+q;
 block(offset,s*a,h+.43,.48,.8,.47,shirt);
 block(offset,s*a,h+.98,.29,.32,.29,q===0?0xa86442:0xe7ae81);
 block(offset,s*a,h+1.16,.33,.09,.33,0x172435);
 if((q+j)%4===0)block(offset+.28,s*a,h+.85,.14,.76,.14,shirt)
 }}
block(t,s*(boundary(t,s)+4.4),8.3,9,.28,3.6,0x24304a);block(t,s*(boundary(t,s)+.3),8.34,.27,.47,3.6,accent);
if(t%12===0)block(t,s*(boundary(t,s)+8.4),4,.25,8,.25,0x25354a)
}}
for(let i=0;i<32;i++)for(let j=0;j<3;j++)block(j*.52,(i-15.5)*width/16,.035,width/16,.025,.52,(i+j)%2?0xffffff:0x141626);
dummy.rotation.y=0;
}
else if(sprint){
for(let side of [-1,1]){
for(let z=-15;z<1040;z+=3){
inst(0,z%2?0xe32832:0xffffff,side*8.16,.017,-z,.66,.032,3.01)
inst(0,0xfafaff,side*7.73,.02,-z,.15,.034,3.01)
inst(0,0x334055,side*10.31,.5,-z,.52,1,3.01)
inst(0,z%2?0x00cef3:0xf5f8fc,side*10.31,1.06,-z,.54,.13,3.01)
if(z%12===0){inst(0,0xe5ecff,side*3.6,.017,-z,.13,.03,4);inst(0,0x283349,side*10.95,2,-z,.11,4,.12)}
if(z%60===0){inst(0,0x293349,side*11.5,6,-z,.22,12,.22);inst(0,0xf7ffff,side*11.5,12,-z,.9,.77,4.5)}
}
for(let center of [20,80,140,450,510,570,870,930,990]){
for(let row=0;row<8;row++){
let x=side*(12.5+row*1.17),h=1.65+row*.78;
inst(0,0x46576d,x,h/2,-center,1.19,h,57)
for(let j=-28;j<=28;j+=.89){
if(rand()<.12)continue;
let color=[0xff4934,0xffc738,0x1faaff,0xeaeaf6,0x14254a,0x9b47d8][Math.floor(rand()*6)],z=j-center;
inst(0,color,x,h+.47,z,.45,.87,.54)
inst(3,rand()<.5?0xf1b07e:0x915c4a,x,h+1.05,z,.33,.34,.34)
if(rand()<.32)inst(0,color,x-side*.15,h+1.05,z+.3,.13,.87,.14)
}}
inst(0,0x222f46,side*17,9.45,-center,12,.38,58)
inst(0,0x11c2ef,side*11.05,9.46,-center,.25,.48,58)
for(let j=-27;j<=27;j+=9)inst(0,0xb8ccde,side*21.2,4.7,j-center,.27,9.4,.27)
}}
}
else for(let t=-15;t<L+40;t+=2)for(let s of [-1,1]){
let gap=boundary(t,s)+9+rand()**2*32,h=4+rand()*13,x=path(t)+gap*s,y=-1+(gap-16)*.09;
if(night){if(t%8===1){let tower=9+rand()*40;inst(0,0x151931,x,tower/2,-t,8,tower,8);for(let j=2;j<tower;j+=3)for(let k=-1;k<=1;k++)if(rand()<.69)inst(0,rand()<.34?0xffb654:s>0?0xff419d:0x41deff,x+2.4*k,j,-t+4.05,1.32,1.24,.09);inst(0,0x151931,path(t)+s*(boundary(t,s)+.5),3,-t,.18,6,.18);inst(0,s>0?0xff419d:0x41deff,path(t)+s*(boundary(t,s)+.5),5,-t,.22,2,.22)}}
else if(desert){if(rand()<.46){inst(2,0xb05432,x,y,-t,5,h*.49,5);inst(2,0xd67949,x+2,y,-t,4,h*.31,4)}}
else{
inst(0,0x483c54,x,y+1,-t,.34,8,.34);
for(let j=0;j<4;j++){let w=h*(.215-j*.032);inst(1,0x183348,x,y+h*(.34+j*.175),-t,w,.43*h,w);inst(1,0xc5d8ed,x,y+h*(.393+j*.175),-t,w*.93,.39*h,w*.93)}
}
if(t%12===1){x=path(t)+(boundary(t,s)+.2)*s;inst(0,0x151931,x,.65,-t,.12,1.35,.12);inst(0,night?0x77ffff:0xff4725,x,1.26,-t,.15,.48,.15)}
if(false){for(let u=0;u<2;u++)inst(0,night?s>0?0xff41ab:0x41eaff:0xffedb0,path(t+u)+s*(width-.2),.015,-t-u,.18,.025,1.04)}}
const chunks16=[];for(let {type,color,list} of Object.values(sets))for(let i=0;i<list.length;i+=180){let a=list.slice(i,i+180),o=new T.InstancedMesh(type===3?new T.IcosahedronGeometry(.58,0):type===2?new T.DodecahedronGeometry(.85):type?new T.ConeGeometry(1,1,7):new T.BoxGeometry,night&&color!==0x151931?new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(2.1)}):new T.MeshLambertMaterial({color}),a.length);a.forEach((m,j)=>o.setMatrixAt(j,m));o.castShadow=!night;o.receiveShadow=true;scene.add(o);o.computeBoundingSphere();chunks16.push(o)}
let lanternPositions=[];
if(night){
function finish(kind){
let rgb=[],rs=[],nm=[],height=[];
for(let i=0;i<65536;i++){
let x=i%256,y=i>>8,n=noise(x/16,y/16),grain=sin(x*.69+6*noise(x*.022,y*.008)+n*2)*.09+rand()*.12,patch=noise(x/4,y/4)*.36+n*.7;
let base=kind===0?0x884724:kind===1?patch>.62?0x50652c:0x84837d:patch>.74?0xad7646:0xd52610;
let color=new T.Color(base).multiplyScalar(.62+.48*n+(kind===1?rand()*.24:grain));rgb.push(color.r,color.g,color.b,1);height.push(kind===1?patch:grain*.42+(patch>.74?.1:0));rs.push(1,kind===2?.38+patch*.44:.87,1,1)}
for(let i=0;i<65536;i++){let n=new V(height[i]-height[(i+1)%65536],height[i]-height[(i+256)%65536],.43).normalize();nm.push(.5+n.x*.5,.5+n.y*.5,.5+n.z*.5,1)}
function texture(a){let t=data(a);t.image.width=t.image.height=256;return t}
return new T.MeshStandardMaterial({map:texture(rgb),roughnessMap:texture(rs),normalMap:texture(nm),roughness:1,envMapIntensity:.52})}
let mats=[finish(0),finish(1),finish(2),new T.MeshBasicMaterial({color:new T.Color(3.8,1.24,.18)}),new T.MeshStandardMaterial({color:0x160f20})],parts=[];
function part(m,x,y,w,h,d){parts.push({m,x,y,w,h,d})}
for(let s of [-1,1]){
part(1,(width+1.6)*s,.5,1.25,1,1.3);part(2,(width+1.6)*s,3.75,.62,6,.65);part(0,(width+1.6)*s,6.2,1.2,.5,1);
part(0,(width+.28)*s,5.4,.07,1.3,.07);part(3,(width+.28)*s,4.65,.62,.99,.62);
for(let y of [4.12,4.65,5.18])part(4,(width+.28)*s,y,.72,.09,.72)}
part(0,0,5.92,2*width+5.7,.26,.6);part(2,0,6.8,2*width+6.8,.55,.84);part(4,0,7.16,2*width+7.2,.22,1.13);part(2,0,6.26,.6,.72,.62)
for(let m=0;m<mats.length;m++){
let batch=parts.filter(p=>p.m===m),stamps=[];
for(let z=14;z<L+120;z+=sprint?100:36){
if(Math.abs(z-500*Math.round(z/500))<9)continue;
for(let p of batch){dummy.position.set(path(z)+p.x+(p.x?Math.sign(p.x)*clearance(z,p.x):0),p.y,-z);dummy.scale.set(p.w+(p.x?0:2*max(clearance(z,1),clearance(z,-1))),p.h,p.d);dummy.updateMatrix();stamps.push(dummy.matrix.clone());if(m===3)lanternPositions.push(dummy.position.clone())}}
let o=new T.InstancedMesh(new T.BoxGeometry,mats[m],stamps.length);stamps.forEach((mat,i)=>o.setMatrixAt(i,mat));o.castShadow=m!==3;o.receiveShadow=true;scene.add(o)}
}
let car=new T.Group;scene.add(car);
const roster=['Crossover','Pickup','Supercar','F1','NASCAR','MotoGP'],fleet=[],signals=[];
let selected=circuit?level-1:sprint?3:level;
const limits=[48,46,67,87,78,83],accels=[12,11,17,23,16,22],maxBoost=[75,72,91,102,94,99];
let lime=0xbafa09,black=0x101524;
function box(x,y,z,w,h,d,color,p=body){let o=mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color,shininess:60}),p);o.position.set(x,y,z);return o}
let lights=[],body,pilot;
const wheels=[],materials=new Map,wheelPairs=[],coatings=[];
const blenderMeshes={};
for(let [name,[vs,idx]] of Object.entries(wheelGeometry)){
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(vs.map(x=>x*.0001),3));geo.setIndex(idx);geo.computeVertexNormals();blenderMeshes[name]=geo
}
function finish7(c,m=.38,r=.26){
 if(c?.isMaterial)return c;
 let key=[c,m,r].join('/');
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,envMapIntensity:1.09,side:T.DoubleSide}));
 return materials.get(key)
}
let rubber=finish7(0x19191e,.05,.76),carbon=finish7(0x10141c,.28,.4),steel=finish7(0xb8c3ce,.82,.22),rim=finish7(0x535967,.72,.28),window7=finish7(0x132031,.64,.105),red=finish7(0xa5040b,.42,.18);
let led=new T.MeshStandardMaterial({color:0xff1010,emissive:0xff1003,emissiveIntensity:1.55}),white=new T.MeshStandardMaterial({color:0xf4ffff,emissive:0xd6faff,emissiveIntensity:1.8});
for(let kind of circuit?[selected]:sprint?[0,1,2,3,4,5]:[level]){
let car=body=new T.Group;fleet[kind]=car;
let paint=finish7([0xc2f320,0xff5317,0x8027ec,0xec1023,0x1157d4,0x0c51ce][kind],.46,.2),gold=0xffbc17;
const bike=kind===5,stock=kind===4,formula=kind===3,low=kind===2,truck=kind===1;
function put(g,c,x=0,y=0,z=0,p=car){let o=mesh(g,finish7(c),p);o.position.set(x,y,z);return o}
function slab(x,y,z,w,h,d,c,p=car){
 let g=new T.BoxGeometry(w,h,d,4,4,4),a=g.attributes.position,b=min(.045,w*.22,h*.22,d*.22),l=new V(w/2-b,h/2-b,d/2-b),u=l.clone().negate(),v=new V,q=new V;
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.copy(v).clamp(u,l);v.sub(q).setLength(b).add(q);a.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return put(g,c,x,y,z,p)
}
function pipe(a,b,r,c,p=car){let A=new V(...a),B=new V(...b),D=B.clone().sub(A),o=put(new T.CylinderGeometry(r,r,D.length(),10),c,0,0,0,p);o.position.lerpVectors(A,B,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),D.normalize());return o}
function arc(nodes,r,c){return put(new T.TubeGeometry(new T.CatmullRomCurve3(nodes.map(n=>new V(...n))),max(12,nodes.length*4),r,8,false),c)}
function oval(x,y,z,w,h,d,c){let o=put(new T.SphereGeometry(1,24,16),c,x,y,z);o.scale.set(w,h,d);return o}
function shell(rows,c,power=.37){
 let v=[],idx=[],N=64;
 const pow=x=>Math.sign(x)*abs(x)**power;
 rows.forEach(([y,w,a,b,dx=0],j)=>{for(let i=0;i<N;i++){
 let th=i*2*PI/N,n=j*N+i,h=j*N+(i+1)%N;
 v.push(dx+w*pow(cos(th)),y,(a+b)/2+(b-a)*.5*pow(sin(th)));
 if(j)idx.push(n-N,n,h,h,h-N,n-N)
 }});
 let n=v.length/3-N;for(let i=1;i<N-1;i++)idx.push(n,n+i+1,n+i,0,i,i+1);
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return put(g,c)
}
function mark(str,x,y,z,w,h,fg,bg,side=0){
 let cv=document.createElement('canvas');cv.width=512;cv.height=160;let ctx=cv.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,512,160)}
 ctx.textAlign='center';ctx.fillStyle=fg;ctx.font='italic 1000 153px Arial';ctx.fillText(str,252,134,481);
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let o=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);o.rotation.y=side*PI/2;return o
}
function tail(x,y,z,w,h){let o=slab(x,y,z,w,h,.032,led);lights.push(o);return o}
function exhaust(x,y,z,r){put(new T.TorusGeometry(r,r*.135,8,28),steel,x,y,z);put(new T.CircleGeometry(r,28),carbon,x,y,z-.008)}
function wheel(x,z,r,w){
 let pivot=new T.Group,hub=new T.Group;car.add(pivot);pivot.position.set(x,r,z);pivot.add(hub);wheels.push({kind,pivot,hub,r,front:z<0});
 let profile=[[.54,-.43],[.76,-.505],[.92,-.49],[.986,-.415],[1,-.31],[1,.31],[.986,.415],[.92,.49],[.76,.505],[.54,.43],[.54,-.43]];
 if(bike)profile=[[.59,-.38],[.78,-.49],[.91,-.39],[.98,-.2],[1,0],[.98,.2],[.91,.39],[.78,.49],[.59,.38],[.59,-.38]];
 put(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*r,b*w)),48),rubber,0,0,0,hub).rotation.z=PI/2;
 let sides=bike?[-1,1]:[Math.sign(x)];
 for(let s of sides){
 let face=s*w*(bike?.29:.46),R=r*(truck?.54:.61);
 function circle(x,rad,t,c){put(new T.TorusGeometry(rad,t,6,36),c,x,0,0,hub).rotation.y=PI/2}
 function disc(x,rad,t,c){put(new T.CylinderGeometry(rad,rad,t,36),c,x,0,0,hub).rotation.z=PI/2}
 if(formula||stock){
 circle(s*w*.505,r*.79,.006,gold);
 let cv=document.createElement('canvas');cv.width=cv.height=256;let g=cv.getContext('2d');g.translate(128,128);g.textAlign='center';g.fillStyle='#fcd345';g.font='italic 900 18px Arial';
 for(let label of ['HISOR','RACING']){g.rotate(-.35);for(let char of label){g.fillText(char,0,-102);g.rotate(.14)}g.rotate(PI+.35-label.length*.14)}
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 let logo=put(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),s*w*.516,0,0,hub);logo.rotation.y=s*PI/2;
}
let first=hub.children.length;
 if(!bike)disc(face*.54,R,.052,carbon);
 disc(face*.74,R*.79,.02,rim);circle(face,R,.016,steel);circle(face*.94,R*.92,.012,carbon);

 disc(face*1.06,R*.26,.04,steel);disc(face*1.13,R*.14,.045,formula?red:carbon);
 for(let i=0;i<10;i++){let a=i*PI/5;
 let o=put(new T.BoxGeometry(.028,R*.78,.023),i%2?rim:steel,face,R*.56*cos(a),R*.56*sin(a),hub);o.rotation.x=a+.12}

let classic=new T.Group,forged=new T.Group;
for(let o of hub.children.slice(first))classic.add(o);
hub.add(classic,forged);wheelPairs.push([classic,forged]);
for(let [name,g] of Object.entries(blenderMeshes)){
 let color={barrel:carbon,lip:steel,rotor:rim,holes:rubber,spoke:finish7(0xb0b3b9,.74,.24),lock:formula?red:finish7(0xd89936,.69,.27)}[name];
 put(g,color,0,0,0,forged)
}
forged.position.x=face;forged.rotation.y=s*PI/2;forged.scale.setScalar(R);
 if(!bike)slab(face*.86,.01,-R*.64,.037,R*.86,R*.26,red,pivot)
 }
 if(!formula&&!bike&&!stock)for(let f of [-.27,0,.27])put(new T.TorusGeometry(r*.999,.006,5,44),carbon,f*w,0,0,hub).rotation.y=PI/2;
 if(truck||kind===0){let tread=new T.InstancedMesh(new T.BoxGeometry(w*.88,.014,.04),rubber,44),d=new T.Object3D;for(let i=0;i<44;i++){let a=i*PI/22;d.position.set(0,r*cos(a),r*sin(a));d.rotation.set(a,.18*(i%2?1:-1),0);d.updateMatrix();tread.setMatrixAt(i,d.matrix)}hub.add(tread)}
}
if(formula){
slab(0,.105,.12,1.63,.086,3.52,carbon);
shell([[.14,.31,-2.57,1.91],[.3,.39,-2.46,1.75],[.55,.35,-1.35,1.45],[.68,.304,-.98,1.09],[.714,.26,-.93,.82]],paint,.59);
shell([[.57,.287,-.12,1.68],[.76,.207,-.1,1.23],[.98,.155,.01,.57],[1.05,.108,.06,.29]],paint,.69);
oval(0,.944,.052,.118,.084,.059,carbon);
oval(0,.697,-.495,.278,.071,.457,carbon);
oval(0,.819,-.372,.184,.195,.193,gold);oval(0,.843,-.473,.184,.08,.142,window7);
arc([[-.29,.69,-.1],[-.276,.927,-.55],[0,.924,-.889],[.276,.927,-.55],[.29,.69,-.1]],.027,carbon);
pipe([0,.92,-.89],[0,.617,-.95],.024,carbon);
for(let s of [-1,1]){
for(let z of [-1.68,1.68]){
 wheel(s*.833,z,.363,z<0?.322:.397);
 for(let y of [.22,.455])for(let j of [-1,1])pipe([s*.249,y+.026,z+j*.395],[s*.79,y,z],.022,carbon);
 pipe([s*.27,.56,z+.16],[s*.71,.18,z],.026,rim)}
shell([[.147,.23,-.62,1.29,s*.48],[.29,.286,-.77,1.21,s*.477],[.48,.275,-.86,.66,s*.491],[.573,.235,-.845,.21,s*.49],[.593,.16,-.8,-.04,s*.48]],paint,.62);
mark('APEX',s*.786,.357,-.197,.56,.134,'white',null,s).rotation.z=-.03;
 mark('16',s*.973,.207,-2.39,.22,.138,'white',null,s);
 mark('16',s*.633,.92,2.04,.26,.152,'white',null,s);
 for(let j=0;j<4;j++)slab(s*.475,.565,-.02+j*.093,.233,.017,.044,carbon).rotation.y=-s*.24;
 slab(s*.793,.15,.07,.06,.074,1.46,paint);
 for(let j=0;j<3;j++)slab(s*.929,.103+j*.051,-2.36,.036,.027,.442,carbon);
 arc([[s*.09,.329,-2.42],[s*.145,.443,-1.97],[s*.257,.565,-1.36],[s*.264,.68,-.93]],.014,carbon);
oval(s*.527,.449,-.805,.204,.081,.078,carbon);
pipe([s*.3,.63,-.84],[s*.61,.723,-.77],.016,carbon);slab(s*.624,.744,-.759,.18,.079,.11,paint);
slab(s*.612,.897,2.035,.036,.426,.49,paint).rotation.x=.17;
slab(s*.951,.198,-2.39,.034,.243,.564,paint);
arc([[s*.175,.23,1.86],[s*.2,.735,1.997],[s*.19,.894,1.924]],.032,carbon);
tail(s*.605,.832,2.285,.027,.148);
}
for(let i=0;i<4;i++)slab(0,.09+i*.049,-2.597+i*.119,1.895,.037,.155,i===3?paint:carbon).rotation.x=.18;
slab(0,.864,2.003,1.22,.085,.388,carbon).rotation.x=.21;
slab(0,1.005,2.117,1.23,.177,.164,carbon).rotation.x=.26;
slab(0,1.093,2.158,1.228,.029,.111,paint);
mark('A P E X',0,1.008,2.23,.92,.149,'white').rotation.x=.26;
exhaust(0,.518,1.986,.078);tail(0,.313,2.023,.113,.151);
for(let j=-4;j<=4;j++)slab(j*.139,.145,1.91,.018,.189,.57,carbon).rotation.x=-.17;
}else if(bike){
wheel(0,-.733,.307,.126);wheel(0,.739,.325,.215);
const pearl=finish7(0xf5f7ff,.22,.24),ink=finish7(0x111929,.1,.58),orange=finish7(0xff4021,.24,.23),aqua=finish7(0x00eaff,.28,.2),visor=finish7(0x11294d,.88,.064);
function limb(a,b,u,w,c){
 let A=new V(...a),B=new V(...b),D=B.clone().sub(A),o=put(new T.CylinderGeometry(w,u,D.length(),16),c);o.position.lerpVectors(A,B,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),D.normalize());return o
}
shell([[.137,.126,-.427,.14],[.209,.198,-.506,.163],[.491,.25,-.495,.122],[.675,.271,-.539,.032]],carbon);
shell([[.212,.184,-.492,.136],[.301,.235,-.478,.151],[.565,.271,-.518,-.031],[.703,.303,-.633,-.15],[.851,.316,-.898,-.243],[.945,.239,-.957,-.377],[.997,.168,-.799,-.46]],paint,.6);
oval(0,.99,-.639,.192,.197,.239,visor).rotation.x=.48;
oval(0,.788,-.221,.225,.189,.304,paint);
oval(0,.775,.162,.18,.057,.261,ink);
shell([[.669,.097,.258,.533],[.754,.151,.192,.733],[.86,.158,.332,.842],[.889,.128,.444,.823]],carbon);
shell([[.824,.163,.326,.829],[.866,.171,.324,.858],[.925,.134,.426,.854],[.941,.076,.493,.781]],paint);
tail(0,.86,.864,.192,.027);
for(let s of [-1,1]){
 limb([s*.086,.307,-.733],[s*.086,.91,-.514],.022,.031,gold);
 limb([s*.133,.326,.739],[s*.132,.486,.019],.037,.064,rim);
 pipe([s*.138,.339,.745],[s*.135,.531,.252],.024,carbon);
 pipe([s*.134,.333,.752],[s*.135,.282,.072],.009,steel);
 pipe([s*.142,.294,.072],[s*.142,.528,.227],.022,steel);
 pipe([s*.117,.881,-.53],[s*.341,.863,-.393],.021,carbon);
 slab(s*.287,.805,-.803,.213,.025,.137,carbon).rotation.z=-s*.19;
 slab(s*.361,.84,-.816,.02,.072,.131,orange);
 arc([[s*.192,.307,.123],[s*.259,.53,-.141],[s*.291,.709,-.475],[s*.261,.869,-.812]],.022,pearl);
 arc([[s*.163,.916,.538],[s*.158,.895,.699],[s*.106,.903,.841]],.014,aqua);
 slab(s*.114,.831,.722,.111,.019,.27,carbon).rotation.z=s*.19;
 pipe([s*.126,.356,.178],[s*.259,.356,.178],.018,steel);
 arc([[s*.113,.208,-.36],[s*.139,.184,-.024],[s*.184,.253,.38],[s*.207,.382,.529]],.026,steel);
}
limb([.209,.377,.521],[.21,.541,.846],.048,.064,carbon);
for(let i of [.08,.8,.98])pipe([.21,.377+.164*i,.521+.325*i],[.21,.386+.164*i,.539+.325*i],.065,steel);
exhaust(.21,.55,.875,.043);
for(let j=0;j<11;j++)slab(0,.362+j*.03,.19+j*.006,.095,.012,.092,j%2?gold:carbon);
for(let s of [-1,1]){
 limb([s*.12,.842,.217],[s*.238,.589,-.157],.115,.089,ink);
 limb([s*.224,.65,-.077],[s*.243,.574,-.157],.099,.088,paint);
 oval(s*.238,.581,-.147,.094,.1,.099,ink);
 oval(s*.318,.576,-.147,.022,.064,.069,orange);
 limb([s*.235,.572,-.144],[s*.198,.394,.201],.077,.054,ink);
 limb([s*.225,.527,-.055],[s*.197,.416,.168],.081,.063,pearl);
 limb([s*.218,.495,.012],[s*.208,.459,.083],.082,.076,orange);
 oval(s*.203,.389,.163,.064,.063,.143,carbon);
 oval(s*.203,.404,.242,.061,.052,.067,orange);
}
let startRider=car.children.length;
oval(0,.856,.187,.214,.133,.189,ink);
shell([[.848,.175,.011,.282],[.928,.178,-.16,.262],[1.044,.201,-.38,.101],[1.139,.211,-.402,-.049],[1.189,.162,-.352,-.115]],paint,.69);
oval(0,1.107,-.053,.155,.084,.267,ink).rotation.x=.54;
for(let s of [-1,1]){
 arc([[s*.15,.888,.252],[s*.163,.982,.153],[s*.178,1.135,-.121],[s*.154,1.165,-.257]],.023,pearl);
 oval(s*.197,1.101,-.237,.101,.091,.114,pearl);
 limb([s*.19,1.106,-.218],[s*.33,.861,-.098],.091,.065,paint);
 oval(s*.34,.874,-.108,.069,.077,.08,orange);
 limb([s*.33,.864,-.096],[s*.303,.878,-.422],.07,.048,ink);
 limb([s*.33,.864,-.145],[s*.31,.874,-.325],.073,.058,pearl);
 oval(s*.29,.876,-.428,.063,.055,.081,carbon);
 slab(s*.312,.91,-.41,.072,.032,.079,orange);
}
mark('27',0,1.119,.116,.176,.108,'#ffffff').rotation.x=.55;
oval(0,1.148,-.363,.11,.13,.111,ink);
oval(0,1.284,-.442,.164,.172,.191,pearl);
oval(0,1.269,-.509,.171,.102,.154,visor);
oval(0,1.201,-.542,.141,.065,.113,carbon);
oval(0,1.295,-.429,.149,.151,.184,orange);
for(let s of [-1,1]){
 arc([[s*.037,1.212,-.275],[s*.071,1.31,-.274],[s*.095,1.395,-.357],[s*.074,1.423,-.533]],.024,paint);
 oval(s*.16,1.277,-.454,.017,.031,.031,rim);
}
slab(0,1.365,-.282,.186,.023,.088,carbon).rotation.x=.15;
mark('27',0,1.302,-.236,.117,.072,'#151b2c');
pilot=new T.Group;pilot.position.set(0,.825,.19);
for(let child of car.children.slice(startRider)){child.position.sub(pilot.position);pilot.add(child)}
pilot.name='pilot12';car.add(pilot);
}else{
let rad=truck?.481:low?.349:stock?.356:.406,ax=truck?1.64:stock?1.49:1.416;
let W=truck?1.052:low?1.025:stock?.991:1.003,Z=truck?2.62:stock?2.41:low?2.25:2.17,Y=truck?1.163:stock?.944:low?.79:1.126,F=truck?-2.56:stock?-2.47:-2.25,B=truck?.405:low||stock?.13:.25;
shell([[B,W*.88,F+.183,Z-.169],[B+.073,W*.945,F+.061,Z-.06],[Y*.63,W*.982,F,Z],[Y*.816,W,F+.024,Z-.012],[Y*.945,W*.98,F+.218,Z-.103],[Y,W*.917,F+.424,Z-.255]],paint,.274);
let front=truck?-1.435:stock?-1.73:low?-1.572:-1.49,end=truck?.51:stock?1.836:low?1.526:2.036,rf=truck?-.864:low?-.58:-.694,re=truck?.387:stock?.837:low?.479:1.51,top=truck?1.908:stock?1.36:low?1.167:1.778;
shell([[Y-.044,W*.921,front,end],[Y+.04,W*.908,front+.078,end-.036],[top-.055,W*.774,rf-.059,re+.064],[top,W*.738,rf,re]],window7,.31);
shell([[top-.033,W*.797,rf-.058,re+.065],[top+.018,W*.775,rf-.028,re+.044],[top+.048,W*.63,rf+.065,re-.055]],stock?gold:paint,.32);
for(let s of [-1,1]){
for(let z of [-ax,ax]){
 wheel(s*(W-.043),z,rad,truck?.352:.306);
 let nodes=[];for(let i=0;i<=18;i++){let a=-.37+i*(PI+.74)/18;nodes.push([s*(W+.008),rad+sin(a)*(rad+.037),z+cos(a)*(rad+.037)])}
 arc(nodes,truck?.059:.034,truck||kind===0?carbon:paint)
}
slab(s*W,B+.057,0,.129,.115,ax*2-2*rad,carbon);
for(let [a,b] of [[front+.16,rf+.043],[end-.182,re-.041],...(!low?[[.015,.049]]:[])]){
pipe([s*W*.886,Y,a],[s*W*.752,top,b],a===.015?.047:.056,a===.015?carbon:paint)}
pipe([s*.877,Y+.037,-.963],[s*1.071,Y+.123,-.94],.032,carbon);
oval(s*1.109,Y+.15,-.937,.133,.061,.088,paint);
oval(s*1.108,Y+.149,-.872,.104,.046,.026,window7);
if(stock){
slab(s*(W+.012),.268,0,.021,.068,2.16,gold);
mark('A P E X',s*1.011,.712,-.766,.422,.095,'white',null,s);
for(let i=0;i<3;i++)slab(s*1.003,.611-i*.07,-.757,.018,.039,.27-i*.036,i===1?gold:carbon)
}else{
pipe([s*W*.99,B+.122,.013],[s*(W+.007),Y*.818,.014],.008,carbon);
pipe([s*(W+.007),Y*.818,.014],[s*W*.92,Y,.014],.008,carbon);
if(!low&&!truck)slab(s*W,Y*.863,.827,.043,.036,.179,carbon)
}
if(!stock)slab(s*W,Y*.863,-.28,.043,.036,.189,carbon);
slab(s*W*.675,Y*.689,F+.008,.455,.097,.098,window7);
slab(s*W*.671,Y*.706,F-.047,.408,.027,.023,white);
slab(s*W*.712,B+.099,F+.029,.353,.149,.083,carbon)
}
slab(0,B+.021,F+.051,W*1.91,.082,.235,carbon);
slab(0,B+.187,F+.018,.965,.224,.11,carbon);
for(let j=-7;j<=7;j++)slab(j*.064,B+.179,F-.043,.017,.186,.012,rim);
if(truck){
slab(0,1.156,1.507,1.943,.05,1.99,carbon);
for(let j=-6;j<=6;j++)slab(j*.132,1.195,1.506,.06,.035,1.921,rim);
for(let s of [-1,1]){
slab(s*.967,1.265,1.514,.176,.376,2.162,paint);
slab(s*.965,1.466,1.514,.18,.052,2.165,carbon);
slab(s*.938,1.053,2.612,.18,.569,.09,red);
for(let i=0;i<3;i++)tail(s*.938,.93+i*.131,2.669,.142,.076);
pipe([s*.801,1.455,1.245],[s*.802,1.941,.644],.055,carbon);
pipe([s*.802,1.452,.644],[s*.802,1.941,.644],.055,carbon);
exhaust(s*.69,.375,2.682,.07)
}
slab(0,1.935,.644,1.704,.112,.123,carbon);
for(let j=-3;j<=3;j++)slab(j*.18,1.945,.715,.125,.054,.025,white);
slab(0,1.124,2.543,1.724,.605,.184,paint);
slab(0,1.336,2.646,.389,.076,.029,carbon);
mark('D U N E',0,1.093,2.648,1.174,.191,'#181c21');
slab(0,.513,2.641,2.131,.227,.189,carbon);
mark('HR • 07',0,.516,2.746,.446,.123,'#121521','#fafaff')
}else if(stock){
for(let s of [-1,1]){
mark('47',s*1.01,.578,0,.947,.538,'#ffdc3e',null,s);
for(let j=0;j<3;j++){slab(s*(.809-j*.114),.702,2.408,.103,.161,.047,red).rotation.z=-s*.24;tail(s*(.809-j*.114),.703,2.44,.047,.112).rotation.z=-s*.24}
pipe([s*.511,.961,1.77],[s*.508,1.36,.888],.018,rim)
}
slab(0,1.002,2.211,1.924,.218,.051,carbon).rotation.x=.379;
slab(0,1.103,2.253,1.935,.026,.06,gold);
slab(0,.228,2.383,1.902,.184,.145,carbon);slab(0,.327,2.459,1.87,.046,.029,gold);
mark('V E L O C I T Y',0,.681,2.431,.918,.143,'white');mark('47',.738,.466,2.44,.291,.164,'#ffda28');
for(let j=-3;j<=3;j++)slab(j*.198,.133,2.322,.025,.139,.343,carbon)
}else if(low){
let cyan=new T.MeshBasicMaterial({color:new T.Color(.018,1.3,2.4)}),pink=new T.MeshBasicMaterial({color:new T.Color(2,.02,.87)});
for(let s of [-1,1]){
 slab(s*1.058,.15,0,.204,.092,2.016,carbon);
 slab(s*1.157,.131,0,.017,.022,2.014,cyan);
 for(let z of [-1.416,1.416]){
 let line=[];for(let i=0;i<=16;i++){let a=-.19+i*(PI+.38)/16;line.push([s*1.053,.349+.408*sin(a),z+.412*cos(a)])}
 arc(line,.054,paint);
 for(let a of [.29,.73,1.23,1.89,2.47,2.88])oval(s*1.108,.349+.408*sin(a),z+.412*cos(a),.009,.013,.013,steel)
 }
 for(let j=0;j<4;j++)slab(s*1.034,.423,.48+j*.112,.051,.391,.062,carbon).rotation.x=.42;
 slab(s*.995,.167,2.185,.169,.042,.439,carbon).rotation.x=-.28;
 slab(s*1.116,1.142,1.907,.038,.243,.436,carbon).rotation.x=-.16;
 slab(s*1.139,1.179,1.909,.012,.029,.412,pink).rotation.x=-.16;
 for(let j=0;j<3;j++)slab(s*(.85-j*.07),.159,2.382,.029,.113,.22,carbon);
 mark('V O L T',s*1.04,.449,-.22,.929,.163,'#89faff',null,s)
}
slab(0,1.198,1.924,2.239,.038,.251,carbon).rotation.x=.16;
slab(0,1.183,2.052,2.226,.016,.018,cyan);
slab(0,.124,2.278,2.162,.023,.061,pink);
slab(0,.104,-2.248,2.222,.036,.255,carbon);
slab(0,.12,-2.378,2.201,.014,.018,cyan);

slab(0,.49,2.224,1.966,.24,.121,carbon);tail(0,.58,2.299,1.828,.038);
slab(0,.202,2.21,1.937,.161,.168,carbon);
for(let j=-3;j<=3;j++)slab(j*.166,.155,2.275,.024,.154,.341,carbon);
for(let j=0;j<7;j++)slab(0,1.155-j*.052,.601+j*.141,1.187,.041,.105,carbon).rotation.x=.198;
for(let s of [-1,1]){
slab(s*.624,.889,1.829,.039,.447,.12,carbon).rotation.x=.337;
slab(s*.986,1.085,1.929,.035,.169,.311,carbon);
for(let j=0;j<3;j++)tail(s*(.889-j*.085),.504,2.299,.042,.104).rotation.z=-s*.53;
for(let j=0;j<2;j++)exhaust(s*(.725+j*.155),.249,2.325,.069)
}
slab(0,1.123,1.924,1.99,.058,.271,carbon).rotation.x=.098;
mark('V O L T',0,.468,2.298,.568,.087,'#eee')
}else{
slab(0,1.8,1.629,1.729,.085,.293,carbon);tail(0,1.787,1.778,.541,.034);
for(let s of [-1,1]){
slab(s*.694,1.866,.399,.055,.072,2.155,carbon);
slab(s*.745,.925,2.159,.439,.207,.119,red);
tail(s*.739,.983,2.227,.412,.052);tail(s*.894,.917,2.23,.061,.139);
exhaust(s*.716,.316,2.278,.076);
}
for(let z of [-.377,1.165])slab(0,1.931,z,1.527,.059,.092,carbon);
slab(0,.941,2.168,1.294,.125,.052,carbon);tail(0,.98,2.204,1.19,.024);
slab(0,.381,2.174,2.008,.216,.179,carbon);
slab(0,.323,2.27,1.062,.117,.042,rim);
mark('H I S O R',0,.812,2.207,.631,.094,'#151a22');
mark('01 • HR 07',0,.62,2.201,.532,.138,'#10151b','#fafafa')
}
}
// Merge stationary meshes by finish to keep the draw count low.
let batches=new Map;
for(let o of [...car.children])if(o.isMesh&&!o.material.map){
 o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
 g.applyMatrix4(o.matrix);let a=batches.get(o.material)||[[],[]];batches.set(o.material,a);
 for(let j=0;j<2;j++)for(let n of g.attributes[j?'normal':'position'].array)a[j].push(n);
 car.remove(o);g.dispose();o.geometry.dispose()
}
for(let [mat,[pv,nv]] of batches){let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pv,3));g.setAttribute('normal',new T.Float32BufferAttribute(nv,3));let combined=put(g,mat);
if(mat===paint||mat===window7){
 let coat=new T.MeshPhysicalMaterial({color:mat.color,side:T.DoubleSide,metalness:mat===paint?.49:.72,roughness:mat===paint?.25:.098,clearcoat:1,clearcoatRoughness:.088,envMapIntensity:1.3});
 if(mat===paint)mat.userData.id16=kind;coatings.push([combined,mat,coat])
}
}
}
fleet.forEach((o,i)=>{car.add(o);o.visible=i===selected});
function sign(str,x,y,z,w,h,p){let b=document.createElement('canvas');b.width=512;b.height=128;let g=b.getContext('2d');g.fillStyle='#101528';g.fillRect(0,0,512,128);g.fillStyle=accent;g.textAlign='center';g.font='italic 900 94px Arial';g.fillText(str,256,98);let o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(b)}),p);o.position.set(x,y,z)}
if(circuit){
let arch=new T.Group,p=course.at(13);scene.add(arch);arch.position.set(p.x,0,p.z);arch.rotation.y=-p.h;
for(let s of [-1,1])box(s*boundary(13,s),3,0,.49,6,.49,black,arch);
sign(title,0,5.9,0,2*max(boundary(13,-1),boundary(13,1)),1.6,arch);
for(let i=-2;i<=2;i++){box(i*.8,4.6,0,.74,.74,.4,black,arch);let l=mesh(new T.SphereGeometry(.25,12,8),new T.MeshBasicMaterial({color:0xff1724}),arch);l.position.set(i*.8,4.6,.22);signals.push(l)}
}else if(sprint){
function markings(z,finish){
let b=document.createElement('canvas');b.width=1792;b.height=448;let ctx=b.getContext('2d');
if(finish){for(let j=0;j<7;j++)for(let i=0;i<28;i++){ctx.fillStyle=(i+j)%2?'#fff':'#080a0d';ctx.fillRect(i*64,j*64,64,64)}}
else{ctx.fillStyle='#ff1018';ctx.fillRect(0,354,1792,92);ctx.fillStyle='#fff';ctx.font='italic 900 278px Arial';ctx.textAlign='center';ctx.fillText('START',896,296)}
let tex=new T.CanvasTexture(b);tex.anisotropy=8;let o=mesh(new T.PlaneGeometry(2*width,3.5),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));o.rotation.x=-PI/2;o.position.set(0,.056,-z)}
markings(7.35,false);markings(1000,true)
for(let s of [-1,1])box(s*10.22,3,-25,.34,6,.34,black,scene)
sign('START',0,5.72,-25,20.8,1.44,scene)
for(let i=-2;i<=2;i++){box(i*.78,4.65,-25,.68,.7,.35,black,scene);let lamp=mesh(new T.SphereGeometry(.235,16,12),new T.MeshBasicMaterial({color:0xff1724}));lamp.position.set(i*.78,4.65,-24.77);signals.push(lamp)}
}

if(!circuit)for(let t=500;t<=L;t+=500){for(let s of [-1,1])box(path(t)+s*(boundary(t,s)+.2),H(t)+2.5,-t,.34,5,.34,black,scene);sign(t===L?'FINISH':t+' M',path(t),H(t)+5,-t,2*max(boundary(t,1),boundary(t,-1))+.5,1.55,scene)}
if(circuit){
const base=course.at(pitCenter,pitSide*pitOffset);
pitRig=new T.Group;pitRig.position.set(base.x,0,base.z);pitRig.rotation.y=-base.h;scene.add(pitRig);
const paint12=0x17263f,gold12=0xffbf24;
function here(x,y,z,w,h,d,c,p=pitRig){return box(x,y,z,w,h,d,c,p)}
function at12(u,q){let p=course.at(pitCenter+u,pitSide*(width+q)),g=new T.Group;g.position.set(p.x,0,p.z);g.rotation.y=-p.h;scene.add(g);return g}
for(let [u,txt] of [[-105,'PIT IN'],[-54,String(pitLimit)],[53,'EXIT']]){
 let g=at12(u,u===-105?2.99:13.5);
 here(0,1.45,0,.13,2.9,.13,paint12,g);sign(txt,0,2.83,0,3.15,1.03,g);
}
for(let i=-3;i<=3;i++){
 let g=at12(i*11,16);
 here(0,2.55,0,4,5.1,10.94,paint12,g);
 here(-pitSide*2.1,4.42,0,.24,.75,10.9,i?0xeceff6:gold12,g);
 here(-pitSide*2.8,5.05,0,6.9,.23,11.1,0x22304b,g);
 here(-pitSide*2.1,1.97,0,.21,3.8,9.86,0x0b1221,g);
 for(let j of [-1,1])here(-pitSide*2.4,2,j*5,.8,4,.32,0xd4dde6,g);
 here(-pitSide*2.27,3.75,0,.2,.1,9.64,0xfff0c8,g)
}
for(let s of [-1,1]){
 here(s*2.61,.057,0,.15,.027,10.3,gold12);
 here(0,.057,s*5,5.3,.027,.19,gold12);
 here(s*1.76,.063,0,.72,.026,.22,0xffffff)
}
here(0,.065,0,.21,.025,1.5,0xffffff);
here(pitSide*3.34,2.44,-5.9,.19,4.88,.19,paint12);
here(pitSide*1.1,4.67,-5.9,4.7,.18,.19,paint12);
sign('BOX  01',0,4.23,-5.86,4.32,1.05,pitRig);
for(let j=-1;j<=1;j++){let lamp=mesh(new T.SphereGeometry(.151,12,8),pitRed,pitRig);lamp.position.set(.5*j,3.45,-5.87)}
for(let s of [-1,1])for(let k of [-1,1]){
 let g=new T.Group;pitRig.add(g);g.position.set(s*3.1,0,k*(level===6?.84:1.59));g.rotation.y=s*PI/2;
 let jacket=level===4?0xec203b:level===5?0x2062da:0x138ecc;
 here(0,.89,0,.49,.62,.31,jacket,g).rotation.x=-.25;
 here(0,.92,.13,.46,.091,.05,0xf8e7c9,g);
 for(let d of [-1,1]){
 here(d*.126,.357,.05,.18,.58,.21,paint12,g).rotation.x=.29;
 here(d*.126,.098,-.01,.21,.16,.38,0x101827,g);
 here(d*.281,.892,-.176,.15,.46,.17,jacket,g).rotation.x=.99;
 here(d*.26,.754,-.38,.15,.14,.18,0x0e1423,g)
 }
 let helm=mesh(new T.SphereGeometry(.211,16,10),new T.MeshStandardMaterial({color:0xf9faff}),g);helm.position.set(0,1.365,-.12);
 here(0,1.36,-.28,.36,.123,.127,paint12,g);
 let tire=mesh(new T.TorusGeometry(.283,.099,10,28),new T.MeshStandardMaterial({color:0x131518}),g);tire.position.set(0,.51,-.57);tire.visible=level!==6;
 crew.push({g,s,k,tire})
}
if(level===6){
 spareBike=fleet[5].clone();spareBike.getObjectByName('pilot12')?.removeFromParent();spareBike.position.set(2.4,.045,0);pitRig.add(spareBike)
}
}

let shade=document.createElement('canvas');shade.width=shade.height=128;let g=shade.getContext('2d'),grad=g.createRadialGradient(64,64,10,64,64,64);grad.addColorStop(0,'#0c1026ed');grad.addColorStop(.6,'#10142ea0');grad.addColorStop(1,'#10142e00');g.fillStyle=grad;g.fillRect(0,0,128,128);let shadow=mesh(new T.PlaneGeometry(3.9,6.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}),car);shadow.rotation.x=-PI/2;shadow.position.y=.04
let glow9;
if(fleet[2]){
glow9=mesh(new T.PlaneGeometry(5.8,8.4),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{boost:{value:0}},vertexShader:'varying vec2 tex; void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec2 tex;uniform float boost;
void main(){
 vec2 p=(tex-.5)*vec2(5.8,8.4);
 vec2 d=abs(p)-vec2(.96,2.14);
 float dist=length(max(d,0.))+min(max(d.x,d.y),0.);
 float q=abs(dist);
 vec3 c=mix(vec3(.0,.72,1.),vec3(1.,.0,.61),smoothstep(1.2,2.42,-p.y));
 gl_FragColor=vec4(c*(1.35*exp(-6.*q)+.51*exp(-2.3*q))*(1.+boost*.52),1.);
}`}));
glow9.rotation.x=-PI/2;glow9.renderOrder=4
}
let smoke9,track9,marks9=[],puffs9=[],last9=null;
if(fleet[5]){
let cv=document.createElement('canvas');cv.width=cv.height=64;let ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffffbf');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
smoke9=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:new T.CanvasTexture(cv),size:.46,transparent:true,opacity:.27,depthWrite:false,color:0xe8efff}));smoke9.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(480),3));smoke9.frustumCulled=false;scene.add(smoke9);
track9=new T.InstancedMesh(new T.BoxGeometry(.129,.005,1),new T.MeshBasicMaterial({color:0x11141a,transparent:true,opacity:.64,depthWrite:false}),360);track9.frustumCulled=false;track9.count=0;scene.add(track9)
}
function bikeFx(dt,slide){
 if(!track9)return;
 track9.visible=smoke9.visible=selected===5;
 if(selected!==5||state!==1)return;
 let P=car.localToWorld(new V(0,0,.739));P.y=.034;
 if(slide){
 let a=last9||P,dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz);
 if(d>.03&&d<13)marks9.push([(P.x+a.x)/2,(P.z+a.z)/2,Math.atan2(dx,dz),d+.035,time]);
 for(let j=0;j<Math.ceil(dt*95);j++){let u=rand();puffs9.push([a.x+u*dx,a.z+u*dz,time,rand()-.5,rand()])}
 last9=P
 }else last9=null;
 marks9=marks9.filter(m=>time-m[4]<5).slice(-360);puffs9=puffs9.filter(p=>time-p[2]<.72).slice(-160);
 let o=new T.Object3D;
 marks9.forEach(([x,z,a,d],i)=>{o.position.set(x,.034,z);o.rotation.y=a;o.scale.z=d;o.updateMatrix();track9.setMatrixAt(i,o.matrix)});track9.count=marks9.length;track9.instanceMatrix.needsUpdate=true;
 let attr=smoke9.geometry.attributes.position;puffs9.forEach(([x,z,t,u,k],i)=>{let age=time-t;attr.setXYZ(i,x+u*age,.071+age*(k+.27),z+age*(k-.5))});attr.needsUpdate=true;smoke9.geometry.setDrawRange(0,puffs9.length)
}

for(let {pivot,kind,r:wr} of wheels){
 let contact=new T.Mesh(new T.PlaneGeometry(wr*2.35,wr*2.68),shadow.material.clone());
 contact.material.color.set(0x121314);contact.rotation.x=-PI/2;contact.position.set(pivot.position.x,.009,pivot.position.z);fleet[kind].add(contact)
}
let snow=new T.BufferGeometry,pts=new Float32Array(900);snow.setAttribute('position',new T.BufferAttribute(pts,3));let spray=new T.Points(snow,new T.PointsMaterial({color:desert?0xffbd81:night?0x7cd7ff:0xffffff,size:.078,transparent:true,opacity:.7}));spray.frustumCulled=false;scene.add(spray)
car.traverse(o=>{if(o.isMesh&&o!==shadow){o.castShadow=true;if(o.material.isMeshPhongMaterial)o.material=new T.MeshStandardMaterial({color:o.material.color,side:o.material.side,metalness:.32,roughness:.28,emissive:o.material.emissive,envMapIntensity:.68})}})
let target=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter,type:r.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType});target.depthTexture=new T.DepthTexture(1,1);
let post=new T.Scene,ortho=new T.OrthographicCamera(-1,1,1,-1,0,2),un={wet12:{value:0},quality8:{value:quality8},lamps:{value:Array.from({length:6},()=>new V)},pic:{value:target.texture},depthMap:{value:target.depthTexture},px:{value:new T.Vector2},light:{value:new V},amount:{value:0},grade:{value:sprint?0:level}};
mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform vec3 lamps[6];uniform sampler2D pic,depthMap;uniform vec2 px;uniform vec3 light;uniform float amount,grade,quality8,wet12;varying vec2 st;
float depth(vec2 p){return .14/(1.-texture2D(depthMap,p).r*.99998526);}
void main(){
vec3 col=texture2D(pic,st).rgb;col=mix(col,mix(col,vec3(dot(col,vec3(.21,.72,.07))),.58)*vec3(.53,.62,.76),wet12);float z=depth(st),occ=0.;
if(quality8<.5){gl_FragColor=vec4(col/(.84+col*.64),1.);
#include <colorspace_fragment>
return;}
for(int i=0;i<8;i++){float a=float(i)*2.4;vec2 offset=vec2(cos(a),sin(a))*px*(3.+float(i))*min(1.,14./z);float dz=z-depth(st+offset);occ+=smoothstep(.025,.19,dz)*(1.-smoothstep(.21,1.3,dz));}
col*=1.-.062*occ;
vec2 flow=(st-vec2(.5,.55))*amount*smoothstep(.11,.31,length((st-vec2(.5,.32))*vec2(px.y/px.x,1.)));
for(int j=1;j<=5;j++)col+=texture2D(pic,st-flow*float(j)*.2).rgb;col/=6.-.31*occ;
vec2 ray=light.xy-st;float shaft=0.;
if(light.z>0.)for(int i=0;i<18;i++){vec2 p=st+ray*(float(i)/18.);shaft+=smoothstep(130.,420.,depth(p))*max(0.,1.-length(light.xy-p)*6.);}
col+=vec3(1.,.67,.39)*shaft*.018*max(0.,1.-length(ray));
vec3 bloom=vec3(0.);
for(int i=0;i<16;i++){float a=float(i)*2.4;vec3 sampleRGB=texture2D(pic,st+vec2(cos(a),sin(a))*px*(1.+float(i)*.9),2.3).rgb;bloom+=clamp(sampleRGB-.48,0.,1.5);}
col+=bloom*(grade>1.5?.083:.009);
if(grade>1.5)for(int i=0;i<6;i++){
vec3 l=lamps[i];vec2 delta=(st-l.xy)*vec2(px.y/px.x,1.)*l.z;
float mist=exp(-length(delta)*.74)*smoothstep(l.z-3.,l.z+2.,z);
col+=vec3(.84,.26,.038)*mist;
}
if(quality8>1.5){
 vec3 soft=(texture2D(pic,st+vec2(px.x,0.)).rgb+texture2D(pic,st-vec2(px.x,0.)).rgb+texture2D(pic,st+vec2(0.,px.y)).rgb+texture2D(pic,st-vec2(0.,px.y)).rgb)*.25;
 col=max(vec3(0.),col+clamp(col-soft,-.12,.12)*.23);
 col*=1.-.021*occ;
 col+=bloom*.006;
 col*=1.09;
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.84);
}else col=col/(.84+col*.64);
col=max(vec3(0.),(col-.18)*1.065+.18);
vec3 shadows=grade>1.5?vec3(.84,.95,1.21):vec3(.91,.99,1.14);
col*=mix(shadows,grade>1.5?vec3(1.09,.91,1.09):vec3(1.1,1.,.91),smoothstep(.06,.88,col.g));
col=mix(vec3(dot(col,vec3(.21,.72,.07))),col,1.13);
col*=1.-.47*dot(st-.5,st-.5);
 if(wet12>.01){
  vec2 grid=st*vec2(39.,23.);vec2 cell=floor(grid);
  float a=fract(sin(dot(cell,vec2(51.41,37.83)))*1913.);
  vec2 q=(fract(grid)-vec2(.2+.6*a,.16+.7*fract(a*13.)))*vec2(1.,.82);
  float ring=1.-smoothstep(.009,.024,abs(length(q)-.068));
  col+=wet12*step(.9,a)*ring*.21*smoothstep(.21,.49,length(st-.5));
 }
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`.replace('col*=1.-.062*occ;','').replace('col/=6.-.31*occ;','col*= (1.-.055*occ)/6.;')}),post)
let dirty=true;
const rain12=new T.BufferGeometry(),drops12=new Float32Array(5400);
rain12.setAttribute('position',new T.BufferAttribute(drops12,3));
const shower12=new T.LineSegments(rain12,new T.LineBasicMaterial({color:0xe7f5ff,transparent:true,opacity:.32,depthWrite:false}));
scene.add(shower12);shower12.frustumCulled=false;
const daylight12=sun.intensity;
function climate12(){
 let rain=skyMode===2?1:skyMode===1?.54:0;
 shower12.visible=rain>0;sun.intensity=daylight12*(1-.58*rain);
 scene.fog.density=fogBase*(quality8===2?.81:1)*(1+rain*1.22);
 un.wet12.value=rain;
 if(road12){road12.material.roughness=.92-.61*water;road12.material.envMapIntensity=.32+water*.61}
 if(!rain)return;
 let N=quality8===0?250:900;
 rain12.setDrawRange(0,N*2);
 for(let i=0;i<N;i++){
 let x=((i*17.378)%28)-14,z=((i*5.734)%28)-14,y=12-((i*4.719+time*(15+rain*6))%12);
 let j=i*6;drops12[j]=x;drops12[j+1]=y;drops12[j+2]=z;
 drops12[j+3]=x+.048;drops12[j+4]=y-.24*rain-.09;drops12[j+5]=z+.025
 }
 shower12.position.copy(cam.position);shower12.position.y=0;shower12.material.opacity=rain*.32;rain12.attributes.position.needsUpdate=true
}
const fogBase=scene.fog.density;
const panel=$('qualityPanel');
$('quality').onclick=()=>{panel.hidden=!panel.hidden};
panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 quality8=i;r.shadowMap.enabled=quality8!==0;panel.hidden=true;
 try{localStorage.setItem('hisor-quality',String(i))}catch{}
 onresize()
});
for(let o of ground)if(o.material.map){
 let mat=o.material,base=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>cache+'surface8';
 mat.onBeforeCompile=function(sh,renderer){
 base.call(this,sh,renderer);
 sh.uniforms.detail8=un.quality8;
 sh.fragmentShader='uniform float detail8;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 if(detail8>1.5){
 vec2 uv8=vMapUv;
 float grain=texture2D(map,uv8*vec2(5.17,6.23)).r;
 float wear=abs(abs(uv8.x-.5+.018*sin(uv8.y*.65))-.076);
 float lane=1.-smoothstep(.018,.072,wear);
 diffuseColor.rgb*=clamp(.76+.37*grain,.71,1.15)*(1.-.17*lane);
 }`);
 }
}

onresize=()=>{
let photo=quality8===2,eco=quality8===0;
let scale=min(max(devicePixelRatio,photo?1.4:1),Math.sqrt([650000,1900000,3800000][quality8]/(innerWidth*innerHeight)),[1,1.6,2][quality8]);
r.setPixelRatio(scale);r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
let w=r.domElement.width,h=r.domElement.height;target.setSize(w,h);
mirror.setSize(Math.ceil(w*(eco?.05:photo?.75:.45)),Math.ceil(h*(eco?.05:photo?.75:.45)));
if(eco){r.setRenderTarget(mirror);r.clear();r.setRenderTarget(null)}
un.px.value.set(1/w,1/h);un.quality8.value=quality8;
let res=[512,1024,2048][quality8];
if(sun.shadow.mapSize.x!==res){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(res,res)}
sun.shadow.normalBias=photo?.026:.055;
scene.fog.density=fogBase*(photo?.81:1);
for(let [simple,detail] of wheelPairs){simple.visible=!photo;detail.visible=photo}
for(let [o,base,coat] of coatings)o.material=photo?coat:base;
for(let tex of [map,normalMap,roughnessMap]){tex.anisotropy=photo?min(12,r.capabilities.getMaxAnisotropy()):1;tex.needsUpdate=true}
$('quality').textContent=tr15(['ECO','HD','PHOTO'][quality8]);$('quality').dataset.q=quality8;
panel.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',quality8===i));dirty=true
};onresize();
function sky16Update(arr){sky.dispose();sky.image.data=arr;sky.needsUpdate=true}
let prevSun16=null;
const noon16=dir.clone(),baseFog16=scene.fog.color.clone(),baseSun16=sun.color.clone();
function draw(){
 let golden=late16&&!night;
 if(prevSun16!==golden){
 prevSun16=golden;
 if(golden){
 let a=circuit?course.at(0).h:0;
 dir.set(sin(a+.27),.172,-cos(a+.27)).normalize();
 scene.fog.color.set(0xf3bc91);sun.color.set(0xffc085);
 let rise=new T.Color(0xffb375),high16=new T.Color(0x43598a),c=new T.Color;
 let px=new Uint16Array(hdr.length);
 for(let j=0,k=0;j<512;j++){
 let alt=(j/512-.5)*PI,y=sin(alt),f=cos(alt),u=1/(.095+max(0,y));
 for(let i=0;i<1024;i++){
  let q=(i/1024-.5)*2*PI,x=f*cos(q),z=f*sin(q),dd=(x-dir.x)**2+(y-dir.y)**2+(z-dir.z)**2;
  let halo=.19/(.034+dd*3.1)+(dd<.00058?15:0);
  let cloud=(.65*noise(x*u*1.2,z*u*1.2)+.23*noise(x*u*4,z*u*4)+.12*noise(x*u*12,z*u*12));
  cloud=Math.max(0,cloud-.5)*min(1,max(0,y*10))*1.3;
  c.copy(rise).lerp(high16,1-Math.exp(-max(y,0)*4.35));
  px[k++]=T.DataUtils.toHalfFloat(c.r+halo+cloud);px[k++]=T.DataUtils.toHalfFloat(c.g+halo*.58+cloud*.63);px[k++]=T.DataUtils.toHalfFloat(c.b+halo*.23+cloud*.38);px[k++]=15360
 }}
 sky16Update(px)
 }else if(!night){dir.copy(noon16);scene.fog.color.copy(baseFog16);sun.color.copy(baseSun16);sky16Update(hdr)}
 }
 climate12();
cam.updateMatrixWorld();
for(let o of chunks16)o.visible=o.boundingSphere.center.distanceToSquared(cam.position)<(o.boundingSphere.radius+[245,440,680][quality8])**2;
if(night){let near=lanternPositions.filter(w=>w.clone().project(cam).z<1&&w.distanceTo(cam.position)<120).sort((a,b)=>a.distanceToSquared(cam.position)-b.distanceToSquared(cam.position));un.lamps.value.forEach((u,i)=>{if(!near[i])u.set(-5,-5,0);else{u.copy(near[i]).project(cam).multiplyScalar(.5).addScalar(.5);u.z=near[i].distanceTo(cam.position)}})}
let p=dir.clone().multiplyScalar(500).add(cam.position).project(cam);un.light.value.set(p.x*.5+.5,p.y*.5+.5,p.z<1&&p.z>0?1:0);un.amount.value=state===1?v*(boosting?.00142:sprint?.00051:.0011):0;
sun.target.position.copy(car.position);sun.position.copy(dir).multiplyScalar(72).add(car.position);
refcam.copy(cam);refcam.position.y*=-1;let aim=cam.getWorldDirection(new V);aim.y*=-1;refcam.up.set(0,-1,0);refcam.lookAt(aim.add(refcam.position));refcam.updateMatrixWorld();matrix.multiplyMatrices(refcam.projectionMatrix,refcam.matrixWorldInverse);
if(quality8!==0){r.shadowMap.enabled=true;ground.forEach(o=>o.visible=false);shadow.visible=false;r.setRenderTarget(mirror);r.render(scene,refcam);ground.forEach(o=>o.visible=true);shadow.visible=true;}
r.shadowMap.autoUpdate=quality8===0;r.shadowMap.enabled=quality8!==0;r.setRenderTarget(target);r.render(scene,cam);r.shadowMap.autoUpdate=true;r.setRenderTarget(null);r.render(post,ortho)
}
let handbrake=0,t,x,v,time,state,keys={},record=0,heading,travel,turn,off,lastSafe,wall,checkpoint;
let charge=100,boosting=false,peak=0,newBest=false,topSpeed=0,sessionBoost=0;
let id;
const setup=$('setup12');
$('laps12').hidden=!circuit;
function setupLabels(){
 $('laps12').innerHTML=tr15(laps+(language15==='uz'?' AYLANA':language15==='en'?(laps===1?' LAP':' LAPS'):laps===1?' КРУГ':laps===3?' КРУГА':' КРУГОВ'));
 $('weather12').innerHTML=tr15('Ob-havo <span>'+weatherNames[weather]+'</span>');
 $('tyres12').innerHTML=tr15('Shina <span>'+(compound<0?'AUTO · '+tyres[choice12()]:tyres[compound])+'</span>');
}
function restart12(){readStats();reset();setupLabels()}
$('laps12').onclick=()=>{laps=laps===1?3:laps===3?5:1;restart12()};
$('weather12').onclick=()=>{weather=(weather+1)%(circuit?4:3);restart12()};
$('tyres12').onclick=()=>{compound=(compound+2)%4-1;restart12()};
$('next12').onclick=()=>{if(!service){compound=(compound+2)%4-1;dirty=true}};
function callPit(){if(circuit&&state===1&&!service&&!pitActive){called=!called;dirty=true}}
$('call12').onclick=()=>{$('call12').blur();callPit()};
function update12(dt){
 if(!circuit)return false;
 fine=max(0,fine-dt);success=max(0,success-dt);
 let d=t-pitCenter,side=pitSide*x-width;
 skyMode=weather===3&&laps===1?(t<L*.28?0:t<L*.66?1:2):weatherAt12(lap);
 if(weather===3&&lap<laps&&t>L-min(320,L*.3))skyMode=weatherAt12(lap+1);
 water+=([0,.46,.94][skyMode]-water)*dt*.235;
 if(service>0){
 service=max(0,service-dt);pitClock+=dt;
 if(!service){
 wear=100;tyreNow=serviceTyre;heat=[76,61,51][tyreNow];if(level===5)petrol=100;
 stopped=true;stops++;success=3;pitRed.color.set(0x00ff8c);pitSound(true);
 }
 return true
 }
 let distance=v*dt/L;
 let match=[[1,.69,.48],[.84,.99,.76],[.73,.85,.98]][tyreNow];
 let temp=[93,74,56][tyreNow]+(abs(ay)*.62+abs(ax)*.55+handbrake*25)-water*14+(tyreNow===2?38*(1-water):0);
 heat+=((v<3?32:temp)-heat)*dt*.061;
 wear=max(0,wear-distance*(32+abs(ay)*.64+abs(ax)*.43+handbrake*40)*(2.35-1.35*match[choice12()]));
 petrol=max(0,petrol-distance*(level===5?38:82/laps)*(.92+.12*throttle+.08*Number(boosting)));
 let was=pitActive;pitActive=lane12(t)&&side>3.65;
 if(pitActive&&!was){called=true;stopped=false;penalized=false;pitRed.color.set(0xff2626)}
 if(was&&!pitActive){called=false;stopped=false}
 if(pitActive&&abs(d)<54&&v*3.6>pitLimit+2&&!penalized){time+=5;fine=3;penalized=true}
 if(pitActive&&!stopped&&abs(d)<=4.65&&abs(pitSide*x-pitOffset)<2.3&&v<.68&&cos(heading-roadAngle)>.75){
  v=turn=handbrake=0;boosting=false;initMotion();pitClock=0;serviceTyre=nextTyre();
  service=serviceLen=level===4?2.8:level===5?10.4:5.3;pitSound(false);return true
 }
 return false
}
function pitSound(done){
 if(!audio||muted)return;
 let {ac,out,buf}=audio;
 let g=ac.createGain(),o=done?ac.createOscillator():ac.createBufferSource(),f=ac.createBiquadFilter();
 if(done)o.frequency.value=890;else o.buffer=buf;
 f.frequency.value=done?1500:740;let now=ac.currentTime;
 g.gain.setValueAtTime(done?.15:.8,now);g.gain.exponentialRampToValueAtTime(.001,now+.34);
 o.connect(f).connect(g).connect(out);o.start();o.stop(now+.37)
}
function pitHud(){
 if(!circuit||state!==1)return;
 let d=t-pitCenter,dist=Math.ceil((pitCenter-106-t+L)%L),dir=pitSide>0?'O‘NG':'CHAP';
 let alert=wear<32||petrol<23&&level===5||choice12()!==tyreNow||heat>116;
 $('sky12').textContent=tr15(weatherNames[skyMode]);$('wet12').textContent=tr15('Nam '+Math.round(100*water)+'%');
 $('tyre12').textContent=tr15(tyres[tyreNow]);$('life12').textContent=tr15(Math.ceil(wear)+'%');$('wear12').value=wear;
 $('temp12').textContent=tr15(Math.round(heat)+' °C');$('fuel12').textContent=tr15(Math.ceil(petrol)+'%');$('tank12').value=petrol;
 $('life12').style.color=wear<32?'#ff785c':'#caff6a';$('fuel12').style.color=petrol<23?'#ff785c':'#caff6a';
 $('tip12').textContent=tr15((alert?'PIT KERAK':'Tavsiya')+' · '+tyres[choice12()]);
 $('next12').textContent=tr15(service?'Servis · '+tyres[serviceTyre]:'Pit · '+(compound<0?'AUTO ': '')+tyres[nextTyre()]);
 $('call12').classList.toggle('live',called);
 $('call12').textContent=tr15(pitActive?'LIMIT '+pitLimit+' KM/H':(called?'PIT ON':'PIT [B]')+' · '+dist+' m');
 let line='',detail='';
 if(service){line=(level===6?'MOTO ALMASHUVI':level===5?'SHINA + YOQILG‘I':'SHINA ALMASHUVI')+' · '+service.toFixed(1)+' s';detail='KUTING  /  '+tyres[serviceTyre]}
 else if(pitActive){
 if(stopped){line='GO  ·  '+pitClock.toFixed(1)+' s';detail=d<55?'Chiqishgacha limiter faol':(pitSide>0?'Chapga':'O‘ngga')+' qayting'}
 else if(d>4.65){line='BOX O‘TIB KETDI';detail='Chiqishdan trassaga qayting'}
 else if(d>=-4.65){line='TO‘XTANG  ·  S / ▼';detail=abs(pitSide*x-pitOffset)>2.3?'Sariq maydonga kiring':'Servis uchun to‘liq to‘xtang'}
 else {line='BOX  ·  '+Math.ceil(-d)+' m';detail=-d<v*v/14+10?'TORMOZ  ·  S / ▼':'Sariq joyda to‘xtang'}
 if(fine>0)detail='TEZLIK  +5 s  ·  '+detail
 }else if(d>=-106&&d< -55){line='PIT  ·  '+dir+'  ·  '+pitLimit+' KM/H';detail='Sariq yo‘lakka buriling'}
 else if((called||alert||dist<170)&&d< -106){line='PIT  ·  '+dir+'  ·  '+dist+' m';detail=called?'Limiter tayyor  ·  Rul sizda':'B  /  PIT  ·  limiter'}
 $('pit12').innerHTML=tr15(line?line+'<small>'+detail+'</small>':'');
 if(line)$('notice').textContent='';
}
function pitRender(yaw){
 if(!circuit)return;
 let f=service?1-service/serviceLen:0;
 let active=service?min(1,f*6,(1-f)*6):0;
 for(let {g,s,k,tire} of crew){
 let work=level===5?max(0,1-abs(f-(s===1?.26:.74))*3.4)*active:active;
 g.position.x=s*(3.23-work*(level===6?2.35:1.48))+work*(x-pitSide*pitOffset);
 g.position.z=k*(level===6?1.12:1.55)+work*(pitCenter-t);
 g.rotation.z=s*work*.29;tire.rotation.z=f*PI*4;
 tire.position.y=.5+work*.21*sin(f*PI*4);
 }
 for(let w of wheels)if(w.kind===selected)w.hub.visible=!(level!==6&&service&&f>.28&&f<.69&&(level===4||(w.pivot.position.x>0?f<.5:f>.5)));
 if(spareBike){spareBike.position.x=2.4-active*1.49;spareBike.position.z=active*(pitCenter-t);if(pilot)pilot.position.x+=active*.53}
 if(service){
 car.position.y+=active*(level===6?0:.102);
 let p=course.at(t,x-pitSide*(cam.aspect<1?7:4.4));cam.position.set(p.x+sin(yaw)*4.7,3.36,p.z+cos(yaw)*4.7);cam.lookAt(car.position.x,.75,car.position.z);cam.fov=55
 }
}

let rivals=[],clock14=0,count14=0,shown14='',pace14=null;
const colors14=['#19ceff','#ffae21','#fe4286'],names14=['AMIR','NOVA','TEMUR'],modes14=['Oson','O‘rta','Qiyin'];
const finish14=()=>L*(circuit?laps:1),progress14=()=>t+(lap-1)*L;
function modeButtons14(){
 $('solo14').setAttribute('aria-pressed',!bots14);
 $('bots14').setAttribute('aria-pressed',bots14);
 $('level14').hidden=!bots14;
 $('level14').textContent=tr15(modes14[skill14]+' ▾')
}
function config14(on,diff){
 bots14=on;skill14=diff;modeButtons14();restart12()
}
$('solo14').onclick=()=>config14(false,skill14);
$('bots14').onclick=()=>config14(true,skill14);
$('level14').onclick=()=>config14(true,(skill14+1)%3);
function clearField14(){
 for(let b of rivals){
 scene.remove(b.model);
 for(let m of b.own)m.dispose();
 b.model.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 }
 rivals=[]
}
function setupField14(){
 clearField14();modeButtons14();clock14=0;count14=bots14?3:0;shown14='';
 if(!bots14)return;
 let cfg=cars11[selected],N=Math.ceil(L/3);
 pace14=new Float32Array(N);
 for(let i=0;i<N;i++){
 let z=i*L/N,k=circuit?abs(course.bend(z,10))/20:abs(Math.atan(slope(z+7))-Math.atan(slope(z-7)))/14;
 let mu=cfg[4]*(level===0?.75:desert?.71:night?.86:1);
 pace14[i]=min(limits[selected],Math.sqrt(9.81*mu/max(.0001,k-mu*cfg[5])))
 }
 for(let i=N*(circuit?2:1)-2;i>=0;i--){
 let j=i%N,next=pace14[(j+1)%N];
 pace14[j]=min(pace14[j],Math.sqrt(next*next+2*cfg[4]*7.4*L/N))
 }
 let src=fleet[selected],paint=[0xc2f320,0xff5317,0x8027ec,0xec1023,0x1157d4,0x0c51ce][selected];
 for(let i=0;i<3;i++){
 let model=src.clone(),own=new Set(),hubs=[],tints=new Map();
 let mats=new Set(coatings.filter(([,m])=>m.userData.id16===selected).flatMap(([,a,b])=>[a,b]));
 let orig=[];src.traverse(o=>orig.push(o));let n=0;
 model.traverse(o=>{
  let base=orig[n++];
  if(wheels.some(w=>w.hub===base))hubs.push(o);
  if(!o.isMesh)return;
  o.castShadow=false;
  let m=o.material;
  if(mats.has(m)||m.color?.getHex()===paint){
   if(!tints.has(m)){let c=m.clone();c.color.set(colors14[i]);tints.set(m,c);own.add(c)}
   o.material=tints.get(m)
  }
 });
 let shade=shadow.clone();shade.scale.copy(shadow.scale);model.add(shade);
 let side=[-1,1,1][i]*min(3.55,width*.53);
 let b={model,own,hubs,name:names14[i],color:colors14[i],i,side,d:[5.5,2.4,-7.5][i],speed:0,home:side,goal:side,spin:0,wait:0,stopLap:0,finish:0,delay:[.23,.31,.11][i],pace:[.62,.84,.98][skill14]*[.958,.887,1.014][i],laneTimer:0};
 rivals.push(b);scene.add(model)
 }
}
function section14(d){return circuit?(d%L+L)%L:d}
function location14(z,x){
 if(circuit)return course.at(z,x);
 return {x:path(z)+x,z:-z,h:Math.atan(slope(z))}
}
function advance14(dt){
 clock14+=dt;
 let user={d:progress14(),side:circuit?x:x-path(t),speed:reverse13?-v:v};
 let all=[user,...rivals],cfg=cars11[selected],length=selected===5?2.6:5.7,span=selected===5?1.36:2.53;
 for(let b of rivals){
  if(b.finish||clock14<b.delay)continue;
  if(b.wait>0){b.wait=max(0,b.wait-dt);continue}
  let z=section14(b.d),round=1+Math.floor(b.d/L),pitDist=z-pitCenter;
  let runningPit=circuit&&round>1&&(weather===3||round%2===0)&&abs(pitDist)<111;
  let index=clamp11(Math.floor(z*pace14.length/L),0,pace14.length-1);
  let target=pace14[index]*b.pace*(1-water*.24);
  let boost=level===3&&clock14>1.1+b.i*.65&&clock14<1.1+b.i*.65+[1.5,3.9,5.8][skill14];
  if(boost)target=maxBoost[selected]*min(1,b.pace+.15);
  let steerHint=circuit?course.bend(z+14,13):Math.atan(slope(z+20))-Math.atan(slope(z+2));
  b.laneTimer-=dt;
  if(runningPit){
   let merge=clamp11((108-abs(pitDist))/50,0,1);
   b.goal=b.home*(1-merge)+pitSide*pitOffset*merge;
   target=min(target,pitLimit/3.6-.7);
   if(pitDist<0)target=min(target,Math.sqrt(max(1,-pitDist*13)));
   if(pitDist>=-.12&&b.stopLap!==round){b.stopLap=round;b.speed=0;b.wait=level===4?2.8:level===5?10.4:5.3;continue}
  }else if(b.laneTimer<=0){
   let best=-Infinity;
   for(let lane of [-.56*width,0,.56*width]){
    let utility=-abs(lane-b.side)*.62-abs(lane-b.home)*.18+clamp11(steerHint*3,-1,1)*lane*.27;
    for(let other of all){
     if(other===b||other.finish)continue;
     let gap=other.d-b.d;
     if(abs(other.side-lane)<span&&gap> -length*1.4&&gap<max(18,b.speed*1.4))utility-=gap<length?75:22;
     if(abs(gap)<length&&((b.side-other.side)*(lane-other.side)<0))utility-=95
    }
    if(utility>best){best=utility;b.goal=lane}
   }
   b.laneTimer=.28+.06*b.i
  }
  let shift=clamp11(b.goal-b.side,-dt*(runningPit?5.9:3.7),dt*(runningPit?5.9:3.7));
  for(let other of all){
   if(other===b||other.finish)continue;
   let gap=other.d-b.d;
   if(abs(gap)<length&&abs(other.side-b.side-shift)<span&&abs(other.side-b.side-shift)<abs(other.side-b.side))shift=0;
   if(gap>0&&gap<length+max(6,b.speed*.53)&&abs(other.side-b.side)<span)target=min(target,max(0,other.speed+(gap-length)*1.3))
  }
  b.side+=shift;
  let engine=min(cfg[3]*(boost?1.32:1),(cfg[2]/cfg[0])*(boost?1.72:1)/max(b.speed,4))-(cfg[2]/cfg[0])*b.speed**2/(boost?maxBoost[selected]:limits[selected])**3;
  b.speed+=clamp11(target-b.speed,-dt*cfg[4]*10,dt*max(.15,engine)*([.81,1.04,1.105][skill14]*[1,.94,1.015][b.i]));
  let ds=b.speed*dt/(circuit?1:Math.hypot(1,slope(z)));
  b.d+=ds;b.spin-=b.speed*dt/(selected===5?.32:.38);
  if(b.d>=finish14()){b.finish=clock14-(b.d-finish14())/max(.01,b.speed);b.d=finish14()}
 }
}
function sync14(){
 if(!bots14)return;
 while(clock14<time-.000001)advance14(min(1/60,time-clock14))
}
function drawField14(){
 if(!bots14)return;
 for(let b of rivals){
  let z=section14(b.d),p=location14(z,b.side);
  let dist=Math.hypot(car.position.x-p.x,car.position.z-p.z);
  b.model.visible=!b.finish&&dist<(quality8===0?110:260)&&dist>(selected===5?1.15:2.25)&&!(dist<12&&b.d<progress14()-2&&abs(b.side-(circuit?x:x-path(t)))<2.3);
  if(!b.model.visible)continue;
  let ang=circuit?course.bend(z,9):Math.atan(slope(z+9))-Math.atan(slope(z-9));
  b.model.position.set(p.x,.02,p.z);
  b.model.rotation.set(0,-p.h,clamp11(ang*b.speed*b.speed/185,-.78,.78)*(selected===5?-1:.056),'YXZ');
  b.hubs.forEach(o=>o.rotation.x=b.spin)
 }
}
function order14(){
 let player={name:'SEN',color:'#fff',d:progress14(),finish:state===3?time:0};
 return [player,...rivals].sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:a.finish?-1:b.finish?1:b.d-a.d)
}
function hud14(){
 let raceOn=bots14&&state===1,results=bots14&&state===3;
 $('board14').hidden=!raceOn;$('end14').hidden=!results;
 $('count14').hidden=!(raceOn&&(count14>0||time<.69));
 if(!raceOn&&!results)return;
 $('count14').textContent=tr15(count14>0?Math.ceil(count14):'GO!');
 if(count14>0){signals.forEach((l,i)=>l.material.color.set(i<Math.ceil(5-count14*1.67)?0xff1724:0x290509));$('notice').textContent='';$('pit12').innerHTML=''}
 let sorted=order14(),rank=sorted.findIndex(b=>b.name==='SEN')+1;
 let info=sorted.map((b,i)=>'<div style="--team:'+b.color+'"><span>'+(i+1)+'　'+b.name+'</span><em>'+(b.finish?format(b.finish):b.name==='SEN'?'●':b.wait?'PIT':(b.d>=progress14()?'+':'−')+Math.round(abs(b.d-progress14()))+' m')+'</em></div>').join('');
 let hash=state+info;if(hash===shown14)return;shown14=hash;
 let node=$(results?'end14':'board14');
 node.innerHTML=tr15('<strong>'+(results?(rank===1?'G‘ALABA':'FINISH')+'　':'')+'P'+rank+' / 4</strong>'+info);
 if(results){$('msg').textContent='';node.innerHTML+=tr15('<small>FINISHDAGI HOLAT</small>')}
}
function marker14(g,b,X,Y){
 if(b.finish)return;
 g.beginPath();g.arc(X,Y,4.4,0,PI*2);g.fillStyle=b.color;g.fill();g.strokeStyle='#081322';g.lineWidth=1.5;g.stroke()
}

function readStats(){record=topSpeed=0;id=circuit?'hisor15-'+race[0]+'-'+laps+'-'+weather:sprint?'hisor15-sprint-'+selected+'-'+weather:'hisor15-road-'+level+'-'+weather;
if(bots14)id+='-bots14-'+skill14;try{let saved=JSON.parse(localStorage.getItem(id)||'{}');record=+saved.time||0;topSpeed=+saved.peak||0}catch{}
}
function choose(kind){pick16=0;try{pick16=Number(localStorage.getItem("paint16-"+kind))||0}catch{}
selected=kind;fleet.forEach((o,i)=>o.visible=i===kind);
shadow.scale.set(kind===5?.36:1,kind===5?.445:1,1);
document.querySelectorAll('#garage button').forEach((b,i)=>{b.classList.toggle('chosen',kind===i);b.setAttribute('aria-pressed',kind===i);});
readStats();reset()
}
$('garage').innerHTML='';
if(sprint&&!circuit)roster.forEach((name,k)=>{let btn=document.createElement('button');btn.textContent=tr15(name);btn.onclick=()=>choose(k);$('garage').appendChild(btn)});
function saveRun(){sync14();saveGhost16();
newBest=!record||time<record;
if(newBest)record=time;
topSpeed=max(topSpeed,peak);
try{localStorage.setItem(id,JSON.stringify({time:record,peak:topSpeed}))}catch{}
}
const chart=$('mini').getContext('2d');
function mapHUD(){
let g=chart;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,150,168);
g.fillStyle='rgba(9,16,31,.80)';g.strokeStyle='#ffffff49';g.lineWidth=1;g.beginPath();g.roundRect(1,1,148,166,17);g.fill();g.stroke();
if(circuit){
g.lineJoin='round';for(let [w,col] of [[8,'#081021'],[3,accent]]){g.lineWidth=w;g.strokeStyle=col;g.stroke(course.line)}
let [px12,py12]=course.screen(course.at(pitCenter,pitSide*pitOffset));g.fillStyle='#ffca34';g.beginPath();g.arc(px12,py12,6,0,PI*2);g.fill();g.font='900 9px Arial';g.fillStyle='#141b28';g.textAlign='center';g.fillText('P',px12,py12+3);
let [u,y]=course.screen(course.at(0));g.fillStyle='white';g.fillRect(u-3,y-3,6,6);
for(let b of rivals){let p=location14(section14(b.d),b.side);marker14(g,b,...course.screen(p))}
let p={x:worldX,z:worldZ,h:heading};g.save();g.translate(...course.screen(p));g.rotate(p.h);g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,4);g.lineTo(-6,6);g.closePath();g.strokeStyle='#101626';g.stroke();g.fill();g.restore();
g.font='bold 11px Arial';g.textAlign='center';g.fillText(race[0].toUpperCase(),75,17);g.fillStyle=accent;g.fillText('PIT '+stops+'  /  '+Math.ceil(L-t)+' M',75,159);return}
let overview=state!==1,range=overview?L:225,z0=max(0,min(L-range,t-40)),z1=z0+range;
let cx=path(t),span=42;
for(let z=z0;z<z1;z+=3)span=max(span,abs(path(z)-cx)+6);
const X=a=>75+(a-cx)*64/span,Y=z=>150-(z-z0)*124/range;
g.lineCap=g.lineJoin='round';
for(let [w,col] of [[14,'#ffffff46'],[11,'#151c2a'],[3,accent]]){
g.beginPath();for(let z=z0;z<=z1;z++)g.lineTo(X(path(z)),Y(z));g.strokeStyle=col;g.lineWidth=overview?w*.45:w;g.stroke()}
for(let z=500;z<=L;z+=500)if(z>=z0&&z<=z1){g.fillStyle='#fff';g.fillRect(X(path(z))-9,Y(z)-2,18,4)}
for(let b of rivals)if(b.d>=z0&&b.d<=z1)marker14(g,b,X(path(b.d)+b.side),Y(b.d));
g.save();g.translate(X(x),Y(max(0,min(t,L))));g.rotate(heading);g.beginPath();g.moveTo(0,-11);g.lineTo(8,8);g.lineTo(0,5);g.lineTo(-8,8);g.closePath();g.fillStyle='#fff';g.strokeStyle='#0c1328';g.lineWidth=2;g.stroke();g.fill();g.restore();
g.fillStyle=accent;g.font='bold 11px Arial';g.textAlign='center';g.fillText(Math.max(0,Math.ceil(L-t))+' M',75,17)
}
const jets=[];
for(let side of [-1,1]){
let flame=mesh(new T.ConeGeometry(.105,1,12),new T.MeshBasicMaterial({color:new T.Color(.24,1.5,4),transparent:true,opacity:.91,blending:T.AdditiveBlending,depthWrite:false}),car);
flame.rotation.x=PI/2;flame.position.set(side*(night?.91:.69),night?.28:desert?.42:.33,0);jets.push(flame)}
function hud(){
let active=boosting&&state===1&&!wall;
for(let [index,o] of jets.entries()){o.visible=active&&(selected!==5||index===0);o.position.x=selected===5?.21:(index?1:-1)*[.69,.69,.875,.11,.76][selected];o.position.y=[.33,.42,.25,.45,.32,.55][selected];o.scale.y=.62+Math.random()*.54;o.position.z=[2.26,2.76,2.39,2.09,2.46,.83][selected]+o.scale.y/2}
$('fuel').classList.toggle('boost',active);$('fill').style.width=charge+'%';$('pct').textContent=tr15(Math.ceil(charge)+'%');
$('notice').textContent=tr15(state===1&&wall?(hitReverse13?'W / ↑  ·  OLDINGA':'S / ↓  ·  ORQAGA'):state===1&&reverse13?'R  ·  W / ↑  OLDINGA':state===1&&off&&!wall?'ZAXIRA HUDUDI  ·  YO‘LGA QAYTING':state!==1||off||$('slide').style.display==='block'?'':circuit?guidance():!sprint&&t>220&&t<380?'BURILISH  ·  '+Math.ceil(380-t)+' M':active?'NITRO  »  '+Math.round(v*3.6)+' KM/H':(sprint||t<220)&&charge>0?'NITRO  /  SHIFT':'');
mapHUD();pitHud();if(reverse13&&!service){$('pit12').innerHTML='';$('notice').textContent=tr15('R  ·  W / ↑  OLDINGA')}
}

document.querySelectorAll('#menu > button').forEach((o,i)=>{o.classList.toggle('active',i===level);o.onclick=()=>{if(i!==level){loadTrack(i)}else reset()}})

$('tracks').replaceChildren();
if(circuit)events.slice((level-4)*3,(level-3)*3).forEach(([name,country,meters],i)=>{
let b=document.createElement('button');b.innerHTML=tr15(name+'<small>'+country+' · '+(meters/1000).toFixed(3)+' KM</small>');b.classList.toggle('chosen',index===i);b.setAttribute('aria-pressed',i===index);b.onclick=()=>i===index?reset():loadTrack(level,i);$('tracks').append(b)
});
function guidance(){
let warning='',closest=Infinity;
for(let z=0;z<max(95,v*4)&&z<L-t;z+=6){
 let bend=course.bend(t+z,13),k=abs(bend)/26;
 if(k<.0023)continue;
 let p=cars11[selected],mu15=grip11(v)/(9.81+p[5]*v*v),limit=Math.sqrt(9.81*mu15/max(.0001,k-mu15*p[5]))*.91;
 let dist=max(0,(v*v-limit*limit)/(2*min(selected===5?12:35,grip11(v*.72)*.80)))+.37*v;
 if(v>limit+1&&dist>=z)return 'TORMOZ  ·  '+Math.round(limit*3.6)+' KM/H  ·  '+(bend>0?'O‘NG':'CHAP');
 if(z<closest&&z<max(70,v*2.35)){closest=z;warning=(bend>0?'O‘NG':'CHAP')+'  ·  '+(z?z+' M':'HOZIR')}
}
return warning||lap+' / '+laps+'  ·  '+race[0].toUpperCase()
}
function format(a){return Math.floor(a/60)+':'+(a%60).toFixed(2).padStart(5,'0')}
function mode(s){document.body.classList.toggle('home16',s===0);document.body.classList.toggle('bots14',bots14);
document.body.classList.toggle('running16',s===1);
document.body.classList.toggle('stopped16',s>1);
$('resume16').hidden=s!==2;$('resume16').textContent=tr15('DAVOM ▶');
$('again16').textContent=tr15('QAYTA ↻');$('house16').textContent=local16('Garaj','Garage','Гараж');
if(s===1)document.activeElement?.blur();
$('tele12').hidden=!circuit||s!==1;document.body.classList.toggle('race12',circuit&&s===1);setup.hidden=s!==0;setup.style.display=s===0?'flex':'none';$('pit12').innerHTML='';setupLabels();
$('garage').hidden=circuit||!sprint||s!==0;
$('subtitle').textContent=tr15(circuit?race[0].toUpperCase():sprint?roster[selected].toUpperCase():'RALLY  /  16');
signals.forEach(o=>o.material.color.set(s===1&&count14<=0?0x00fa52:0xff1724));
if(s!==1)sound(false);dirty=true;state=s;$('hint').hidden=$('menu').hidden=s===1;$('go').textContent=tr15(['START ▶','','DAVOM ▶','QAYTA ↻'][s]);$('msg').textContent=tr15(['','','PAUZA',(newBest?'YANGI REKORD  ':'FINISH  ')+format(time)][s]);$('pause').textContent=tr15(s===2?'▶':'II');$('best').textContent=tr15('REKORD  '+(record?format(record):'—'));$('fast').textContent=tr15('MAX  '+(topSpeed?topSpeed+' KM/H':'—'));if(s===0)home16()}
// Gameplay parameters in SI units. These are approximations, not telemetry.
// mass incl. driver, wheelbase, effective wheel power, launch limit, dry mu,
// downforce / mass / v², peak steering, yaw response, body compliance
const cars11=[
 [1660,2.83,221000,7.4,1.02,.00019,.55,.122,.060],
 [2130,3.28,249000,6.9,.98,.00010,.56,.153,.076],
 [1420,2.83,478000,10.9,1.28,.00122,.49,.086,.032],
 [803,3.36,667000,12.8,1.72,.0056,.39,.058,.012],
 [1545,2.98,483000,10.3,1.39,.00122,.46,.107,.027],
 [228,1.47,196000,12.4,1.51,.00077,.355,.093,.041]
];
let shiftCut=0,driveGear=0,rumble=0,heave=0,heaveRate=0;
let yawRate=0,ax=0,ay=0,steerAngle=0,pitch=0,roll=0,rollRate=0,pitchRate=0,throttle=0,pedal=0,impact=0,bank=0,accumulator=0;
let ghost16=null,track16=[],prior16=[],cursor16=0,last16=-1,best16=0,bank16=0;
const blue16=new T.MeshBasicMaterial({color:0x46f6ff,transparent:true,opacity:.22,depthWrite:false,side:T.FrontSide});
function resetGhost16(){
 if(ghost16){scene.remove(ghost16);ghost16.traverse(o=>{if(o.isInstancedMesh)o.dispose()});ghost16=null}
 track16=[];prior16=[];cursor16=0;bank16=0;last16=-1;
 $('delta16').hidden=true;
 if(bots14)return;
 try{
 let ghost=JSON.parse(localStorage.getItem('gh16-'+id));
 if(ghost?.points?.length>=2&&ghost.time===record){prior16=ghost.points;best16=ghost.time}
 }catch{}
 if(prior16.length){
  ghost16=fleet[selected].clone();ghost16.traverse(o=>{if(o.isMesh){o.material=blue16;o.castShadow=false;if(o.geometry.type==='PlaneGeometry')o.visible=false}});
  scene.add(ghost16);ghost16.visible=false
 }
}
function logGhost16(){
 if(bots14||time-last16<.0999)return;
 last16=time;track16.push([Math.round(1000*time),Math.round((circuit?worldX:x)*100),Math.round((circuit?worldZ:-t)*100),Math.round(heading*1000),Math.round(progress14()*10),Math.round(bank*1000)])
}
function saveGhost16(){
 if(bots14||record&&time>record)return;
 last16=-1;logGhost16();try{localStorage.setItem('gh16-'+id,JSON.stringify({time:min(record||time,time),points:track16}))}catch{}
}
function drawGhost16(){
 if(!ghost16)return;
 ghost16.visible=false;$('delta16').hidden=true;
 if(state!==1||time>=best16)return;
 let ms=time*1000;
 while(cursor16<prior16.length-2&&prior16[cursor16+1][0]<ms)cursor16++;
 let a=prior16[cursor16],b=prior16[cursor16+1],f=clamp11((ms-a[0])/max(1,b[0]-a[0]),0,1),lerp=k=>a[k]+(b[k]-a[k])*f;
 ghost16.position.set(lerp(1)/100,.018,lerp(2)/100);
 ghost16.rotation.set(0,-lerp(3)/1000,selected===5?-lerp(5)/1000:0,'YXZ');
 let d=car.position.distanceTo(ghost16.position);
 ghost16.visible=d>2.2&&d<145;
 let diff=Math.round(progress14()-lerp(4)*.1);
 $('delta16').hidden=false;$('delta16').textContent=tr15('REKORD')+'　'+(diff>=0?'+':'')+diff+' m';
 $('delta16').style.color=diff>=0?'#51ffcd':'#ffad82'
}
function beep16(go){
 if(!audio||muted)return;
 let a=audio.ac,o=a.createOscillator(),g=a.createGain(),at=a.currentTime;
 o.frequency.value=go?1050:525;o.connect(g);g.connect(audio.out);g.gain.setValueAtTime(.37,at);
 g.gain.exponentialRampToValueAtTime(.001,at+(go?.54:.21));o.start(at);o.stop(at+.56)
}
function switch16(){camera16=(camera16+1)%4;dirty=true;$('cam16').blur()}
function raceUI16(yaw,rot,pos,dt){
 let bike=selected===5,tall=selected<2;
 let rpm=min(1,.135+.811*v/[57,53,81,100,92,98][selected]/[.236,.389,.54,.692,.844,1.06][driveGear]+(throttle*.084));
 $('rpm16').style.setProperty('--rpm',Math.round(100*rpm)+'%');
 $('gear16').textContent=reverse13?'R':v<.23&&!throttle?'N':driveGear+1;
 if(view13>.001||service||state!==1)return;
 if(camera16===1||camera16===2){
  let back=camera16===1?(bike?3.6:5.65):12,h=camera16===1?(tall?2.18:1.36):6.37;
  cam.position.set(pos.x+sin(yaw)*back,h,pos.z+cos(yaw)*back);
  cam.lookAt(pos.x-sin(yaw)*10,camera16===1?.72:0,pos.z-10*cos(yaw));cam.fov=(camera16===1?66:59)+v*.085
 }else if(camera16===3){
  let front=bike?.78:1.4,h=tall?1.68:bike?1.25:.97;
  car.visible=false;cam.position.set(pos.x-sin(rot)*front,h+heave,pos.z-cos(rot)*front);
  cam.lookAt(pos.x-sin(rot)*25,h-.91+pitch*4,pos.z-cos(rot)*25);cam.fov=74+v*.1
 }
 bank16+=((bike?-.19*bank:-.018*clamp11(ay/12,-1.8,1.8))-bank16)*(1-Math.exp(-dt*7));
 cam.rotateZ(bank16);cam.fov+=boosting?3:0;
 cam.position.y+=.017*rumble*sin(time*67)+min(1,v/43)*.006*sin(time*39)
}

let pick16=0,ready16=false;
const colors16=[0xc2f320,0xff5317,0x8027ec,0xec1023,0x1157d4,0x0c51ce];
const code16=['TERRA','DUNE','VOLT','APEX','STORM','RUSH'],num16=['01','02','03','16','24','07'];
const local16=(uz,en,ru)=>language15==='uz'?uz:language15==='en'?en:ru;
function apply16(){
 const base=colors16[selected];
 const colors=[base,0xf1f5fa,0x202433,0xffa704,0x02c9bf,selected===3?0x2461ff:0xf2143a];
 for(const [mesh,m,c] of coatings)if(m.userData.id16===selected){
  m.color.set(colors[pick16]);c.color.set(colors[pick16])
 }
 dirty=true;return colors
}
function logo16(){return '<svg viewBox="0 0 48 28" width="44" height="28" fill="#ff3c36"><path d="M0 27 11 1h6L6 27zm10 0L21 1h10l-4 9h7l4-9h10L37 27H27l4-10h-7l-4 10z"/></svg>'}
function map16(){
 let points=circuit?race[3]:Array.from({length:65},(_,i)=>[i*5,level===3?0:path(L*i/64)*.64]).flat();
 let xx=points.filter((n,i)=>i%2===0),yy=points.filter((n,i)=>i%2===1),a=Math.min(...xx),b=Math.min(...yy),w=Math.max(...xx)-a,h=Math.max(...yy)-b,p=max(w,h)*.072;
 return '<svg viewBox="'+[a-p,b-p,w+2*p,h+2*p].join(' ')+'"><path fill="none" stroke="#eef3ff" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-width="2" d="M'+points.join(' ')+(circuit?'Z':'')+'"/><circle cx="'+xx[0]+'" cy="'+yy[0]+'" r="'+p*.77+'" fill="#ff453e"/></svg>'
}
function home16(){
 if(!ready16||state!==0)return;
 let h=$('home16'),l=local16,colors=apply16(),stats=cars11[selected];
 let pair=(a,b)=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>';
 let b=(id,s)=>'<button id="'+id+'">'+s+'</button>';
 let field=(id,u,n)=>b(id,'<small>'+u+'</small><strong>'+n+' <span>⌄</span></strong>');
 let tab=['F1','NASCAR','MotoGP','Hisor','Qizilqum','Neon','Sprint'];
 h.innerHTML=`
 <div class="roof"><div class="badge">${logo16()} HISOR<span>RALLY</span></div>
 <div class="tabs">${tab.map((name,i)=>'<button data-l="'+[4,5,6,0,1,2,3][i]+'" class="'+([4,5,6,0,1,2,3][i]===level?'is':'')+'">'+name+'</button>').join('')}</div>
 <div class="opts">${b('lang16',language15.toUpperCase()+' ⌄')}${b('qual16',['ECO','HD','PHOTO'][quality8])}${b('sound16','<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 9h4l5-5v16l-5-5H2z"/><path d="'+(muted?'M16 8l7 8m0-8-7 8':'M15 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>')}${b('full16','<svg width="16" height="16" viewBox="0 0 24 24"><path d="M2 9V2h7m6 0h7v7m0 6v7h-7m-6 0H2v-7" stroke="currentColor" fill="none" stroke-width="2.5"/></svg>')}</div></div>
 <button id="day16"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${night?'M18 17A10 10 0 0 1 7 4a9 9 0 1 0 11 13Z':late16?'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4m-9 2 3 3m15-3-3 3':'M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0'}"/></svg>${night?l('Tun','Night','Ночь'):late16?l('Shom','Sunset','Закат'):l('Kunduz','Day','День')} ${night?'':'⌄'}</button><div class="sheet">
 <div class="type16"><u></u>${['CROSSOVER','PICKUP','SUPERCAR','FORMULA 1','STOCK CAR','MOTOGP'][selected]}</div>
 <div class="name16">${code16[selected]} <span>${num16[selected]}</span></div>
 <div class="specs">${pair(l('QUVVAT','POWER','МОЩНОСТЬ'),Math.round(stats[2]/1000)+' <i>kW</i>')}${pair(l('VAZN','MASS','МАССА'),stats[0]+' <i>kg</i>')}${pair(l('REKORD','BEST','РЕКОРД'),record?format(record):'—')}</div>
 <div class="swatches">${colors.map((c,i)=>'<button data-c="'+i+'" aria-label="'+l('Rang','Paint','Цвет')+' '+(i+1)+'" style="--paint:#'+c.toString(16).padStart(6,'0')+'" class="'+(i===pick16?'is':'')+'"></button>').join('')}</div>
 ${level===3?b('swap16','‹　'+tr15(roster[selected])+'　›'):''}
 </div>
 <div id="spin16"></div>
 <div class="orbit"><span>↶</span> 360° <span>↷</span></div>
 <div class="dock">
 <div class="circuit">${map16()}<div><small>${circuit?race[1]:'UZB'}　 /　 ${(L/1000).toFixed(3)} KM</small><strong>${circuit?race[0]:title}</strong></div>${circuit?b('prev16','‹')+b('next16','›'):''}</div>
 <div class="options16">
 ${field('mode16',l('REJIM','MODE','РЕЖИМ'),bots14?tr15('3 BOT BILAN'):tr15('YAKKA'))}
 ${bots14?field('skill16',l('DARAJA','LEVEL','УРОВЕНЬ'),tr15(modes14[skill14])):''}
 ${circuit?field('lap16',l('AYLANA','LAPS','КРУГИ'),laps):''}
 ${field('sky16',l('OB-HAVO','WEATHER','ПОГОДА'),tr15(weatherNames[weather]))}
 ${field('tire16',l('SHINA','TYRES','ШИНЫ'),tr15(compound<0?'AUTO':tyres[compound]))}
 </div>
 ${b('race16',l('START','RACE','СТАРТ')+' <span>❯❯</span>')}
 </div>
 <div class="keys16">${l('W A S D　Boshqarish　　 SHIFT　Nitro　　 SPACE　Drift　　 C　Kamera　　 B　Pit　　 P　Pauza','W A S D　Drive　　 SHIFT　Nitro　　 SPACE　Drift　　 C　Camera　　 B　Pit　　 P　Pause','W A S D　Руль　　 SHIFT　Нитро　　 ПРОБЕЛ　Дрифт　　 C　Камера　　 B　Пит　　 P　Пауза')}</div>
 `;
 const click=(id,f)=>{if($(id))$(id).onclick=e=>{e.currentTarget.blur();f()}};
 for(const el of h.querySelectorAll('[data-l]'))el.onclick=()=>{if(+el.dataset.l!==level)loadTrack(+el.dataset.l)};
 for(const el of h.querySelectorAll('[data-c]'))el.onclick=()=>{pick16=+el.dataset.c;try{localStorage.setItem('paint16-'+selected,pick16)}catch{}home16()};
 click('lang16',()=>{document.querySelector('[data-lang='+({uz:'en',en:'ru',ru:'uz'})[language15]+']').click();home16()});
 click('qual16',()=>{panel.querySelectorAll('button')[(quality8+1)%3].click();home16()});
 click('sound16',()=>{$('audio').click();home16()});
 click('full16',()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})});
 $('day16').disabled=night;click('day16',()=>{late16=!late16;home16()});click('race16',start);click('swap16',()=>choose((selected+1)%6));click('mode16',()=>config14(!bots14,skill14));click('skill16',()=>config14(true,(skill14+1)%3));
 click('prev16',()=>loadTrack(level,(index+2)%3));click('next16',()=>loadTrack(level,(index+1)%3));
 for(let [i,o] of [['lap16','laps12'],['sky16','weather12'],['tire16','tyres12']])click(i,()=>$(o).click());
 let spin=$('spin16'),drag;
 spin.onpointerdown=e=>{spin.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle16,tilt16]};
 spin.onpointermove=e=>{if(drag){angle16=drag[2]-(e.clientX-drag[0])*6/innerWidth;tilt16=clamp11(drag[3]+(e.clientY-drag[1])*2/innerHeight,.045,.82);dirty=true}};
 spin.onlostpointercapture=()=>drag=null;
 spin.onwheel=e=>{zoom16=clamp11(zoom16+e.deltaY*.0006,.8,1.3);dirty=true};
 spin.ondblclick=()=>{zoom16=1;tilt16=.19;angle16=-2.21;dirty=true}
}

function initMotion(){
 shiftCut=driveGear=rumble=heave=heaveRate=0;
 yawRate=ax=ay=steerAngle=pitch=roll=rollRate=pitchRate=throttle=pedal=impact=bank=accumulator=0
}
const clamp11=(a,l,h)=>max(l,min(h,a));
function grip11(speed,runoff=false){
 let p=cars11[selected],surface=level===0?.75:desert?.71:night?.86:1;
 let edge=runoff?(level===0?.62:desert?.58:night?.74:.81):1;
 // Interpolate tyre response across a drying or wetting track.
 let set=[[1,.71,.46],[.858,.969,.76],[.73,.85,.93]][tyreNow];
 let wet=clamp11(water/.47,0,2),k=wet<1?0:1;
 let traction=set[k]+(set[k+1]-set[k])*(wet-k);
 let tempDelta=heat-[88,70,56][tyreNow];
 let tempGrip=circuit?1-min(.25,Math.pow(max(0,abs(tempDelta)-13)/105,1.4)*.52):1;
 let film=water**2*clamp11((speed-29)/54,0,1)*[.31,.15,.056][tyreNow];
 return traction*tempGrip*(1-film)*(.65+.35*min(1,wear/45))*p[4]*surface*edge*(9.81+p[5]*speed*speed)
}
function move11(dt,steer,gas,brake){
 let [mass,wb,power,launch,mu,down,lock,lag,soft]=cars11[selected],bike=selected===5;
 let ease=(a,b,tau)=>a+(b-a)*(-Math.expm1(-dt/tau));
 turn=ease(turn,steer,steer?(turn*steer<0?.057:.089):.046);
 if(abs(turn)<.0002)turn=0;
 throttle=ease(throttle,(gas||boosting)&&!brake?1:0,gas?.097:.041);
 pedal=ease(pedal,brake?1:0,brake?.055:.081);
 let cap=limits[selected],boostCap=maxBoost[selected];
 let offset=circuit?x:x-path(t),halfTrack=bike?0:.94;
 let curb=level===3?0:max(0,1-abs(abs(abs(offset)-width-.45)-halfTrack)/.53);
 rumble=curb*min(1,v/10);
 let grip=grip11(v,off)*(1-.12*rumble);
 let fraction=v/[57,53,81,100,92,98][selected],gears=[.236,.389,.54,.692,.844,1.06];
 while(driveGear<5&&fraction>gears[driveGear]){driveGear++;shiftCut=[.125,.14,.059,.028,.085,.043][selected]}
 while(driveGear>0&&fraction<gears[driveGear-1]-.038)driveGear--;
 shiftCut=max(0,shiftCut-dt);
 let dragC=power/(mass*cap**3),drag=dragC*v*v;
 let resistance=(desert?.42:.19)+(!gas&&!boosting?.55+.018*v:0)+(off?.86+.055*v:0);
 let output=power*(boosting?1.72:1);
 let drive=(petrol>0?1:.14)*throttle*(shiftCut>0?.28:1)*min(launch*(boosting?1.34:1),output/(mass*max(4,v)));
 // Dynamic rear load, weight transfer and braking stability.
 let rear=[.49,.47,.59,.56,.52,.52][selected];
 let cg=[.65,.76,.42,.29,.49,.59][selected],load=9.81+down*v*v;
 let rearLoad=clamp11(rear+ax*cg/(wb*load),.08,.91);
 let driven=selected<2?1:rearLoad;
 drive=min(drive,grip*driven);
 let demand=drive*(1-pedal)-pedal*min(grip*.975,bike?12.7:46)-handbrake*grip*.31;
 // Combined tire demand. Leave steering authority under braking.
 let steerMax=Math.atan(wb*grip*1.32/max(1,v*v));
 steerAngle=turn*min(lock,steerMax);
 let desired=v*Math.tan(steerAngle)/wb;
 let budget=grip*Math.sqrt(max(.03,1-(.78*min(1,abs(desired*v)/grip))**2));
 let pull=clamp11(demand,-budget,budget);
 let lateral=Math.sqrt(max(0,grip*grip-pull*pull))*(1-.37*handbrake);
 let transfer=clamp11((rearLoad-rear)*2,-.55,.55);
 let frontGrip=1-.29*max(0,transfer)-.1*pedal*pedal;
 let wanted=clamp11(desired*frontGrip,-lateral/max(1,v),lateral/max(1,v));
 yawRate=ease(yawRate,wanted,lag*(1+.42*handbrake));
 let slip=heading-travel;
 let scrub=abs(sin(slip))*min(lateral,abs(ay))*.65;
 ax=pull-drag-resistance-scrub;
 let prevV=v;
 v=clamp11(v+ax*dt,0,boostCap);ax=(v-prevV)/dt;
 if(v<.015&&!gas&&!boosting)v=0;
 peak=max(peak,Math.round(v*3.6));
 // Velocity and body yaw diverge during rear slip. Side force limits rotation of momentum.
 let rate=clamp11(yawRate,-lateral/max(1,v),lateral/max(1,v));
 let slideGoal=(.056+.10*max(0,-transfer)+.045*water*throttle)*clamp11(yawRate*v/grip,-1,1)*(1+.6*pedal)+handbrake*turn*min(bike?.38:.60,v*.032);
 let bodySlip=ease(slip,slideGoal,handbrake>.2?.169:.126);
 let delta=clamp11(bodySlip-slip,-dt*2.45,dt*2.45);
 travel+=rate*dt;heading=travel+slip+delta;
 ay=rate*v;
 // Damped suspension response to longitudinal and lateral load transfer.
 let targetRoll=clamp11(soft*ay/9.81,-.095,.095),targetPitch=clamp11(soft*ax/13,-.047,.042);
 rollRate+=dt*(185*(targetRoll-roll)-21*rollRate);roll+=dt*rollRate;
 pitchRate+=dt*(216*(targetPitch-pitch)-23*pitchRate);pitch+=dt*pitchRate;
 let bump=rumble*(.026+.015*sin(t*PI/1.5));
 heaveRate+=dt*(680*(bump-heave)-31*heaveRate);heave+=dt*heaveRate;
 bank=ease(bank,clamp11(Math.atan2(ay,9.81),-.91,.91),.085)
}
// Keep speed nonnegative for the tire, engine and pit models. Direction is a separate gear.
let reverse13=false,hold13=0,impactTime13=0,hitReverse13=false,blockReverse13=false,view13=0;
let shove15=0,previous13=null,trail13=[];
function clear13(){shove15=0;
 reverse13=hitReverse13=blockReverse13=false;view13=hold13=impactTime13=0;previous13=null;trail13.length=0
}
function savePose13(){
 const X=circuit?worldX:x,Z=circuit?worldZ:-t;
 previous13={t,x,X,Z,heading,roadAngle,off,lap};
 let a=trail13[trail13.length-1];
 if(!a||Math.hypot(a.X-X,a.Z-Z)>.115){
 trail13.push(previous13);if(trail13.length>7)trail13.shift()
 }
}
function hit11(){
 let speed=v,back=previous13;
 let tangent=circuit?roadAngle:Math.atan(slope(t)),normal=sin(travel-tangent);
 let glance=!reverse13&&v>4&&abs(normal)<.67&&cos(travel-tangent)>0&&
  (circuit?!lane12(t)||pitSide*x<width:t>0&&t<L);
 shove15=0;
 if(glance){
  let loss=abs(normal),sign=Math.sign(circuit?x:x-path(t))||1;
  t=back.t;x=back.x;worldX=back.X;worldZ=back.Z;roadAngle=back.roadAngle;off=back.off;
  let kick=-sign*(.045+.26*loss);
  travel+=kick-Math.atan2(normal,cos(travel-tangent));heading=travel;
  v*=Math.sqrt(1-normal*normal)*(.968-.21*loss);
  yawRate=0;turn*=.45;impact=min(1,.08+speed*loss/23);impactTime13=.35;trail13.length=0;
  return
 }
 // Use only recently occupied free space for contact recoil. No steering toward the track.
 for(let i=trail13.length-1;i>=0;i--){
  let a=trail13[i];
  if(a.lap!==lap||Math.hypot(previous13.X-a.X,previous13.Z-a.Z)>min(.62,.18+speed*.016))break;
  back=a
 }
 t=back.t;x=back.x;worldX=back.X;worldZ=back.Z;heading=back.heading;travel=heading;roadAngle=back.roadAngle;off=back.off;
 trail13.length=0;
 if(impactTime13<=0||speed>3)impact=min(1,speed/35);
 impactTime13=.85;hitReverse13=reverse13;wall=true;
 v=turn=yawRate=steerAngle=throttle=pedal=handbrake=driveGear=shiftCut=ax=ay=0;
 boosting=false;last9=null
}
function reverseMotion13(dt,steer,accelerate,forward,hand){
 let bike=selected===5,maxSpeed=bike?2.5:7.5;
 let oldV=v;
 let accel=forward||hand?-min(10,grip11(v,off)):accelerate?(bike?2.1:4.8)*(off?.68:1):-3.3;
 v=clamp11(v+accel*dt,0,maxSpeed);
 turn+=(steer-turn)*(1-Math.exp(-dt/.082));
 steerAngle=turn*cars11[selected][6];
 yawRate=-v*Math.tan(steerAngle)/cars11[selected][1];
 heading+=yawRate*dt;travel=heading;
 ax=(oldV-v)/dt;ay=-v*yawRate;
 pitch+=(clamp11(ax*.003,-.03,.03)-pitch)*dt*8;
 roll*=Math.exp(-dt*7);bank*=Math.exp(-dt*7);heave*=Math.exp(-dt*7);
 rumble=handbrake=pedal=throttle=shiftCut=driveGear=0;
 if(!v&&(forward||!accelerate)){reverse13=false;hold13=0;trail13.length=0}
}
let worldX=0,worldZ=0,roadAngle=0;function place(z){clear13();initMotion();last9=null;marks9=[];puffs9=[];if(track9){track9.count=0;smoke9.geometry.setDrawRange(0,0)}boosting=false;t=z;x=path(z);heading=travel=Math.atan(slope(z));
if(circuit){let p=course.at(z);worldX=p.x;worldZ=p.z;heading=travel=roadAngle=p.h;x=0}v=turn=handbrake=0;wall=off=false;dirty=true}
function reset(){init12();resetGhost16();document.activeElement?.blur();newBest=boosting=false;sessionBoost=peak=0;charge=100;lastSafe=checkpoint=time=0;keys={};place(0);setupField14();mode(0)}choose(selected)
function recover(){if(state===1&&!service&&count14<=0){pitActive=called=stopped=false;time+=3;place(circuit?max(0,lastSafe-10):lastSafe);if(!circuit)checkpoint=500*Math.floor(t/500)}}
$('recover').onclick=recover;
function start(){panel.hidden=true;enableAudio();if(state===3)reset();mode(1)}
function pause(){if(state===1)mode(2);else if(state===2)start()}
$('go').onclick=start;$('pause').onclick=pause;$('reset').onclick=reset;
onblur=()=>{keys={};if(state===1)pause()}
onkeydown=e=>{let k=key15(e);if(k==='shift'||k==='n')e.preventDefault();if(k.startsWith('arrow')||k===' ')e.preventDefault();if(e.repeat)return;if(k==='c'){switch16()}else if(k==='b'){callPit()}else if(k==='m'){if(state===1)pause()}else if(k==='f')recover();else if(k==='r')reset();else if(k==='p'||k==='escape')pause();else if(k==='enter'||(state===0&&['w','arrowup','s','arrowdown','n','shift'].includes(k)))start();keys[k]=true}
onkeyup=e=>keys[key15(e)]=false
document.querySelectorAll('[data-k]').forEach(o=>{o.onpointerdown=e=>{o.setPointerCapture(e.pointerId);keys[o.dataset.k]=true;if(!state)start();o.classList.add('on')};o.onlostpointercapture=()=>{keys[o.dataset.k]=false;o.classList.remove('on')}})
// Resolve contacts in the track's longitudinal and transverse axes.
function contacts15(dt){
 if(!bots14||wall||service||pitActive)return;
 const bike=selected===5,len=bike?2.12:selected===3?5.05:4.55,w=bike?.84:1.98;
 const side=circuit?x:x-path(t),z=progress14(),angle=travel-(circuit?roadAngle:Math.atan(slope(t)));
 const direction=reverse13?-1:1;
 for(const b of rivals){
  if(b.finish||b.wait)continue;
  let gap=b.d-z;
  if(circuit)gap-=Math.round(gap/L)*L;
  let dx=b.side-side,px=w-abs(dx),pz=len-abs(gap);
  if(px<=0||pz<=0)continue;
  let sideSign=dx<0?-1:1,s=gap<0?-1:1;
  let closing=(direction*v*cos(angle)-b.speed)*s;
  if(pz<px&&abs(cos(angle))>.55){
   if(closing>0){if(closing>4)impactTime13=.82;
    let impulse=closing*.57;
    b.speed=clamp11(b.speed+s*impulse,0,maxBoost[selected]);
    v=clamp11(v-s*impulse*direction*Math.sign(cos(angle)),0,maxBoost[selected]);
    impact=max(impact,min(.87,closing/27));
    pitchRate+=s*min(.44,closing*.025)
   }
   b.d+=s*min(pz,.75);
  }else{
   let sideSpeed=max(0,direction*v*sin(angle)*sideSign);
   b.side+=sideSign*min(px,.26);
   shove15=-sideSign*min(5,sideSpeed*.55+px*3);
   v*=Math.exp(-dt*(.32+sideSpeed*.047));
   impact=max(impact,min(.6,.06+sideSpeed/13))
  }
 }
}

function step(dt){
let gas=keys.w||keys.arrowup,brake=keys.s||keys.arrowdown,steer=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),drift=keys[' '];
if(count14>0){let n=Math.ceil(count14);count14=max(0,count14-dt);if(Math.ceil(count14)!==n)beep16(count14===0);if(!count14)signals.forEach(o=>o.material.color.set(0x00fa52));return}
time+=dt;
sync14();logGhost16();
impact*=Math.exp(-dt*7);impactTime13=max(0,impactTime13-dt);
if(!brake)blockReverse13=false;
if(update12(dt)){
 blockReverse13=!!brake;reverse13=false;hold13=0;wall=false;trail13.length=0;return
}
if(wall){
 // A held accelerator must not repeatedly drive through the barrier.
 if(!(gas||brake||keys.shift||keys.n)||(hitReverse13?(!gas&&!steer):(!brake&&!steer))){
  bank*=Math.exp(-dt*6);pitch*=Math.exp(-dt*8);roll*=Math.exp(-dt*8);return
 }
 wall=false
}
if(!reverse13){
 hold13=brake&&!gas&&!drift&&!blockReverse13&&v<.045?hold13+dt:0;
 if(hold13>=.24){
  reverse13=true;v=0;travel=heading;trail13.length=0;turn=0;boosting=false
 }
}
savePose13();
if(reverse13){
 reverseMotion13(dt,steer,brake&&!gas,gas,drift)
}else{
let request=keys.shift||keys.n;
let limited=circuit&&(pitActive||(called&&t>=pitCenter-224&&t<pitCenter-55));
if(limited&&v*3.6>pitLimit-.8){gas=false;if(v*3.6>pitLimit+.4)brake=true}
boosting=!limited&&!!(request&&charge>0&&!brake&&!off&&!drift);
if(boosting){charge=max(0,charge-dt*20);sessionBoost+=dt}
else if(!request&&!off&&v>6)charge=min(100,charge+dt*5);
handbrake+=((drift&&v>4?1:0)-handbrake)*min(1,dt*(drift?13:5));
move11(dt,steer,gas,brake);
}
contacts15(dt);
let slide15=shove15*dt;shove15*=Math.exp(-5.7*dt);
let signed13=reverse13?-v:v;
view13+=((reverse13?1:0)-view13)*(1-Math.exp(-dt*7));
if(circuit){
worldX+=signed13*dt*sin(travel)+slide15*cos(roadAngle);worldZ+=slide15*sin(roadAngle)-signed13*dt*cos(travel);
let hit=course.locate(worldX,worldZ,t);
t=hit.t;x=hit.x;roadAngle=hit.h;
let pitArea=lane12(t)&&pitSide*x>width;
off=abs(x)>width&&!pitArea;
let rel=heading-roadAngle;
let reach=abs(cos(rel))*(selected===5?.37:1.03)+abs(sin(rel))*(selected===5?1.04:2.42);
if(!off&&!pitArea&&t>=0&&cos(rel)>.45)lastSafe=min(L-2,t);
if(lane12(t)&&pitSide*x>0){
 let edge=pitSide*x-width;
 if(edge+reach>=14.03||(abs(t-pitCenter)<54&&abs(edge-3.85)<reach+.2))hit11()
}else if(abs(x)+reach>=boundary(t,x))hit11();
lights.forEach(o=>o.material.emissive.set(brake?0xff7766:0xed0000));
if(t>=L&&!wall){if(lap<laps){t-=L;lap++;lastSafe=0;called=stopped=pitActive=false}else{t=L;saveRun();mode(3)}}
return}
let old=t;t+=signed13*dt*cos(travel);x+=signed13*dt*sin(travel)+slide15;
off=abs(x-path(t))>width;
if(!off&&t>=0&&t<L)lastSafe=min(t,checkpoint+499);
if(abs(x-path(t))+(selected===5?.35:1.06)*abs(cos(heading))+(selected===5?1.05:2.32)*abs(sin(heading))>=boundary(t,x-path(t))||t< -15||t>L+12)hit11();
lights.forEach(o=>o.material.emissive.set(brake?0xff7766:0xed0000));
if(t>=checkpoint+500&&t<L&&!wall&&old<checkpoint+500){checkpoint+=500;if(!off)lastSafe=t}

if(t>=L&&old<L&&!wall&&checkpoint===L-500){t=L;saveRun();mode(3)}

}
refresh15=()=>{
 shown14='';modeButtons14();mode(state);
 document.querySelectorAll('#garage button').forEach((b,i)=>b.textContent=tr15(tr15(roster[i])));
 hud();hud14();dirty=true
};
const room16=new T.Scene(),lens16=new T.PerspectiveCamera(29,1,.05,120);
const tex16=new Uint16Array(512*256*4);
for(let j=0,k=0;j<256;j++)for(let i=0;i<512;i++){
 let a=i*2*PI/512,b=(j/256-.5)*PI,h=sin(b),x=cos(a)*cos(b),z=sin(a)*cos(b);
 let panel=h>.05&&((abs(x/h)<2&&abs(abs(z/h)-.61)<.145)||(abs(z/h)<3.1&&abs(abs(x/h)-1.45)<.16));
 let value=panel?6.6:abs(h-.17)<.028?2.5:h>0?.12+.25*h:.052;
 for(let f of [value*.91,value*.97,value*1.12,1])tex16[k++]=T.DataUtils.toHalfFloat(f)
}
let soft16=new T.DataTexture(tex16,512,256,T.RGBAFormat,T.HalfFloatType);
soft16.mapping=T.EquirectangularReflectionMapping;soft16.magFilter=soft16.minFilter=T.LinearFilter;soft16.needsUpdate=true;
room16.environment=soft16;
for(let [x,y,z,c,n] of [[-5,6,-4,0xfff5ef,2.35],[3,2,1,0xc7e3ff,3.1],[-1,2,6,0xb8cfff,1.4]]){
 let lamp=new T.DirectionalLight(c,n);lamp.position.set(x,y,z);room16.add(lamp)
}
room16.add(new T.HemisphereLight(0xe1eaff,0x746e80,.48));
const bg16=document.createElement('canvas'),sky16=new T.CanvasTexture(bg16);
sky16.colorSpace=T.SRGBColorSpace;sky16.minFilter=T.LinearFilter;sky16.generateMipmaps=false;
const floor16=new T.Scene(),ort16=new T.OrthographicCamera(-1,1,1,-1,0,2);
let refl16=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{base:{value:sky16},refl:{value:refl16.texture},cut:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 u;uniform sampler2D base,refl;uniform float cut;
void main(){
 vec3 c=texture2D(base,u).rgb;
 float g=fract(sin(dot(gl_FragCoord.xy,vec2(32.77,5.63)))*4776.);
 vec4 s=texture2D(refl,u+vec2(0.,(g-.5)*.007),1.6);
 float a=smoothstep(cut-.24,cut+.025,u.y)*.36;
 gl_FragColor=vec4(c*(1.-a*s.a)+s.rgb*a,1.);
 #include <colorspace_fragment>
}`}),floor16);
let bgKey16='',angle16=-2.21,tilt16=.19,zoom16=1;
function backdrop16(W,H,X,Y,mobile){
 const key=[W,H,selected,X,Y].join('/');
 if(key===bgKey16)return;
 bgKey16=key;sky16.dispose();bg16.width=W;bg16.height=H;let g=bg16.getContext('2d'),h=Y+(mobile?-.022:.005)*H;
 function wash(a,b,r,c,d){let v=g.createRadialGradient(a,b,0,a,b,r);v.addColorStop(0,c);v.addColorStop(1,d);g.fillStyle=v;g.fillRect(0,0,W,H)}
 g.fillStyle='#0b0f16';g.fillRect(0,0,W,H);
 wash(X,h,W*.58,'#8795a4','#13192300');
 let band=g.createLinearGradient(0,h*.25,0,h);band.addColorStop(0,'#0c132100');band.addColorStop(.94,'#23314066');band.addColorStop(1,'#111722aa');g.fillStyle=band;g.fillRect(0,0,W,h);
 for(let j=-2;j<9;j++){
  let px=j*W/6;g.fillStyle='#16202a63';g.fillRect(px,0,1,h);g.fillStyle='#f0faff17';g.fillRect(px+1,0,1,h)
 }
 let size=min(W*.31,H*.52);
 g.save();g.translate(X+size*.16,h-.035*H);g.transform(1,0,-.23,1,0,0);g.textAlign='center';g.font='900 '+size+'px Arial';
 g.fillStyle='#ebf7ff14';g.fillText(['01','02','03','16','24','07'][selected],0,0);g.restore();
 for(let [start,end,y,d] of [[.25,.55,.14,-.13],[.74,1.08,.08,.19],[.85,1.14,.05,.19],[.12,1,.95,0]]){
  g.beginPath();g.moveTo(W*start,h*(y+.31*(d!==0)));g.lineTo(W*end,h*(y+d+.31*(d!==0)));g.lineWidth=d?H*.004:H*.002;g.strokeStyle='#e4faff';g.shadowColor='#bfeaff';g.shadowBlur=H*.027;g.stroke();g.shadowBlur=H*.009;g.stroke();g.shadowBlur=0
 }
 let floor=g.createLinearGradient(0,h,0,H);floor.addColorStop(0,'#4b5561');floor.addColorStop(.36,'#242a34');floor.addColorStop(1,'#070b12');g.fillStyle=floor;g.fillRect(0,h,W,H-h);
 g.save();g.translate(X,h);g.scale(1,.33);let pool=g.createRadialGradient(0,0,0,0,0,W*.46);pool.addColorStop(0,'#d3edff7a');pool.addColorStop(1,'#759cc300');g.fillStyle=pool;g.fillRect(-W,0,W*2,H*3);g.restore();
 g.fillStyle='#08111c44';g.strokeStyle='#08111c55';g.lineWidth=1;
 for(let j=-6;j<=6;j++){g.beginPath();g.moveTo(X+j*W*.078,h);g.lineTo(X+j*W*.42,H);g.stroke()}
 for(let f of [.03,.099,.245,.54])g.fillRect(0,h+H*f,W,1);
 let pix=g.getImageData(0,0,W,H),ar=pix.data;
 for(let k=0;k<ar.length;k+=4){let n=(Math.random()-.5)*(k>h*W*4?13:5);ar[k]+=n;ar[k+1]+=n;ar[k+2]+=n}
 g.putImageData(pix,0,0);sky16.needsUpdate=true
}
function showroom16(){
 let W=r.domElement.width,H=r.domElement.height,mobile=innerWidth<=680&&innerHeight>innerWidth,ratio=W/H;
 let X=W*(mobile?.50:.647),Y=H*(mobile?.358:.454);
 backdrop16(W,H,X,Y,mobile);
 let bike=selected===5,wide=[5.08,5.97,5.26,5.58,5.51,2.67][selected],lift=[.86,.91,.55,.46,.63,.62][selected];
 let span=min(W*(mobile?.89:.625),H*(mobile?.58:bike?1.03:1.4)),dist=wide*H/(span*.517)*zoom16;
 lens16.aspect=ratio;lens16.setViewOffset(W,H,W*.5-X,H*.5-Y,W,H);
 lens16.position.set(sin(angle16)*dist*cos(tilt16),lift+dist*sin(tilt16),cos(angle16)*dist*cos(tilt16));lens16.lookAt(0,lift,0);
 lens16.updateMatrixWorld();let h16=new V(0,0,0).project(lens16).y*.5+.5;
 floor16.children[0].material.uniforms.cut.value=h16;
 for(let o of jets)o.visible=false;room16.add(car);car.visible=true;car.position.set(0,0,0);car.rotation.set(0,0,0);shadow.visible=false;
 refl16.setSize(Math.ceil(W*.42),Math.ceil(H*.42));car.scale.y=-1;r.setRenderTarget(refl16);r.setClearColor(0,0);r.render(room16,lens16);
 car.scale.y=1;shadow.visible=true;
 r.setRenderTarget(null);r.render(floor16,ort16);r.autoClear=false;r.clearDepth();r.render(room16,lens16);r.autoClear=true;scene.add(car)
}

ready16=true;home16();$('cam16').onclick=switch16;
$('again16').onclick=()=>{reset();start()};$('house16').onclick=reset;
$('resume16').onclick=start;
let spinTime=0,raf,prev=performance.now();
dispose=()=>{cancelAnimationFrame(raf);for(let [,a,b] of coatings){a.dispose();b.dispose()}r.setRenderTarget(null);let resources=new Set([target,mirror,sun.shadow,sky,soft16,sky16,refl16]);for(let root of [scene,post,floor16])root.traverse(o=>{if(o.isInstancedMesh)resources.add(o);if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);for(let a of Object.values(o.material))if(a?.isTexture)resources.add(a)}});resources.forEach(o=>o.dispose());r.renderLists.dispose()};

function frame(now){let dt=min(.12,(now-prev)/1000);prev=now;raf=requestAnimationFrame(frame);if(!dirty&&state!==1)return;dirty=false;if(state===1)accumulator+=dt;while(accumulator>=1/120&&state===1){accumulator-=1/120;step(1/120)}
let elapsed=min(.1,(now-spinTime)/1000);spinTime=now;
for(let w of wheels)if(w.kind===selected){if(state===1)w.hub.rotation.x-=elapsed*(reverse13?-v:v)/w.r*(selected===5&&!w.front?1-.78*handbrake:1);else if(!state)w.hub.rotation.x=0;w.pivot.rotation.y=w.front?-(state===0?.14:steerAngle):0}

led.emissiveIntensity=(reverse13?(keys.w||keys.arrowup):(keys.s||keys.arrowdown))?3.8:1.24;
let pos=circuit?{x:worldX,z:worldZ,h:0}:{x,z:-t,h:0},yaw=-travel-pos.h,rot=-heading-pos.h;
let lean=bank/.91;
car.position.set(pos.x,.018+heave,pos.z);car.rotation.set(pitch,rot,selected===5?-bank:roll,'YXZ')
if(pilot){pilot.rotation.z=-lean*min(.245,v*.012);pilot.position.x=lean*min(.065,v*.003);pilot.rotation.x=state===1?-.085*min(1,v/42):0}
if(glow9){glow9.visible=selected===2;glow9.position.set(pos.x,.069,pos.z);glow9.rotation.set(-PI/2,rot,0,'YXZ');glow9.material.uniforms.boost.value=boosting?1:0}
car.visible=true;let bike7=selected===5,tall=selected<2,portrait=cam.aspect<.85;
if(state===0){showroom16();return;
}else{
let back=(portrait?9.76:tall?8.31:7.36)*(bike7?.691:1);
cam.position.set(pos.x+sin(yaw)*back,bike7?2.19:tall?3.306:2.564,pos.z+cos(yaw)*back);
cam.lookAt(pos.x-sin(yaw)*9,tall?.41:.12,pos.z-9*cos(yaw));cam.fov=(portrait?68:56)+v*.119}
if(view13>.001&&state!==0&&!service){
 let h=selected===5?6:10.1;
 cam.position.lerp(new V(pos.x+sin(yaw)*2.4,h,pos.z+cos(yaw)*2.4),view13);
 let ahead=9-9.37*view13;
 cam.lookAt(pos.x-sin(yaw)*ahead,(tall?.41:.12)*(1-view13),pos.z-cos(yaw)*ahead)
}
drawField14();drawGhost16();raceUI16(yaw,rot,pos,elapsed);pitRender(yaw);if(impact>.002){cam.position.y+=impact*.095*sin(time*75);cam.position.x+=impact*.081*cos(time*55)}
cam.updateProjectionMatrix();sound(state===1,v,reverse13?(keys.s||keys.arrowdown):boosting||keys.w||keys.arrowup,off||rumble>.5||abs(heading-travel)>(handbrake>.14?.145:.24),selected,boosting,impactTime13>.64);
let sliding=state===1&&v>4&&handbrake>.14&&abs(heading-travel)>.145;
$('slide').style.display=sliding?'block':'none';
spray.material.size=sliding?.17:.066;spray.material.opacity=sliding?.76:.46;
bikeFx(elapsed,sliding);spray.visible=!bike7&&v>2&&(!sprint||sliding||off);if(state===1&&!bike7){for(let i=0;i<900;i+=3){let a=rand(),xx=(i%2?1:-1)*(.93+rand()*a*(sliding?1.65:.83)),zz=(sliding||i%4<2?1.47:-1.2)+a*(.5+v*.085);pts[i]=car.position.x+xx*cos(rot)+zz*sin(rot);pts[i+1]=car.position.y+.1+a*rand()*v*.023;pts[i+2]=pos.z+zz*cos(rot)-xx*sin(rot)}snow.attributes.position.needsUpdate=true}
$('recover').style.display=state===1&&!service&&(wall||off||cos(heading-roadAngle)<0)?'block':'none';
$('dist').textContent=tr15((circuit?lap+'/'+laps+'  ·  ':'')+max(0,Math.floor(t))+' / '+L+' M');$('bar').style.width=max(0,min(100,t/L*100))+'%';$('speed').textContent=tr15((reverse13?'R ':'')+Math.round(v*3.6));$('speed').style.color=reverse13?'#ffdf80':'';$('clock').textContent=tr15(format(time));hud();hud14();draw()}
raf=requestAnimationFrame(frame)

}
loadTrack(4)
