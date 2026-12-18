(function(){'use strict';
const $=id=>document.getElementById(id);
function fail(m){const e=$('err');e.textContent=m;e.classList.remove('hide')}
if(!window.THREE){fail('Three.js failed to load. Check that lib/three.min.js is present.');return}
let S={sound:true,best:0,ovs:5,diff:1,mode:'quick',bt:'mix'};
try{Object.assign(S,JSON.parse(localStorage.getItem('ec3d')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('ec3d',JSON.stringify(S))}catch(e){}};
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- audio (synthesised, no files) ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function snd(d,f,v,type){if(!S.sound)return;const a=ac();if(!a)return;try{const n=a.createBuffer(1,Math.max(1,a.sampleRate*d|0),a.sampleRate),b=n.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*Math.pow(1-i/b.length,type==='lowpass'?.6:2);const s=a.createBufferSource();s.buffer=n;const fl=a.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;const g=a.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(a.destination);s.start()}catch(e){}}
const sfx={hit:q=>snd(.09,1800+q*1500,.5+q*.6),bounce:()=>snd(.05,420,.35),cheer:()=>{snd(1.8,800,.55,'lowpass');snd(1.2,1600,.15)},wkt:()=>{snd(.2,1200,.7);snd(.9,500,.5,'lowpass')},umpire:()=>snd(.25,2600,.25)};

/* ---------- renderer / scene ---------- */
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:devicePixelRatio<2,powerPreference:'high-performance'})}catch(e){fail('WebGL is not available on this device or browser.');return}
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x76b7ea);sc.fog=new THREE.Fog(0xa9d3ee,70,190);
const cam=new THREE.PerspectiveCamera(48,1,.1,400);
sc.add(new THREE.HemisphereLight(0xffffff,0x3b6a2c,.85));
const sun=new THREE.DirectionalLight(0xfff0cf,1.15);sun.position.set(26,48,30);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:5,far:130});sc.add(sun);
const mat=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.7:r,metalness:m||0});
function mesh(g,m,x,y,z,p){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;if(p)p.add(o);return o}
const Cy=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||12),Sp=(r,w,h)=>new THREE.SphereGeometry(r,w||16,h||12),Bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z);

// ground with mown stripes
(function(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let i=0;i<16;i++){x.fillStyle=i%2?'#3f8a33':'#37792d';x.fillRect(0,i*32,512,32)}
 for(let i=0;i<3000;i++){x.fillStyle='rgba(20,60,15,'+Math.random()*.12+')';x.fillRect(Math.random()*512,Math.random()*512,2,3)}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;const g=new THREE.Mesh(new THREE.CircleGeometry(62,64),new THREE.MeshStandardMaterial({map:t,roughness:.95}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;sc.add(g);
 const pc=document.createElement('canvas');pc.width=64;pc.height=512;const p=pc.getContext('2d');p.fillStyle='#b99b64';p.fillRect(0,0,64,512);for(let i=0;i<900;i++){p.fillStyle='rgba(90,66,30,'+Math.random()*.15+')';p.fillRect(Math.random()*64,Math.random()*512,2,2)}
 const pt=new THREE.Mesh(new THREE.PlaneGeometry(3.2,22.5),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(pc),roughness:.9}));pt.rotation.x=-Math.PI/2;pt.position.set(0,.012,0);pt.receiveShadow=true;sc.add(pt);
 const lm=new THREE.MeshBasicMaterial({color:0xffffff});for(const z of[-8.8,8.8]){const l=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.07),lm);l.rotation.x=-Math.PI/2;l.position.set(0,.02,z);sc.add(l)}
 for(const z of[-10.1,10.1])for(const x of[-.11,0,.11])mesh(Cy(.017,.017,.71,6),mat(0xf0e6c8),x,.36,z,sc);
 const rope=new THREE.Mesh(new THREE.TorusGeometry(36,.09,6,96),new THREE.MeshBasicMaterial({color:0xffffff}));rope.rotation.x=Math.PI/2;rope.position.y=.1;sc.add(rope)})();

