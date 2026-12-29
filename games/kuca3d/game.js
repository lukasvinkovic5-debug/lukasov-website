/* game.js - igrač, predmeti, interakcije, kuhanje, kupanje, pranje zubi, TV */
"use strict";
(function(){
var TOUCH=("ontouchstart" in window)||navigator.maxTouchPoints>0;E.touch=TOUCH;
if(TOUCH){document.body.classList.add("touch");$("joy").style.display="block"}
/* ---------- gradnja svijeta ---------- */
E.W.build();E.markStatic();E.initUnit();E.finish();
var SOL=E.SOL,W=E.W,UM=E.UM;
/* hladnjak: šuplje tijelo (zamijenjuje puni box iz world.js nije potrebno: pravimo ovdje poseban lik za predmete) */
/* ---------- stanje igrača ---------- */
var P={x:3.8,y:0,z:.8,vy:0,yaw:Math.PI*1.0,pit:0,g:true,mode:"walk",climb:false};
var PR=.2,GR=9.8;
function hgt(){return P.y>.9?.85:1.5}
function eye(){if(P.mode==="sit")return[P.x,P.y+.72,P.z];if(P.mode==="bath")return[P.x,.15+tub.water+.36,P.z];return[P.x,P.y+hgt()-.1,P.z]}
function col(x,y,z,h){for(var i=0;i<SOL.length;i++){var s=SOL[i];if(x-PR<s[3]&&x+PR>s[0]&&y<s[4]&&y+h>s[1]&&z-PR<s[5]&&z+PR>s[2])return s}return null}
function inLadder(){return P.x>.93&&P.x<1.5&&P.z>4.65&&P.z<5.25&&P.y<1.75&&P.x<2.5}
var K={},joy={x:0,y:0},jumpHeld=false,jumpTap=false;
function moveStep(dt){
 if(P.mode==="brush")return;var h=hgt(),fx=Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=Math.sin(P.yaw);
 var mf=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-joy.y,mr=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x;
 var ln=Math.hypot(mf,mr);if(ln>1){mf/=ln;mr/=ln}
 if(P.mode==="sit"){if(ln>.3||jumpTap||K.Space){P.mode="walk";P.x=6.0;P.z=5.2;P.y=0;P.vy=0;jumpTap=false;msg("Ustao si")}return}
 if(P.mode==="bath"){if(K.Space||jumpTap||ln>.3&&false){leaveBath()}jumpTap=false;return}
 var sp=(K.ShiftLeft?3.6:2.6),dx=(fx*mf+rx*mr)*sp*dt,dz=(fz*mf+rz*mr)*sp*dt;
 var ladder=inLadder()&&(mf>.3||K.Space||jumpHeld);P.climb=ladder;
 if(ladder){P.vy=1.9;if(P.y>1.4)dx-=1.4*dt}
 var nx=P.x+dx;if(col(nx,P.y,P.z,h)){if(P.g&&!col(nx,P.y+.34,P.z,h)){P.y+=.34;P.x=nx}}else P.x=nx;
 var nz=P.z+dz;if(col(P.x,P.y,nz,h)){if(P.g&&!col(P.x,P.y+.34,nz,h)){P.y+=.34;P.z=nz}}else P.z=nz;
 if(!ladder)P.vy-=GR*dt;
 var ny=P.y+P.vy*dt,s=col(P.x,ny,P.z,h);
 if(s){if(P.vy<=0){P.y=s[4];P.vy=0;P.g=true;if(col(P.x,P.y,P.z,h))P.y+=.001}else P.vy=0}else{P.y=ny;P.g=false}
 if(P.y<0){P.y=0;P.vy=0;P.g=true}
 if(P.g&&(K.Space||jumpTap)&&!ladder){P.vy=4.3;P.g=false}jumpTap=false;
 P.x=Math.max(PR,Math.min(8.98-PR,P.x));P.z=Math.max(PR,Math.min(9.78-PR,P.z))}
/* ---------- zvuk ---------- */
var AC=null;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
function tone(f,d,type,v,sl){var a=ac();if(!a)return;var o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,a.currentTime);if(sl)o.frequency.exponentialRampToValueAtTime(sl,a.currentTime+d);g.gain.setValueAtTime(v||.12,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}
var noiseBuf=null;function noise(d,v,lp,hp){var a=ac();if(!a)return;if(!noiseBuf){noiseBuf=a.createBuffer(1,a.sampleRate*1,a.sampleRate);var b=noiseBuf.getChannelData(0);for(var i=0;i<b.length;i++)b[i]=Math.random()*2-1}
 var s=a.createBufferSource();s.buffer=noiseBuf;s.loop=d>1;var f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=lp||3000;var g=a.createGain();g.gain.setValueAtTime(v||.1,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+d);s.connect(f);f.connect(g);g.connect(a.destination);s.start();s.stop(a.currentTime+d)}
var SND={click:function(){tone(900,.05,"square",.05)},pop:function(){tone(500,.08,"sine",.1,200)},ding:function(){tone(1320,.4,"sine",.15);setTimeout(function(){tone(1760,.5,"sine",.12)},120)},flush:function(){noise(1.6,.14,1800)},water:function(){noise(.5,.06,2500)},sizzle:function(){noise(.35,.05,6000)},bite:function(){noise(.12,.12,1500);tone(120,.1,"triangle",.1)},thud:function(v){tone(100+v*10,.1,"sine",Math.min(.2,v*.04),50)},bad:function(){tone(180,.3,"sawtooth",.1,90)},ok:function(){tone(660,.12,"sine",.12);setTimeout(function(){tone(880,.15,"sine",.12)},90)}};
/* ---------- poruke i HUD ---------- */
var msgT=0;function msg(t){var m=$("msg");m.textContent=t;m.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(function(){m.style.opacity=0},1800)}
var ST={sit:70,hig:60,zub:60};
function bars(){$("b1").style.width=Math.max(0,Math.min(100,ST.sit))+"%";$("b2").style.width=Math.max(0,Math.min(100,ST.hig))+"%";$("b3").style.width=Math.max(0,Math.min(100,ST.zub))+"%"}
/* ---------- predmeti ---------- */
var DEF={pan:{r:.15,h:.06,name:"tava",cont:1},pot:{r:.12,h:.16,name:"lonac",cont:1},plate:{r:.12,h:.02,name:"tanjur",cont:1},board:{r:.2,h:.03,name:"daska za rezanje",cont:1},cup:{r:.045,h:.1,name:"čaša"},knife:{r:.12,h:.015,name:"nož"},
 egg:{r:.035,h:.065,name:"jaje",food:1,bites:1},bread:{r:.06,h:.03,name:"kruh",food:1,bites:3},cheese:{r:.05,h:.02,name:"sir",food:1,bites:2},tomato:{r:.045,h:.08,name:"rajčica",food:1,bites:3},
 cucumber:{r:.03,h:.14,name:"krastavac",food:1,bites:3},sausage:{r:.025,h:.12,name:"kobasica",food:1,bites:3},pasta:{r:.05,h:.04,name:"tjestenina",food:1,bites:4},apple:{r:.045,h:.085,name:"jabuka",food:1,bites:3},
 milk:{r:.04,h:.2,name:"mlijeko",drink:1,bites:5},juice:{r:.035,h:.22,name:"sok",drink:1,bites:5},toothbrush:{r:.1,h:.015,name:"četkica za zube"},toothpaste:{r:.08,h:.025,name:"pasta za zube"},
 soap:{r:.04,h:.025,name:"sapun"},sponge:{r:.045,h:.04,name:"spužva"},remote:{r:.09,h:.02,name:"daljinski"},ball:{r:.12,h:.24,name:"lopta"}};
var items=[],uid=1;
function mk(type,x,y,z,o){var d=DEF[type],it={id:uid++,type:type,x:x,y:y,z:z,vx:0,vy:0,vz:0,ry:0,held:false,inC:null,cook:0,t:0,water:0,heat:0,cracked:false,sliced:false,bites:d.bites||0,paste:false,sleep:true,hidden:false,ret:0};
 if(type==="ball"){it.r=.12}if(o)for(var k in o)it[k]=o[k];items.push(it);return it}
function iR(it){return it.type==="ball"?.12:DEF[it.type].r}
function cen(it){var d=DEF[it.type];return[it.x,it.y+(it.type==="ball"?.12:d.h/2),it.z]}
function drop(it){it.held=false}
function kids(c){return items.filter(function(i){return i.inC===c})}
function slotPos(c,k){var o=[[0,0],[.06,.04],[-.06,.05],[.02,-.07],[-.05,-.05],[.08,-.04]][k%6],y=c.type==="plate"?.02:c.type==="pan"?.025:c.type==="pot"?.05:c.type==="board"?.03:0;
 return[c.x+o[0]*(c.type==="board"?2:1),c.y+y+Math.floor(k/6)*.03,c.z+o[1]*(c.type==="board"?2:1)]}
function syncKids(){items.forEach(function(c){if(!DEF[c.type].cont)return;var ks=kids(c);ks.forEach(function(k,i){var p=slotPos(c,i);k.x=p[0];k.y=p[1];k.z=p[2];k.vx=k.vy=k.vz=0;k.sleep=true})})}
/* početni predmeti */
function spawn(){
 /* kuhinja */
 mk("pan",7.76,.92,.2);mk("pot",8.12,.92,.2,{water:.9});mk("board",7.3,.92,.35);mk("knife",7.15,.92,.56);mk("cup",8.7,.92,1.62);mk("plate",5.5,.77,3.2);mk("plate",5.9,.77,3.2);
 mk("bread",8.5,.92,.56);mk("pasta",8.75,.92,.58);mk("apple",8.62,.92,.7);mk("apple",8.75,.92,.75);
 /* hladnjak (police y .5,.9,1.3) */
 for(var i=0;i<6;i++)mk("egg",8.45+(i%3)*.12,.5,1.9+Math.floor(i/3)*.14,{fridge:1});mk("milk",8.8,.5,1.9,{fridge:1});mk("juice",8.8,.5,2.1,{fridge:1});
 mk("cheese",8.5,.9,2.05,{fridge:1});mk("cheese",8.6,.9,2.2,{fridge:1});mk("sausage",8.55,.9,1.95,{fridge:1});mk("sausage",8.7,.9,1.95,{fridge:1});mk("sausage",8.7,.9,2.1,{fridge:1});
 mk("tomato",8.5,1.3,2.0,{fridge:1});mk("tomato",8.6,1.3,2.15,{fridge:1});mk("cucumber",8.78,1.3,2.0,{fridge:1});mk("cucumber",8.78,1.3,2.15,{fridge:1});
 /* kupaonica */
 mk("toothbrush",6.14,.86,1.23,{ry:1.6});mk("toothpaste",6.14,.86,1.3,{ry:1.6});mk("soap",6.14,.86,1.45,{ry:1.2});mk("sponge",4.8,.58,.45);
 /* dnevni */
 mk("remote",8.0,.4,5.2,{ry:.4});
 /* njegova soba */
 mk("ball",2.2,.62,4.15)}
spawn();
/* hladnjak: stavke vidljive samo kad je otvoren */
var FR={open:0,target:0};
function inFridge(it){return it.fridge&&it.x>8.38&&it.y<1.8&&it.z>1.82&&it.z<2.38}
function visible(it){if(it.fridge&&inFridge(it)&&FR.open<.2)return false;if(it.hidden)return false;return true}
/* ---------- zraka / odabir ---------- */
function rayAABB(o,d,b){var tmin=-1e9,tmax=1e9,n=[0,0,0],nin=null;for(var a=0;a<3;a++){var lo=b[a],hi=b[a+3];if(Math.abs(d[a])<1e-9){if(o[a]<lo||o[a]>hi)return null;continue}
  var t1=(lo-o[a])/d[a],t2=(hi-o[a])/d[a],sg=-1;if(t1>t2){var t=t1;t1=t2;t2=t;sg=1}if(t1>tmin){tmin=t1;nin=[0,0,0];nin[a]=sg}if(t2<tmax)tmax=t2;if(tmin>tmax)return null}
 if(tmax<0)return null;return{t:Math.max(tmin,0),n:nin||[0,1,0]}}
function raySphere(o,d,c,r){var ox=o[0]-c[0],oy=o[1]-c[1],oz=o[2]-c[2],b=ox*d[0]+oy*d[1]+oz*d[2],cc=ox*ox+oy*oy+oz*oz-r*r,dd=b*b-cc;if(dd<0)return null;var t=-b-Math.sqrt(dd);if(t<0)t=-b+Math.sqrt(dd);return t<0?null:t}
function fwd(){var cp=Math.cos(P.pit);return[Math.sin(P.yaw)*cp,Math.sin(P.pit),-Math.cos(P.yaw)*cp]}
var MAXD=2.6;
function pick(){var o=eye(),d=fwd(),best=null,sh=null,i;
 for(i=0;i<SOL.length;i++){var s=SOL[i];if(s[6])continue;var r=rayAABB(o,d,s);if(r&&r.t<(sh?sh.t:1e9))sh={t:r.t,n:r.n}}
 var lim=Math.min(MAXD,sh?sh.t:MAXD);
 for(i=0;i<items.length;i++){var it=items[i];if(it.held||!visible(it))continue;var dd=DEF[it.type],hx=it.type==="board"?.2:Math.max(iR(it)*(dd.cont?1:.9),.03)+(dd.cont?0:.02),hz=it.type==="board"?.14:hx;
  var rb=rayAABB(o,d,[it.x-hx,it.y-.005,it.z-hz,it.x+hx,it.y+dd.h+.025,it.z+hz]);if(!rb)continue;var tt=rb.t-(it.inC?.35:0);if(rb.t<lim&&(!best||tt<best.sc))best={kind:"item",it:it,t:rb.t,sc:tt}}
 for(i=0;i<FX.length;i++){var f=FX[i];if(f.hide&&f.hide())continue;var r2=rayAABB(o,d,f.box);if(r2&&r2.t<lim+.03&&r2.t<MAXD&&(!best||r2.t<best.t+.03&&!(best.kind==="item"&&best.t<r2.t)))best={kind:"fx",fx:f,t:r2.t}}
 if(!best&&sh&&sh.t<MAXD)best={kind:"surf",t:sh.t,n:sh.n};
 if(best){best.p=[o[0]+d[0]*best.t,o[1]+d[1]*best.t,o[2]+d[2]*best.t];if(best.kind!=="surf"&&sh){best.n=best.n||sh.n}}
 return best}
/* ---------- uređaji / mjesta za interakciju ---------- */
var FX=[],tub={water:0,plug:true,hot:false,cold:false,temp:22,foam:0};
var burner=[0,0,0,0],BPOS=[[7.76,.2],[8.12,.2],[7.76,.46],[8.12,.46]],tap={kit:false,bath:false};
var toast={t:0,item:null,state:0},micro={t:0,item:null},tv={on:false,ch:1,vol:.6},flushT=0;
function F(id,label,x0,y0,z0,x1,y1,z1,use,hide){var f={id:id,label:label,box:[x0,y0,z0,x1,y1,z1],use:use,hide:hide};FX.push(f);return f}
function lightsOf(g){return W.LIGHTS.filter(function(l){return l.g===g||l.id===g})}
W.SWITCHES.forEach(function(s,i){var x=s.at[0],y=s.at[1],z=s.at[2];F("sw"+i,function(){return "Svjetlo: "+(lightsOf(s.g)[0].on?"ugasi":"upali")},x-.08,y-.1,z-.08,x+.08,y+.1,z+.08,function(){var L=lightsOf(s.g),on=!L[0].on;L.forEach(function(l){l.on=on});SND.click();return true})});
var frF=F("fridge",function(){return "Otvori hladnjak"},8.2,.05,1.8,8.4,1.82,2.4,function(H){FR.target=1;SND.thud(2);return true},function(){return FR.target>0});
var frD=F("fridgeD",function(){return "Zatvori hladnjak"},8.0,.05,1.3,8.4,1.82,2.4,function(){FR.target=0;SND.thud(2);return true},function(){return FR.target===0||FR.open<.5});
BPOS.forEach(function(b,i){F("knob"+i,function(){return "Ringla "+(i+1)+": "+["ugašena","upaljena"][burner[i]?1:0]+" (klik: upali/ugasi)"},7.64+i*.16-.04,.76,.56,7.64+i*.16+.1,.9,.7,function(){burner[i]=burner[i]?0:2;SND.click();return true})});
F("tapK",function(){return tap.kit?"Zatvori slavinu":"Otvori slavinu (drži posudu za punjenje)"},8.84,.92,1.05,9.0,1.25,1.35,function(H){if(H&&(H.type==="cup"||H.type==="pot")){H.water=H.type==="pot"?.9:1;SND.water();msg(DEF[H.type].name+" napunjen vodom");return true}tap.kit=!tap.kit;if(tap.kit)SND.water();return true});
F("tapB",function(){return "Slavina umivaonika (drži čašu za punjenje)"},6.1,.86,1.25,6.34,1.12,1.45,function(H){if(H&&(H.type==="cup"||H.type==="pot")){H.water=H.type==="pot"?.9:1;SND.water();msg("Napunjeno vodom");return true}tap.bath=!tap.bath;if(tap.bath)SND.water();return true});
F("hot",function(){return "Topla voda: "+(tub.hot?"uključena":"isključena")},5.62,.56,0,5.82,.76,.2,function(){tub.hot=!tub.hot;SND.click();if(tub.hot||tub.cold)SND.water();return true});
F("cold",function(){return "Hladna voda: "+(tub.cold?"uključena":"isključena")},6.08,.56,0,6.28,.76,.2,function(){tub.cold=!tub.cold;SND.click();if(tub.hot||tub.cold)SND.water();return true});
F("plug",function(){return tub.plug?"Izvadi čep (ispusti vodu)":"Stavi čep"},4.62,.14,.3,4.9,.3,.6,function(){tub.plug=!tub.plug;SND.pop();return true});
F("tub",function(){return "Uđi u kadu"},4.5,.15,.08,6.25,.6,.8,function(){return enterBath()},function(){return P.mode==="bath"});
F("wc",function(){return "Povuci vodu"},5.58,.5,2.2,5.92,.95,2.34,function(){SND.flush();flushT=1.8;return true});
F("mirror",function(){return "Ogledalo: klikni i operi zube"},6.28,1.15,.95,6.36,2.05,1.75,function(H){var b=(H&&H.type==="toothbrush")?H:items.filter(function(i){return i.type==="toothbrush"})[0];if(b){b.paste=true;startBrush(b)}return true});
F("micro",function(){return micro.item?"Izvadi iz mikrovalne":"Mikrovalna (stavi tanjur ili čašu)"},6.45,.92,.1,7.05,1.2,.52,function(H){if(micro.item&&!H){var it=micro.item;it.hidden=false;it.inC=null;kids(it).forEach(function(k){k.hidden=false});it.x=6.75;it.z=.65;it.y=.92;it.sleep=true;micro.item=null;micro.t=0;return true}
 if(H&&!micro.item&&(H.type==="plate"||H.type==="cup"||H.type==="milk")){micro.item=H;held=null;H.held=false;H.hidden=true;micro.t=7;kids(H).forEach(function(k){k.hidden=true});tone(300,.15,"square",.05);return true}return false});
F("toaster",function(){return toast.item?"Toster radi...":"Toster (stavi kruh)"},8.45,.92,.1,8.85,1.1,.4,function(H){if(H&&H.type==="bread"&&!toast.item){toast.item=H;held=null;H.held=false;H.hidden=true;toast.t=12;SND.click();return true}return false});
F("tv",function(){return tv.on?"TV: ugasi":"TV: upali"},8.8,.9,4.4,9.0,1.75,5.8,function(){setTV(!tv.on);return true});
F("sofa",function(){return "Sjedni na kauč"},6.3,.15,4.1,7.3,.98,6.3,function(){P.mode="sit";P.x=6.95;P.y=0;P.z=5.2;P.yaw=Math.PI/2;P.pit=0;msg("Sjedi. Klik na TV ili daljinski za program");return true});
/* ---------- uporaba predmeta ---------- */
function canPut(H,C){var cd=DEF[C.type];if(!cd.cont||H===C||DEF[H.type].cont)return false;if(C.type==="pot"&&H.type==="board")return false;return true}
function putIn(H,C){H.held=false;H.inC=C;if(C.type==="pan"&&H.type==="egg"&&!H.cracked){H.cracked=true;SND.pop();msg("Razbio si jaje u tavu")}H.sleep=true;H.ry=0;SND.thud(1);syncKids()}
function useOn(H,tgt){/* predmet u ruci na drugi predmet */
 if(H.type==="toothpaste"&&tgt.type==="toothbrush"){tgt.paste=true;SND.pop();msg("Pasta je na četkici. Zgrabi četkicu i klikni na ogledalo");return true}
 if(H.type==="knife"&&DEF[tgt.type].food&&!tgt.sliced&&tgt.type!=="egg"&&tgt.type!=="pasta"){tgt.sliced=true;SND.bite();msg(DEF[tgt.type].name+" narezan");return true}
 if(H.type==="sponge"&&false)return false;return false}
function placeAt(H,pt,n){/* odloži na površinu */
 H.held=false;H.inC=null;H.x=pt[0];H.z=pt[2];H.y=pt[1]+(n[1]>.5?.002:0);H.vx=H.vy=H.vz=0;H.sleep=false;if(n[1]<.5){H.x+=n[0]*iR(H)*1.1;H.z+=n[2]*iR(H)*1.1;H.y=pt[1]-.05}SND.thud(1);return true}
var held=null;
function mm(v){lastMM+=v}
function grab(it){if(held)return;if(it.inC){it.inC=null}if(it.fridge)it.fridge=0;if(toast.item===it){toast.item=null}held=it;it.held=true;it.sleep=true;SND.click()}
function leftClick(){
 if(P.mode==="brush")return;var a=pick();
 if(held&&held.type==="remote"&&!(a&&a.kind==="fx"&&a.fx.id.indexOf("sw")===0)){if(!tv.on)setTV(true);else nextCh();return}
 if(held){var H=held;
  if(a&&a.kind==="fx"){var r=a.fx.use(H);if(r)return}
  if(a&&a.kind==="item"){var t=a.it;if(DEF[t.type].cont&&canPut(H,t)){held=null;putIn(H,t);return}if(useOn(H,t))return}
  if(a&&(a.kind==="surf"||a.kind==="fx")&&a.n&&a.n[1]>.5&&a.p){held=null;placeAt(H,a.p,a.n);return}
  if(a&&a.kind==="fx"&&a.fx.id==="tv"){return}
  return}
 if(a){if(a.kind==="item")grab(a.it);else if(a.kind==="fx")a.fx.use(null)}}
function rightClick(){if(P.mode==="brush"||P.mode==="bath")return;if(!held)return;var d=fwd(),H=held;held=null;H.held=false;H.inC=null;var e=eye();var sp=H.type==="ball"?7.5:3.5;H.x=e[0]+d[0]*.5;H.y=e[1]+d[1]*.5-.25;H.z=e[2]+d[2]*.5;H.vx=d[0]*sp;H.vy=d[1]*sp+1.1;H.vz=d[2]*sp;H.sleep=false;SND.pop()}
function dropGently(){if(!held)return;var d=fwd(),H=held,e=eye();held=null;H.held=false;H.inC=null;H.x=e[0]+d[0]*.6;H.y=e[1]-.5;H.z=e[2]+d[2]*.6;H.vx=H.vy=H.vz=0;H.sleep=false}
/* ---------- fizika predmeta ---------- */
function itemPhys(dt){
 for(var k=0;k<items.length;k++){var it=items[k];if(it.held||it.inC||it.sleep||it.hidden)continue;var r=iR(it),N=2,h=dt/N;
  for(var s=0;s<N;s++){it.vy-=GR*h;it.x+=it.vx*h;it.y+=it.vy*h;it.z+=it.vz*h;var cy=it.y+DEF[it.type].h/2;if(it.type==="ball")cy=it.y+.12;var R2=it.type==="ball"?.12:Math.max(.02,Math.min(r,DEF[it.type].h/2));
   for(var i=0;i<SOL.length;i++){var b=SOL[i];if(b[6])continue;var cx=Math.max(b[0],Math.min(it.x,b[3])),cyy=Math.max(b[1],Math.min(cy,b[4])),cz=Math.max(b[2],Math.min(it.z,b[5])),dx=it.x-cx,dy=cy-cyy,dz=it.z-cz,d2=dx*dx+dy*dy+dz*dz;
    if(d2<R2*R2){var d=Math.sqrt(d2),nx,ny,nz;if(d<1e-6){nx=0;ny=1;nz=0;d=0}else{nx=dx/d;ny=dy/d;nz=dz/d}var pen=R2-d;it.x+=nx*pen;it.y+=ny*pen;it.z+=nz*pen;cy+=ny*pen;var vn=it.vx*nx+it.vy*ny+it.vz*nz;
     if(vn<0){var rest=it.type==="ball"?.68:.18;it.vx-=(1+rest)*vn*nx;it.vy-=(1+rest)*vn*ny;it.vz-=(1+rest)*vn*nz;var fr=ny>.5?(it.type==="ball"?.99:.82):.9;it.vx*=fr;it.vz*=fr;if(-vn>1.4)SND.thud(-vn)}}}
   if(it.type==="ball")ballHoop(it);
   if(it.y<-.05){it.y=0;it.vy=0}}
  var sp=Math.hypot(it.vx,it.vy,it.vz);if(sp<.18&&it.type!=="ball"||sp<.1){var below=false;for(i=0;i<SOL.length;i++){b=SOL[i];if(b[6])continue;if(it.x>=b[0]&&it.x<=b[3]&&it.z>=b[2]&&it.z<=b[5]&&Math.abs(it.y-b[4])<.03)below=true}if(below){it.sleep=true;it.vx=it.vy=it.vz=0}}}}
var hoopScore=0,lastBY={};
function ballHoop(b){var H=W.HOOP,dx=b.x-H[0],dz=b.z-H[2],cy=b.y+.12,py=lastBY[b.id]||cy;
 var ang=Math.atan2(dz,dx),rx=H[0]+Math.cos(ang)*.19,rz=H[2]+Math.sin(ang)*.19,ex=b.x-rx,ey=cy-H[1],ez=b.z-rz,ed=Math.sqrt(ex*ex+ey*ey+ez*ez);
 if(ed<.132&&ed>1e-6){var nx=ex/ed,ny=ey/ed,nz=ez/ed,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.x+=nx*(.132-ed);b.y+=ny*(.132-ed);b.z+=nz*(.132-ed);if(vn<0){b.vx-=1.55*vn*nx;b.vy-=1.55*vn*ny;b.vz-=1.55*vn*nz;tone(420,.1,"square",.07,260)}}
 if(py>=H[1]&&cy<H[1]&&b.vy<0&&Math.hypot(dx,dz)<.16){hoopScore++;msg("KOŠ! 🏀 ("+hoopScore+")");SND.ok()}lastBY[b.id]=cy}
/* ---------- kuhanje ---------- */
function burnerAt(c){for(var i=0;i<4;i++){if(Math.hypot(c.x-BPOS[i][0],c.z-BPOS[i][1])<.1&&Math.abs(c.y-.94)<.06)return burner[i]}return 0}
var smokeT=0,sizT=0;
function cookStep(dt){
 items.forEach(function(c){if(c.type!=="pan"&&c.type!=="pot")return;if(c.held){c.heat=0}else c.heat=burnerAt(c);
  var tgt=c.heat===0?22:c.heat===1?150:230;c.t+=(tgt-c.t)*dt*(c.heat?.6:.1);
  if(c.type==="pot"){var boil=c.t>=98&&c.water>0;c.boil=boil;if(boil)c.water=Math.max(0,c.water-.0015*dt);c.t=Math.min(c.t,boil?100:c.t)}
  kids(c).forEach(function(k){var rate=0;if(c.type==="pan"&&c.t>90)rate=(c.t-60)/160*.2;if(c.type==="pot"&&c.boil)rate=k.type==="pasta"?.14:k.type==="egg"?.12:.06;
   if(rate>0){var was=k.cook;k.cook+=rate*dt;if(c.type==="pot"&&k.cook>1.45)k.cook=1.45;if(c.type==="pan"&&Math.floor(was*8)!==Math.floor(k.cook*8)&&Math.random()<.6)SND.sizzle();if(was<1.55&&k.cook>=1.55&&c.type==="pan"){msg("Zagorjelo je! 🔥");SND.bad()}}})});
 /* tost */
 if(toast.item){toast.t-=dt;if(toast.t<=0){var b=toast.item;toast.item=null;b.hidden=false;b.cook=.9;b.x=8.65;b.z=.25;b.y=1.1;b.vx=0;b.vy=1.5;b.vz=.9;b.sleep=false;SND.ding();msg("Tost je gotov!")}}
 if(micro.item){micro.t-=dt;if(micro.t<=0){SND.ding();var m=micro.item;m.warm=1;kids(m).forEach(function(k){k.warm=1});msg("Mikrovalna je gotova (ding!)");micro.t=-1;micro.done=1}}
 /* kupaonica */
 var fl=(tub.hot?1:0)+(tub.cold?1:0);
 if(fl&&tub.water<.4){tub.water=Math.min(.4,tub.water+.011*fl*dt)}
 if(!tub.plug)tub.water=Math.max(0,tub.water-.03*dt);
 if(fl){var tg=(tub.hot?58:0)*(tub.cold?.5:1)+(tub.cold?12:0)*(tub.hot?.5:1);tg=(tub.hot&&tub.cold)?36:tub.hot?58:14;tub.temp+=(tg-tub.temp)*dt*.35}else tub.temp+=(24-tub.temp)*dt*.01;
 if(!tub.plug&&tub.water<=0)tub.foam=0;
 if(flushT>0)flushT-=dt}
/* ---------- jelo ---------- */
function dishName(c){var ks=kids(c);if(!ks.length)return"";var has=function(t,mn,mx){return ks.filter(function(k){return k.type===t&&k.cook>=(mn||0)&&k.cook<(mx||9)}).length};
 var eggs=has("egg",.5,1.55),bread=has("bread",.4,1.6),cheese=has("cheese",0),sau=has("sausage",.5,1.55),past=has("pasta",.5,1.8),tom=has("tomato",0),cuc=has("cucumber",0);
 var bad=ks.filter(function(k){return k.cook>=1.55}).length;if(bad)return"Zagorjelo jelo";
 if(past){return tom?"Tjestenina s rajčicom":cheese?"Tjestenina sa sirom":"Tjestenina"}
 if(bread&&cheese&&sau)return"Topli sendvič";if(bread&&cheese)return"Tost sa sirom";if(eggs&&(bread||sau))return"Doručak";if(eggs)return eggs>1?"Pržena jaja":"Prženo jaje";if(sau)return"Kobasica";
 if(tom&&cuc)return"Salata";if(tom||cuc)return"Povrće";if(bread)return"Kruh";return"Mješavina"}
var biteT=0;
function eatStep(dt,down){
 if(!held||!down||P.pit>-.7){biteT=0;return}var d=DEF[held.type],t=held,tgt=null;
 if(d.cont&&held.type==="plate"){var ks=kids(held);if(!ks.length){return}tgt=ks[0]}else if(d.food||d.drink)tgt=held;else if(held.type==="cup"&&held.water>0)tgt=held;else return;
 biteT+=dt;if(biteT<.55)return;biteT=0;var td=DEF[tgt.type],name=held.type==="plate"?dishName(held):td.name;
 if(tgt.type==="cup"){if(tgt.water<=0)return;tgt.water=Math.max(0,tgt.water-.34);ST.sit+=1;SND.water();msg("Gulp 💧");return}
 var raw=(tgt.type==="egg"&&(tgt.cook<.5))||(tgt.type==="sausage"&&tgt.cook<.45)||(tgt.type==="pasta"&&tgt.cook<.5),burnt=tgt.cook>=1.55,gain=td.drink?5:8;
 if(raw){ST.sit+=1;ST.hig-=2;msg("Fuj! Nedovoljno kuhano 🤢");SND.bad()}else if(burnt){ST.sit+=2;msg("Fuj, zagorjelo 🔥");SND.bad()}else{ST.sit+=gain;SND.bite();if(held.type==="plate"&&tgt.bites===td.bites&&kids(held).length>=1&&name!=="Mješavina")msg("Mmm, "+name.toLowerCase()+"! 😋")}
 if(!td.drink)ST.zub-=2;tgt.bites--;
 if(tgt.bites<=0){var gone=tgt;if(held===gone){held=null}items.splice(items.indexOf(gone),1);syncKids()}}
/* ---------- kupanje ---------- */
function enterBath(){if(tub.water<.14){msg("Prvo napuni kadu (čep + topla/hladna voda)");SND.bad();return true}if(tub.temp>45){msg("Voda je prevruća! 🥵");SND.bad();return true}if(tub.temp<20){msg("Voda je ledena! 🥶");SND.bad();return true}
 P.mode="bath";P.x=5.35;P.z=.44;P.y=.15;P.yaw=Math.PI;P.pit=-.2;if(held){var H=held;held=null;H.held=false;H.x=4.8;H.y=.17;H.z=.45;H.sleep=false}msg("U kadi si. Drži klik i miči miš za pranje. Razmak = izlaz");SND.water();return true}
function leaveBath(){P.mode="walk";P.x=5.35;P.z=1.15;P.y=0;P.vy=0;P.yaw=Math.PI;P.pit=0;msg("Izašao si iz kade")}
var scrubAcc=0,lastMM=0;
/* ---------- pranje zubi (mini igra) ---------- */
var tc=$("tc"),tx=tc.getContext("2d"),BR={on:false,cx:0,cy:0,plaque:[],foam:[],stage:0,prog:0,cupHover:false};
function startBrush(H){P.mode="brush";BR.on=true;BR.cx=innerWidth/2;BR.cy=innerHeight/2;BR.stage=1;BR.paste=H.paste;BR.plaque=[];BR.foam=[];
 for(var i=0;i<26;i++)BR.plaque.push({r:Math.random(),i:i,v:.5+Math.random()*.5,ox:(Math.random()-.5)*.6});BR.total=BR.plaque.reduce(function(a,p){return a+p.v},0);BR.brush=H;tc.style.display="block";$("hint").textContent="";msg("Miči mišem lijevo-desno po zubima");if(document.exitPointerLock&&!TOUCH){} }
function teethRect(){var W_=Math.min(innerWidth*.8,760),Hh=W_*.5,x0=innerWidth/2-W_/2,y0=innerHeight/2-Hh/2;return{x:x0,y:y0,w:W_,h:Hh}}
function toothPos(i){var t=teethRect(),row=i<13?0:1,k=i%13;return[t.x+t.w*(.12+.76*k/12),t.y+t.h*(row?.62:.38)+Math.sin(k/12*3.14)*(row?-.02:.02)*t.h]}
function brushMove(dx,dy){if(!BR.on)return;BR.cx=Math.max(0,Math.min(innerWidth,BR.cx+dx));BR.cy=Math.max(0,Math.min(innerHeight,BR.cy+dy));
 if(BR.stage===1){var mv=Math.hypot(dx,dy),rate=BR.paste?1.6:.5;
  BR.plaque.forEach(function(p){var q=toothPos(p.i);if(Math.hypot(q[0]-BR.cx,q[1]-BR.cy)<teethRect().w*.075&&p.v>0){p.v=Math.max(0,p.v-mv*.0042*rate);if(BR.paste&&Math.random()<.2)BR.foam.push({x:q[0]+(Math.random()-.5)*30,y:q[1]+(Math.random()-.5)*30,r:6+Math.random()*10,a:1})}});
  var left=BR.plaque.reduce(function(a,p){return a+p.v},0);BR.prog=1-left/BR.total;if(BR.foam.length>140)BR.foam.splice(0,BR.foam.length-140);
  if(left<BR.total*.04){BR.stage=3;BR.foam=[];ST.zub=100;ST.hig=Math.min(100,ST.hig+8);SND.water();setTimeout(function(){SND.ok()},300);msg("Zubi su čisti! 🦷✨");setTimeout(endBrush,1300)}}}
function brushClick(){if(BR.stage===2){var cx=innerWidth*.86,cy=innerHeight*.72;if(Math.hypot(BR.cx-cx,BR.cy-cy)<90){BR.foam=[];BR.stage=3;ST.zub=100;ST.hig=Math.min(100,ST.hig+8);SND.water();setTimeout(function(){SND.ok()},300);msg("Zubi su čisti! 🦷✨");setTimeout(endBrush,1300)}}}
function endBrush(){BR.on=false;P.mode="walk";tc.style.display="none"}
function drawBrush(){tx.clearRect(0,0,tc.width,tc.height);if(!BR.on)return;var w=tc.width=innerWidth,h=tc.height=innerHeight,t=teethRect();
 tx.fillStyle="rgba(8,10,18,.82)";tx.fillRect(0,0,w,h);
 tx.fillStyle="#c24a5a";tx.beginPath();tx.ellipse(w/2,t.y+t.h/2,t.w*.56,t.h*.7,0,0,7);tx.fill();tx.fillStyle="#6d1a2a";tx.beginPath();tx.ellipse(w/2,t.y+t.h/2,t.w*.46,t.h*.38,0,0,7);tx.fill();
 BR.plaque.forEach(function(p){var q=toothPos(p.i),tw=t.w*.065,th=t.h*.3;tx.fillStyle="#fbfaf2";tx.beginPath();tx.roundRect?tx.roundRect(q[0]-tw/2,q[1]-th/2,tw,th,10):tx.rect(q[0]-tw/2,q[1]-th/2,tw,th);tx.fill();
  if(p.v>0){tx.fillStyle="rgba(150,110,30,"+(.25+p.v*.65)+")";tx.beginPath();tx.arc(q[0]+p.ox*tw*.3,q[1],tw*.35*(.4+p.v*.6),0,7);tx.fill();tx.fillStyle="rgba(110,80,20,"+(p.v*.5)+")";tx.beginPath();tx.arc(q[0]-tw*.15,q[1]+th*.15,tw*.18*p.v,0,7);tx.fill()}});
 BR.foam.forEach(function(f){tx.fillStyle="rgba(255,255,255,.75)";tx.beginPath();tx.arc(f.x,f.y,f.r,0,7);tx.fill()});
 tx.fillStyle="#fff";tx.font="bold 22px Trebuchet MS,Arial";tx.textAlign="center";tx.fillText(BR.stage===1?(BR.paste?"Pranje zubi: miči četkicu preko zuba":"Bez paste ide sporo..."):BR.stage===2?"Ispiri vodom: klikni na čašu":"Gotovo!",w/2,t.y-34);
 tx.fillStyle="#fff3";tx.fillRect(w/2-150,t.y-24,300,10);tx.fillStyle="#7be08a";tx.fillRect(w/2-150,t.y-24,300*BR.prog,10);
 if(BR.stage>=2){var cx=w*.86,cy=h*.72;tx.fillStyle=BR.stage===3?"#8fd8ff":"#cfeaff";tx.beginPath();tx.moveTo(cx-40,cy-50);tx.lineTo(cx+40,cy-50);tx.lineTo(cx+30,cy+50);tx.lineTo(cx-30,cy+50);tx.fill();tx.fillStyle="#6cc2ff";tx.fillRect(cx-36,cy-20,72,66);tx.fillStyle="#fff";tx.font="16px Arial";tx.fillText("voda",cx,cy+80)}
 /* četkica */
 tx.save();tx.translate(BR.cx,BR.cy);tx.rotate(-.5);tx.fillStyle="#2a79e0";tx.fillRect(-12,-8,230,16);tx.fillStyle="#fff";tx.fillRect(-26,-12,36,24);tx.fillStyle="#9dd6ff";for(var i=0;i<6;i++)tx.fillRect(-24+i*6,-18,3,8);tx.restore()}
/* ---------- TV ---------- */
var tvVideo=document.createElement("video");tvVideo.src="tv.mp4";tvVideo.loop=true;tvVideo.playsInline=true;tvVideo.preload="auto";tvVideo.muted=false;tvVideo.volume=.6;var tvOK=false;tvVideo.addEventListener("canplay",function(){tvOK=true});tvVideo.addEventListener("error",function(){tvOK=false});
var CH=["Breeze TV (trailer)","Crtići","Vrijeme","Retro igra"];
function setTV(on){tv.on=on;if(!on){try{tvVideo.pause()}catch(e){}tvScreenOff();msg("TV ugašen")}else{msg("TV: "+CH[tv.ch]);if(tv.ch===0)playVid()}SND.click()}
function playVid(){try{tvVideo.volume=tv.vol;var p=tvVideo.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function tvScreenOff(){var c=E.tvCtx;c.fillStyle="#050507";c.fillRect(0,0,320,180)}tvScreenOff();
function nextCh(){tv.ch=(tv.ch+1)%CH.length;if(tv.ch!==0){try{tvVideo.pause()}catch(e){}}else playVid();msg("Program: "+CH[tv.ch])}
var snake=[[10,8],[9,8],[8,8]],sdir=[1,0],apple=[16,6],stT=0;
function tvDraw(t,dt){var c=E.tvCtx;if(!tv.on)return;
 if(tv.ch===0){if(tvOK&&tvVideo.readyState>=2){c.drawImage(tvVideo,0,0,320,180)}else{c.fillStyle="#102a60";c.fillRect(0,0,320,180);c.fillStyle="#fff";c.font="bold 20px Arial";c.textAlign="center";c.fillText("BREEZE TV",160,86);c.font="12px Arial";c.fillText(tvOK?"učitavanje...":"(trailer nije dostupan)",160,108)}}
 else if(tv.ch===1){var g=c.createLinearGradient(0,0,0,180);g.addColorStop(0,"#7fd3ff");g.addColorStop(1,"#cdf5ff");c.fillStyle=g;c.fillRect(0,0,320,180);c.fillStyle="#7bd45a";c.fillRect(0,140,320,40);
  for(var i=0;i<3;i++){var bx=160+Math.sin(t*1.3+i*2.1)*110,by=110-Math.abs(Math.sin(t*2.2+i))*60;c.fillStyle=["#ff5a7a","#ffd24a","#a855d6"][i];c.beginPath();c.arc(bx,by,18,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(bx-6,by-4,4,0,7);c.arc(bx+6,by-4,4,0,7);c.fill();c.fillStyle="#222";c.beginPath();c.arc(bx-6,by-4,1.8,0,7);c.arc(bx+6,by-4,1.8,0,7);c.fill()}
  c.fillStyle="#fff";c.font="bold 18px Arial";c.textAlign="center";c.fillText("CRTIĆI",160,26)}
 else if(tv.ch===2){c.fillStyle="#20386a";c.fillRect(0,0,320,180);c.fillStyle="#fff";for(var i2=0;i2<40;i2++){var sx=(i2*53+t*30*(1+i2%3))%320,sy=(i2*37+t*40*(1+i2%2))%180;c.fillRect(sx,sy,2,2)}
  c.font="bold 18px Arial";c.textAlign="center";c.fillText("VRIJEME",160,28);c.font="bold 40px Arial";c.fillText("-2°C",160,90);c.font="14px Arial";c.fillText("Snijeg · Vjetar 12 km/h",160,118);c.fillStyle="#ffd24a";c.fillRect(0,150,320,20);c.fillStyle="#111";c.font="12px Arial";c.textAlign="left";c.fillText("   Sutra: vedro i hladno   ·   Vikend: snijeg   ·   ",((-t*40)%320),165)}
 else{c.fillStyle="#0a1a0a";c.fillRect(0,0,320,180);stT+=dt;if(stT>.13){stT=0;var hd=snake[0],ax=apple[0]-hd[0],ay=apple[1]-hd[1];if(Math.abs(ax)>0&&(sdir[0]===0))sdir=[Math.sign(ax),0];else if(Math.abs(ay)>0&&sdir[1]===0)sdir=[0,Math.sign(ay)];
   var nh=[hd[0]+sdir[0],hd[1]+sdir[1]];snake.unshift(nh);if(nh[0]===apple[0]&&nh[1]===apple[1])apple=[1+Math.floor(Math.random()*30),1+Math.floor(Math.random()*16)];else snake.pop();if(snake.length>16)snake.length=16}
  c.fillStyle="#ff5a5a";c.fillRect(apple[0]*10,apple[1]*10,10,10);c.fillStyle="#6af06a";snake.forEach(function(s){c.fillRect(s[0]*10,s[1]*10,9,9)});c.fillStyle="#fff";c.font="12px monospace";c.textAlign="left";c.fillText("SNAKE · auto igra",6,14)}}
/* ---------- svjetla ---------- */
function setLights(t){var k=0,i;for(i=0;i<W.LIGHTS.length;i++){var l=W.LIGHTS[i];E.lp[k*3]=l.pos[0];E.lp[k*3+1]=l.pos[1];E.lp[k*3+2]=l.pos[2];var on=l.on?1:0;E.lc[k*3]=l.col[0]*on;E.lc[k*3+1]=l.col[1]*on;E.lc[k*3+2]=l.col[2]*on;E.lr[k]=l.room;k++}
 /* TV sjaj */
 var g=tv.on?1:0;E.lp.set([8.2,1.3,5.1],k*3);E.lc.set([.22*g,.3*g,.5*g],k*3);E.lr[k]=5;k++;
 /* monitor */
 E.lp.set([.6,1.1,4.2],k*3);E.lc.set([.15,.3,.6],k*3);E.lr[k]=0;k++}
/* ---------- crtanje ---------- */
var tmpD=[0,0,0];
function itemDraw(it,mo,room){var d=DEF[it.type],ck=it.cook,C;
 function lerp(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
 function cookCol(raw,done,burnt){if(ck<.5)return lerp(raw,done,ck/.5);if(ck<1.4)return done;return lerp(done,burnt,Math.min(1,(ck-1.4)/.4))}
 function part(kind,ox,oy,oz,sx,sy,sz,c,a,e){var m=E.model(it.X+ox,it.Y+oy,it.Z+oz,it.RY,sx,sy,sz);E.draw(kind,m,c,a,e,room)}
 var X0=it.X,Y0=it.Y,Z0=it.Z;
 switch(it.type){
  case"pan":part("cyl",0,.02,0,.3,.04,.3,[.17,.17,.19]);part("cyl",0,.042,0,.27,.006,.27,[.1,.1,.11]);part("cube",.22,.03,0,.2,.018,.04,[.12,.12,.13]);break;
  case"pot":part("cyl",0,.08,0,.22,.16,.22,[.72,.74,.78]);part("cube",.13,.12,0,.07,.015,.04,[.2,.2,.22]);part("cube",-.13,.12,0,.07,.015,.04,[.2,.2,.22]);
   if(it.water>0)part("cyl",0,.04+it.water*.1,0,.2,.006,.2,it.boil?[.75,.85,.95]:[.5,.7,.9],.7);if(it.boil)for(var i=0;i<4;i++)part("sph",Math.sin(i*1.7+t0*3)*.06,.04+it.water*.1+Math.abs(Math.sin(t0*5+i))*.012,Math.cos(i*2.3+t0*2)*.06,.02,.02,.02,[.95,.98,1],.8);break;
  case"plate":part("cyl",0,.008,0,.25,.016,.25,[.96,.96,.94]);part("cyl",0,.017,0,.18,.004,.18,[.9,.9,.88]);break;
  case"board":part("cube",0,.012,0,.4,.024,.28,[.74,.56,.34]);break;
  case"cup":part("cyl",0,.05,0,.08,.1,.08,[.7,.85,.95],.55);if(it.water>0)part("cyl",0,.025+it.water*.03,0,.07,.04+it.water*.04,.07,[.45,.7,.95],.7);break;
  case"knife":part("cube",.07,.008,0,.16,.008,.03,[.82,.84,.88]);part("cube",-.06,.01,0,.1,.016,.025,[.15,.1,.08]);break;
  case"egg":if(it.cracked){C=cookCol([.9,.92,.85],[1,1,1],[.35,.2,.1]);part("cyl",0,.004,0,.11,.008,.11,C,ck<.3?.82:1);part("cyl",0,.01,0,.045,.016,.045,cookCol([1,.7,.1],[1,.78,.2],[.2,.1,.05]))}else{C=cookCol([.95,.92,.86],[.96,.94,.88],[.5,.35,.2]);part("sph",0,.032,0,.07,.065,.07,C)}break;
  case"bread":C=cookCol([.93,.8,.55],[.82,.62,.32],[.15,.08,.04]);part("cube",0,.015,0,.1,.03,.1,C);if(it.sliced)part("cube",0,.032,0,.1,.003,.004,[.4,.25,.1]);break;
  case"cheese":C=cookCol([1,.86,.25],[1,.8,.2],[.35,.2,.05]);part("cube",0,.01,0,.09,.02,.07,C);break;
  case"tomato":C=cookCol([.9,.15,.1],[.85,.2,.1],[.2,.06,.04]);if(it.sliced){part("cyl",-.03,.01,0,.07,.02,.07,C);part("cyl",.04,.01,.03,.07,.02,.07,C);part("cyl",.0,.01,-.05,.07,.02,.07,C)}else part("sph",0,.04,0,.085,.08,.085,C);break;
  case"cucumber":if(it.sliced){for(var j=0;j<5;j++)part("cyl",(j-2)*.045,.01,0,.06,.02,.06,[.3,.65,.28])}else part("cyl",0,.07,0,.05,.14,.05,[.2,.55,.2]);break;
  case"sausage":C=cookCol([.9,.5,.45],[.55,.28,.15],[.1,.05,.03]);if(it.sliced){for(var j2=0;j2<4;j2++)part("cyl",(j2-1.5)*.04,.012,0,.05,.024,.05,C)}else part("cyl",0,.06,0,.05,.12,.05,C);break;
  case"pasta":C=cookCol([.95,.85,.5],[.97,.9,.62],[.4,.28,.1]);for(var j3=0;j3<7;j3++)part("cyl",Math.sin(j3*1.3)*.03,.02+(j3%2)*.01,Math.cos(j3*1.9)*.03,.012,.03+(j3%3)*.01,.012,C);break;
  case"apple":part("sph",0,.042,0,.09,.085,.09,[.82,.12,.12]);part("cube",0,.09,0,.006,.02,.006,[.3,.2,.1]);if(it.sliced)part("cube",.0,.042,0,.092,.002,.092,[.95,.92,.8]);break;
  case"milk":part("cube",0,.1,0,.08,.2,.08,[.95,.95,.98]);part("cube",0,.1,.0405,.075,.1,.002,[.2,.4,.85]);break;
  case"juice":part("cyl",0,.09,0,.07,.18,.07,[1,.65,.15]);part("cyl",0,.2,0,.03,.04,.03,[.9,.9,.9]);break;
  case"toothbrush":part("cube",0,.008,0,.016,.012,.18,[.2,.5,.95]);part("cube",0,.016,.09,.014,.012,.03,[1,1,1]);if(it.paste)part("cube",0,.026,.09,.01,.006,.02,[.9,1,.95]);break;
  case"toothpaste":part("cyl",0,.013,0,.035,.026,.035,[.95,.95,1]);part("cube",.06,.013,0,.1,.025,.04,[.2,.6,.9]);break;
  case"soap":part("cube",0,.012,0,.08,.024,.05,[.98,.7,.78]);break;
  case"sponge":part("cube",0,.02,0,.09,.04,.065,[.95,.82,.2]);break;
  case"remote":part("cube",0,.01,0,.045,.02,.17,[.1,.1,.12]);part("sph",0,.021,-.04,.015,.008,.015,[.9,.2,.2]);break;
  case"ball":part("sph",0,.12,0,.24,.24,.24,[.95,.42,.1]);part("cyl",0,.12,0,.241,.006,.241,[.15,.1,.06]);break}}
var t0=0;
function drawWorld(t,dt){t0=t;var e=eye(),pit=P.pit,yaw=P.yaw;
 E.fit();setLights(t);E.begin(e,yaw,pit,1.2,1);E.drawStatic();
 var fo=function(a){return a};
 /* lampe */
 W.LIGHTS.forEach(function(l){for(var i=0;i<3;i++){var a=i*2.094;E.draw("sph",E.model(l.pos[0]+Math.cos(a)*.1,2.52,l.pos[2]+Math.sin(a)*.1,0,.08,.08,.08),l.on?[1,.96,.8]:[.45,.45,.43],1,l.on?1.2:0,l.room)}});
 /* hladnjak vrata */
 var th=FR.open*1.75;E.draw("cube",E.model(8.35-Math.sin(th)*.29,.94,2.38-Math.cos(th)*.29,th,.06,1.78,.58),[.93,.94,.96],1,0,4);
 if(FR.open>.05||true){E.draw("cube",E.model(8.386-Math.sin(th)*.29+Math.sin(th)*.001,1.2,2.38-Math.cos(th)*.29,th,.012,.5,.4),[.75,.76,.8],1,0,4)}
 /* ringle */
 for(var b=0;b<4;b++)if(burner[b]){E.draw("cyl",E.model(BPOS[b][0],.948,BPOS[b][1],0,b<2?.15:.19,.006,b<2?.15:.19),burner[b]===2?[1,.35,.1]:[.8,.15,.05],1,1.4,4)}
 /* kuhinjska slavina i voda */
 if(tap.kit){E.draw("cyl",E.model(8.9,1.04,1.2,0,.015,.2,.015),[.7,.85,1],.6,0,4)}if(tap.bath){E.draw("cyl",E.model(6.2,.97,1.35,0,.015,.2,.015),[.7,.85,1],.6,0,3)}
 if(tub.hot||tub.cold){E.draw("cyl",E.model(5.98,.4,.2,0,.03,.55,.03),[.7,.85,1],.6,0,3)}
 /* kada: voda i pjena */
 if(tub.water>.005){var wy=.15+tub.water,tc2=Math.max(0,Math.min(1,(tub.temp-20)/30));E.draw("cube",E.model(5.375,wy,.44,0,1.62,.004,.6),[.45+tc2*.3,.7-tc2*.1,.9-tc2*.4],.6,0,3);
  for(var f=0;f<Math.floor(tub.foam*46);f++){var fx=4.65+((f*97)%160)/100,fz=.2+((f*53)%48)/100;E.draw("sph",E.model(fx,wy+.01+Math.sin(t*1.6+f)*.004,fz,0,.12,.07,.12),[1,1,1],.92,0,3)}
  if(tub.temp>38)for(var s=0;s<6;s++){var sp=(t*.25+s*.17)%1;E.draw("sph",E.model(5.0+s*.2,wy+sp*.7,.4+Math.sin(s)*.1,0,.2+sp*.2,.2,.2+sp*.2),[1,1,1],.12*(1-sp),0,3)}}
 /* mikrovalna */
 if(micro.item&&micro.t>0)E.draw("cube",E.model(6.68,1.06,.485,0,.42,.2,.01),[1,.85,.4],1,1.0,4);
 /* WC ispiranje: bez vizualnog */
 /* predmeti */
 items.forEach(function(it){if(it.held||!visible(it))return;it.X=it.x;it.Y=it.y;it.Z=it.z;it.RY=it.ry;var rm=E.roomAt(it.x,it.z);itemDraw(it,null,rm<0?4:rm)});
 /* predmet u ruci */
 if(held){var d=fwd(),rr=[Math.cos(P.yaw),0,Math.sin(P.yaw)],ch=held;var pos=[e[0]+d[0]*.55+rr[0]*.26,e[1]+d[1]*.55-.26,e[2]+d[2]*.55+rr[2]*.26];var dn=P.pit<-.5;if(dn){pos=[e[0]+d[0]*.3,e[1]+d[1]*.3-.16,e[2]+d[2]*.3]}
  ch.x=pos[0];ch.y=pos[1];ch.z=pos[2];ch.ry=-P.yaw+(ch.type==="toothbrush"?1.6:ch.type==="knife"?1.0:0);ch.X=pos[0];ch.Y=pos[1];ch.Z=pos[2];ch.RY=ch.ry;itemDraw(ch,null,E.roomAt(P.x,P.z));kids(ch).forEach(function(k,i){var sp=slotPos(ch,i);k.x=sp[0];k.y=sp[1];k.z=sp[2];k.X=k.x;k.Y=k.y;k.Z=k.z;k.RY=0;itemDraw(k,null,E.roomAt(P.x,P.z))})}
 /* para i dim */
 items.forEach(function(c){if(c.type==="pot"&&c.boil||c.type==="pan"&&kids(c).some(function(k){return k.cook>1.55})){for(var s=0;s<4;s++){var sp=(t*.4+s*.25)%1;E.draw("sph",E.model(c.x+Math.sin(s*2+t)*.05,c.y+.2+sp*.5,c.z+Math.cos(s)*.05,0,.1+sp*.15,.1+sp*.1,.1+sp*.15),c.type==="pan"?[.2,.2,.2]:[1,1,1],.18*(1-sp),0,E.roomAt(c.x,c.z))}}})}
/* ---------- glavna petlja ---------- */
var started=false,locked=false,down=false,last=performance.now(),tAcc=0,frozen=false;
function update(dt){
 moveStep(dt);cookStep(dt);itemPhys(dt);syncKids();
 FR.open+=(FR.target-FR.open)*Math.min(1,dt*6);if(Math.abs(FR.target-FR.open)<.002)FR.open=FR.target;var th=FR.open*1.75,dx2=8.35-Math.sin(th)*.29,dz2=2.38-Math.cos(th)*.29;frD.box=[dx2-.35*Math.abs(Math.cos(th))-.06,.1,dz2-.35*Math.abs(Math.sin(th))-.06,dx2+.35*Math.abs(Math.cos(th))+.06,1.8,dz2+.35*Math.abs(Math.sin(th))+.06];
 /* statistike */
 ST.sit-=.04*dt;ST.hig-=.015*dt;ST.zub-=.02*dt;bars();
 eatStep(dt,down);
 /* kupanje: pranje mišem */
 if(P.mode==="bath"){if(down&&lastMM>0){var gain=lastMM*.012*(held&&held.type==="soap"?1.8:1);ST.hig=Math.min(100,ST.hig+gain);if(held&&held.type==="soap")tub.foam=Math.min(1,tub.foam+lastMM*.0015);else tub.foam=Math.min(1,tub.foam+lastMM*.0004);if(Math.random()<.3)SND.water()}if(lastMM>0)lastMM*=.5;if(tub.temp>46){msg("Prevruće! Izlazim 🥵");leaveBath()}}
 /* TV */
 if(tv.on){E.tvDirty=true;tvDraw(performance.now()/1000,dt)}else E.tvDirty=false;
 /* tekst na nišanu */
 var a=P.mode==="walk"||P.mode==="sit"?pick():null,txt="";
 if(a&&a.kind==="item"){var nm=DEF[a.it.type].name;txt=held?"["+nm+"]":"Podigni: "+nm;if(DEF[a.it.type].cont){var dn=dishName(a.it);if(dn)txt+=" ("+dn+")"}}
 else if(a&&a.kind==="fx")txt=a.fx.label();
 if(held&&!txt)txt="Držiš: "+DEF[held.type].name;
 $("lab").textContent=txt;
 $("hint").textContent=started&&P.mode!=="brush"?(held?"Klik: odloži/koristi · Desni klik: baci · G: ispusti · Drži klik gledajući dolje: jedi":"Klik: uzmi / koristi"):"";
 if(!TOUCH===false)$("hint").textContent=""}
var accum=0;
function loop(t){var dt=Math.min(.05,(t-last)/1000);last=t;
 if(started&&!frozen)update(dt);
 if(P.mode==="brush")drawBrush();
 drawWorld(t/1000,dt);requestAnimationFrame(loop)}
/* ---------- unos ---------- */
function startGame(){$("menu").style.display="none";started=true;if(!TOUCH&&E.cv.requestPointerLock)E.cv.requestPointerLock();ac();if(tv.on&&tv.ch===0)playVid()}
$("menu").addEventListener("click",startGame);
document.addEventListener("pointerlockchange",function(){locked=document.pointerLockElement===E.cv;if(!locked&&started&&!TOUCH&&!E.noMenu)$("menu").style.display="flex"});
E.cv.addEventListener("click",function(){if(started&&!locked&&!TOUCH&&E.cv.requestPointerLock)E.cv.requestPointerLock()});
tc.addEventListener("click",function(){if(!locked&&!TOUCH&&E.cv.requestPointerLock)E.cv.requestPointerLock()});
addEventListener("keydown",function(e){K[e.code]=true;if(e.code==="Space"||e.code.indexOf("Arrow")===0)e.preventDefault();
 if(e.code==="KeyG")dropGently();if(e.code==="Escape"&&P.mode==="brush")endBrush();
 if(e.code==="KeyF"&&held&&held.type==="remote")nextCh();if(e.code==="KeyE"&&held&&held.type==="remote"){setTV(!tv.on)}});
addEventListener("keyup",function(e){K[e.code]=false});
var SENS=.0022;
addEventListener("mousemove",function(e){if(!locked)return;
 if(P.mode==="brush"){brushMove(e.movementX*1.6,e.movementY*1.6);return}
 lastMM+=Math.hypot(e.movementX,e.movementY);
 if(P.mode==="bath"){P.yaw=Math.max(Math.PI-1.3,Math.min(Math.PI+1.3,P.yaw+e.movementX*SENS));P.pit=Math.max(-1.1,Math.min(.9,P.pit-e.movementY*SENS));return}
 P.yaw+=e.movementX*SENS;P.pit=Math.max(-1.45,Math.min(1.45,P.pit-e.movementY*SENS))});
E.cv.addEventListener("mousedown",function(e){if(!locked||!started)return;if(e.button===0){down=true;if(P.mode==="brush")brushClick();else leftClick()}else if(e.button===2)rightClick()});
tc.addEventListener("mousedown",function(e){if(e.button===0){down=true;brushClick()}});
addEventListener("mouseup",function(e){if(e.button===0)down=false});
addEventListener("contextmenu",function(e){e.preventDefault()});
addEventListener("wheel",function(e){if(held&&held.type==="remote"){tv.vol=Math.max(0,Math.min(1,tv.vol-Math.sign(e.deltaY)*.1));tvVideo.volume=tv.vol;msg("Glasnoća: "+Math.round(tv.vol*100)+"%")}},{passive:true});
/* dodir */
var jt=null,lt=null,jc=[0,0],lx=0,ly=0;
$("tp").addEventListener("touchstart",function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(lt===null){lt=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
$("joy").addEventListener("touchstart",function(e){e.preventDefault();var t=e.changedTouches[0];if(jt===null){jt=t.identifier;var r=$("joy").getBoundingClientRect();jc=[r.left+65,r.top+65]}},{passive:false});
tc.addEventListener("touchstart",function(e){e.preventDefault();var t=e.changedTouches[0];lt=t.identifier;lx=t.clientX;ly=t.clientY;BR.cx=t.clientX;BR.cy=t.clientY;down=true;brushClick()},{passive:false});
addEventListener("touchmove",function(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
 if(t.identifier===jt){var dx=(t.clientX-jc[0])/55,dy=(t.clientY-jc[1])/55,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;$("joy").firstElementChild.style.transform="translate("+dx*30+"px,"+dy*30+"px)"}
 else if(t.identifier===lt){var mx=t.clientX-lx,my=t.clientY-ly;lx=t.clientX;ly=t.clientY;if(P.mode==="brush"){BR.cx=t.clientX;BR.cy=t.clientY;brushMove(mx*.6,my*.6)}else{lastMM+=Math.hypot(mx,my);P.yaw+=mx*.0055;P.pit=Math.max(-1.45,Math.min(1.45,P.pit-my*.0045))}}}},{passive:true});
addEventListener("touchend",function(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(t.identifier===jt){jt=null;joy.x=joy.y=0;$("joy").firstElementChild.style.transform=""}if(t.identifier===lt){lt=null;if(P.mode==="brush")down=false}}},{passive:true});
function hold(id,on,off){var b=$(id);b.addEventListener("touchstart",function(e){e.preventDefault();e.stopPropagation();on()},{passive:false});b.addEventListener("touchend",function(e){e.preventDefault();off&&off()},{passive:false});b.addEventListener("mousedown",function(e){e.stopPropagation();on()});b.addEventListener("mouseup",function(){off&&off()})}
hold("bj",function(){jumpHeld=true;jumpTap=true},function(){jumpHeld=false});hold("bu",function(){down=true;if(P.mode==="brush")brushClick();else leftClick()},function(){down=false});hold("bd",function(){if(held)rightClick();else dropGently()});
/* ---------- test-kuke ---------- */
window.__k={P:P,K:K,items:items,SOL:SOL,tub:tub,burner:burner,FR:FR,ST:ST,tv:tv,FX:FX,W:W,pick:pick,left:leftClick,right:rightClick,update:update,draw:function(){drawWorld(performance.now()/1000,.016)},held:function(){return held},setHeld:function(i){held=i;if(i){i.held=true}},
 start:function(){started=true;$("menu").style.display="none"},freeze:function(f){frozen=f},mk:mk,setDown:function(v){down=v},brush:function(){return BR},brushMove:brushMove,brushClick:brushClick,startBrush:startBrush,dishName:dishName,enterBath:enterBath,hoop:function(){return hoopScore},setTV:setTV,nextCh:nextCh,kids:kids,eye:eye,cookStep:cookStep,itemPhys:itemPhys,dropGently:dropGently,msg:msg,mm:mm};
requestAnimationFrame(loop);
})();
