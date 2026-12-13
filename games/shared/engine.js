/* CroDrift / CroGorje web engine - port desktop igre (pygame) na canvas. MODE = "drift" ili "gorje" */
(()=>{
"use strict";
const MODE=window.MODE||"drift",DRIFT=MODE==="drift";
const W=1280,H=720,PX=10,G=9.81,BASE="../shared/";
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const $=s=>document.querySelector(s);
const SURF_D={asphalt:{mu:1.05,crr:.015,drag:0},gravel:{mu:.72,crr:.045,drag:0},grass:{mu:.48,crr:.11,drag:.6}};
const SURF_G={asphalt:{vmax:1,drag:0},gravel:{vmax:.8,drag:1},grass:{vmax:.42,drag:3}};
const SURFN={asphalt:"ASFALT",gravel:"BANKINA",grass:"TRAVA"};
const CARS=DRIFT?{
 RWD:{name:"STRAŽNJI KLASIK",desc:"Lagan i okretan klasik. Sam se rado zanosi, idealan za učenje drifta.",mass:1050,a:1.15,b:1.30,iz:1450,power:125000,fmax:6800,mu:1.05},
 COUPE:{name:"COUPE 3.0",desc:"Snažni coupe s puno snage. Zanos ide lako, a teško ga je zaustaviti.",mass:1300,a:1.22,b:1.38,iz:2000,power:210000,fmax:8200,mu:1.08},
 RALLY:{name:"RALLY SPECIJAL",desc:"Najviše prianjanja i stabilnosti. Zahtjevan zanos, ali sigurniji u zavoju.",mass:1250,a:1.18,b:1.32,iz:1850,power:165000,fmax:9200,mu:1.18}
}:{
 RWD:{name:"MALI KLASIK",desc:"Lagan i okretan. Najlakši za vožnju uskim zavojima.",vmax:27,acc:5,turn:1.15},
 COUPE:{name:"COUPE 3.0",desc:"Najbrži na ravnim dijelovima, malo manje okretan.",vmax:33,acc:6.2,turn:.95},
 RALLY:{name:"RALLY SPECIJAL",desc:"Dobro ubrzava i stabilan je na bankini i travi.",vmax:30,acc:6,turn:1.05}
};
const LIST=["velebit","biokovo","medvednica","pozega"];

/* ---------- auto ---------- */
class Car{
 constructor(kind){const p=CARS[kind];this.kind=kind;this.p=p;this.assist=true;
  if(DRIFT){this.m=p.mass;this.a=p.a;this.b=p.b;this.L=p.a+p.b;this.iz=p.iz;this.power=p.power;this.fmax=p.fmax;this.mu0=p.mu;this.h=.5}
  else{this.vmax=p.vmax;this.acc=p.acc;this.turn=p.turn;this.L=2.5;this.b=1.3}
  this.reset(0,0,0)}
 reset(x,y,th,u=0){this.x=x;this.y=y;this.th=th;this.u=u;this.v=0;this.r=0;this.thr=0;this.steer=0;this.delta=0;this.ax=0;this.slip_r=0;this.slip_f=0;this.surface="asphalt";this.wheelspin=0;this.damage=0;this.hb=false;this.beta=0;this.rpm=1500;this.gear=1;this.latg=0}
 get speed(){return DRIFT?Math.hypot(this.u,this.v):Math.abs(this.u)}
 get kmh(){return this.speed*3.6}
 get vel(){const c=Math.cos(this.th),s=Math.sin(this.th);return DRIFT?[this.u*c-this.v*s,this.u*s+this.v*c]:[this.u*c,this.u*s]}
 driftAngle(){return(DRIFT&&this.u>=1)?Math.atan2(this.v,this.u):0}
 step(dt,inp,S){return DRIFT?this.stepD(dt,inp,S):this.stepG(dt,inp,S)}
 stepG(dt,inp,S){
  let u=this.u;const sr=Math.abs(inp.steer)>Math.abs(this.steer)?5:8;
  this.steer+=clamp(inp.steer-this.steer,-sr*dt,sr*dt);
  const cap=this.vmax*S.vmax;
  if(inp.brake>.05&&u<=.5){const tgt=-7*inp.brake;u+=clamp(tgt-u,-6*dt,6*dt)}
  else if(inp.brake>.05)u-=13*inp.brake*dt;
  else if(inp.throttle>.05){if(u<cap)u+=this.acc*(1-.75*Math.pow(u/this.vmax,2))*inp.throttle*dt;else u-=6*dt}
  else{u=Math.abs(u)>.2?u-(.9+.012*u*u+S.drag)*Math.sign(u)*dt:u}
  if(u>cap)u-=(u-cap)*Math.min(1,dt*2);
  this.u=u;const sp=Math.abs(u);
  const rmax=Math.min(1.9*this.turn,11*this.turn/Math.max(sp,1));
  const r=this.steer*rmax*Math.min(1,sp/3)*(u>=0?1:-1);
  this.r+=(r-this.r)*Math.min(1,dt*14);this.th+=this.r*dt;this.v=0;this.beta=0;
  this.x+=Math.cos(this.th)*u*dt;this.y+=Math.sin(this.th)*u*dt;this.latg=this.r*u/G;
  const gear=Math.floor(clamp(sp/7+1,1,6));this.gear=gear;
  const base=1500+(sp-(gear-1)*7)/7*4600;this.rpm+=(clamp(base+600*inp.throttle,1200,7200)-this.rpm)*Math.min(1,dt*10)}
 stepD(dt,inp,S){
  const mu=S.mu*this.mu0/1.05;
  const tt=inp.throttle,rate=tt>this.thr?3.2:7;this.thr+=clamp(tt-this.thr,-rate*dt,rate*dt);
  const st=inp.steer,sr=Math.abs(st)>Math.abs(this.steer)?4.2:6.5;this.steer+=clamp(st-this.steer,-sr*dt,sr*dt);
  const u=this.u,v=this.v,r=this.r,spd=Math.abs(u);
  const dmax=.64/(1+Math.pow(spd/26,2));let delta=this.steer*dmax;
  const beta=this.driftAngle();this.beta=beta;
  if(this.assist&&spd>4){const k=1.1*Math.min(1,(spd-4)/8);delta+=clamp(k*beta,-.5,.5);
   if(Math.abs(beta)>.9)delta+=clamp(.9*(beta-Math.sign(beta)*.9),-.3,.3)}
  delta=clamp(delta,-.62,.62);this.delta=delta;
  const cd=Math.cos(delta),sd=Math.sin(delta),m=this.m,a=this.a,b=this.b,L=this.L;
  const dfz=clamp(m*this.ax*this.h/L,-.35*m*G*.5,.35*m*G*.5);
  const fzf=clamp(m*G*b/L-dfz,800,1e9),fzr=clamp(m*G*a/L+dfz,800,1e9);
  const hb=!!inp.handbrake;this.hb=hb;
  let fdrive=u>-.5?this.thr*Math.min(this.fmax,this.power/Math.max(spd,3)):0;
  if(this.assist)fdrive*=1-.85*clamp((Math.abs(beta)-.5)/.5,0,1);
  if(S.drag>0)fdrive*=.8;
  const brake=inp.brake,capr=mu*fzr*(hb?.9:1);let fxr=fdrive;
  if(brake>.01&&u>.5)fxr-=.34*brake*mu*m*G;
  if(hb&&u>.5)fxr-=.55*mu*fzr;
  fxr=clamp(fxr,-capr*.99,capr*.99);
  this.wheelspin=Math.max(0,fdrive-capr)/Math.max(1,capr);
  const capf=mu*fzf;let fxf=0;
  if(brake>.01&&u>.5){fxf=-.66*brake*mu*m*G;fxf=clamp(fxf,-capf*.99,0)}
  if(brake>.01&&u<.8){fxr=-Math.min(.55*brake*mu*m*G,.4*m*G);fxf=0}
  let af=Math.atan2(v+a*r,Math.abs(u)+.5)-delta,ar=Math.atan2(v-b*r,Math.abs(u)+.5);
  if(u<-.5){af=-af;ar=-ar}
  this.slip_f=af;this.slip_r=ar;
  const Bf=11,Br=11,usedf=clamp(Math.abs(fxf)/capf,0,.98),usedr=capr>1?clamp(Math.abs(fxr)/capr,0,.98):.98;
  const availf=capf*Math.sqrt(1-usedf*usedf),availr=mu*fzr*(hb?.5:1.06)*Math.sqrt(1-usedr*usedr);
  const lat=(av,al,B)=>{const f=Math.sin(1.45*Math.atan(B*al)),fall=1-.14*Math.min(1,Math.max(0,(Math.abs(al)-.18)/.4));return -av*f*fall};
  const fyf=lat(availf,af,Bf),fyr=lat(availr,ar,Br);
  const drag=.5*1.2*.72*u*Math.abs(u)+S.drag*m*.35*u*Math.abs(u)/30,roll=S.crr*m*G*clamp(u,-1,1);
  const fx=fxf*cd-fyf*sd+fxr-drag-roll,fy=fxf*sd+fyf*cd+fyr;
  const axl=fx/m;let du=axl+v*r,dv=fy/m-u*r,dr=(a*(fxf*sd+fyf*cd)-b*fyr)/this.iz;
  if(spd<3){dr-=r*(3-spd)*2;dv-=v*(3-spd)*3}
  this.ax+=(axl-this.ax)*Math.min(1,dt*6);this.u+=du*dt;this.v+=dv*dt;this.r+=dr*dt;
  if(this.u<-8)this.u=-8;
  const c=Math.cos(this.th),s=Math.sin(this.th);
  this.x+=(this.u*c-this.v*s)*dt;this.y+=(this.u*s+this.v*c)*dt;this.th+=this.r*dt;this.latg=fy/m/G;
  const gear=Math.floor(clamp(spd/9+1,1,6));this.gear=gear;
  const base=1500+(spd-(gear-1)*9)/9*5200;
  this.rpm+=(clamp(base+800*this.thr+1800*Math.min(1,this.wheelspin),1200,7600)-this.rpm)*Math.min(1,dt*10)}
}

/* ---------- staza ---------- */
class Track{
 constructor(key,d){this.key=key;this.d=d;this.name=d.name;this.desc=d.desc;this.W=d.W;this.H=d.H;
  this.pts=d.pts.map(p=>[p[0]/PX,p[1]/PX]);this.n=this.pts.length;this.hw=d.hw/PX;this.lim=this.hw+2;
  this.start=d.start;this.finish=d.finish;this.cps=d.cps;this.objs=d.objs;this.time0=d.time0;this.bonus=d.bonus;this.medals=d.medals;this.length=d.length;
  this.hd=[];for(let i=0;i<this.n;i++){const a=this.pts[Math.max(0,i-1)],b=this.pts[Math.min(this.n-1,i+1)];this.hd.push(Math.atan2(b[1]-a[1],b[0]-a[0]))}
  this.grid=new Map();this.objs.forEach((o,k)=>{const key=Math.floor(o[0]/256)+","+Math.floor(o[1]/256);if(!this.grid.has(key))this.grid.set(key,[]);this.grid.get(key).push(k)})}
 nearest(x,y,hint,win){
  let lo=0,hi=this.n;if(hint!=null){lo=Math.max(0,hint-win);hi=Math.min(this.n,hint+win)}
  let best=1e18,bi=lo;for(let i=lo;i<hi;i++){const p=this.pts[i],dd=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(dd<best){best=dd;bi=i}}
  const i=bi,j=i<this.n-1?Math.min(this.n-1,i+1):i-1,p=this.pts[i],q=this.pts[j];
  const tx=q[0]-p[0],ty=q[1]-p[1],L2=tx*tx+ty*ty||1,t=clamp(((x-p[0])*tx+(y-p[1])*ty)/L2,0,1);
  const cx=p[0]+tx*t,cy=p[1]+ty*t,h=this.hd[bi],rx=-Math.sin(h),ry=Math.cos(h);
  return[bi,(x-cx)*rx+(y-cy)*ry,h]}
 surface(d){const a=Math.abs(d);return a<=this.hw?"asphalt":a<=this.hw+1.2?"gravel":"grass"}
 pos(i){return this.pts[Math.max(0,Math.min(this.n-1,i))]}
}

/* ---------- slike ---------- */
const IMG={};
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error(src));i.src=src})}
function shadowOf(img){const c=document.createElement("canvas");c.width=img.width;c.height=img.height;const x=c.getContext("2d");x.drawImage(img,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#000";x.fillRect(0,0,c.width,c.height);return c}
const SPR=["car_RWD","car_COUPE","car_RALLY","tree_pine","tree_oak","tree_oakr","tree_oaky","tree_rock","tree_shrub","smoke"];
const MAPS={},TR={};
async function loadMap(key){if(TR[key]&&MAPS[key])return;const d=await (await fetch(BASE+"maps/"+key+".json")).json();TR[key]=new Track(key,d);MAPS[key]=await loadImg(BASE+"maps/"+key+".jpg")}

/* ---------- stanje ---------- */
const cv=$("#c"),ctx=cv.getContext("2d");cv.width=W;cv.height=H;
const keys=new Set(),touch={l:0,r:0,gas:0,brk:0,hb:0};
let state="boot",mi=0,ci=0,assist=true,assistAll=true;
let tr,car,idx,inp={throttle:0,brake:0,handbrake:false,steer:0},cam=[0,0,.8];
let countdown=0,timeLeft=0,elapsed=0,score=0,chain=0,chainT=0,grace=0,mult=1,bestChain=0,cpsDone=0,hits=0,hitCd=0,finished=false,finT=0,stuck=0,splits=[];
let skids=[],parts=[],pops=[],conf=[],shake=0,flash=0,t=0,driftT=0,newBest=false,lastSk=null,mini=null,bonusTime=0;
let prog={best:{}};try{prog=JSON.parse(localStorage.getItem("cro_"+MODE)||"null")||prog}catch(e){}
function saveProg(){try{localStorage.setItem("cro_"+MODE,JSON.stringify(prog))}catch(e){}}
const bestKey=()=>LIST[mi]+"_"+Object.keys(CARS)[ci];
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60);return m+":"+(s%60).toFixed(2).padStart(5,"0")};

