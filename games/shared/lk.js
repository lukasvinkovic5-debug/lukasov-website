/* Breeze Panda račun: kolačići, Premium račun, zlatni vijci, trgovina (cheatovi + kozmetika). Sve se sprema u pregledniku (localStorage + kolačić). */
(function(){
"use strict";
var KEY="lk_acc",CK="lk_ck";
var CAT=[
 {id:"th_gold",g:"site",c:"Tema",n:"Zlatna tema stranice",d:"Zlatni neon na cijeloj stranici",p:5,t:"theme",v:"gold"},
 {id:"th_green",g:"site",c:"Tema",n:"Matrix tema",d:"Zeleni hacker neon",p:5,t:"theme",v:"green"},
 {id:"th_ice",g:"site",c:"Tema",n:"Ledena tema",d:"Hladna plavo-bijela tema",p:5,t:"theme",v:"ice"},
 {id:"bd_star",g:"site",c:"Značka",n:"Značka ⭐ Zvijezda",d:"Pokazuje se uz tvoje ime",p:3,t:"badge",v:"⭐"},
 {id:"bd_crown",g:"site",c:"Značka",n:"Značka 👑 Kruna",d:"Za prave kraljeve",p:8,t:"badge",v:"👑"},
 {id:"bd_bolt",g:"site",c:"Značka",n:"Značka 🔩 Zlatni vijak",d:"Tvoj zlatni vijak",p:12,t:"badge",v:"🔩"},
 {id:"fl_s_gold",g:"flappy",c:"Skin",n:"Zlatna panda",d:"Flappy Panda: sjajna zlatna panda",p:5,t:"skin",v:"gold"},
 {id:"fl_s_robot",g:"flappy",c:"Skin",n:"Robot panda",d:"Flappy Panda: metalni robot",p:7,t:"skin",v:"robot"},
 {id:"fl_s_rain",g:"flappy",c:"Skin",n:"Duga panda",d:"Flappy Panda: mijenja boje",p:9,t:"skin",v:"rainbow"},
 {id:"fl_s_ghost",g:"flappy",c:"Skin",n:"Duh panda",d:"Flappy Panda: prozirni duh",p:9,t:"skin",v:"ghost"},
 {id:"fl_s_king",g:"flappy",c:"Skin",n:"Kraljevska panda",d:"Flappy Panda: s krunom",p:12,t:"skin",v:"king"},
 {id:"fl_c_slow",g:"flappy",c:"Cheat",n:"Usporeno vrijeme",d:"Flappy Panda: cijevi idu sporije",p:5,t:"cheat"},
 {id:"fl_c_low",g:"flappy",c:"Cheat",n:"Mjesečeva gravitacija",d:"Flappy Panda: panda pada sporo",p:5,t:"cheat"},
 {id:"fl_c_wide",g:"flappy",c:"Cheat",n:"Široke rupe",d:"Flappy Panda: veći razmak među cijevima",p:6,t:"cheat"},
 {id:"fl_c_shield",g:"flappy",c:"Cheat",n:"Štit (3 života)",d:"Flappy Panda: preživiš 3 udarca",p:8,t:"cheat"},
 {id:"fl_c_double",g:"flappy",c:"Cheat",n:"Dvostruki bodovi",d:"Flappy Panda: svaka cijev vrijedi 2",p:6,t:"cheat"},
 {id:"fl_c_ghost",g:"flappy",c:"Cheat",n:"Duh mod",d:"Flappy Panda: prolaziš kroz cijevi",p:15,t:"cheat"},
 {id:"gt_speedy",g:"crogta",c:"Cheat",n:"Superauto",d:"CroGTA: dobiješ najbrži auto",p:4,t:"cheat",k:"speedy"},
 {id:"gt_tank",g:"crogta",c:"Cheat",n:"Tenk",d:"CroGTA: dobiješ tenk",p:8,t:"cheat",k:"tank"},
 {id:"gt_heli",g:"crogta",c:"Cheat",n:"Helikopter",d:"CroGTA: dobiješ helikopter",p:8,t:"cheat",k:"heli"},
 {id:"gt_plane",g:"crogta",c:"Cheat",n:"Avion",d:"CroGTA: dobiješ avion",p:8,t:"cheat",k:"plane"},
 {id:"gt_minigun",g:"crogta",c:"Cheat",n:"Minigun + sva oružja",d:"CroGTA: sva oružja s punom municijom",p:7,t:"cheat",k:"minigun"},
 {id:"gt_ammo",g:"crogta",c:"Cheat",n:"Beskonačna municija",d:"CroGTA: uključi/isključi",p:5,t:"cheat",k:"infammo"},
 {id:"gt_god",g:"crogta",c:"Cheat",n:"God mode",d:"CroGTA: neranjiv, uključi/isključi",p:12,t:"cheat",k:"godmode"},
 {id:"gt_money",g:"crogta",c:"Cheat",n:"+100.000 $",d:"CroGTA: dobiješ novac",p:6,t:"cheat",k:"moneybag"},
 {id:"gt_noheat",g:"crogta",c:"Cheat",n:"Bez policije",d:"CroGTA: briše potragu",p:4,t:"cheat",k:"noheat"},
 {id:"gt_hot",g:"crogta",c:"Cheat",n:"Pet zvjezdica",d:"CroGTA: maksimalna potraga",p:3,t:"cheat",k:"hotstuff"},
 {id:"gt_fixcar",g:"crogta",c:"Cheat",n:"Popravi auto",d:"CroGTA: auto kao nov",p:3,t:"cheat",k:"fixcar"},
 {id:"gt_day",g:"crogta",c:"Cheat",n:"Podne",d:"CroGTA: postaje dan",p:2,t:"cheat",k:"daytime"},
 {id:"gt_night",g:"crogta",c:"Cheat",n:"Ponoć",d:"CroGTA: postaje noć",p:2,t:"cheat",k:"midnight"},
 {id:"gt_slow",g:"crogta",c:"Cheat",n:"Usporeno vrijeme",d:"CroGTA: slow-mo, uključi/isključi",p:6,t:"cheat",k:"slowmo"},
 {id:"gt_fast",g:"crogta",c:"Cheat",n:"Super sprint",d:"CroGTA: brže trčanje",p:5,t:"cheat",k:"fastrun"},
 {id:"gt_nuke",g:"crogta",c:"Cheat",n:"Eksplozija",d:"CroGTA: razneseš sve oko sebe",p:10,t:"cheat",k:"nukem"},
 {id:"cc_creative",g:"crocraft",c:"Cheat",n:"Kreativni mod (uklj/isklj)",d:"CroCraft: prebacuje kreativno/preživljavanje",p:10,t:"cheat",k:"creative"},
 {id:"cc_fly",g:"crocraft",c:"Cheat",n:"Letenje",d:"CroCraft: uključi/isključi letenje",p:6,t:"cheat",k:"fly"},
 {id:"cc_god",g:"crocraft",c:"Cheat",n:"God mode",d:"CroCraft: neranjiv, uključi/isključi",p:8,t:"cheat",k:"god"},
 {id:"cc_speed",g:"crocraft",c:"Cheat",n:"Super brzina",d:"CroCraft: trčiš 3x brže, uključi/isključi",p:4,t:"cheat",k:"speed"},
 {id:"cc_jump",g:"crocraft",c:"Cheat",n:"Super skok",d:"CroCraft: skačeš mnogo više, uključi/isključi",p:4,t:"cheat",k:"jump"},
 {id:"cc_moon",g:"crocraft",c:"Cheat",n:"Mjesečeva gravitacija",d:"CroCraft: lagana gravitacija, uključi/isključi",p:4,t:"cheat",k:"moon"},
 {id:"cc_tools",g:"crocraft",c:"Cheat",n:"Dijamantni alati",d:"CroCraft: dijamantni pijuk, sjekira, lopata i mač",p:8,t:"cheat",k:"tools"},
 {id:"cc_ores",g:"crocraft",c:"Cheat",n:"Rudarski paket",d:"CroCraft: dijamanti, zlato, željezo, ugljen, obsidijan",p:5,t:"cheat",k:"ores"},
 {id:"cc_blocks",g:"crocraft",c:"Cheat",n:"Građevinski paket",d:"CroCraft: po 64 bloka za gradnju",p:4,t:"cheat",k:"blocks"},
 {id:"cc_food",g:"crocraft",c:"Cheat",n:"Hrana i zdravlje",d:"CroCraft: pun život, puna glad i pečene svinjetine",p:2,t:"cheat",k:"food"},
 {id:"cc_noon",g:"crocraft",c:"Cheat",n:"Podne",d:"CroCraft: postaje dan",p:1,t:"cheat",k:"noon"},
 {id:"cc_night",g:"crocraft",c:"Cheat",n:"Ponoć",d:"CroCraft: postaje noć",p:1,t:"cheat",k:"night"},
 {id:"cc_peace",g:"crocraft",c:"Cheat",n:"Mir (bez zombija)",d:"CroCraft: makne zombije i drži mir",p:5,t:"cheat",k:"peace"},
 {id:"cc_keep",g:"crocraft",c:"Cheat",n:"Zadrži inventar",d:"CroCraft: ne gubiš stvari kad umreš",p:4,t:"cheat",k:"keep"},
 {id:"cc_zoo",g:"crocraft",c:"Cheat",n:"Svinjarija",d:"CroCraft: dozove 8 svinja",p:3,t:"cheat",k:"zoo"},
 {id:"cc_home",g:"crocraft",c:"Cheat",n:"Dom (postavi i vrati se)",d:"CroCraft: prvi put postavi dom, svaki sljedeći te vrati",p:2,t:"cheat",k:"home"},
 {id:"cc_glass",g:"crocraft",c:"Cheat",n:"Staklena platforma",d:"CroCraft: 7x7 staklo ispod nogu",p:4,t:"cheat",k:"glass"},
 {id:"gb_heal",g:"crogalebi",c:"Cheat",n:"Pun život",d:"CroGalebi: život na maksimum",p:2,t:"cheat",k:"heal"},
 {id:"gb_god",g:"crogalebi",c:"Cheat",n:"Neranjiv 30 s",d:"CroGalebi: 30 sekundi bez štete",p:6,t:"cheat",k:"god"},
 {id:"gb_lvl",g:"crogalebi",c:"Cheat",n:"Level up odmah",d:"CroGalebi: odmah dobiješ novi level",p:4,t:"cheat",k:"lvl"},
 {id:"gb_nuke",g:"crogalebi",c:"Cheat",n:"Bomba",d:"CroGalebi: uništi sve neprijatelje",p:5,t:"cheat",k:"nuke"},
 {id:"gb_fire",g:"crogalebi",c:"Cheat",n:"Brža paljba + metak više",d:"CroGalebi: jača paljba",p:6,t:"cheat",k:"fire"},
 {id:"gb_dmg",g:"crogalebi",c:"Cheat",n:"Dvostruka šteta",d:"CroGalebi: šteta x2",p:5,t:"cheat",k:"dmg"},
 {id:"gb_speed",g:"crogalebi",c:"Cheat",n:"Brže noge",d:"CroGalebi: +25% brzine",p:3,t:"cheat",k:"speed"},
 {id:"gb_mag",g:"crogalebi",c:"Cheat",n:"Veliki magnet",d:"CroGalebi: skupljaš s daleka",p:3,t:"cheat",k:"mag"},
 {id:"rb_time",g:"croribar",c:"Cheat",n:"+20 sekundi",d:"CroRibar: produži vrijeme",p:3,t:"cheat",k:"time"},
 {id:"rb_combo",g:"croribar",c:"Cheat",n:"Combo x5",d:"CroRibar: odmah najveći množitelj",p:4,t:"cheat",k:"combo"},
 {id:"rb_score",g:"croribar",c:"Cheat",n:"+500 bodova",d:"CroRibar: bodovi gratis",p:4,t:"cheat",k:"score"},
 {id:"rb_nojelly",g:"croribar",c:"Cheat",n:"Bez meduza",d:"CroRibar: makne meduze na neko vrijeme",p:4,t:"cheat",k:"nojelly"},
 {id:"rb_fish",g:"croribar",c:"Cheat",n:"Puno ribe",d:"CroRibar: more se napuni ribom",p:3,t:"cheat",k:"fish"},
 {id:"rb_turbo",g:"croribar",c:"Cheat",n:"Turbo",d:"CroRibar: gurne brod naprijed",p:3,t:"cheat",k:"turbo"},
 {id:"pl_life",g:"croplatformer",c:"Cheat",n:"+4 života",d:"CroPlatformer: dodaje 4 života",p:3,t:"cheat",k:"life"},
 {id:"pl_shield",g:"croplatformer",c:"Cheat",n:"Štit 30 s",d:"CroPlatformer: 30 s neranjivosti",p:5,t:"cheat",k:"shield"},
 {id:"pl_coins",g:"croplatformer",c:"Cheat",n:"Sve skupljeno",d:"CroPlatformer: sva srca/novčići skupljeni",p:6,t:"cheat",k:"coins"},
 {id:"pl_goal",g:"croplatformer",c:"Cheat",n:"Teleport do cilja",d:"CroPlatformer: skupi sve i teleportira te na cilj",p:10,t:"cheat",k:"goal"},
 {id:"lg_god",g:"crolegende",c:"Cheat",n:"God mode",d:"CroLegende: neranjiv, uključi/isključi",p:8,t:"cheat",k:"god"},
 {id:"lg_heal",g:"crolegende",c:"Cheat",n:"Pun život",d:"CroLegende: život na maksimum",p:2,t:"cheat",k:"heal"},
 {id:"lg_dmg",g:"crolegende",c:"Cheat",n:"+50% šteta",d:"CroLegende: jači udarci",p:5,t:"cheat",k:"dmg"},
 {id:"lg_speed",g:"crolegende",c:"Cheat",n:"+20% brzina",d:"CroLegende: brže trčanje",p:3,t:"cheat",k:"speed"},
 {id:"lg_crit",g:"crolegende",c:"Cheat",n:"Kritični udarci",d:"CroLegende: veća šansa za kritični pogodak",p:4,t:"cheat",k:"crit"},
 {id:"lg_nuke",g:"crolegende",c:"Cheat",n:"Očisti sobu",d:"CroLegende: ubije sve neprijatelje u sobi",p:6,t:"cheat",k:"nuke"},
 {id:"lg_gold",g:"crolegende",c:"Cheat",n:"+100 zlata",d:"CroLegende: zlato za ovaj run",p:3,t:"cheat",k:"gold"},
 {id:"dr_time",g:"crodrift",c:"Cheat",n:"+30 sekundi",d:"CroDrift: produži vrijeme",p:5,t:"cheat",k:"time"},
 {id:"dr_score",g:"crodrift",c:"Cheat",n:"+2000 bodova",d:"CroDrift: bodovi gratis",p:4,t:"cheat",k:"score"},
 {id:"dr_nitro",g:"crodrift",c:"Cheat",n:"Nitro",d:"CroDrift: nagli ubrzaj",p:4,t:"cheat",k:"nitro"},
 {id:"dr_stop",g:"crodrift",c:"Cheat",n:"Stani odmah",d:"CroDrift: auto stane",p:2,t:"cheat",k:"stop"},
 {id:"gj_nitro",g:"crogorje",c:"Cheat",n:"Nitro",d:"CroGorje: nagli ubrzaj",p:4,t:"cheat",k:"nitro"},
 {id:"gj_stop",g:"crogorje",c:"Cheat",n:"Stani odmah",d:"CroGorje: auto stane",p:2,t:"cheat",k:"stop"}
];
var GN={site:"Stranica",flappy:"Flappy Panda",crogta:"CroGTA",crocraft:"CroCraft",crolegende:"CroLegende 3D",croplatformer:"CroPlatformer",crogalebi:"CroGalebi",croribar:"CroRibar",crodrift:"CroDrift",crogorje:"CroGorje"};
function defAcc(){return{v:1,name:"",prem:false,bolts:0,total:0,own:{},on:{},eq:{},cp:1,made:0}}
var acc=defAcc(),consent=false,handlers={},cbs=[],game="site";
function rid(){var a="abcdefghijklmnopqrstuvwxyz0123456789",r="";for(var i=0;i<14;i++)r+=a[Math.floor(Math.random()*a.length)];return r}
function chk(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
function readCk(){return /(?:^|; )lk_ck=1/.test(document.cookie)}
function load(){try{consent=localStorage.getItem(CK)==="1"||readCk()}catch(e){consent=readCk()}
 if(consent){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&o.v===1)acc=Object.assign(defAcc(),o)}catch(e){}if(acc.name&&!acc.id){acc.id=rid();save()}}}
function save(){if(!consent)return;if(acc.name&&!acc.id)acc.id=rid();try{localStorage.setItem(KEY,JSON.stringify(acc))}catch(e){}
 try{document.cookie="lk_p="+(acc.prem?1:0)+";max-age=31536000;path=/;SameSite=Lax"}catch(e){}}
function fire(){cbs.forEach(function(f){try{f()}catch(e){}});paint();applyTheme()}
function item(id){return CAT.filter(function(c){return c.id===id})[0]}
var LK=window.LK={
 consent:function(){return consent},
 hasAccount:function(){return !!acc.name},
 name:function(){return acc.name},
 id:function(){return acc.id||""},

 banned:function(){try{return localStorage.getItem("lk_ban")==="1"}catch(e){return false}},
 banReason:function(){try{return localStorage.getItem("lk_banr")||""}catch(e){return ""}},
 setBan:function(on,r){try{if(on){localStorage.setItem("lk_ban","1");localStorage.setItem("lk_banr",String(r||"").slice(0,120))}else{localStorage.removeItem("lk_ban");localStorage.removeItem("lk_banr")}}catch(e){}showBan();fire()},
 premium:function(){return !!acc.prem&&!LK.banned()},
 bolts:function(){return acc.bolts},
 has:function(id){return !!acc.prem&&!LK.banned()&&!!acc.own[id]},
 on:function(id){return LK.has(id)&&!!acc.on[id]},
 eq:function(grp){return acc.eq[grp]||""},
 addBolts:function(n){n=Math.floor(n);if(n<=0)return;acc.bolts+=n;acc.total+=n;save();toast("+"+n+" 🔩 zlatnih vijaka");fire()},
 unlockPremium:function(){acc.earned=true;if(!acc.prem){acc.prem=true;if(!acc.name)acc.name="Igrač";acc.bolts+=50;acc.total+=50;save();toast("🏆 PREMIUM RAČUN OTKLJUČAN! +50 🔩");fire()}else save()},
 setGrant:function(on,nm){if(on){if(!acc.prem){acc.prem=true;acc.gr=1;if(!acc.name)acc.name=(nm||"Igrač").slice(0,16);if(!acc.gb){acc.gb=1;acc.bolts+=50;acc.total+=50}save();toast("⭐ Admin ti je dao PREMIUM! +50 🔩");fire()}}else if(acc.gr&&!acc.earned&&acc.prem){acc.prem=false;acc.gr=0;save();fire()}},
 setCheckpoint:function(n){if(n>acc.cp){acc.cp=n;save()}},
 checkpoint:function(){return acc.cp||1},
 toast:function(t){toast(t)},
 register:function(g,h){game=g;handlers=h||{}},
 onChange:function(f){cbs.push(f)},
 open:function(tab){openPanel(tab)},
 buy:function(id){var c=item(id);if(!c||!acc.prem||acc.own[id]||acc.bolts<c.p)return false;acc.bolts-=c.p;acc.own[id]=1;
  if(c.t==="theme"||c.t==="skin"||c.t==="badge")acc.eq[c.t==="theme"?"theme":c.t==="skin"?"skin_"+c.g:"badge"]=c.v;save();toast("Otključano: "+c.n);fire();return true},
 equip:function(id){var c=item(id);if(!c||!LK.has(id))return;if(c.t==="theme")acc.eq.theme=acc.eq.theme===c.v?"":c.v;else if(c.t==="skin")acc.eq["skin_"+c.g]=acc.eq["skin_"+c.g]===c.v?"":c.v;else if(c.t==="badge")acc.eq.badge=acc.eq.badge===c.v?"":c.v;save();fire()},
 toggle:function(id){if(!LK.has(id))return;acc.on[id]=!acc.on[id];save();fire()},
 exportCode:function(){var s=JSON.stringify(acc);return "LK1."+btoa(unescape(encodeURIComponent(s)))+"."+chk(s)},
 importCode:function(code){try{var p=code.trim().split(".");if(p[0]!=="LK1")return false;var s=decodeURIComponent(escape(atob(p[1])));if(chk(s)!==p[2])return false;var o=JSON.parse(s);acc=Object.assign(defAcc(),o);save();fire();return true}catch(e){return false}},
 giveConsent:function(){consent=true;try{localStorage.setItem(CK,"1")}catch(e){}try{document.cookie="lk_ck=1;max-age=31536000;path=/;SameSite=Lax"}catch(e){}
  try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&o.v===1)acc=Object.assign(defAcc(),o)}catch(e){}save();fire()}
};
function applyTheme(){var t=acc.eq.theme,r=document.documentElement;if(!r||game!=="site")return;
 var th={gold:["#ffb800","#ff7a00","#ffe27a","#ffd23a"],green:["#00ff6a","#00b36b","#9dffcb","#b6ff3a"],ice:["#7fd3ff","#5c7cff","#e2f6ff","#bfe9ff"]}[t];
 if(th){r.style.setProperty("--a",th[0]);r.style.setProperty("--b",th[1]);r.style.setProperty("--c",th[2]);r.style.setProperty("--d",th[3])}
 else{["--a","--b","--c","--d"].forEach(function(k){r.style.removeProperty(k)})}}