// stands, crowd, boards, floodlights, big screen
const stand=new THREE.Mesh(new THREE.CylinderGeometry(60,39.5,14,64,1,true),new THREE.MeshStandardMaterial({color:0x5b6572,roughness:.9,side:THREE.DoubleSide}));stand.position.y=6.6;sc.add(stand);
const NC=1500,crowd=new THREE.InstancedMesh(Bx(.5,.8,.4),new THREE.MeshStandardMaterial({roughness:.9}),NC),cb=[],dm=new THREE.Object3D(),pal=[0xd23a32,0x2d7ee0,0xf2c230,0xf4f4f4,0x2fa04c,0xf07c1c,0x8d3fc0],tc=new THREE.Color();
for(let i=0;i<NC;i++){const a=Math.random()*6.2832,y=1.1+(i%5)*2.2,r=40.8+y*1.55;cb.push([Math.cos(a)*r,y,Math.sin(a)*r,Math.random()*6.28,a]);crowd.setColorAt(i,tc.setHex(pal[(Math.random()*pal.length)|0]))}
sc.add(crowd);let excite=.3,cf=0;
const adc=[0xc7202a,0x0a4aa8,0xf2b705,0x1a9a58];
for(let i=0;i<44;i++){const a=i/44*6.2832,b=mesh(Bx(3.2,1,.12),new THREE.MeshBasicMaterial({color:adc[i%4]}),Math.cos(a)*37.6,.55,Math.sin(a)*37.6,sc);b.lookAt(0,.55,0);b.castShadow=false}
for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*56,z=Math.sin(a)*56;mesh(Cy(.5,.8,34,8),mat(0x888e96),x,17,z,sc);const p=mesh(Bx(9,5,.5),new THREE.MeshBasicMaterial({color:0xfffbe8}),x,35,z,sc);p.lookAt(0,10,0)}
const scrC=document.createElement('canvas');scrC.width=512;scrC.height=224;const scrT=new THREE.CanvasTexture(scrC);
const scr=mesh(Bx(16,7,.4),new THREE.MeshBasicMaterial({map:scrT}),0,12,-49,sc);scr.lookAt(0,6,0);scr.castShadow=false;
function drawScr(a,b){const x=scrC.getContext('2d');x.fillStyle='#06121f';x.fillRect(0,0,512,224);x.fillStyle='#e7c978';x.font='bold 46px Georgia';x.textAlign='center';x.fillText('ELITE CRICKET 3D',256,70);x.fillStyle='#fff';x.font='bold 64px Georgia';x.fillText(a||'',256,150);x.font='28px Georgia';x.fillText(b||'',256,196);scrT.needsUpdate=true}drawScr('WELCOME','International T20');

/* ---------- characters ---------- */
const skin=mat(0xc08a60,.5),dark=mat(0x14100e,.85),white=mat(0xf6f6f1,.7),navy=mat(0x0e2a6a,.35,.25),jersey=mat(0x1c50c8,.55),metal=mat(0x9aa3ad,.3,.8);
function person(shirt,pants){const g=new THREE.Group();mesh(Cy(.23,.18,.65),mat(shirt),0,1.25,0,g);for(const s of[-.12,.12])mesh(Cy(.1,.08,.85,8),mat(pants),s,.45,0,g);mesh(Sp(.14,12,10),skin,0,1.76,0,g);mesh(Sp(.15,12,6),mat(shirt),0,1.8,0,g).scale.y=.7;
 const arm=new THREE.Group();arm.position.set(.29,1.5,0);mesh(Cy(.055,.05,.62,8),mat(shirt),0,-.27,0,arm);g.add(arm);g.arm=arm;mesh(Cy(.055,.05,.62,8),mat(shirt),-.29,1.23,0,g);return g}

