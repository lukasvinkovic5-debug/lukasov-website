/* Max & Flekan: zajednička biblioteka (premium vrata, crtanje likova, zvukovi, pomoćne funkcije) */
(function(){
"use strict";
var P=window.PETS={ok:false};
var $=function(s){return document.querySelector(s)};
P.$=$;
function gate(){
  var ok=false;try{ok=!!(window.LK&&LK.premium())}catch(e){}
  P.ok=ok;if(ok)return true;
  var d=document.createElement("div");
  d.style.cssText="position:fixed;inset:0;z-index:999999;background:#120b24;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font-family:system-ui,Arial,sans-serif";
  d.innerHTML='<div style="font-size:72px">🔒</div><div style="font-size:28px;font-weight:900">Ova igra je samo za Premium</div><div style="max-width:420px;color:#cfc6f5;line-height:1.5">Premium račun otključavaš prolaskom igre <b>Lukasov Maraton</b> (40 levela). Onda su sve Maxove i Flekanove igre tvoje.</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button id="pk1" style="border:0;border-radius:14px;padding:12px 18px;font:800 16px system-ui;background:#ffd23a;color:#2a1a00;cursor:pointer">🔩 Moj račun</button><a href="../maraton/index.html" style="text-decoration:none;border-radius:14px;padding:12px 18px;font:800 16px system-ui;background:#ff3d81;color:#fff">🏁 Kreni u Maraton</a></div>';
  document.body.appendChild(d);
  d.querySelector("#pk1").onclick=function(){try{LK.open("acc")}catch(e){}};
  return false;
}
P.gate=gate;
/* zvuk */
var AC;
function ac(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}return AC}
P.tone=function(f,d,type,v,f2){d=d||.2;var a=ac();if(!a)return;try{var o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,a.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);g.gain.setValueAtTime(v||.12,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d+.02)}catch(e){}};
P.meow=function(){P.tone(620,.35,"triangle",.1,900);setTimeout(function(){P.tone(880,.3,"triangle",.08,520)},180)};
P.wheek=function(){P.tone(1500,.09,"square",.05,2100);setTimeout(function(){P.tone(1700,.12,"square",.05,2300)},110)};
P.crunch=function(){var a=ac();if(!a)return;try{var n=a.sampleRate*.08,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource(),g=a.createGain();g.gain.value=.25;s.buffer=b;s.connect(g);g.connect(a.destination);s.start()}catch(e){}};
P.purr=function(d){d=d||.4;var a=ac();if(!a)return;try{var o=a.createOscillator(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();o.type="sawtooth";o.frequency.value=48;l.frequency.value=22;lg.gain.value=.05;g.gain.value=.06;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(a.destination);o.start();l.start();o.stop(a.currentTime+d);l.stop(a.currentTime+d)}catch(e){}};
P.win=function(){P.tone(523,.15,"triangle");setTimeout(function(){P.tone(659,.15,"triangle")},120);setTimeout(function(){P.tone(784,.3,"triangle")},240)};
P.bad=function(){P.tone(180,.25,"sawtooth",.08,120)};
/* pomoćne */
P.rnd=function(a,b){return a+Math.random()*(b-a)};
P.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a};
P.fit=function(cv,cb){var x=cv.getContext("2d");function f(){var R=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;cv.width=w*R;cv.height=h*R;x.setTransform(R,0,0,R,0,0);cb(w,h)}addEventListener("resize",f);f()};
P.loop=function(fn){var last=performance.now();(function l(t){var dt=Math.min(.05,(t-last)/1000);last=t;fn(dt,t/1000);requestAnimationFrame(l)})(last)};
P.best=function(key,v){var k="pets_best_"+key,b=0;try{b=+localStorage.getItem(k)||0}catch(e){}if(v!==undefined&&v>b){b=v;try{localStorage.setItem(k,b)}catch(e){}}return b};
var rewarded=false;
P.reward=function(){if(rewarded)return;rewarded=true;try{LK.addBolts(1)}catch(e){}};
P.pop=function(x,y,em,n){n=n||8;for(var i=0;i<n;i++){var s=document.createElement("span");s.textContent=Array.isArray(em)?em[i%em.length]:em;var a=Math.random()*6.28,d=40+Math.random()*80;s.style.cssText="position:fixed;left:"+x+"px;top:"+y+"px;font-size:"+(18+Math.random()*16)+"px;pointer-events:none;z-index:50;transition:transform .8s ease-out,opacity .8s;transform:translate(-50%,-50%);opacity:1";document.body.appendChild(s);(function(s,a,d){requestAnimationFrame(function(){requestAnimationFrame(function(){s.style.transform="translate(calc(-50% + "+Math.cos(a)*d+"px),calc(-50% + "+(Math.sin(a)*d-40)+"px)) scale(.6)";s.style.opacity="0"})});setTimeout(function(){s.remove()},900)})(s,a,d)}};
/* crtanje */
function ell(c,x,y,rx,ry,fill,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,6.2832);if(fill){c.fillStyle=fill;c.fill()}}
P.ell=ell;
/* Max: debeli bijeli maine coon, pogled s prednje strane. (x,y) = sredina dna, s = visina */
P.drawMax=function(c,x,y,s,o){o=o||{};var t=o.t||0,fat=o.fat||1,m=o.mouth||0,blink=o.blink;
 c.save();c.translate(x,y);c.scale(s/110,s/110);c.lineCap="round";c.lineJoin="round";
 c.strokeStyle="#efe6d6";c.lineWidth=20;c.beginPath();c.moveTo(40*fat,-16);c.bezierCurveTo(88,-8,96,-62+Math.sin(t*3)*8,66,-92);c.stroke();
 c.strokeStyle="#fffaf1";c.lineWidth=14;c.beginPath();c.moveTo(40*fat,-16);c.bezierCurveTo(88,-8,96,-62+Math.sin(t*3)*8,66,-92);c.stroke();
 ell(c,0,-38,50*fat,38,"#f1e8d8");ell(c,0,-41,48*fat,36,"#fffaf1");
 ell(c,0,-30,26*fat,24,"#fffdf8");
 ell(c,-20*fat,-6,16,10,"#fffdf8");ell(c,20*fat,-6,16,10,"#fffdf8");
 c.strokeStyle="#e6dac6";c.lineWidth=1.5;for(var i=-1;i<=1;i+=2){c.beginPath();c.moveTo(i*20*fat-4,-6);c.lineTo(i*20*fat-4,0);c.moveTo(i*20*fat+4,-6);c.lineTo(i*20*fat+4,0);c.stroke()}
 /* uši */
 c.fillStyle="#fffaf1";c.beginPath();c.moveTo(-34,-96);c.lineTo(-30,-130);c.lineTo(-8,-108);c.closePath();c.fill();c.beginPath();c.moveTo(34,-96);c.lineTo(30,-130);c.lineTo(8,-108);c.closePath();c.fill();
 c.fillStyle="#ffc4cf";c.beginPath();c.moveTo(-30,-102);c.lineTo(-28,-122);c.lineTo(-14,-107);c.closePath();c.fill();c.beginPath();c.moveTo(30,-102);c.lineTo(28,-122);c.lineTo(14,-107);c.closePath();c.fill();
 /* glava s grivom */
 ell(c,0,-82,40,34,"#f1e8d8");
 for(var k=0;k<11;k++){var a=Math.PI*(.12+k*.076);ell(c,Math.cos(a)*38,-72+Math.sin(a)*22,11,11,"#fffaf1");ell(c,-Math.cos(a)*38,-72+Math.sin(a)*22,11,11,"#fffaf1")}
 ell(c,0,-84,38,32,"#fffdf8");
 /* oči */
 var ey=-86;
 if(blink||o.happy){c.strokeStyle="#6b5a50";c.lineWidth=3;for(var j=-1;j<=1;j+=2){c.beginPath();if(o.happy){c.arc(j*14,ey+2,6,3.3,6.1)}else{c.moveTo(j*14-6,ey);c.lineTo(j*14+6,ey)}c.stroke()}}
 else{for(var q=-1;q<=1;q+=2){ell(c,q*14,ey,7.5,8.5,"#a9d4f5");ell(c,q*14,ey,7.5,8.5,null);c.strokeStyle="#7fa9cf";c.lineWidth=1.5;c.stroke();ell(c,q*14+(o.lx||0),ey+(o.ly||0),3.6,5.4,"#1d1d28");ell(c,q*14+(o.lx||0)-1.4,ey-2+(o.ly||0),1.5,1.5,"#fff")}}
 /* nos i usta */
 c.fillStyle="#ff9fb3";c.beginPath();c.moveTo(-4,-72);c.lineTo(4,-72);c.lineTo(0,-67);c.closePath();c.fill();
 c.strokeStyle="#b98a8a";c.lineWidth=1.8;c.beginPath();c.moveTo(0,-67);c.lineTo(0,-64);c.moveTo(-8,-61);c.quadraticCurveTo(-4,-58,0,-64);c.quadraticCurveTo(4,-58,8,-61);c.stroke();
 if(m>0){ell(c,0,-58,5+m*3,2+m*5,"#8a3b4d");ell(c,0,-55+m*2,3,2,"#ff8aa0")}
 c.strokeStyle="rgba(150,140,130,.55)";c.lineWidth=1;for(var w=-1;w<=1;w+=2){for(var r=0;r<3;r++){c.beginPath();c.moveTo(w*12,-68+r*3);c.lineTo(w*(44+r*2),-74+r*8);c.stroke()}}
 c.restore()};