function start(){
 tr=TR[LIST[mi]];const kind=Object.keys(CARS)[ci];car=new Car(kind);car.assist=assist;
 const p=tr.pos(tr.start);car.reset(p[0],p[1],tr.hd[tr.start],0);idx=tr.start;
 skids=[];parts=[];pops=[];conf=[];lastSk=null;countdown=3.4;timeLeft=DRIFT?tr.time0:0;elapsed=0;score=0;chain=0;chainT=0;grace=0;mult=1;bestChain=0;cpsDone=0;hits=0;hitCd=0;finished=false;finT=0;stuck=0;splits=[];shake=0;flash=0;driftT=0;
 cam=[p[0]*PX,p[1]*PX,.8];buildMini();state="race";showUI(null);if(window.MP)MP.start(MODE+"_"+LIST[mi],function(){return state==="race"&&car?{x:car.x,y:car.y,a:car.th,k:Object.keys(CARS)[ci]}:null},{rate:80,pos:"top:auto;bottom:8px;",gid:MODE==="gorje"?"crogorje":"crodrift"});$("#touch").style.display=isTouch?"block":"none";$("#pbtn").style.display="block"}
function buildMini(){const w=190,h=124,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),m=MAPS[tr.key];
 x.globalAlpha=.55;x.drawImage(m,0,0,w,h);x.globalAlpha=1;x.fillStyle="rgba(10,14,20,.55)";x.fillRect(0,0,w,h);
 x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();tr.pts.forEach((p,i)=>{const X=p[0]*PX/tr.W*w,Y=p[1]*PX/tr.H*h;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();
 for(const ci of tr.cps){const p=tr.pos(ci);x.fillStyle="#fcc846";x.beginPath();x.arc(p[0]*PX/tr.W*w,p[1]*PX/tr.H*h,3,0,7);x.fill()}
 const f=tr.pos(tr.finish);x.fillStyle="#ff463c";x.beginPath();x.arc(f[0]*PX/tr.W*w,f[1]*PX/tr.H*h,4,0,7);x.fill();mini=c}
function popup(s,col,x,y,big,life){pops.push({s,col,x,y,t:0,life:life||1.6,big})}
function sparks(n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=80+Math.random()*320;conf.push({x:W/2+(Math.random()-.5)*60,y:H/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:0,life:.3+Math.random()*.5,c:"#ffd23a",s:3,k:"sp"})}}
function confetti(n=26,full){const cols=["#fcc846","#fff","#6edc82","#ff5c8a"];for(let i=0;i<(full?160:n);i++)conf.push({x:W/2+(Math.random()-.5)*(full?1100:400),y:full?-20:330,vx:(Math.random()-.5)*180,vy:full?60+Math.random()*120:-180-Math.random()*200,t:0,life:full?3.5:1.4,c:cols[i%4],s:5+Math.random()*5,k:"cf"})}