// the batsman: stylised but detailed (face, ears, hair, helmet + grill, pads, gloves, bat)
const P=new THREE.Group();P.position.set(0,0,9.7);sc.add(P);
const body=new THREE.Group();body.rotation.y=-1.25;P.add(body);
for(const s of[-.17,.17]){mesh(Cy(.11,.085,.95),white,s,.5,0,body);mesh(Bx(.21,.58,.15),white,s,.36,-.1,body);mesh(Bx(.17,.1,.32),dark,s,.06,-.05,body);mesh(Sp(.09),white,s,.68,-.1,body).scale.y=.8}
mesh(Cy(.3,.24,.72,18),jersey,0,1.32,0,body);mesh(Bx(.62,.09,.34),jersey,0,1.64,0,body);mesh(Bx(.3,.04,.02),white,0,1.5,-.25,body);mesh(Cy(.09,.1,.14),skin,0,1.76,0,body);
const head=new THREE.Group();head.position.set(0,1.92,0);head.rotation.y=1.2;body.add(head);
mesh(Sp(.17,24,18),skin,0,0,0,head).scale.set(.92,1.12,1);mesh(Sp(.12,16,12),skin,0,-.09,-.045,head).scale.set(1.05,.75,.9);
mesh(Sp(.034,10,8),skin,0,-.025,-.17,head).scale.set(.9,1.3,1.2);
for(const s of[-1,1]){mesh(Sp(.03,10,8),skin,s*.172,-.01,0,head).scale.set(.5,1.2,.9);mesh(Sp(.027,10,8),white,s*.065,.03,-.148,head).scale.z=.5;mesh(Sp(.014,8,6),dark,s*.065,.03,-.168,head);mesh(Bx(.06,.011,.012),dark,s*.065,.075,-.155,head).rotation.z=s*.12;mesh(Sp(.05,10,8),dark,s*.11,.03,.06,head).scale.set(.4,1.3,1)}
mesh(Bx(.07,.014,.014),mat(0x8a3b35),0,-.085,-.155,head);mesh(Sp(.178,16,12),dark,0,.05,.04,head).scale.set(.95,.9,.9);
const hel=mesh(new THREE.SphereGeometry(.215,20,14,0,6.283,0,1.75),navy,0,.04,.01,head);mesh(Bx(.3,.018,.14),navy,0,.1,-.2,head).rotation.x=.25;
for(const x of[-.07,0,.07])mesh(Cy(.005,.005,.17,5),metal,x,-.045,-.215,head);for(const y of[.0,-.05,-.1])mesh(Bx(.2,.006,.006),metal,0,y,-.212,head);
const SW=new THREE.Group();SW.position.set(0,1.45,0);P.add(SW);
const arm1=mesh(Cy(.055,.05,.5,8),jersey,.3,-.05,0,SW);arm1.rotation.z=-1.2;mesh(Sp(.085,10,8),white,.5,-.16,0,SW).scale.set(1.2,1,1);
mesh(Cy(.022,.022,.32,8),dark,.5,-.16,0,SW);const blade=mesh(Bx(.13,.74,.055),mat(0xd8b678,.45),.5,-.7,0,SW);mesh(Bx(.02,.7,.058),mat(0xb08a4a,.5),.5,-.7,0,SW);mesh(Bx(.09,.16,.06),mat(0x1c50c8),.5,-.36,0,SW);
const swRest=()=>{SW.rotation.set(0,-.35,.1)};swRest();

const bowler=person(0xd32f2f,0xffffff);sc.add(bowler);const fielders=[];
for(const[x,z]of[[0,13.6],[2.4,12.6],[-27,8],[-17,-15],[20,-17],[28,3],[-6,-27],[10,-28],[24,22]]){const f=person(0xd32f2f,0xffffff);f.position.set(x,0,z);f.home=[x,z];f.rotation.y=Math.atan2(-x,-z);sc.add(f);fielders.push(f)}
const ump=person(0x222222,0x222222);ump.position.set(1.6,0,-10.8);sc.add(ump);