/* Flekan: buckasti zamorac, s prednje strane. */
P.drawFlekan=function(c,x,y,s,o){o=o||{};var fat=o.fat||1,m=o.mouth||0,t=o.t||0;
 c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineCap="round";
 ell(c,0,-3,50*fat,7,"rgba(0,0,0,.14)");
 ell(c,0,-32,52*fat,34,"#3a2c22");ell(c,0,-36,50*fat,32,"#4a392b");
 c.save();c.beginPath();c.ellipse(0,-36,50*fat,32,0,0,6.2832);c.clip();ell(c,0,-62,36*fat,16,"#fffaf1");ell(c,-30*fat,-52,10,18,"#fffaf1");ell(c,30*fat,-52,10,18,"#fffaf1");c.restore();
 ell(c,-18*fat,-6,11,7,"#f6b9b9");ell(c,18*fat,-6,11,7,"#f6b9b9");
 ell(c,-27,-74,12,15,"#2f241b");ell(c,27,-74,12,15,"#2f241b");ell(c,-27,-73,6,9,"#e8a3a3");ell(c,27,-73,6,9,"#e8a3a3");
 var g=c.createRadialGradient(0,-52,6,0,-48,34);g.addColorStop(0,"#8a7650");g.addColorStop(1,"#4c3e2a");
 ell(c,0,-50,34,30,g);
 ell(c,0,-40,20,14,"#9a8660");
 if(o.eyes==="closed"){c.strokeStyle="#1a1410";c.lineWidth=3;for(var j=-1;j<=1;j+=2){c.beginPath();c.arc(j*15,-56,6,.2,2.9);c.stroke()}}
 else{for(var q=-1;q<=1;q+=2){ell(c,q*15,-56,5.5,6.5,"#14100c");ell(c,q*15-1.5,-58,1.8,1.8,"#fff")}}
 c.fillStyle="#2b1f1f";c.beginPath();c.ellipse(0,-45,6.5,4.5,0,0,6.2832);c.fill();
 c.strokeStyle="#2b1f1f";c.lineWidth=2;c.beginPath();c.moveTo(0,-41);c.lineTo(0,-37);c.moveTo(-8,-34);c.quadraticCurveTo(-3,-30,0,-37);c.quadraticCurveTo(3,-30,8,-34);c.stroke();
 if(m>0){ell(c,0,-31,4+m*3,2+m*4,"#7a2f3c");c.fillStyle="#fffaf1";c.fillRect(-2.5,-34,5,4)}
 c.strokeStyle="rgba(210,200,180,.6)";c.lineWidth=1;for(var w=-1;w<=1;w+=2){for(var r=0;r<3;r++){c.beginPath();c.moveTo(w*10,-44+r*3);c.lineTo(w*(38+r*2),-48+r*7);c.stroke()}}
 c.restore()};
document.addEventListener("DOMContentLoaded",function(){});
})();