/* ---------- fizika ---------- */
function physics(dt,frozen){
 const S=DRIFT?SURF_D:SURF_G,steps=4,h=dt/steps;let d=0;
 for(let i=0;i<steps;i++){let r=tr.nearest(car.x,car.y,idx,60);idx=r[0];d=r[1];
  car.step(h,inp,S[tr.surface(d)]);r=tr.nearest(car.x,car.y,idx,60);idx=r[0];d=r[1];
  if(Math.abs(d)>tr.lim)barrier(d,r[2])}
 car.surface=tr.surface(d);hitCd=Math.max(0,hitCd-dt);
 if(!frozen&&!finished&&car.speed<1.2&&Math.abs(d)>tr.hw){stuck+=dt;if(stuck>2.5){const p=tr.pos(idx);car.reset(p[0],p[1],tr.hd[idx],0);stuck=0;popup("VRAĆEN NA CESTU","#fcc846",W/2,250)}}else if(car.speed>=1.2)stuck=0;
 if(!frozen)fx(dt);
 const zt=1.62-.4*Math.min(1,car.kmh/150);
 if(countdown>0){const ph=clamp(1-countdown/3.4,0,1);cam[2]=lerp(.8,1.62,ph*ph*(3-2*ph))}else cam[2]+=(zt-cam[2])*Math.min(1,dt*2.5);
 const v=car.vel,tx=car.x*PX+v[0]*11,ty=car.y*PX+v[1]*11,k=Math.min(1,dt*5);cam[0]+=(tx-cam[0])*k;cam[1]+=(ty-cam[1])*k}