// ball + trail
const ball={p:new THREE.Vector3(),v:new THREE.Vector3(),m:mesh(Sp(.11,12,8),mat(0xb3121f,.4),0,0,0,sc),on:false,bounced:false,hit:false,cc:false,air:false,pre:true};ball.m.visible=false;
const TR=14,tg=new THREE.BufferGeometry(),tp=new Float32Array(TR*3);tg.setAttribute('position',new THREE.BufferAttribute(tp,3));const trail=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));trail.frustumCulled=false;sc.add(trail);const th=[];

/* ---------- game state ---------- */
const TYPES=[{n:'FAST',s:33,bz:6.4},{n:'MEDIUM',s:26,bz:6},{n:'SPIN',s:19,bz:5.4,turn:1.8},{n:'YORKER',s:32,bz:8.6},{n:'BOUNCER',s:34,bz:3.8,up:1.9},{n:'SWING',s:30,bz:6.2,sw:1}];
const SH={def:{a:0,v:3,n:'Defence'},drive:{a:0,v:25,n:'Straight Drive'},cover:{a:.8,v:25,n:'Cover Drive'},cut:{a:1.5,v:22,n:'Square Cut'},pull:{a:-1.15,v:27,n:'Pull Shot'},loft:{a:.1,v:24,l:1,n:'Lofted Shot'}};
let st='menu',G={},cur=TYPES[0],wait=0,runT=0,sw=null,celeb=0,camMode=0,camLook=new THREE.Vector3(0,1,-4),keys={},t0=0,orbit=0,swing=0;
function newGame(){G={runs:0,w:0,b:0,ovs:+S.ovs,target:S.mode==='chase'?Math.round(S.ovs*(5.5+S.diff*1.6)+rnd(2,9)):0,over:false}}
function ovTxt(){return((G.b/6)|0)+'.'+G.b%6}
function hud(){$('sc').textContent=G.runs+'/'+G.w;$('ov').textContent=ovTxt()+(S.mode==='prac'?' ov':' / '+G.ovs+' ov');
 const rr=G.b?(G.runs*6/G.b).toFixed(2):'0.00';$('rr').textContent='RR '+rr;let inf='';
 if(G.target){const need=G.target-G.runs,left=G.ovs*6-G.b;inf='Target '+G.target+' | need '+Math.max(0,need)+' off '+left+' balls | RRQ '+(left?Math.max(0,need*6/left).toFixed(2):'-')}
 $('info').textContent=inf;drawScr(G.runs+'/'+G.w,'Overs '+ovTxt()+(G.target?'  Target '+G.target:''))}
function banner(t,ms){const b=$('banner');b.textContent=t;b.classList.add('on');clearTimeout(banner.h);banner.h=setTimeout(()=>b.classList.remove('on'),ms||1500)}
function show(m){$('menu').classList.toggle('hide',m!=='menu');for(const i of['hud','pad'])$(i).classList.toggle('hide',m==='menu'||m==='end');$('end').classList.toggle('hide',m!=='end')}
function startMatch(){ac();newGame();show('play');st='idle';wait=1.4;hud();banner('Play!',900);sfx.umpire()}
function finish(){st='end';let t,s;
 if(G.target){if(G.runs>=G.target){t='You won!';s='Chased '+G.target+' with '+G.runs+'/'+G.w+' in '+ovTxt()+' overs.';sfx.cheer()}else{t='You lost';s='Fell '+(G.target-G.runs)+' runs short ('+G.runs+'/'+G.w+').'}}
 else{t='Innings over';s=G.runs+'/'+G.w+' in '+ovTxt()+' overs.';if(G.runs>S.best){S.best=G.runs;save();s+=' New best!'}}
 $('et').textContent=t;$('es').textContent=s;show('end')}
