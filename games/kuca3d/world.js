/* world.js - geometrija stana, svjetla i mjesta za interakciju */
"use strict";
(function(){
var box=E.box,decal=E.decal,sph=E.sph,cyl=E.cyl,quad=E.quad,SOL=E.SOL,H=E.H,R=E.R,X=E.X;
var RH=2.6,W={FX:[],LIGHTS:[],SPAWN:[]};E.W=W;
/* ---------- tekstura (atlas) ---------- */
(function(){var r,g,i;
 r=R.poster;X.fillStyle="#fff";X.fillRect(r[0],r[1],r[2],r[3]);
 var pn=[["#ff8a3a","#7a2d8a"],["#38b6ff","#1b3d8f"],["#ffd24a","#ff5a7a"],["#52d68a","#0f6a6a"],["#ff5a7a","#3a2a8a"],["#ffb347","#d94a2a"]];
 for(i=0;i<6;i++){var px=r[0]+6+(i%2)*124,py=r[1]+6+Math.floor(i/2)*108;g=X.createLinearGradient(px,py,px,py+100);g.addColorStop(0,pn[i][0]);g.addColorStop(1,pn[i][1]);X.fillStyle=g;X.fillRect(px,py,118,102);
  X.fillStyle="#0007";if(i==0){X.beginPath();X.ellipse(px+59,py+52,24,9,0,0,7);X.fill();X.fillRect(px+20,py+50,22,3);X.fillRect(px+57,py+34,3,14);X.fillRect(px+36,py+32,46,3)}
  if(i==1){X.fillRect(px+20,py+64,78,18);X.fillRect(px+34,py+52,46,14);X.fillStyle="#ffd";X.fillRect(px+38,py+55,16,9);X.fillRect(px+58,py+55,16,9);X.fillStyle="#000a";X.beginPath();X.arc(px+36,py+84,9,0,7);X.arc(px+82,py+84,9,0,7);X.fill()}
  if(i==2){X.beginPath();X.arc(px+59,py+60,28,0,7);X.fill();X.fillStyle="#fff7";X.fillRect(px+10,py+84,98,3)}
  if(i==3){for(var k=0;k<5;k++)X.fillRect(px+10+k*21,py+90-(k%3)*18-20,16,30+(k%3)*18)}
  if(i==4){X.beginPath();X.moveTo(px+59,py+20);X.lineTo(px+90,py+90);X.lineTo(px+28,py+90);X.fill()}
  if(i==5){X.fillRect(px+54,py+30,10,60);X.beginPath();X.arc(px+59,py+30,26,3.3,6.1);X.fill();X.fillRect(px+30,py+88,58,6)}}
 X.fillStyle="#111";X.fillRect(r[0],r[1]+r[3]-42,r[2],42);X.fillStyle="#ffd24a";X.font="900 28px Arial";X.textAlign="center";X.fillText("CroGTA 3D",r[0]+r[2]/2,r[1]+r[3]-12);
 r=R.paper;X.fillStyle="#f4f4ef";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#9aa4b8";for(i=0;i<120;i++)X.fillRect(r[0]+10+(i*37%236),r[1]+10+(i*53%280),2,2);
 X.fillStyle="#f1c27a";X.beginPath();X.ellipse(r[0]+128,r[1]+140,70,62,0,0,7);X.fill();X.fillStyle="#222";X.beginPath();X.ellipse(r[0]+128,r[1]+90,74,34,0,0,7);X.fill();
 X.fillStyle="#111";X.beginPath();X.ellipse(r[0]+128,r[1]+178,26,18,0,0,7);X.fill();X.fillRect(r[0]+96,r[1]+128,10,10);X.fillRect(r[0]+150,r[1]+128,10,10);
 r=R.screen;g=X.createLinearGradient(r[0],r[1],r[0]+r[2],r[1]+r[3]);g.addColorStop(0,"#0d2a6b");g.addColorStop(1,"#6a2bd8");X.fillStyle=g;X.fillRect(r[0],r[1],r[2],r[3]);
 X.fillStyle="#fff9";for(i=0;i<9;i++)X.fillRect(r[0]+16,r[1]+14+i*15,60+(i*47%140),6);X.fillStyle="#36d6ff";X.fillRect(r[0]+170,r[1]+20,62,40);X.fillStyle="#ff5a7a";X.fillRect(r[0]+170,r[1]+70,62,30);
 r=R.blinds;X.fillStyle="#d9d9d2";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#b4b4ab";for(i=0;i<32;i++)X.fillRect(r[0],r[1]+i*8+5,r[2],3);
 r=R.jersey;X.fillStyle="#f2cc1a";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#1f56c4";X.fillRect(r[0],r[1],24,r[3]);X.fillRect(r[0]+r[2]-24,r[1],24,r[3]);X.font="900 90px Arial";X.textAlign="center";X.fillText("10",r[0]+r[2]/2,r[1]+150);
 r=R.board;X.fillStyle="#17171c";X.fillRect(r[0],r[1],r[2],r[3]);X.strokeStyle="#fff";X.lineWidth=5;X.strokeRect(r[0]+10,r[1]+10,r[2]-20,r[3]-20);X.strokeRect(r[0]+100,r[1]+100,100,80);X.fillStyle="#fff";X.font="900 34px Arial";X.textAlign="center";X.fillText("LUKAS",r[0]+r[2]/2,r[1]+70);
 r=R.note;X.fillStyle="#fafafa";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#8a93a6";for(i=0;i<9;i++)X.fillRect(r[0]+14,r[1]+20+i*18,100+(i*31%40),4);
 r=R.cur;X.fillStyle="#e8e6df";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#d0cec6";for(i=0;i<8;i++)X.fillRect(r[0]+i*20,r[1],6,r[3]);
 r=R.mirror;g=X.createLinearGradient(r[0],r[1],r[0]+r[2],r[1]+r[3]);g.addColorStop(0,"#cfe3ee");g.addColorStop(1,"#9fb9c8");X.fillStyle=g;X.fillRect(r[0],r[1],r[2],r[3]);
 X.fillStyle="#ffffff66";X.beginPath();X.moveTo(r[0]+30,r[1]);X.lineTo(r[0]+90,r[1]);X.lineTo(r[0]+10,r[1]+r[3]);X.lineTo(r[0],r[1]+r[3]);X.lineTo(r[0],r[1]+260);X.fill();X.strokeStyle="#6d7e88";X.lineWidth=8;X.strokeRect(r[0]+4,r[1]+4,r[2]-8,r[3]-8);
 r=R.magnets;X.fillStyle="#b7b9bc";X.fillRect(r[0],r[1],r[2],r[3]);var mc=["#ff5a7a","#ffd24a","#38b6ff","#52d68a","#a855d6","#ff8a3a"];
 for(i=0;i<22;i++){X.fillStyle=(i%4==0)?"#fafafa":mc[i%6];X.fillRect(r[0]+14+(i*53%210),r[1]+14+(i*37%250),26+(i%3)*10,22+(i%2)*14)}
 r=R.picture;g=X.createLinearGradient(r[0],r[1],r[0],r[1]+r[3]);g.addColorStop(0,"#3a2a10");g.addColorStop(1,"#c89a2a");X.fillStyle=g;X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#f0d27a88";for(i=0;i<9;i++){X.beginPath();X.arc(r[0]+30+(i*61%150),r[1]+40+(i*83%220),14+(i%4)*6,0,7);X.fill()}
 r=R.rug;X.fillStyle="#7a8a72";X.fillRect(r[0],r[1],r[2],r[3]);X.fillStyle="#b9c4ae";for(i=0;i<10;i++)X.fillRect(r[0],r[1]+i*20+4,r[2],8);X.strokeStyle="#4e5c48";X.lineWidth=6;X.strokeRect(r[0]+3,r[1]+3,r[2]-6,r[3]-6)
})();
/* ---------- zidovi s otvorima: open = [[a,b,y0,y1],...] ---------- */
var WALL="#e9e7e1",DH=2.1;
function wallX(x,z0,z1,open,th,col,h){th=th||.12;col=col||WALL;h=h||RH;open=(open||[]).slice().sort(function(a,b){return a[0]-b[0]});var cz=z0,xa=x-th/2,xb=x+th/2;
 open.forEach(function(o){var y0=o[2]||0,y1=o[3]||DH;if(o[0]>cz)box(xa,0,cz,xb,h,o[0],col);if(y0>0)box(xa,0,o[0],xb,y0,o[1],col);if(y1<h)box(xa,y1,o[0],xb,h,o[1],col);cz=o[1]});if(z1>cz)box(xa,0,cz,xb,h,z1,col)}
function wallZ(z,x0,x1,open,th,col,h){th=th||.12;col=col||WALL;h=h||RH;open=(open||[]).slice().sort(function(a,b){return a[0]-b[0]});var cx=x0,za=z-th/2,zb=z+th/2;
 open.forEach(function(o){var y0=o[2]||0,y1=o[3]||DH;if(o[0]>cx)box(cx,0,za,o[0],h,zb,col);if(y0>0)box(o[0],0,za,o[1],y0,zb,col);if(y1<h)box(o[0],y1,za,o[1],h,zb,col);cx=o[1]});if(x1>cx)box(cx,0,za,x1,h,zb,col)}
function frame(x0,y0,z0,x1,y1,z1,c){box(x0,y0,z0,x1,y1,z1,c||"#4a2a1c",0,false)}
/* ---------- podovi, strop ---------- */
function floorStrips(x0,z0,x1,z1,c1,c2,ax,wd){wd=wd||.15;var n=Math.ceil(((ax==="z"?z1-z0:x1-x0))/wd);for(var i=0;i<n;i++){var a=i*wd,b=Math.min((i+1)*wd,ax==="z"?z1-z0:x1-x0),c=i%2?c1:c2;
  if(ax==="z")box(x0,-.05,z0+a,x1,0,z0+b,c,0,false);else box(x0+a,-.05,z0,x0+b,0,z1,c,0,false)}}
function floorChecker(x0,z0,x1,z1,c1,c2,s){s=s||.4;var ix=0;for(var x=x0;x<x1-.001;x+=s,ix++){var iz=0;for(var z=z0;z<z1-.001;z+=s,iz++)box(x,-.05,z,Math.min(x+s,x1),0,Math.min(z+s,z1),(ix+iz)%2?c1:c2,0,false)}}
W.build=function(){
 var i,j;
 var OZ=0;function sp(a){SOL.push([a[0],a[1],a[2]+OZ,a[3],a[4],a[5]+OZ])}
 SOL.push([-3,-3,-3,12,0,12]);
 /* podovi */
 floorStrips(0,3.2,3,7,"#b9814a","#c08a52","z");floorStrips(0,0,3,3.2,"#c8a36c","#cfab74","z");floorStrips(3,0,4.4,2.4,"#c9a06b","#d0a873","z");
 floorChecker(4.4,0,6.4,2.4,"#dfe5dd","#cdd6cb",.4);floorChecker(6.4,0,9,2.4,"#e0c9a2","#d3ba90",.4);floorStrips(3,2.4,9,7,"#d8b88a","#dfc096","x",.18);
 floorStrips(3,7,6.4,9.8,"#c9a06b","#d0a873","x");floorStrips(0,7,3,9.8,"#d6c2d6","#dccadc","z");
 box(0,RH,0,9,RH+.1,9.8,[2.6,2.6,2.55],0,true);
 /* vanjski zidovi */
 wallX(-.1,-.2,10.0,[[1.6,2.9,.9,2.2],[8.2,9.4,.9,2.2]],.2);
 wallX(9.1,-.2,7.2,[[.55,1.8,1.0,2.15]],.2);
 wallZ(-.1,-.2,9.2,[[7.2,8.4,1.0,2.15]],.2);
 wallZ(7.1,6.3,9.2,[[6.7,8.6,.85,2.2]],.2);
 wallZ(9.9,-.2,6.6,[],.2);wallX(6.5,7.0,9.9,[],.2);
 /* unutarnji zidovi */
 wallX(3,0,9.8,[[2.45,3.15],[5.9,6.75],[7.3,8.1]]);
 wallZ(3.2,0,3,[]);wallZ(7,0,3,[]);
 wallX(4.4,0,2.4,[[1.5,2.3]]);wallZ(2.4,4.4,6.4,[]);wallX(6.4,0,2.4,[]);
 wallZ(7,3,6.4,[[3.3,5.7]]);wallX(6.4,7,9.8,[]);
 /* ulazna vrata (sjeverni zid, ulaz) */
 box(3.45,0,0,4.2,2.08,.07,"#8a5a34");box(3.55,1.0,.07,3.62,1.06,.1,"#ccc",0,false);box(3.5,2.1,.0,4.15,2.14,.05,"#5a3a22",0,false);
 /* vanjska noć */
 box(-12,-4,-14,24,12,-13.5,"#0c1630",1,false);box(-12,-4,21,24,12,21.5,"#0c1630",1,false);box(-14,-4,-14,-13.5,12,21,"#0c1630",1,false);box(22,-4,-14,22.5,12,21,"#0c1630",1,false);
 for(var i=0;i<90;i++){var wx=-10+(i*7.3%30),wy=.4+(i*3.1%6),zz=(i%2)?-13.4:21;if(wx>-1&&wx<9.5)continue;box(wx,wy,zz,wx+.4,wy+.5,zz+.1,(i%3)?"#ffd57a":"#9fd0ff",1,false)}
 for(i=0;i<50;i++){var wx2=-6+(i*5.7%28),wy2=.4+(i*3.7%6);box(wx2,wy2,-13.4,wx2+.4,wy2+.5,-13.3,(i%3)?"#ffd57a":"#9fd0ff",1,false);box(wx2,wy2,20.9,wx2+.4,wy2+.5,21,(i%3)?"#ffd57a":"#9fd0ff",1,false)}
 /* prozori */
 function winFrame(ax,c,a0,a1,y0,y1,side){/* ax 'z': prozor na zidu z=c; 'x': na zidu x=c */
  var f="#4a2a1c";if(ax==="z"){frame(a0-.03,y0-.03,c-.08,a1+.03,y0+.03,c+.08,f);frame(a0-.03,y1-.03,c-.08,a1+.03,y1+.03,c+.08,f);frame(a0-.03,y0,c-.08,a0+.03,y1,c+.08,f);frame(a1-.03,y0,c-.08,a1+.03,y1,c+.08,f);frame((a0+a1)/2-.02,y0,c-.08,(a0+a1)/2+.02,y1,c+.08,f)}
  else{frame(c-.08,y0-.03,a0-.03,c+.08,y0+.03,a1+.03,f);frame(c-.08,y1-.03,a0-.03,c+.08,y1+.03,a1+.03,f);frame(c-.08,y0,a0-.03,c+.08,y1,a0+.03,f);frame(c-.08,y0,a1-.03,c+.08,y1,a1+.03,f);frame(c-.08,y0,(a0+a1)/2-.02,c+.08,y1,(a0+a1)/2+.02,f)}}
 winFrame("x",0,1.6,2.9,.9,2.2);decal([.04,2.2,2.9],[.04,2.2,1.6],[.04,1.2,1.6],[.04,1.2,2.9],[1,0,0],"blinds",2,[.78,.78,.74]);
 winFrame("x",0,8.2,9.4,.9,2.2);decal([.04,2.2,9.4],[.04,2.2,8.2],[.04,1.2,8.2],[.04,1.2,9.4],[1,0,0],"blinds",2,[.78,.78,.74]);
 winFrame("z",7,6.7,8.6,.85,2.2);decal([7.8,2.2,6.96],[6.7,2.2,6.96],[6.7,.85,6.96],[7.8,.85,6.96],[0,0,-1],"blinds",2,[.82,.82,.78]);
 winFrame("z",0,7.2,8.4,1.0,2.15);winFrame("x",9,.55,1.8,1.0,2.15);
 /* ====== NJEGOVA SOBA (pomaknuta na z+3.2) ====== */
 E.setOff(0,3.2);OZ=3.2;
 /* radijator */
 box(.85,.12,.06,1.75,.72,.12,"#f0f0f0",0,false);for(i=0;i<12;i++)box(.87+i*.075,.12,.12,.92+i*.075,.72,.16,"#e2e2e2",0,false);
 decal([.22,1.68,.07],[.62,1.68,.07],[.62,.95,.07],[.22,.95,.07],[0,0,1],"jersey",2);
 box(2.2,0,.06,2.94,2.3,.62,"#c79a62");box(2.2,0,.62,2.94,2.3,.64,"#b88a54",0,false);
 box(2.58,.05,.64,2.6,2.25,.66,"#6a4a28",0,false);box(2.5,1.0,.66,2.54,1.3,.7,"#555",0,false);box(2.64,1.0,.66,2.68,1.3,.7,"#555",0,false);
 decal([2.28,1.6,.67],[2.46,1.6,.67],[2.46,1.26,.67],[2.28,1.26,.67],[0,0,1],"note",2);
 var m="#2c2f36";
 [[.06,.2],[.9,.2],[.06,2.15],[.9,2.15]].forEach(function(p){box(p[0],0,p[1],p[0]+.06,1.96,p[1]+.06,m)});
 box(.06,1.5,.2,.96,1.6,2.2,"#2a2d34");box(.08,1.6,.22,.94,1.7,2.18,"#2f4f86");
 box(.08,1.7,.2,.94,1.96,.24,m,0,false);box(.08,1.7,2.16,.94,1.96,2.2,m,0,false);box(.9,1.7,.2,.94,1.96,1.4,m);box(.9,1.7,2.1,.94,1.96,2.2,m);
 sp([.08,1.7,.2,.94,1.96,.24]);sp([.08,1.7,2.16,.94,1.96,2.2]);
 box(.12,1.7,1.1,.85,1.82,2.1,"#e6b422",0,false);box(.12,1.7,.3,.5,1.92,.8,"#f0c63a",0,false);box(.5,1.7,.35,.85,1.86,.85,"#d9a520",0,false);
 sph(.3,1.9,2.0,.14,"#7bd45a",0,7);sph(.5,1.86,1.95,.1,"#a855d6",0,7);box(.12,1.82,1.4,.5,1.9,1.75,"#222",0,false);
 box(.96,0,1.55,1.0,1.7,1.59,"#8a8d96",0,false);box(.96,0,1.9,1.0,1.7,1.94,"#8a8d96",0,false);for(i=0;i<8;i++)box(.96,.18+i*.19,1.55,1.0,.21+i*.19,1.94,"#aeb1ba",0,false);
 box(1.95,0,.75,2.35,.42,1.15,"#b98a58");box(2.0,.42,.8,2.25,.62,1.05,"#c79a68");
 box(.06,.72,.25,.62,.76,1.55,"#f2f2f0");box(.06,0,.25,.55,.72,.7,"#f4f4f2");for(i=0;i<3;i++)box(.55,.08+i*.22,.28,.57,.26+i*.22,.67,"#dcdcda",0,false);box(.08,0,1.5,.12,.72,1.54,"#ddd");
 box(.34,.76,.98,.42,.8,1.12,"#222",0,false);box(.36,.8,1.03,.4,.9,1.07,"#222",0,false);box(.3,.9,.62,.38,1.28,1.42,"#15161a",0,false);
 decal([.385,1.25,1.38],[.385,1.25,.68],[.385,.93,.68],[.385,.93,1.38],[1,0,0],"screen",3);
 box(.2,.76,.8,.34,.77,1.3,"#1a1a1c",0,false);box(.46,.76,1.4,.5,.8,1.5,"#222",0,false);
 box(.82,.42,.7,1.28,.5,1.16,"#17181c");box(1.2,.5,.7,1.28,1.2,1.16,"#17181c");box(1.2,1.12,.74,1.3,1.35,1.12,"#17181c",0,false);cyl(1.05,.05,.93,.04,.37,"#333",0,6);box(.88,.0,.76,1.22,.05,1.1,"#222",0,false);
 decal([2.75,2.0,3.74],[2.2,2.0,3.74],[2.2,1.15,3.74],[2.75,1.15,3.74],[0,0,-1],"poster",2);
 decal([.95,1.7,3.74],[.55,1.7,3.74],[.55,1.25,3.74],[.95,1.25,3.74],[0,0,-1],"paper",2);
 decal([1.76,2.33,3.74],[1.24,2.33,3.74],[1.24,1.98,3.74],[1.76,1.98,3.74],[0,0,-1],"board",2);
 for(i=0;i<20;i++){var a1=i/20*6.2832;box(1.5+Math.cos(a1)*.19-.012,2.04,3.54+Math.sin(a1)*.19-.012,1.5+Math.cos(a1)*.19+.012,2.062,3.54+Math.sin(a1)*.19+.012,"#ff5a1f",1,false)}
 box(1.46,2.04,3.66,1.54,2.062,3.74,"#ff5a1f",1,false);
 for(i=0;i<12;i++){var a2=i/12*6.2832,xa=1.5+Math.cos(a2)*.19,za=3.54+Math.sin(a2)*.19,xb=1.5+Math.cos(a2)*.08,zb=3.54+Math.sin(a2)*.08;quad([xa-.004,2.04,za],[xa+.004,2.04,za],[xb+.004,1.78,zb],[xb-.004,1.78,zb],[0,1,0],[.95,.95,.95],1)}
 W.HOOP=[1.5,2.05,3.54+3.2];E.setOff(0,0);OZ=0;
 E.setOff(0,-3.8);
 box(.06,0,4.0,1.0,.38,6.94,"#e8d9c0");box(.08,.38,4.05,.98,.52,6.9,"#f3e3c0",0,false);box(.1,.4,4.2,.95,.5,5.7,"#f2c14e",0,false);box(.1,.4,5.8,.95,.52,6.85,"#e9a0b0",0,false);box(.1,.5,4.1,.5,.62,4.7,"#fff",0,false);
 box(.06,0,3.9,.5,1.1,4.0,"#fff",0,false);/* kutije igračaka (police) */
 box(1.55,0,3.86,2.95,.1,4.2,"#fff");for(i=0;i<4;i++)for(var j=0;j<4;j++)box(1.62+j*.34,.14+i*.28,3.88,1.92+j*.34,.36+i*.28,4.18,[["#f2b134","#f2b134"],["#8fd18a","#8fd18a"],["#b79be6","#b79be6"],["#f2b134","#7ec8e3"]][i%4][j%2],0,false);
 box(1.55,0,3.86,1.58,1.2,4.2,"#fff");box(2.92,0,3.86,2.95,1.2,4.2,"#fff");box(1.55,1.1,3.86,2.95,1.14,4.2,"#fff");
 box(1.5,0,5.5,2.9,.72,6.15,"#f4f4f2");box(1.5,.72,5.5,2.9,.76,6.15,"#eee");for(i=0;i<6;i++)box(1.7+i*.2,.76,5.75,1.8+i*.2,.9+(i%3)*.06,5.85,["#ff6a8a","#6ac1ff","#ffd24a","#7be08a","#c18bff","#ff9a4a"][i],0,false);
 decal([.07,1.7,5.2],[.07,1.7,4.6],[.07,1.2,4.6],[.07,1.2,5.2],[1,0,0],"paper",2);
 box(2.0,0,4.9,2.85,.5,5.2,"#9c7ad0");/* sjedalica */
 E.setOff(0,0);
 /* ====== ULAZ (hodnik uz ulazna vrata) ====== */
 E.setOff(0,-4.5);
 box(3.06,0,5.8,3.5,.9,6.9,"#c79a62");box(3.06,.9,5.8,3.5,.95,6.9,"#b88a54");
 for(i=0;i<5;i++)box(3.12+(i%2)*.15,.95,5.9+i*.18,3.25+(i%2)*.15,1.02,6.0+i*.18,["#f2f2f2","#222","#d9d9d9","#fff","#cc3333"][i],0,false);
 box(3.06,1.3,5.3,3.18,1.9,5.7,"#161616",0,false);box(3.08,1.2,4.9,3.16,1.8,5.25,"#3a3a46",0,false);
 box(3.06,2.0,4.8,3.12,2.05,6.0,"#777",0,false);
 E.setOff(0,0);
 /* ormar s ogledalom */
 box(3.06,0,.4,3.5,2.1,1.2,"#f2f2f0");decal([3.51,1.95,1.15],[3.51,1.95,.45],[3.51,.15,.45],[3.51,.15,1.15],[1,0,0],"mirror",2);
 /* ====== JUŽNI HODNIK ====== */
 decal([3.6,.012,7.5],[5.6,.012,7.5],[5.6,.012,9.2],[3.6,.012,9.2],[0,1,0],"rug",2);
 box(3.1,0,9.45,4.7,1.9,9.8,"#d9d6cf");for(i=0;i<4;i++)box(3.14,.35+i*.45,9.5,4.66,.38+i*.45,9.78,"#b8b4aa",0,false);
 box(3.2,.38,9.55,3.7,.7,9.75,"#c79a62",0,false);box(3.9,.83,9.55,4.4,1.2,9.75,"#7a8a9a",0,false);box(3.3,1.28,9.55,3.9,1.6,9.75,"#c05a3a",0,false);box(4.1,1.28,9.55,4.6,1.6,9.75,"#e6b422",0,false);
 cyl(5.3,0,9.5,.12,.3,"#cfd3d6",0,10);cyl(5.3,.3,9.5,.05,1.0,"#444",0,8);
 box(5.7,0,9.2,6.3,.35,9.75,"#c9d1d6");box(5.75,.35,9.25,6.25,.45,9.7,"#9aa8b0",0,false);
 box(3.06,1.3,7.5,3.14,1.9,8.0,"#161616",0,false);
 /* ====== STARIJA SESTRA (opća soba) ====== */
 box(.06,0,7.3,1.0,.42,9.2,"#e6e0f0");box(.08,.42,7.35,.98,.55,9.15,"#b9a6e0",0,false);box(.1,.5,7.4,.5,.62,8.0,"#fff",0,false);
 box(1.3,0,9.35,2.7,.74,9.74,"#d9c3a0");box(1.6,.74,9.5,2.1,.76,9.7,"#222",0,false);box(1.7,.76,9.6,2.0,1.0,9.62,"#111",0,false);
 box(2.1,0,8.45,2.94,2.0,9.1,"#efeae0");box(2.12,0,8.43,2.92,.02,8.45,"#bbb",0,false);
 decal([1.8,1.7,9.74],[1.2,1.7,9.74],[1.2,1.2,9.74],[1.8,1.2,9.74],[0,0,-1],"picture",2);
 box(1.4,0,8.0,1.9,.4,8.5,"#d96a8a");
 /* ====== KUPAONICA ====== */
 var tl="#eef2ee",gr="#9fcfa8";
 function bathPanel(a){/* a: [x0,z0,x1,z1,nx,nz] */}
 box(4.46,0,0,6.34,1.9,.02,tl,0,false);box(4.46,.95,.02,6.34,1.25,.03,gr,0,false);
 box(4.46,0,2.32,6.34,1.9,2.34,tl,0,false);box(4.46,.95,2.31,6.34,1.25,2.32,gr,0,false);
 box(4.46,0,0,4.48,1.9,2.34,tl,0,false);box(4.48,.95,0,4.49,1.25,2.34,gr,0,false);
 box(6.32,0,0,6.34,1.9,2.34,tl,0,false);box(6.31,.95,0,6.32,1.25,2.34,gr,0,false);
 /* kada x 4.5..6.25, z .08..0.8, rub 0.58, dno .15 */
 var tub="#f6f8f8";
 box(4.5,0,.08,6.25,.15,.8,tub);box(4.5,.15,.08,6.25,.58,.14,tub);box(4.5,.15,.74,6.25,.58,.8,tub);box(4.5,.15,.08,4.56,.58,.8,tub);box(6.19,.15,.08,6.25,.58,.8,tub);
 box(4.56,.15,.14,6.19,.17,.74,"#e6ecec",0,false);
 box(5.92,.62,.1,6.04,.68,.3,"#c9ced0",0,false);box(5.66,.6,.08,5.78,.72,.12,"#cc3333",0,false);box(6.12,.6,.08,6.24,.72,.12,"#3366cc",0,false);
 /* umivaonik na istočnom zidu: x 6.0..6.32, z 1.0..1.7, visina 0.85 */
 box(6.0,.8,1.0,6.32,.86,1.7,"#f6f8f8");box(6.0,0,1.0,6.32,.8,1.7,"#cfd7d3",0,false);box(6.04,.8,1.05,6.28,.84,1.65,"#dfe7e7",0,false);
 box(6.22,.86,1.3,6.3,1.06,1.4,"#c9ced0",0,false);box(6.12,1.0,1.3,6.3,1.06,1.4,"#c9ced0",0,false);
 decal([6.31,2.0,1.0],[6.31,2.0,1.7],[6.31,1.2,1.7],[6.31,1.2,1.0],[-1,0,0],"mirror",2);
 box(6.2,.86,1.1,6.3,.97,1.18,"#f0f0f0",0,false);box(6.12,.86,1.55,6.28,.88,1.65,"#d9d9d9",0,false);
 box(6.1,.86,1.2,6.2,1.0,1.3,"#d8c8e0",0,false);
 /* WC na južnom zidu */
 box(5.55,.3,1.9,5.95,.42,2.34,"#fff");box(5.55,0,2.15,5.95,.3,2.34,"#fff");box(5.58,.42,2.2,5.92,.9,2.34,"#fff");box(5.62,.05,1.98,5.9,.3,2.15,"#f4f4f4",0,false);
 /* ručnik */
 box(4.5,1.2,.3,4.56,1.8,.65,"#a8742e",0,false);box(4.47,1.82,.25,4.5,1.86,.7,"#666",0,false);
 box(4.5,1.1,.9,4.6,1.5,1.2,"#eeeeee",0,false);
 box(5.0,0,1.8,5.7,.4,2.3,"#dcdedc");box(5.1,.4,1.9,5.6,.55,2.2,"#c07a8c",0,false);
 /* ====== KUHINJA ====== */
 var wd="#c9a66e",cn="#c9ccd0",tile="#b9a07a";
 box(6.4,0,.06,9.0,.88,.62,wd);box(6.4,.88,.06,9.0,.92,.64,cn);box(8.38,0,.62,9.0,.88,1.8,wd);box(8.38,.88,.62,9.0,.92,1.82,cn);
 for(i=0;i<6;i++)box(6.55+i*.4,.4,.62,6.6+i*.4,.8,.64,"#7a6038",0,false);
 box(6.4,.92,.06,9.0,1.5,.12,tile,0,false);for(i=0;i<22;i++)box(6.4+i*.12,.95+(i%4)*.14,.115,6.5+i*.12,1.05+(i%4)*.14,.125,["#8a6d46","#d7c3a0","#a8895c"][i%3],0,false);
 box(8.94,.92,.62,9.0,1.0,1.8,tile,0,false);
 box(6.4,1.5,.06,8.2,2.2,.42,wd);for(i=0;i<4;i++)box(6.5+i*.45,1.55,.42,6.88+i*.45,2.12,.44,i%2?"#f0f0f0":"#d6e6ee",0,false);
 box(7.5,1.4,.06,8.3,1.5,.55,"#aaa",0,false);box(7.6,1.5,.1,8.2,2.2,.5,"#9a9a9a",0,false);
 /* hladnjak (vrata se crtaju dinamički) */
 var fw="#e8eaec";box(8.36,0,1.8,9.0,1.85,1.84,fw);box(8.36,0,2.34,9.0,1.85,2.38,fw);box(8.36,1.8,1.8,9.0,1.85,2.38,fw);box(8.36,0,1.8,9.0,.06,2.38,fw);box(8.94,0,1.8,9.0,1.85,2.38,fw);
 for(i=0;i<3;i++)box(8.4,.48+i*.4,1.84,8.92,.5+i*.4,2.34,"#d6dadf");
 SOL.push([8.3,0,1.8,8.36,1.85,2.38,1]);box(8.4,.06,1.84,8.93,1.8,2.34,"#f6f8fa",0,false);
 /* ringle */
 box(7.58,.92,.08,8.32,.94,.6,"#222",0,false);
 [[7.76,.2],[8.12,.2],[7.76,.46],[8.12,.46]].forEach(function(p,k){cyl(p[0],.94,p[1],k<2?.075:.095,.012,"#3a3a3a",0,16)});
 for(i=0;i<4;i++)box(7.66+i*.16,.78,.6,7.72+i*.16,.84,.64,"#1b1b1b",0,false);
 /* mikrovalna na pultu */
 box(6.45,.92,.1,7.05,1.2,.5,"#1b1b1b");box(6.47,.95,.46,6.9,1.17,.5,"#0e0e12",0,false);box(6.93,.95,.46,7.02,1.17,.5,"#555",0,false);
 /* toster */
 box(8.45,.92,.1,8.85,1.08,.38,"#cfd3d6");box(8.5,1.08,.16,8.8,1.09,.3,"#222",0,false);
 /* sudoper */
 box(8.5,.92,.85,8.9,.928,1.55,"#9aa3aa",0,false);box(8.54,.928,.9,8.86,.932,1.5,"#7c868e",0,false);box(8.9,.92,1.15,8.98,1.15,1.25,"#cfd3d6",0,false);box(8.7,1.12,1.15,8.98,1.18,1.25,"#cfd3d6",0,false);
 /* magneti na hladnjaku (sa strane vrata) */
 /* ====== DNEVNI ====== */
 /* stol i stolice */
 box(5.2,.72,2.75,6.6,.77,3.55,"#9a7248");[[5.25,2.8],[6.5,2.8],[5.25,3.45],[6.5,3.45]].forEach(function(p){box(p[0]-.03,0,p[1]-.03,p[0]+.03,.72,p[1]+.03,"#7a5632",0,false)});
 [[5.5,2.45,0],[6.2,2.45,0],[5.5,3.85,1],[6.2,3.85,1]].forEach(function(c){box(c[0]-.2,.42,c[1]-.2,c[0]+.2,.48,c[1]+.2,"#6d5a52");box(c[0]-.2,.48,c[2]?c[1]+.15:c[1]-.2,c[0]+.2,.95,c[2]?c[1]+.2:c[1]-.15,"#6d5a52",0,false)});
 /* sofa (plava) */
 box(6.35,.15,4.15,7.3,.45,6.25,"#2c3f78");box(6.3,.45,4.15,6.58,.98,6.25,"#25356a");box(6.35,.15,4.05,7.3,.62,4.2,"#25356a");box(6.35,.15,6.2,7.3,.62,6.35,"#25356a");
 box(6.65,.45,4.25,7.2,.55,5.15,"#3a52a0",0,false);box(6.65,.45,5.25,7.2,.55,6.15,"#3a52a0",0,false);box(6.62,.55,4.25,6.9,.8,4.6,"#e6b422",0,false);
 /* stolić */
 box(7.65,.35,4.8,8.3,.4,5.6,"#8a6a44");box(7.7,0,4.85,7.75,.35,4.9,"#6a4e2e",0,false);box(8.2,0,5.5,8.25,.35,5.55,"#6a4e2e",0,false);box(7.7,0,5.5,7.75,.35,5.55,"#6a4e2e",0,false);box(8.2,0,4.85,8.25,.35,4.9,"#6a4e2e",0,false);
 /* TV ormarić + TV */
 box(8.5,0,4.3,9.0,.5,5.9,"#6a5038");box(8.9,.9,4.4,8.98,1.75,5.8,"#0d0d10",0,false);
 quad([8.895,1.69,4.45],[8.895,1.69,5.75],[8.895,.96,5.75],[8.895,.96,4.45],[-1,0,0],[1,1,1],4,[0,0,1,0,1,1,0,1]);
 box(8.8,.5,4.9,8.9,.9,5.3,"#111",0,false);
 /* božićno drvce */
 for(i=0;i<5;i++)cyl(8.45,.25+i*.34,6.45,.62-i*.11,.4,i%2?"#1f6a35":"#27803f",0,12,.5-i*.11);cyl(8.45,0,6.45,.07,.3,"#5a3a1c",0,8);
 var oc=["#ff3b3b","#ffd24a","#4aa8ff","#ff7ad9","#fff"];for(i=0;i<26;i++){var an=i*2.4,hh=.4+(i*.057%1.4),rr=.52-(hh-.3)*.31;sph(8.45+Math.cos(an)*rr,hh,6.45+Math.sin(an)*rr,.035,oc[i%5],1,5)}
 sph(8.45,2.0,6.45,.07,"#ffe36a",1,6);
 /* tepih i polica */
 box(5.4,0,4.9,6.0,.01,6.4,"#8a6a7a",0,false);
 /* perilica */
 box(3.06,0,5.0,3.7,.85,5.7,"#f1f1f1");box(3.1,.5,5.02,3.66,.5+.02,5.04,"#aaa",0,false);box(3.62,.2,5.15,3.7,.7,5.55,"#333",0,false);
 /* ---- svjetla ---- */
 W.LIGHTS=[{id:"his",room:0,pos:[1.5,2.5,5.1],on:true,col:[1,.93,.78]},{id:"mar",room:1,pos:[1.5,2.5,1.6],on:true,col:[1,.93,.78]},
  {id:"hall1",room:2,pos:[3.7,2.5,1.2],on:true,col:[1,.95,.85],g:"hall"},{id:"hall2",room:6,pos:[4.7,2.5,8.4],on:true,col:[1,.95,.85],g:"hall"},
  {id:"bath",room:3,pos:[5.4,2.5,1.2],on:true,col:[1,1,.95]},{id:"kit",room:4,pos:[7.7,2.5,1.2],on:true,col:[1,.98,.88]},
  {id:"din",room:5,pos:[5.9,2.5,3.1],on:true,col:[1,.93,.78],g:"liv"},{id:"liv",room:5,pos:[7.4,2.5,5.2],on:true,col:[1,.93,.78],g:"liv"},{id:"liv2",room:5,pos:[3.9,2.5,4.6],on:true,col:[1,.93,.78],g:"liv"},
  {id:"sis",room:7,pos:[1.5,2.5,8.4],on:true,col:[1,.93,.78]}];
 W.SWITCHES=[{room:0,at:[2.94,1.25,5.65],n:[-1,0,0],g:"his",label:"svjetlo (moja soba)"},{room:1,at:[2.94,1.25,.5],n:[-1,0,0],g:"mar",label:"svjetlo (Martinina soba)"},
  {room:2,at:[4.34,1.25,.7],n:[-1,0,0],g:"hall",label:"svjetlo (ulaz i hodnik)"},{room:3,at:[4.46,1.25,1.15],n:[1,0,0],g:"bath",label:"svjetlo (kupaonica)"},
  {room:4,at:[6.46,1.25,1.55],n:[1,0,0],g:"kit",label:"svjetlo (kuhinja)"},{room:5,at:[3.06,1.25,4.4],n:[1,0,0],g:"liv",label:"svjetlo (dnevni)"},
  {room:6,at:[3.06,1.25,9.2],n:[1,0,0],g:"hall",label:"svjetlo (hodnik)"},{room:7,at:[2.94,1.25,9.2],n:[-1,0,0],g:"sis",label:"svjetlo (sestrina soba)"}];
 W.SWITCHES.forEach(function(s){var x=s.at[0],y=s.at[1],z=s.at[2],dx=s.n[0]*.015;box(Math.min(x,x+dx*2)-(dx?0:.04),y-.05,z-.04,Math.max(x,x+dx*2)+(dx?0:.04),y+.05,z+.04,"#f6f6f2",0,false)});
 W.lampBase=[];W.LIGHTS.forEach(function(l){cyl(l.pos[0],2.57,l.pos[2],.17,.03,"#666",0,16)});
};
W.RH=RH;
})();