function barrier(d,hd){
 const rx=-Math.sin(hd),ry=Math.cos(hd),sg=d>0?1:-1,over=Math.abs(d)-tr.lim;
 car.x-=sg*rx*over;car.y-=sg*ry*over;const nx=sg*rx,ny=sg*ry;let[vx,vy]=car.vel;const vn=vx*nx+vy*ny;
 if(vn>0){vx-=1.25*vn*nx;vy-=1.25*vn*ny;vx*=.88;vy*=.88;const c=Math.cos(car.th),s=Math.sin(car.th);car.u=vx*c+vy*s;car.v=DRIFT?-vx*s+vy*c:0;car.r*=.6}
 if(vn>3&&hitCd<=0&&!finished){hitCd=.5;hits++;car.damage=Math.min(1,car.damage+.05);shake=DRIFT?12:5;flash=DRIFT?.45:.25;
  if(DRIFT){timeLeft=Math.max(0,timeLeft-1);if(chain>0){popup("ZGUBLJENO! -"+Math.floor(chain),"#ff5050",W/2,190,true);chain=0;mult=1;chainT=0;grace=0}}
  sparks(DRIFT?26:8)}}
function wheelPos(sx){const c=Math.cos(car.th),s=Math.sin(car.th),bx=-car.b,by=sx*.8;return[(car.x+bx*c-by*s)*PX,(car.y+bx*s+by*c)*PX]}
function fx(dt){
 const sl=DRIFT&&((Math.abs(car.slip_r)>.22&&car.speed>5)||car.wheelspin>.35||(car.hb&&car.speed>4));
 if(sl){const a=wheelPos(1),b=wheelPos(-1);if(lastSk){skids.push([lastSk[0][0],lastSk[0][1],a[0],a[1],car.surface==="asphalt"?0:1],[lastSk[1][0],lastSk[1][1],b[0],b[1],car.surface==="asphalt"?0:1]);if(skids.length>2600)skids.splice(0,skids.length-2600)}lastSk=[a,b];
  if(Math.random()<.7){const w=wheelPos(Math.random()<.5?1:-1);parts.push({x:w[0],y:w[1],vx:(Math.random()-.5)*14,vy:(Math.random()-.5)*14,t:0,life:.9+Math.random()*.5,s:12+Math.random()*10})}}
 else lastSk=null;
 for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.t<p.life)}