function bowl(){const pool=S.bt==='mix'?TYPES:TYPES.filter(t=>t.n===S.bt);cur=pool[(Math.random()*pool.length)|0];$('bt').textContent=cur.n;st='run';runT=0;ball.m.visible=false;ball.on=false;trail.visible=false;th.length=0;sw=null;swRest()}
function release(){const sp=cur.s*(S.diff===0?.86:S.diff===2?1.08:1),rx=.35,ry=2.1,rz=-9.6;let bx=rnd(-.5,.5)*(1+S.diff*.4);if(Math.random()<.09)bx=(Math.random()<.5?1:-1)*rnd(1.7,2.2);if(cur.sw)bx*=.5;
 const tb=(cur.bz-rz)/sp;ball.p.set(rx,ry,rz);ball.v.set((bx-rx)/tb,(4.9*tb*tb-ry)/tb,sp);Object.assign(ball,{on:true,bounced:false,hit:false,cc:false,air:false,pre:true,sd:Math.random()<.5?1:-1});ball.m.visible=true;trail.visible=true;st='fly';sfx.umpire()}
function done(r,txt,o){if(st==='msg')return;o=o||{};st='msg';wait=2.1;ball.on=false;ball.m.visible=false;trail.visible=false;if(!o.wide)G.b++;if(o.w){G.w++;sfx.wkt()}G.runs+=r+(o.wide?1:0);
 if(o.wide)G.b+=0;banner(txt,1800);if(r>=4||o.w)excite=1.3;if(r>=4){celeb=1.2;sfx.cheer()}else if(r>0)snd(.5,700,.2,'lowpass');if(o.wide)wait=1.3;o.wide&&(G.b=G.b);hud();ball.rebowl=!!o.wide}
function doSwing(k){if(st!=='run'&&st!=='fly')return;if(sw)return;ac();sw={s:SH[k],k,el:0,hit:false}}
function contact(){const k=sw.s,t=cl(1-Math.abs(sw.el-.14)/.2,0,1),b=ball.p;sw.hit=true;
 if(sw.el>.45||t<.08||Math.abs(b.x-.2)>1.25||b.y>2.1||b.y<.02)return;
 const q=t*(1-.18*Math.abs(b.x))*(b.y>1.3&&sw.k!=='pull'&&sw.k!=='def'?.7:1);let a=k.a+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*.45,v,vy;ball.hit=true;ball.pre=false;ball.bounced=false;sfx.hit(q);
 if(q<.22&&sw.k!=='def'){v=rnd(7,11);ball.v.set(rnd(-5,5),rnd(1,4),v);banner('Edge!',700);return}
 const sp=k.v*(sw.k==='def'?1:.35+.85*q);v=sp;vy=k.l?5+9*q:(sw.k==='pull'&&b.y>.9?2+2.5*q:.3+.5*q);if(sw.k==='def')vy=.2;
 ball.v.set(Math.sin(a)*v,vy,-Math.cos(a)*v);ball.air=!!k.l;if(q>.8&&sw.k!=='def')banner('Perfect timing!',600)}
function bounce(){ball.bounced=true;ball.p.y=.11;if(ball.pre&&!ball.hit){ball.v.y=Math.abs(ball.v.y)*.6*(cur.up||1);ball.v.z*=.82;ball.v.x+=(cur.turn||0)*ball.sd;ball.pre=false;sfx.bounce()}else{ball.v.y=Math.abs(ball.v.y)*.5;if(ball.v.y<1)ball.v.y=0;ball.v.x*=.92;ball.v.z*=.92}}
function after(dt){const b=ball.p;let near=null,nd=1e9;for(const f of fielders){const d=Math.hypot(f.position.x-b.x,f.position.z-b.z);if(d<nd){nd=d;near=f}}
 if(near){const dx=b.x-near.position.x,dz=b.z-near.position.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,6.5*dt);near.position.x+=dx/l*s;near.position.z+=dz/l*s;near.rotation.y=Math.atan2(dx,dz)}
 const hd=Math.hypot(b.x,b.z-9.7);
 if(hd>36){const six=!ball.bounced;done(six?6:4,six?'SIX!':'FOUR!');return}
 if(!ball.bounced&&!ball.cc&&nd<1.5&&b.y>.5&&b.y<2.4&&ball.v.y<4){ball.cc=true;if(Math.random()<.8){done(0,'OUT! Caught',{w:true});return}}
 if(ball.bounced&&nd<1.1){const r=hd<9?0:hd<18?1:hd<27?2:3;done(r,r?r+(r>1?' runs':' run'):'Dot ball');return}
 const sp=Math.hypot(ball.v.x,ball.v.z);if(ball.bounced&&ball.p.y<=.12&&sp<1.2){const r=hd<9?0:hd<18?1:hd<27?2:3;done(r,r?r+(r>1?' runs':' run'):'Dot ball')}}
