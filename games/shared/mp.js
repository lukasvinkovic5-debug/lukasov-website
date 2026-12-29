/* mp.js - multiplayer uživo (Firebase Realtime DB, bez servera).
   Svaka igra: MP.start("crogta", function(){ return {x:..,y:..,a:..} });
   Zatim crta MP.list() -> [{id,n,hue,d:{x,y,a,...glatko}, ...}] */
(function(){
"use strict";
if(window.MP)return;
var DB="";try{DB=(window.TREE_DB||(parent&&parent.TREE_DB)||"")}catch(e){}
DB=(DB||"https://lukasov-f1275-default-rtdb.europe-west1.firebasedatabase.app").replace(/\/$/,"");
var ANG={a:6.283185307179586,r:6.283185307179586,p:6.283185307179586,h:6.283185307179586,yaw:360,pit:360};
var game="",room="javna",me="p"+Math.random().toString(36).slice(2,9),getS=null;
var minI=180,gid="",prep=null,invf=null,friendVal="",invStat="",flist="",flT=0,watching=false,seenI={},bcb=null,bes=null,bdata={},tagTxt="",info=null,mine=null,bound=false,looping=false,boxOpen=false,tree={},peers={},es=null,pollT=null,sendT=null,lastJ="",lastW=0,hud=null,listEl=null,ok=false,errs=0,mini=false;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function myName(){var n="";try{if(window.LK&&LK.name)n=LK.name()||""}catch(e){}if(!n)n=ls("lk_name")||"";if(!n)n="Igrač";return String(n).replace(/[<>]/g,"").slice(0,16)}
function hueOf(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%360}
function clean(r){r=String(r||"").toLowerCase().replace(/[^a-z0-9čćžšđ_-]/g,"").slice(0,12);return r||"javna"}
function url(p){return DB+"/mp/"+game+"/"+room+(p?"/"+p:"")+".json"}
function round(o){var r={};for(var k in o){var v=o[k];if(typeof v==="number")v=Math.round(v*10)/10;r[k]=v}return r}
function send(force){
  if(!game||!getS)return;var s;try{s=getS()}catch(e){return}if(!s)return;
  mine=s;s=round(s);s.n=myName();var j=JSON.stringify(s),now=Date.now();
  if(!force&&j===lastJ&&now-lastW<2000)return;
  if(now-lastW<minI&&!force)return;
  lastJ=j;lastW=now;s.t=now;
  try{fetch(url(me),{method:"PUT",body:JSON.stringify(s),keepalive:true}).then(function(r){if(r.ok){ok=true;errs=0}else errs++}).catch(function(){errs++})}catch(e){errs++}
}
function applyTree(){
  var now=Date.now(),seen={};
  for(var id in tree){if(id===me)continue;var o=tree[id];if(!o||typeof o!=="object"||!o.n)continue;seen[id]=1;
    var p=peers[id];if(!p){p=peers[id]={id:id,d:{},rx:now,t:0,hue:0,n:""};}
    if(o.t!==p.t){p.t=o.t;p.rx=now}
    p.n=String(o.n).slice(0,16);p.hue=hueOf(p.n);p.raw=o;
    for(var k in o){var v=o[k];if(typeof v==="number"){if(p.d[k]===undefined)p.d[k]=v}else p.d[k]=v}
  }
  for(var q in peers)if(!seen[q])delete peers[q];
}
function setPath(path,data){
  var parts=path.split("/").filter(Boolean);
  if(!parts.length){tree=data&&typeof data==="object"?data:{};return}
  var o=tree;for(var i=0;i<parts.length-1;i++){if(!o[parts[i]]||typeof o[parts[i]]!=="object")o[parts[i]]={};o=o[parts[i]]}
  var last=parts[parts.length-1];if(data===null)delete o[last];else o[last]=data;
}
function connect(){
  stopNet();tree={};peers={};
  if(window.EventSource){
    try{es=new EventSource(url());
      es.addEventListener("put",function(e){try{var m=JSON.parse(e.data);setPath(m.path,m.data);applyTree();ok=true}catch(x){}});
      es.addEventListener("patch",function(e){try{var m=JSON.parse(e.data);var d=m.data||{};for(var k in d)setPath((m.path==="/"?"":m.path)+"/"+k,d[k]);applyTree()}catch(x){}});
      es.onerror=function(){errs++;if(es&&es.readyState===2){es=null;startPoll()}};
    }catch(e){startPoll()}
  }else startPoll();
}
function startPoll(){if(pollT)return;pollT=setInterval(function(){fetch(url()).then(function(r){return r.json()}).then(function(d){tree=d&&typeof d==="object"?d:{};applyTree();ok=true}).catch(function(){errs++})},800)}
function stopNet(){if(es){try{es.close()}catch(e){}es=null}if(pollT){clearInterval(pollT);pollT=null}}
function burl(k){return DB+"/mpb/"+game+"/"+room+(k?"/"+k:"")+".json"}
function bset(k,v){if(v===null||v===undefined||bdata[k]===v)return;bdata[k]=v;if(bcb)try{bcb(k,v)}catch(e){}}
function bconnect(){
  if(bes){try{bes.close()}catch(e){}bes=null}bdata={};if(!bcb||!game||!window.EventSource)return;
  try{bes=new EventSource(burl());
    bes.addEventListener("put",function(e){try{var m=JSON.parse(e.data),p=m.path.split("/").filter(Boolean);if(!p.length){var d=m.data||{};for(var k in d)bset(k,d[k])}else bset(p[0],m.data)}catch(x){}});
    bes.addEventListener("patch",function(e){try{var m=JSON.parse(e.data),d=m.data||{};for(var k in d)bset(k,d[k])}catch(x){}});
  }catch(e){}
}
function leave(){try{fetch(url(me),{method:"DELETE",keepalive:true})}catch(e){}}
var lastF=0;
function frame(ts){
  requestAnimationFrame(frame);var dt=Math.min(.1,(ts-lastF)/1000||.016);lastF=ts;var now=Date.now(),k=1-Math.pow(.0008,dt);
  for(var id in peers){var p=peers[id];if(now-p.rx>7000){delete peers[id];continue}
    var o=p.raw;if(!o)continue;
    for(var f in o){var v=o[f];if(typeof v!=="number"){p.d[f]=v;continue}
      var c=p.d[f];if(c===undefined){p.d[f]=v;continue}
      if(ANG[f]){var T=ANG[f],df=v-c;df-=Math.round(df/T)*T;p.d[f]=c+df*k}
      else{if(Math.abs(v-c)>400)p.d[f]=v;else p.d[f]=c+(v-c)*k}}}
  drawHud();
}
function css(){if(document.getElementById("mpcss"))return;var s=document.createElement("style");s.id="mpcss";
  s.textContent="#mphud{position:fixed;top:40px;left:50%;transform:translateX(-50%);z-index:2147483000;font:700 13px system-ui,Arial,sans-serif;color:#fff;text-align:center;pointer-events:none;text-shadow:0 1px 3px #000}#mphud .pl{display:inline-block;background:rgba(10,12,24,.72);border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:4px 10px;pointer-events:auto;cursor:pointer}#mphud .nm{display:block;margin-top:3px}#mphud .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle;border:1px solid #fff}#mphud .bx{display:none;pointer-events:auto;background:rgba(10,12,24,.92);border:1px solid rgba(255,255,255,.3);border-radius:12px;padding:8px;margin-top:4px}#mphud input{font:600 14px system-ui;width:110px;padding:4px 6px;border-radius:8px;border:0}#mphud button{font:700 13px system-ui;margin-left:4px;padding:4px 8px;border:0;border-radius:8px;background:#35c46a;color:#fff;cursor:pointer}";
  document.head.appendChild(s)}
var GAMES={crogta3d:"CroGTA 3D",royale:"Grudanje Royale",grude:"Grudanje 3D",crogta:"CroGTA",crocraft:"CroCraft",crodrift:"CroDrift",crogorje:"CroGorje",crolegende:"CroLegende 3D",croplatformer:"CroPlatformer",crogalebi:"CroGalebi",croribar:"CroRibar",flappylukas:"Flappy Lukas",kviz:"Lukasov Kviz",maraton:"Lukasov Maraton",sah:"Lukasov Šah",lemurija:"Lemurija VR"};
function ikey(n){return String(n||"").toLowerCase().replace(/[.$#\[\]\/\s]+/g,"_").slice(0,24)}
function dbPut(p,v){return fetch(DB+"/"+p+".json",{method:"PUT",body:JSON.stringify(v)}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})}
function dbGet(p){return fetch(DB+"/"+p+".json").then(function(r){return r.json()})}
function dbDel(p){try{fetch(DB+"/"+p+".json",{method:"DELETE"})}catch(e){}}
function setStat(s){invStat=s;lastKey=""}
function loadFriends(){var now=Date.now();if(now-flT<60000)return;flT=now;
  Promise.all([dbGet("names").catch(function(){return null}),dbGet("accounts").catch(function(){return null})]).then(function(r){var set={},me_=myName().toLowerCase();
    [r[0],r[1]].forEach(function(o){if(!o)return;for(var k in o){var v=o[k];if(v&&v.n)set[v.n]=1;if(v&&v.g)set[v.g]=1}});
    delete set[myName()];var a=Object.keys(set).filter(function(n){return n.toLowerCase()!==me_}).slice(0,300);
    flist=a.map(function(n){return'<option value="'+esc(n)+'">'}).join("");lastKey=""})}
function sendInvite(nm){nm=String(nm||"").trim();if(!nm){setStat("Upiši ime prijatelja");return}
  if(!game)return;if(room==="javna"){MP.room("r"+Math.random().toString(36).slice(2,6))}
  setStat("Šaljem…");
  Promise.resolve(prep?prep(room):null).then(function(){
    var x={};try{x=invf?invf():{}}catch(e){}
    var hint=game.indexOf("_")>0&&gid!=="crocraft"?"isti level/staza: "+game.split("_").slice(1).join(" "):"";
    return dbPut("invites/"+ikey(nm)+"/"+me,{f:myName(),g:gid,r:room,t:Date.now(),x:JSON.stringify(x),h:hint})
  }).then(function(){setStat("Poziv poslan ✓ ("+nm+"). Soba: "+room)}).catch(function(e){setStat("Greška: "+e.message+" (jesu li Firebase pravila objavljena?)")});
}
function gamePath(g){return(location.pathname.indexOf("/games/")>=0?"../"+g+"/index.html":"games/"+g+"/index.html")}
function toast(html,btns){var d=document.createElement("div");d.style.cssText="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483600;background:rgba(14,16,32,.96);color:#fff;border:2px solid #ffd23a;border-radius:14px;padding:10px 14px;font:600 14px system-ui,Arial;box-shadow:0 6px 24px #000a;max-width:92vw;text-align:center";
  d.innerHTML=html+"<div style='margin-top:8px'></div>";var bx=d.lastChild;btns.forEach(function(b){var e=document.createElement("button");e.textContent=b[0];e.style.cssText="margin:0 5px;padding:6px 14px;border:0;border-radius:9px;font:700 14px system-ui;cursor:pointer;background:"+(b[2]||"#35c46a")+";color:#fff";e.onclick=function(){d.remove();b[1]()};bx.appendChild(e)});document.body.appendChild(d);return d}
function showInvite(key,id,rec){
  var gn=GAMES[rec.g];if(!gn)return;
  toast("🎮 <b>"+esc(rec.f)+"</b> te zove u <b>"+gn+"</b>"+(rec.h?"<br><small>"+esc(rec.h)+"</small>":""),[["Pridruži se",function(){
    ls("mp_room",rec.r);ls("mp_join",JSON.stringify({g:rec.g,r:rec.r,x:rec.x,f:rec.f,h:rec.h,t:Date.now()}));dbDel("invites/"+key+"/"+id);
    if(window.__mpOpen)window.__mpOpen(rec.g);else location.href=gamePath(rec.g)}],["Ne",function(){dbDel("invites/"+key+"/"+id)},"#a33"]]);
}
function pollInv(){var keys={};[myName(),ls("lk_name")].forEach(function(n){if(n&&n!=="Igrač")keys[ikey(n)]=1});
  Object.keys(keys).forEach(function(key){dbGet("invites/"+key).then(function(o){if(!o||typeof o!=="object")return;
    for(var id in o){var rec=o[id];if(!rec||!rec.t||!rec.g)continue;if(Date.now()-rec.t>300000){dbDel("invites/"+key+"/"+id);continue}
      if(seenI[key+id])continue;seenI[key+id]=1;showInvite(key,id,rec)}}).catch(function(){})})}
var lastKey="";
function drawHud(){
  if(!hud||mini)return;var ids=Object.keys(peers),inf=function(r){try{return info&&r?String(info(r)):""}catch(e){return""}},key=ids.map(function(i){return i+peers[i].n+inf(peers[i].raw)}).join("|")+room+ok+inf(mine)+invStat+flist.length;
  if(key===lastKey)return;lastKey=key;
  var h='<span class="pl" id="mpb" title="Klikni za sobu">👥 '+(ids.length+1)+' · soba: '+room+(tagTxt?" · "+esc(tagTxt):"")+(ok?"":" ⏳")+'</span>';
  var me_=myName();h+='<span class="nm"><span class="dot" style="background:#fff"></span>'+esc(me_)+' (ti)'+(inf(mine)?" · "+esc(inf(mine)):"")+'</span>';
  ids.slice(0,6).forEach(function(i){var p=peers[i];h+='<span class="nm"><span class="dot" style="background:hsl('+p.hue+',85%,55%)"></span>'+esc(p.n)+(inf(p.raw)?" · "+esc(inf(p.raw)):"")+'</span>'});
  h+='<div class="bx" id="mpbx" style="display:'+(boxOpen?"block":"none")+'">Soba (isti kod = igrate zajedno)<br><input id="mpr" maxlength="12" value="'+esc(room)+'"><button id="mpg">Uđi</button>'+(GAMES[gid]?'<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.25);padding-top:6px">Pozovi prijatelja u '+GAMES[gid]+'<br><input id="mpf" list="mpfl" maxlength="24" placeholder="ime prijatelja" value="'+esc(friendVal)+'"><datalist id="mpfl">'+flist+'</datalist><button id="mpi">Pozovi</button><div id="mps" style="font-weight:600;margin-top:4px;max-width:230px">'+esc(invStat)+'</div></div>':'')+'</div>';
  hud.innerHTML=h;var b=document.getElementById("mpb"),bx=document.getElementById("mpbx");
  if(b)b.onclick=function(){boxOpen=!boxOpen;if(boxOpen)loadFriends();bx.style.display=boxOpen?"block":"none";try{document.exitPointerLock()}catch(e){}};
  var g=document.getElementById("mpg");if(g)g.onclick=function(){MP.room(document.getElementById("mpr").value)};
  var fi=document.getElementById("mpf");if(fi){fi.oninput=function(){friendVal=fi.value};fi.onkeydown=function(e){e.stopPropagation();if(e.key==="Enter")sendInvite(fi.value)};fi.onkeyup=function(e){e.stopPropagation()}}
  var ib=document.getElementById("mpi");if(ib)ib.onclick=function(){sendInvite(friendVal)};
  var inp=document.getElementById("mpr");if(inp)inp.onkeydown=function(e){e.stopPropagation();if(e.key==="Enter")MP.room(inp.value)};
  if(inp)inp.onkeyup=function(e){e.stopPropagation()};
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var MP=window.MP={
  me:function(){return me},
  name:myName,
  hue:function(){return hueOf(myName())},
  game:function(){return game},
  room:function(r){if(r===undefined)return room;var nr=clean(r);if(nr===room&&es)return room;leave();room=nr;ls("mp_room",room);lastKey="";lastJ="";connect();bconnect();send(true);return room},
  start:function(g,fn,opts){
    if(ls("lk_ban")==="1"){toast("🚫 Banan si: multiplayer ti je isključen.",[["OK",function(){}]]);return}
    var bk=[];try{if(window.LK&&LK.id&&LK.id())bk.push("bans/"+LK.id())}catch(e){}var bn=myName();if(bn&&bn!=="Igrač")bk.push("bans/n_"+ikey(bn));
    bk.forEach(function(k){dbGet(k+"/b").then(function(b){if(b===true){ls("lk_ban","1");try{if(window.LK&&LK.setBan)LK.setBan(true,"")}catch(e){}MP.stop();toast("🚫 Banan si: multiplayer ti je isključen.",[["OK",function(){}]])}}).catch(function(){})});
    if(game)MP.stop();game=g;getS=fn;opts=opts||{};minI=opts.rate||180;info=opts.info||null;tagTxt=opts.tag||"";gid=opts.gid||game.split("_")[0];prep=opts.prepare||null;invf=opts.invite||null;mine=null;room=clean(ls("mp_room")||"javna");lastKey="";
    css();hud=document.createElement("div");hud.id="mphud";if(opts.pos)hud.style.cssText+=opts.pos;if(opts.hud!==false)document.body.appendChild(hud);
    connect();bconnect();send(true);sendT=setInterval(function(){send(false)},Math.max(40,Math.min(90,minI/2)));
    if(!bound){bound=true;window.addEventListener("pagehide",leave);window.addEventListener("beforeunload",leave)}
    if(!looping){looping=true;requestAnimationFrame(frame)}
    MP.watchInvites();try{var j=JSON.parse(ls("mp_join")||"null");if(j&&j.g===gid&&Date.now()-j.t<600000){ls("mp_join","");toast("🎮 Ušao si u sobu <b>"+esc(j.r)+"</b> ("+esc(j.f||"prijatelj")+")"+(j.h?"<br>"+esc(j.h):"")+"<br><small>Kad oboje krenete igru, vidite se.</small>",[["OK",function(){}]])}}catch(e){}
  },
  stop:function(){leave();stopNet();if(bes){try{bes.close()}catch(e){}bes=null}bcb=null;if(sendT)clearInterval(sendT);sendT=null;game="";getS=null;peers={};tree={};if(hud&&hud.parentNode)hud.parentNode.removeChild(hud);hud=null},
  watchInvites:function(){if(watching)return;try{if(parent!==window&&parent.MP&&parent.MP.watching)return}catch(e){}watching=true;MP.watching=true;setTimeout(pollInv,1500);setInterval(pollInv,5000)},
  dbGet:dbGet,dbPut:dbPut,
  blocks:function(cb){bcb=cb;bconnect()},
  putBlock:function(k,v){if(!game)return;bdata[k]=v;try{fetch(burl(k),{method:"PUT",body:JSON.stringify(v),keepalive:true})}catch(e){}},
  list:function(){var a=[];for(var i in peers)a.push(peers[i]);return a},
  count:function(){return Object.keys(peers).length},
  /* boja u CSS-u za igrača */
  css:function(p,l,a){return"hsla("+((p&&p.hue!=null)?p.hue:MP.hue())+",85%,"+(l||55)+"%,"+(a==null?1:a)+")"},
  /* natpis iznad lika za 2D canvas */
  tag:function(ctx,p,x,y,suf){var tx=suf!=null&&suf!==""?p.n+" · "+suf:p.n;ctx.save();ctx.font="bold 13px system-ui,Arial";ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(0,0,0,.8)";ctx.strokeText(tx,x,y);ctx.fillStyle=MP.css(p,72);ctx.fillText(tx,x,y);ctx.restore()},
  /* privremeno skrij/prikazi HUD */
  hud:function(on){if(hud)hud.style.display=on?"":"none"}
};
})();