function scoring(dt){
 if(finished)return;
 if(DRIFT){const dr=Math.abs(car.beta)>.21&&car.speed>7&&car.surface!=="grass";
  if(dr){grace=1.1;chainT+=dt;mult=Math.min(6,1+chainT*.45);const ang=Math.min(70,Math.abs(car.beta)*57.2958);chain+=ang*car.kmh*.1*mult*dt;driftT+=dt}
  else if(chain>0){grace-=dt;if(car.surface==="grass")grace-=dt*2;if(grace<=0)bank()}}
 if(cpsDone<tr.cps.length&&idx>=tr.cps[cpsDone]){cpsDone++;
  if(DRIFT){timeLeft+=tr.bonus;popup("KONTROLNA TOČKA  +"+tr.bonus+" s","#fcc846",W/2,250,true,2)}else{splits.push(elapsed);popup("KONTROLNA TOČKA  "+fmt(elapsed),"#fcc846",W/2,250,true,2)}
  confetti()}
 if(idx>=tr.finish){finished=true;if(DRIFT){bank();bonusTime=Math.floor(timeLeft*60);score+=bonusTime}popup("CILJ!","#fcc846",W/2,190,true,3);confetti(0,true)}}
function bank(){if(chain>0){const p=Math.floor(chain);score+=p;bestChain=Math.max(bestChain,p);popup("+"+p,"#6edc82",190,118,true,1.8)}chain=0;mult=1;chainT=0;grace=0}
function finishRun(){
 const k=bestKey();
 if(DRIFT){newBest=finished&&score>(prog.best[k]||0);if(newBest)prog.best[k]=Math.floor(score)}
 else{const b=prog.best[k];newBest=finished&&(b==null||elapsed<b);if(newBest)prog.best[k]=+elapsed.toFixed(2)}
 saveProg();state="result";showResult();if(finished)confetti(0,true)}

function update(dt){
 t+=dt;
 for(const c of conf){c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=(c.k==="sp"?300:420)*dt}conf=conf.filter(c=>c.t<c.life);
 for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<p.life);shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt*1.5);
 if(state==="menu"){menuCam(dt);return}
 if(state!=="race")return;
 inp.throttle=(keys.has("KeyW")||keys.has("ArrowUp")||touch.gas)?1:0;inp.brake=(keys.has("KeyS")||keys.has("ArrowDown")||touch.brk)?1:0;
 inp.handbrake=keys.has("Space")||!!touch.hb;
 inp.steer=((keys.has("KeyD")||keys.has("ArrowRight")||touch.r)?1:0)-((keys.has("KeyA")||keys.has("ArrowLeft")||touch.l)?1:0);
 if(countdown>0){countdown-=dt;inp.throttle=inp.brake=inp.steer=0;inp.handbrake=false;physics(dt,true);return}
 if(!finished)elapsed+=dt;
 if(finished){finT+=dt;inp.throttle=0;inp.brake=.5;inp.steer=0;inp.handbrake=false;if(finT>3)finishRun()}
 if(DRIFT&&!finished){timeLeft-=dt;if(timeLeft<=0){timeLeft=0;bank();finT+=0;finishRun();return}}
 physics(dt);scoring(dt)}
let menuI=0;
function menuCam(dt){const trk=TR[LIST[mi]];if(!trk)return;menuI=(menuI+dt*40)%(trk.finish-100);const p=trk.pos(Math.floor(menuI)+40);cam[0]+=(p[0]*PX-cam[0])*Math.min(1,dt*3);cam[1]+=(p[1]*PX-cam[1])*Math.min(1,dt*3);cam[2]=1.3}

/* ---------- crtanje ---------- */
function drawWorld(trk,c){
 const[cx,cy,z]=c,vw=W/z,vh=H/z,m=MAPS[trk.key];
 ctx.fillStyle="#223";ctx.fillRect(0,0,W,H);
 const sx=cx-vw/2,sy=cy-vh/2,x0=Math.max(0,sx),y0=Math.max(0,sy),x1=Math.min(trk.W,sx+vw),y1=Math.min(trk.H,sy+vh);
 if(x1>x0&&y1>y0)ctx.drawImage(m,x0,y0,x1-x0,y1-y0,(x0-cx)*z+W/2,(y0-cy)*z+H/2,(x1-x0)*z,(y1-y0)*z);
 return(x,y)=>[(x-cx)*z+W/2,(y-cy)*z+H/2]}