function fly(dt){const b=ball.p,v=ball.v;
 if(sw&&!sw.hit&&!ball.hit&&b.z>8.7&&b.z<10.2)contact();
 if(!ball.hit&&b.z>10.1){const hitSt=Math.abs(b.x)<.2&&b.y<.72;
  if(hitSt){done(0,Math.random()<.35&&b.y<.45?'OUT! LBW':'OUT! Bowled',{w:true});return}
  if(Math.abs(b.x)>1.45||b.y>2.3){done(0,'Wide',{wide:true});return}
  done(0,'Dot ball');return}
 if(ball.pre&&cur.sw)v.x+=cur.sw*ball.sd*2.4*dt;
 v.y-=9.8*dt;b.addScaled(v,dt);
 if(b.y<.11&&v.y<0)bounce();
 if(ball.bounced&&b.y<=.12&&ball.hit){const f=Math.pow(.55,dt);v.x*=f;v.z*=f}
 if(ball.hit)after(dt);
 if(!ball.hit){const eta=(8.9-b.z)/Math.max(8,v.z),on=eta>.05&&eta<.3;$('tm').classList.toggle('go',on);$('tm').firstChild.style.width=cl(100*(1-eta/1.2),0,100)+'%'}else{$('tm').classList.remove('go');$('tm').firstChild.style.width='0'}}

/* ---------- input ---------- */
document.querySelectorAll('#pad button').forEach(b=>{const f=e=>{e.preventDefault();doSwing(b.dataset.s)};b.addEventListener('pointerdown',f)});
const KM={' ':'drive',Enter:'drive',ArrowUp:'drive',a:'pull',A:'pull',d:'cover',D:'cover',e:'cut',E:'cut',w:'loft',W:'loft',s:'def',S:'def',ArrowDown:'def'};
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key==='c'||e.key==='C')cycleCam();else if(KM[e.key]&&st!=='menu'){e.preventDefault();doSwing(KM[e.key])}});addEventListener('keyup',e=>{keys[e.key]=false});
let sx=0,sy=0,sd=false;const cv=$('c');
cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;sd=true;ac()});
cv.addEventListener('pointerup',e=>{if(!sd)return;sd=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(st==='menu')return;if(Math.abs(dx)<22&&Math.abs(dy)<22)doSwing('drive');else if(Math.abs(dx)>Math.abs(dy))doSwing(dx<0?'pull':'cover');else doSwing(dy<0?'loft':'def')});
function cycleCam(){camMode=(camMode+1)%3}
$('cam').onclick=cycleCam;$('snd').onclick=()=>{S.sound=!S.sound;save();$('snd').textContent='Sound '+(S.sound?'on':'off')};$('snd').textContent='Sound '+(S.sound?'on':'off');
$('quit').onclick=()=>{st='menu';show('menu')};$('home').onclick=()=>{st='menu';show('menu')};$('again').onclick=startMatch;
for(const[id,k]of[['mode','mode'],['ovs','ovs'],['diff','diff'],['btype','bt']])$(id).value=S[k];
$('best').textContent=S.best?'Best score: '+S.best:'';
$('play').onclick=()=>{S.mode=$('mode').value;S.ovs=+$('ovs').value;S.diff=+$('diff').value;S.bt=$('btype').value;save();startMatch()};