/* ---------------- UI ---------------- */
var css=document.createElement("style");css.textContent=
".lkb{position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#1a1330e6;color:#ffd23a;border:2px solid #ffd23a88;border-radius:99px;padding:3px 11px;font:800 13px system-ui,Arial;cursor:pointer;backdrop-filter:blur(6px);opacity:.88;white-space:nowrap}.lkb:hover{opacity:1}"+
".lkp{position:fixed;inset:0;z-index:2147483001;background:#000a;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,Arial;color:#fff}"+
".lkp>div{background:#15102b;border:2px solid #ffffff22;border-radius:20px;max-width:640px;width:100%;max-height:92vh;overflow:auto;padding:16px 16px 20px}"+
".lkp h2{margin:0 0 6px;font-size:22px}.lkp .t{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.lkp .t button,.lkp .bt{border:0;border-radius:12px;padding:9px 14px;font:800 14px system-ui;background:#ffffff1c;color:#fff;cursor:pointer}.lkp .t button.on{background:#ff3d81}"+
".lkp .bt.g{background:#ffd23a;color:#2a1a00}.lkp .bt:disabled{opacity:.4;cursor:default}.lkp .row{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px;border-radius:14px;background:#ffffff0d;margin:6px 0}"+
".lkp .row small{color:#b9b2da;display:block}.lkp input,.lkp textarea{width:100%;border-radius:12px;border:2px solid #ffffff33;background:#0c0820;color:#fff;padding:10px;font:600 15px system-ui}"+
".lkp .x{float:right;background:#ffffff1c;border:0;color:#fff;border-radius:10px;padding:6px 12px;font:800 15px system-ui;cursor:pointer}.lkp p{color:#d6d0f2;line-height:1.5;margin:6px 0}"+
".lkc{position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483002;background:#15102bf5;border:2px solid #ffd23a88;border-radius:18px;padding:12px 14px;color:#fff;font:600 14px system-ui,Arial;display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between;max-width:760px;margin:0 auto}"+
".lkt{position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:2147483003;background:#ffd23a;color:#2a1a00;padding:9px 16px;border-radius:99px;font:900 15px system-ui;box-shadow:0 6px 20px #0008}";
document.head.appendChild(css);
var badge=document.createElement("div");badge.className="lkb";badge.onclick=function(){openPanel()};
function ready(f){if(document.body)f();else document.addEventListener("DOMContentLoaded",f)}
function paint(){badge.textContent=(acc.prem?"⭐ PREMIUM":"🔩")+" "+acc.bolts+(acc.eq.badge?" "+acc.eq.badge:"");if(panel)render()}
function toast(t){ready(function(){var d=document.createElement("div");d.className="lkt";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)})}
var panel=null,tab="acc";
function openPanel(t){if(panel)return;try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}tab=t||(game!=="site"&&LK.premium()?"ch":"acc");panel=document.createElement("div");panel.className="lkp";panel.onclick=function(e){if(e.target===panel)closePanel()};document.body.appendChild(panel);render()}
function closePanel(){if(panel){panel.remove();panel=null}}
function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstChild}
function render(){if(!panel)return;var h='<div><button class="x" id="lkx">✕</button><h2>🔩 Breeze Panda račun</h2>';
 h+='<div class="t"><button data-t="acc" class="'+(tab==="acc"?"on":"")+'">Račun</button><button data-t="shop" class="'+(tab==="shop"?"on":"")+'">Trgovina</button><button data-t="ch" class="'+(tab==="ch"?"on":"")+'">Moji cheatovi</button><button data-t="code" class="'+(tab==="code"?"on":"")+'">Prijenos</button></div>';
 if(!consent){h+='<p>Za račun i zlatne vijke treba prihvatiti kolačiće (sprema se samo u tvom pregledniku).</p><button class="bt g" id="lkc">🍪 Prihvaćam kolačiće</button>'}
 else if(tab==="acc"){
  if(!acc.name){h+='<p>Napravi račun: upiši nadimak. Zlatne vijke možeš skupljati odmah, a <b>Premium</b> otključavaš prolaskom igre <b>Panda Maraton</b> (40 levela, JAKO teška).</p><input id="lkn" maxlength="16" placeholder="Tvoj nadimak"><p><button class="bt g" id="lkm">Napravi račun</button></p>'}
  else{h+='<div class="row"><div><b>'+esc(acc.name)+' '+(acc.eq.badge||"")+'</b><small>'+(acc.prem?"⭐ PREMIUM račun":"Besplatni račun (Premium se otključava u Maratonu)")+'</small></div><div style="font-size:22px;font-weight:900;color:#ffd23a">🔩 '+acc.bolts+'</div></div><p>Ukupno skupljeno: '+acc.total+' 🔩 · Maraton checkpoint: level '+(acc.cp||1)+'/40</p>';
   if(!acc.prem)h+='<p><a class="bt g" style="text-decoration:none;display:inline-block" href="'+base()+'maraton/index.html">🏁 Kreni u Panda Maraton</a></p>'}}
 else if(tab==="shop"){
  if(!acc.prem)h+='<p>🔒 Trgovina je samo za <b>Premium</b> račune. Prođi Panda Maraton da je otključaš. Vijke ćeš zadržati.</p>';
  var gs=["site","flappy","crogta","crocraft","crolegende","croplatformer","crogalebi","croribar","crodrift","crogorje"];gs.forEach(function(g){h+='<h2 style="font-size:17px;margin-top:14px">'+GN[g]+'</h2>';CAT.filter(function(c){return c.g===g}).forEach(function(c){var own=!!acc.own[c.id];
   h+='<div class="row"><div><b>'+c.c+': '+c.n+'</b><small>'+c.d+'</small></div>'+(own?'<span style="color:#7dffb0;font-weight:800">✔ tvoje</span>':'<button class="bt g" data-b="'+c.id+'" '+((!acc.prem||acc.bolts<c.p)?"disabled":"")+'>'+c.p+' 🔩</button>')+'</div>'})})}
 else if(tab==="ch"){
  var mine=CAT.filter(function(c){return c.g===game&&acc.own[c.id]&&acc.prem});
  if(game==="site"){h+='<p>Otvori ovaj izbornik unutar igre (Flappy Panda ili CroGTA) da vidiš cheatove za tu igru. Ovdje možeš namjestiti temu i značku.</p>';
   CAT.filter(function(c){return c.g==="site"&&acc.own[c.id]&&acc.prem}).forEach(function(c){var on=(c.t==="theme"&&acc.eq.theme===c.v)||(c.t==="badge"&&acc.eq.badge===c.v);h+='<div class="row"><div><b>'+c.n+'</b></div><button class="bt'+(on?" g":"")+'" data-e="'+c.id+'">'+(on?"Uključeno":"Uključi")+'</button></div>'})}
  else{h+='<h2 style="font-size:17px">'+GN[game]+'</h2>';if(!mine.length)h+='<p>Još nemaš ništa za ovu igru. Kupi u Trgovini (treba Premium).</p>';
   mine.forEach(function(c){var tog=(c.t==="skin");var on=tog?acc.eq["skin_"+c.g]===c.v:!!acc.on[c.id];
    if(c.t==="cheat"&&c.k)h+='<div class="row"><div><b>'+c.n+'</b><small>'+c.d+'</small></div><button class="bt g" data-r="'+c.id+'">Aktiviraj</button></div>';
    else h+='<div class="row"><div><b>'+c.n+'</b><small>'+c.d+'</small></div><button class="bt'+(on?" g":"")+'" data-'+(tog?"e":"o")+'="'+c.id+'">'+(on?"Uključeno":"Uključi")+'</button></div>'})}}
 else if(tab==="code"){h+='<p>Račun se sprema u ovom pregledniku. Za drugi uređaj kopiraj ovaj kod pa ga tamo zalijepi.</p><textarea id="lke" rows="3" readonly>'+LK.exportCode()+'</textarea><p><button class="bt" id="lkcp">Kopiraj</button></p><p>Uvoz koda s drugog uređaja:</p><textarea id="lki" rows="2" placeholder="Zalijepi kod (LK1.…)"></textarea><p><button class="bt g" id="lkim">Uvezi</button></p><p style="font-size:12px;opacity:.7">Napomena: račun je lokalan i nije zaštićen kao pravi server.</p>'}
 h+='</div>';panel.innerHTML=h;panel.firstChild.querySelector("#lkx").onclick=closePanel;
 [].forEach.call(panel.querySelectorAll("[data-t]"),function(b){b.onclick=function(){tab=b.dataset.t;render()}});
 [].forEach.call(panel.querySelectorAll("[data-b]"),function(b){b.onclick=function(){LK.buy(b.dataset.b)}});
 [].forEach.call(panel.querySelectorAll("[data-e]"),function(b){b.onclick=function(){LK.equip(b.dataset.e)}});
 [].forEach.call(panel.querySelectorAll("[data-o]"),function(b){b.onclick=function(){LK.toggle(b.dataset.o)}});
 [].forEach.call(panel.querySelectorAll("[data-r]"),function(b){b.onclick=function(){var c=item(b.dataset.r);if(handlers.run&&c){try{handlers.run(c.k||c.id)}catch(e){}closePanel()}}});
 var q=function(s){return panel.querySelector(s)};
 if(q("#lkc"))q("#lkc").onclick=function(){LK.giveConsent();hideBanner()};
 if(q("#lkm"))q("#lkm").onclick=function(){var n=q("#lkn").value.replace(/[<>]/g,"").trim().slice(0,16);if(n.length<2){toast("Upiši barem 2 slova");return}acc.name=n;acc.made=Date.now();save();fire()};
 if(q("#lkcp"))q("#lkcp").onclick=function(){q("#lke").select();try{document.execCommand("copy");toast("Kopirano")}catch(e){}};
 if(q("#lkim"))q("#lkim").onclick=function(){if(LK.importCode(q("#lki").value))toast("Račun uvezen");else toast("Neispravan kod")}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function base(){var p=location.pathname;var i=p.indexOf("/games/");if(i>=0)return p.slice(0,i)+"/games/";return p.replace(/[^\/]*$/,"")+"games/"}
var banEl=null;
function showBan(){var on=false;try{on=localStorage.getItem("lk_ban")==="1"}catch(e){}
 if(!on){if(banEl){banEl.remove();banEl=null}return}
 if(banEl)return;if(!document.body){document.addEventListener("DOMContentLoaded",showBan);return}
 banEl=document.createElement("div");banEl.style.cssText="position:fixed;left:8px;right:8px;top:8px;z-index:2147483600;background:#b3261e;color:#fff;border:2px solid #fff;border-radius:10px;padding:8px 12px;font:700 14px system-ui,Arial;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5);pointer-events:none";
 var r="";try{r=localStorage.getItem("lk_banr")||""}catch(e){}
 banEl.textContent="🚫 Banan si. Premium i multiplayer su ti isključeni."+(r?" Razlog: "+r:"");document.body.appendChild(banEl)}
setTimeout(showBan,300);
var banner=null;
function hideBanner(){if(banner){banner.remove();banner=null}}
function showBanner(){if(consent||banner)return;banner=el('<div class="lkc"><span>🍪 Ova stranica koristi kolačiće za <b>Breeze Panda račun</b>, zlatne vijke i otključane stvari. Spremaju se samo u tvom pregledniku.</span><span><button class="bt g" id="lka" style="border:0;border-radius:12px;padding:9px 14px;font:800 14px system-ui;background:#ffd23a;color:#2a1a00;cursor:pointer">Prihvaćam</button></span></div>');
 document.body.appendChild(banner);banner.querySelector("#lka").onclick=function(){LK.giveConsent();hideBanner();if(!acc.name)setTimeout(function(){openPanel("acc")},300)}}
load();
addEventListener("keydown",function(e){if(e.code==="F4"&&game!=="site"){e.preventDefault();panel?closePanel():openPanel()}});
ready(function(){document.body.appendChild(badge);paint();applyTheme();setTimeout(showBanner,700)});
})();