function drawRace(){
 const z=cam[2],w2=drawWorld(tr,cam);ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 ctx.lineWidth=Math.max(1,2.2*z);ctx.lineCap="round";
 for(const s of skids){const a=w2(s[0],s[1]);if(a[0]<-50||a[0]>W+50||a[1]<-50||a[1]>H+50)continue;const b=w2(s[2],s[3]);ctx.strokeStyle=s[4]?"rgba(110,90,68,.8)":"rgba(38,38,40,.8)";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
 const gate=(i,done,fin)=>{const p=tr.pos(i),h=tr.hd[i],rx=-Math.sin(h),ry=Math.cos(h),e=tr.hw+1.4,a=w2((p[0]+rx*e)*PX,(p[1]+ry*e)*PX),b=w2((p[0]-rx*e)*PX,(p[1]-ry*e)*PX);
  if(a[0]<-80||a[0]>W+80||a[1]<-80||a[1]>H+80)return;const col=done?"#6edc82":fin?"#ff463c":"#fcc846",pu=.5+.5*Math.sin(t*6);
  if(!done){ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,3*z);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  for(const q of[a,b]){ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],(7+(done?0:2*pu))*z,0,7);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(q[0],q[1],3*z,0,7);ctx.fill()}};
 tr.cps.forEach((ci,k)=>gate(ci,k<cpsDone,false));gate(tr.finish+2,false,true);
 const cs=w2(car.x*PX,car.y*PX),sc=42/165*z,sp=IMG["car_"+car.kind],sh=IMG["sh_"+car.kind];
 ctx.save();ctx.translate(cs[0]+3*z,cs[1]+4*z);ctx.rotate(car.th);ctx.scale(sc,sc);ctx.globalAlpha=.37;ctx.drawImage(sh,-sh.width/2,-sh.height/2);ctx.restore();
 ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(car.th);ctx.scale(sc,sc);ctx.drawImage(sp,-sp.width/2,-sp.height/2);ctx.restore();
 if(window.MP)for(const o of MP.list()){const d=o.d;if(d.x===undefined)continue;const q=w2(d.x*PX,d.y*PX),sp2=IMG["car_"+(o.raw.k||"RWD")]||sp;ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(d.a||0);ctx.scale(sc,sc);ctx.filter="hue-rotate("+Math.round(o.hue)+"deg) saturate(1.3)";ctx.drawImage(sp2,-sp2.width/2,-sp2.height/2);ctx.restore();MP.tag(ctx,o,q[0],q[1]-34*z)}
 for(const p of parts){const l=p.t/p.life,size=(p.s+34*l)*z;if(size<2)continue;const q=w2(p.x,p.y);if(q[0]<-60||q[0]>W+60||q[1]<-60||q[1]>H+60)continue;ctx.globalAlpha=.6*(1-l);ctx.drawImage(IMG.smoke,q[0]-size/2,q[1]-size/2,size,size)}ctx.globalAlpha=1;
 const vw=W/z,vh=H/z,gx0=Math.floor((cam[0]-vw/2-60)/256),gx1=Math.floor((cam[0]+vw/2+60)/256),gy0=Math.floor((cam[1]-vh/2-60)/256),gy1=Math.floor((cam[1]+vh/2+60)/256);
 for(let gx=gx0;gx<=gx1;gx++)for(let gy=gy0;gy<=gy1;gy++){const l=tr.grid.get(gx+","+gy);if(!l)continue;for(const k of l){const o=tr.objs[k],q=w2(o[0],o[1]);if(q[0]<-70||q[0]>W+70||q[1]<-70||q[1]>H+70)continue;
  const size=96*o[3]/100*z;if(size<6)continue;const sway=o[2]==="rock"?0:Math.sin(t*1.4+o[0]*.013+o[1]*.007)*2.2*z;const im=IMG["tree_"+o[2]];if(im)ctx.drawImage(im,q[0]-size/2+sway,q[1]-size/2,size,size)}}
 ctx.restore();
 if(flash>0){ctx.fillStyle="rgba(255,60,40,"+flash*.5+")";ctx.fillRect(0,0,W,H)}
 hud()}