/* ---------- loop ---------- */
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.2?64:48;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const CP=[[.9,2.5,16.2,0,1,-4],[9,2.4,11,-2,1.1,5],[0,9,21,0,0,-2]],tv=new THREE.Vector3();
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-t0)/1000||.016);t0=ts;const T=ts/1000;
 if(st==='run'){runT+=dt;const k=cl(runT/1.25,0,1);bowler.position.set(.3,0,-17+k*6.4);bowler.rotation.y=0;bowler.position.y=Math.abs(Math.sin(runT*9))*.08;bowler.arm.rotation.x=runT>.8?(runT-.8)/.45*6.4*.55:Math.sin(runT*9)*.5;if(runT>=1.22)release()}
 else if(st==='fly'){fly(dt);if(st==='fly')bowler.arm.rotation.x=cl(bowler.arm.rotation.x+dt*3,0,7)}
 else if(st==='msg'){wait-=dt;bowler.arm.rotation.x*=.95;if(wait<=0){const over=S.mode!=='prac'&&(G.b>=G.ovs*6||G.w>=10||(G.target&&G.runs>=G.target));if(over)finish();else{for(const f of fielders){f.position.set(f.home[0],0,f.home[1])}bowl()}}}
 else if(st==='idle'){wait-=dt;if(wait<=0)bowl()}
 // batsman animation
 if(sw){sw.el+=dt;const e=sw.el,p=cl(e/.26,0,1),ez=1-Math.pow(1-p,3),end=1.15+sw.s.a*.55;SW.rotation.y=-.9+(end+.9)*ez;SW.rotation.z=sw.s.l?.1+ez*.9:.1;SW.rotation.x=sw.k==='def'?.2:0;body.rotation.y=-1.25+ez*(sw.s.a)*.25;if(e>.55)sw=null}
 else{swRest();body.rotation.y+=(-1.25-body.rotation.y)*Math.min(1,dt*8);if(celeb>0){celeb-=dt;SW.rotation.z=1.4;SW.rotation.y=-.2}}
 P.position.y=Math.sin(T*2)*.008;
 // ball trail
 if(ball.on){ball.m.position.copy(ball.p);ball.m.rotation.x+=dt*20;th.unshift(ball.p.x,ball.p.y,ball.p.z);if(th.length>TR*3)th.length=TR*3;for(let i=0;i<TR*3;i++)tp[i]=th[i]!==undefined?th[i]:th[th.length-3+(i%3)]||0;tg.attributes.position.needsUpdate=true}
 // crowd
 excite+=(.3-excite)*dt*.4;if(++cf%3===0){for(let i=0;i<NC;i++){const c=cb[i];dm.position.set(c[0],c[1]+Math.abs(Math.sin(T*5+c[3]))*.35*excite,c[2]);dm.rotation.y=-c[4]-1.57;dm.updateMatrix();crowd.setMatrixAt(i,dm.matrix)}crowd.instanceMatrix.needsUpdate=true}
 // camera
 if(st==='menu'||st==='end'){orbit+=dt*.25;cam.position.set(Math.sin(orbit)*3.4+0,2.1,9.7-Math.cos(orbit)*3.4);camLook.set(0,1.75,9.7);cam.lookAt(camLook)}
 else{const c=CP[camMode];tv.set(c[0],c[1],c[2]);cam.position.lerp(tv,Math.min(1,dt*3));const tgt=(ball.on&&ball.hit)?ball.p:tv.set(c[3],c[4],c[5]);camLook.lerp(tgt,Math.min(1,dt*(ball.hit?4:6)));cam.lookAt(camLook)}
 R.render(sc,cam)}
try{show('menu');requestAnimationFrame(frame)}catch(e){fail('Game failed to start: '+e.message)}
window.addEventListener('error',e=>{if(!$('err').classList.contains('hide'))return;console.error(e.message)});
})();
