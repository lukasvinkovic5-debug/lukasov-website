/* Breeze Panda: zajednička biblioteka za panda igrice (premium vrata, crtanje pande, zvukovi, pomoćne funkcije) */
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
  d.innerHTML='<div style="font-size:72px">🔒</div><div style="font-size:28px;font-weight:900">Ova igra je samo za Premium</div><div style="max-width:420px;color:#cfc6f5;line-height:1.5">Premium račun otključavaš prolaskom igre <b>Panda Maraton</b> (40 levela). Onda su sve panda igrice tvoje.</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button id="pk1" style="border:0;border-radius:14px;padding:12px 18px;font:800 16px system-ui;background:#ffd23a;color:#2a1a00;cursor:pointer">🔩 Moj račun</button><a href="../maraton/index.html" style="text-decoration:none;border-radius:14px;padding:12px 18px;font:800 16px system-ui;background:#ff3d81;color:#fff">🏁 Kreni u Maraton</a></div>';
  document.body.appendChild(d);
  d.querySelector("#pk1").onclick=function(){try{LK.open("acc")}catch(e){}};
  return false;
}
P.gate=gate;
/* zvuk */
var AC;
function ac(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}return AC}
P.tone=function(f,d,type,v,f2){d=d||.2;var a=ac();if(!a)return;try{var o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,a.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);g.gain.setValueAtTime(v||.12,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d+.02)}catch(e){}};
P.meow=function(){P.tone(980,.12,"triangle",.09,1400);setTimeout(function(){P.tone(1250,.16,"triangle",.08,900)},120)};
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
/* Panda: bucmasta panda s prednje strane. (x,y) = sredina dna, s = visina.
   o: t (vrijeme), fat, mouth (0..1), blink, happy, eyes:"closed", lx/ly (smjer pogleda) */
P.drawPanda=function(c,x,y,s,o){o=o||{};var t=o.t||0,fat=o.fat||1,m=o.mouth||0,bob=Math.sin(t*3)*1.2;
 var K="#1f1f26",W="#fbfaf6",E="#e2ddd3";
 c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineCap="round";c.lineJoin="round";
 ell(c,0,-3,46*fat,6,"rgba(0,0,0,.15)");
 ell(c,-21*fat,-9,15,11,K);ell(c,21*fat,-9,15,11,K);
 ell(c,-21*fat,-7,6,4,"#f0c2cc");ell(c,21*fat,-7,6,4,"#f0c2cc");
 ell(c,0,-36,45*fat,34,E);ell(c,0,-37,43*fat,32,W);ell(c,0,-31,24*fat,20,"#ffffff");
 ell(c,-37*fat,-40,12,20,K,.45);ell(c,37*fat,-40,12,20,K,-.45);
 c.save();c.translate(0,bob);
 ell(c,-22,-97,10.5,10.5,K);ell(c,22,-97,10.5,10.5,K);ell(c,-22,-97,5,5,"#3b3b46");ell(c,22,-97,5,5,"#3b3b46");
 ell(c,0,-73,32,29,E);ell(c,0,-74,30.5,27.5,W);
 ell(c,-11.5,-75,8.5,11,K,.55);ell(c,11.5,-75,8.5,11,K,-.55);
 var ey=-76;
 if(o.eyes==="closed"||o.blink||o.happy){c.strokeStyle="#ffffff";c.lineWidth=2.6;for(var j=-1;j<=1;j+=2){c.beginPath();if(o.happy)c.arc(j*11.5,ey+2,4,3.4,6.0);else c.arc(j*11.5,ey-1.5,4,.25,2.9);c.stroke()}}
 else{for(var q=-1;q<=1;q+=2){var px=q*11.5+(o.lx||0)*.7,py=ey+(o.ly||0)*.7;ell(c,px,py,4.4,4.6,"#ffffff");ell(c,px+.3,py+.4,2.7,2.9,"#111116");ell(c,px-1,py-1.2,1,1,"#ffffff")}}
 ell(c,-19,-64,5,3,"rgba(255,140,160,.35)");ell(c,19,-64,5,3,"rgba(255,140,160,.35)");
 ell(c,0,-63.5,5,3.4,K);
 c.strokeStyle=K;c.lineWidth=1.8;c.beginPath();c.moveTo(0,-60.5);c.lineTo(0,-58);c.moveTo(-6,-56);c.quadraticCurveTo(-3,-53.5,0,-58);c.quadraticCurveTo(3,-53.5,6,-56);c.stroke();
 if(m>0){ell(c,0,-53,3.5+m*3,1.5+m*4.5,"#7a2f3c");ell(c,0,-51+m*2,2.5,1.6,"#ff8aa0")}
 c.restore();c.restore()};
/* stara imena (igrice ih jos zovu) sada crtaju pandu */
document.addEventListener("DOMContentLoaded",function(){});
})();