function txt(s,x,y,size,col,al,w){ctx.font=(w||"800")+" "+size+"px system-ui,Arial,sans-serif";ctx.textAlign=al||"left";ctx.textBaseline="top";ctx.lineWidth=Math.max(3,size/7);ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineJoin="round";ctx.strokeText(s,x,y);ctx.fillStyle=col||"#fff";ctx.fillText(s,x,y)}
function panel(x,y,w,h){ctx.fillStyle="rgba(14,18,24,.72)";ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,12):ctx.rect(x,y,w,h);ctx.fill()}
function hud(){
 panel(20,H-130,260,110);txt(Math.round(car.kmh)+"",36,H-124,64,"#fff");txt("km/h",150,H-92,22,"#aab");txt("PRIJENOS "+car.gear,36,H-52,20,"#aab");
 txt(SURFN[car.surface],150,H-62,16,car.surface==="asphalt"?"#9ca":"#fc8");
 const rp=clamp((car.rpm-1200)/6400,0,1);ctx.fillStyle="#333";ctx.fillRect(36,H-34,224,8);ctx.fillStyle=rp>.85?"#ff463c":"#fcc846";ctx.fillRect(36,H-34,224*rp,8);
 if(DRIFT){panel(20,20,300,92);txt(String(Math.floor(score)).replace(/\B(?=(\d{3})+(?!\d))/g,"."),34,24,46);
  if(chain>0){txt("+"+Math.floor(chain)+"  x"+mult.toFixed(1),34,76,26,"#fcc846");ctx.fillStyle="#333";ctx.fillRect(34,106-6,272,4);ctx.fillStyle="#6edc82";ctx.fillRect(34,100,272*clamp(grace/1.1,0,1),4)}
  else txt("ZANOSI ZA BODOVE",34,78,20,"#aab");
  const low=timeLeft<10&&Math.floor(t*4)%2===0;panel(W/2-90,14,180,62);txt(fmt(timeLeft),W/2,18,46,low?"#ff5050":"#fff","center")}
 else{panel(W/2-110,14,220,62);txt(fmt(elapsed),W/2,18,46,"#fff","center");const best=prog.best[bestKey()];if(best!=null)txt("REKORD "+fmt(best),20,24,22,"#fcc846");
  panel(20,50,300,16);ctx.fillStyle="#6edc82";ctx.fillRect(24,54,292*clamp(idx/tr.finish,0,1),8)}
 ctx.drawImage(mini,W-210,20);const mx=(car.x*PX/tr.W)*190+W-210,my=(car.y*PX/tr.H)*124+20;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(mx,my,4,0,7);ctx.fill();ctx.strokeStyle="#000";ctx.lineWidth=1.5;ctx.stroke();if(window.MP)for(const o of MP.list()){const d=o.d;if(d.x===undefined)continue;ctx.fillStyle=MP.css(o,55);ctx.beginPath();ctx.arc((d.x*PX/tr.W)*190+W-210,(d.y*PX/tr.H)*124+20,4,0,7);ctx.fill();ctx.stroke()}
 if(countdown>0){const n=Math.ceil(countdown-.4);txt(n>0?String(n):"KRENI!",W/2,H/2-90,n>0?150:110,"#fcc846","center")}
 for(const p of pops){const a=1-Math.max(0,(p.t-p.life*.6)/(p.life*.4)),y=p.y-p.t*30;ctx.globalAlpha=clamp(a,0,1);txt(p.s,p.x,y,p.big?44:28,p.col,"center");ctx.globalAlpha=1}
}
function drawConf(){for(const c of conf){ctx.globalAlpha=clamp(1-c.t/c.life,0,1);ctx.fillStyle=c.c;if(c.k==="sp"){ctx.fillRect(c.x,c.y,c.s,c.s)}else{ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.t*7);ctx.fillRect(-c.s/2,-c.s/3,c.s,c.s*.6);ctx.restore()}}ctx.globalAlpha=1}
function draw(){
 if(state==="race"||state==="pause"||state==="result"){drawRace()}
 else if(state==="menu"&&TR[LIST[mi]]&&MAPS[LIST[mi]]){drawWorld(TR[LIST[mi]],cam);ctx.fillStyle="rgba(6,8,12,.5)";ctx.fillRect(0,0,W,H)}
 else{ctx.fillStyle="#0b0f16";ctx.fillRect(0,0,W,H)}
 drawConf()}

/* ---------- UI ---------- */
const isTouch=matchMedia("(pointer:coarse)").matches||"ontouchstart" in window;
function showUI(id){for(const e of document.querySelectorAll(".scr"))e.classList.toggle("on",e.id===id)}
const MINFO={};
function buildMenu(){
 $("#mtn").innerHTML="";LIST.forEach((k,i)=>{const d=MINFO[k],b=document.createElement("button");b.className="opt";b.innerHTML="<b></b><small></small>";b.querySelector("b").textContent=d.name;b.querySelector("small").textContent=(d.length/1000).toFixed(1)+" km";b.onclick=async()=>{mi=i;sel();await loadMap(k);menuI=0;if(!TR[k])return;const p=TR[k].pos(40);cam=[p[0]*PX,p[1]*PX,1.3];sel()};$("#mtn").append(b)});
 $("#cars").innerHTML="";Object.keys(CARS).forEach((k,i)=>{const b=document.createElement("button");b.className="opt car";const im=document.createElement("img");im.src=BASE+"spr/car_"+k+".png";const n=document.createElement("b");n.textContent=CARS[k].name;b.append(im,n);b.onclick=()=>{ci=i;sel()};$("#cars").append(b)});
 sel()}
function sel(){
 document.querySelectorAll("#mtn .opt").forEach((b,i)=>b.classList.toggle("on",i===mi));document.querySelectorAll("#cars .opt").forEach((b,i)=>b.classList.toggle("on",i===ci));
 const d=MINFO[LIST[mi]];$("#mdesc").textContent=d.desc;$("#cdesc").textContent=Object.values(CARS)[ci].desc;
 const best=prog.best[bestKey()];$("#best").textContent=best!=null?"Rekord: "+(DRIFT?best:fmt(best)):"Još nema rekorda za ovu kombinaciju";
 $("#astog").textContent="Pomoć stabilnosti: "+(assist?"UKLJUČENA":"ISKLJUČENA")}
function showResult(){$("#pbtn").style.display="none";
 const m=tr.medals,k=bestKey();let h="";
 if(DRIFT){const medal=score>=m[2]?"ZLATO":score>=m[1]?"SREBRO":score>=m[0]?"BRONCA":"SUDJELOVANJE";
  h="<h2>"+(finished?"CILJ!":"VRIJEME JE ISTEKLO")+"</h2><div class='big'>"+Math.floor(score).toLocaleString("hr-HR")+"</div><div class='medal'>"+medal+"</div><p>Najbolji lanac "+bestChain+" · Udarci "+hits+(finished?" · Bonus za vrijeme +"+bonusTime:"")+"</p><p>"+(newBest?"NOVI REKORD!":"Rekord: "+(prog.best[k]||0))+"</p>"}
 else h="<h2>CILJ!</h2><div class='big'>"+fmt(elapsed)+"</div><p>"+splits.map((s,i)=>"KT"+(i+1)+" "+fmt(s)).join(" · ")+"</p><p>Udarci "+hits+"</p><p>"+(newBest?"NOVI REKORD!":"Rekord: "+fmt(prog.best[k]))+"</p>";
 $("#resTxt").innerHTML=h;showUI("res")}
function pause(){if(state==="race"){state="pause";showUI("pau")}else if(state==="pause"){state="race";showUI(null)}}
$("#go").onclick=()=>{if(TR[LIST[mi]]&&MAPS[LIST[mi]])start()};
$("#astog").onclick=()=>{assist=!assist;sel()};
$("#again").onclick=start;$("#tomenu").onclick=()=>{if(window.MP)MP.stop();state="menu";showUI("menu");$("#pbtn").style.display="none";$("#touch").style.display="none";sel()};
$("#pbtn").onclick=pause;$("#presume").onclick=pause;$("#prest").onclick=()=>{showUI(null);start()};$("#pmenu").onclick=$("#tomenu").onclick;
$("#assistrow").style.display=DRIFT?"block":"none";
addEventListener("keydown",e=>{if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();keys.add(e.code);
 if(e.code==="Escape"||e.code==="KeyP")pause();
 if(e.code==="KeyR"&&(state==="race"||state==="pause"||state==="result"))start();
 if(e.code==="KeyT"&&DRIFT&&car){assist=!assist;car.assist=assist;popup("Pomoć stabilnosti: "+(assist?"UKLJ":"ISKLJ"),"#fff",W/2,250)}
 if(e.code==="Enter"&&state==="menu")$("#go").click()});
addEventListener("keyup",e=>keys.delete(e.code));addEventListener("blur",()=>keys.clear());
for(const [id,k] of [["tl","l"],["tr","r"],["tg","gas"],["tb","brk"],["th","hb"]]){const el=$("#"+id);if(!el)continue;const on=e=>{e.preventDefault();touch[k]=1;el.classList.add("p")},off=e=>{e.preventDefault();touch[k]=0;el.classList.remove("p")};el.addEventListener("pointerdown",on);el.addEventListener("pointerup",off);el.addEventListener("pointercancel",off);el.addEventListener("pointerleave",off)}
document.addEventListener("touchmove",e=>{if(state==="race")e.preventDefault()},{passive:false});
if(!DRIFT)$("#th").style.display="none";

/* ---------- petlja ---------- */
let last=performance.now();
function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;try{update(dt);draw()}catch(e){console.error(e)}requestAnimationFrame(loop)}
(async()=>{
 try{
  await Promise.all([...SPR.map(async n=>{IMG[n]=await loadImg(BASE+"spr/"+n+".png")}),...LIST.map(async k=>{MINFO[k]=await (await fetch(BASE+"maps/"+k+".json")).json()})]);
  for(const k of Object.keys(CARS))IMG["sh_"+k]=shadowOf(IMG["car_"+k]);
  await loadMap(LIST[0]);const p=TR[LIST[0]].pos(40);cam=[p[0]*PX,p[1]*PX,1.3];
  buildMenu();state="menu";showUI("menu")
 }catch(e){$("#load").textContent="Greška pri učitavanju: "+e.message}
 requestAnimationFrame(loop)})();
if(window.LK){LK.register(window.MODE==="gorje"?"crogorje":"crodrift",{run:function(k){
 if(typeof state==="undefined"||state!=="race"||!car){LK.toast("Cheat radi dok voziš");return}
 switch(k){
  case"time":timeLeft+=30;break;
  case"score":score+=2000;break;
  case"nitro":car.u=car.u*1.35+6;break;
  case"stop":car.u=0;car.v=0;car.r=0;break;
 }}});}
window.__dbg={get car(){return car},get state(){return state},get tr(){return tr},start,get idx(){return idx},set idx(v){idx=v}};
})();
