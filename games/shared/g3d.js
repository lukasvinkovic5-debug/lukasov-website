/* G3D: mali WebGL 3D motor za Breeze Panda igre (low-poly, bez ovisnosti). */
var G3D=(function(){
var gl,cv,prog,U={},A={},fogCol=[.6,.78,.95],sun=[.45,.8,.35],fogD=.0009,tm=0,night=0;
var VS="attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 vp,m;varying vec4 vc;varying vec3 wp;varying vec3 wn;varying float fd;"+
"void main(){vec4 w=m*vec4(p,1.);wp=w.xyz;wn=mat3(m)*n;vc=c;gl_Position=vp*w;fd=gl_Position.w;}";
var FS="precision mediump float;varying vec4 vc;varying vec3 wp;varying vec3 wn;varying float fd;uniform vec3 sun,fogc,tint;uniform float fogd,time,night;"+
"void main(){vec3 N=normalize(wn);vec3 col=vc.rgb*tint;float mt=vc.a;"+
"if(mt>2.5){col+=.06*sin(wp.x*.35+time*1.3)*sin(wp.z*.3+time)+.04;}"+
"if(mt>.5&&mt<1.5&&abs(N.y)<.5){float u=abs(N.x)>.5?wp.z:wp.x;vec2 cell=vec2(3.4,3.6);vec2 f=fract(vec2(u,wp.y)/cell);vec2 id=floor(vec2(u,wp.y)/cell);"+
"if(f.x>.22&&f.x<.78&&f.y>.28&&f.y<.78&&wp.y>2.5){float lit=step(.55,fract(sin(dot(id,vec2(12.9,78.2)))*43758.5));col=mix(vec3(.18,.28,.4),vec3(1.,.85,.45),lit*night);if(lit*night>.5)mt=2.;}}"+
"float l=max(dot(N,normalize(sun)),0.);float amb=mix(.5,.28,night);vec3 lit=col*(amb+(1.-amb)*l*mix(1.,.45,night));if(mt>1.5&&mt<2.5)lit=col*1.15;"+
"float f=1.-exp(-fd*fd*fogd*fogd);gl_FragColor=vec4(mix(lit,fogc,clamp(f,0.,1.)),1.);}";
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
/* matematika */
function ident(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
function mul(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function persp(fov,asp,n,f){var t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function look(e,t){var zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
 var xx=zz,xy=0,xz=-zx;l=Math.hypot(xx,xz)||1;xx/=l;xz/=l;var yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
 return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])}
/* model matrica: pomak, rotacija oko Y (ry), nagib oko X (rx), rotacija oko Z (rz), skala */
function model(x,y,z,ry,s,rx,rz){ry=ry||0;rx=rx||0;rz=rz||0;s=s==null?1:s;
 var cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
 /* R = Ry * Rx * Rz */
 var a00=cz,a01=-sz,a02=0,a10=sz*cx,a11=cz*cx,a12=-sx,a20=sz*sx,a21=cz*sx,a22=cx;
 var r00=cy*a00+sy*a20,r01=cy*a01+sy*a21,r02=cy*a02+sy*a22,r10=a10,r11=a11,r12=a12,r20=-sy*a00+cy*a20,r21=-sy*a01+cy*a21,r22=-sy*a02+cy*a22;
 return new Float32Array([r00*s,r10*s,r20*s,0,r01*s,r11*s,r21*s,0,r02*s,r12*s,r22*s,0,x,y,z,1])}
/* builder */
function builder(){var V=[];
 function v(x,y,z,nx,ny,nz,c,m){V.push(x,y,z,nx,ny,nz,c[0],c[1],c[2],m||0)}
 function quad(a,b,c,d,n,col,m){v(a[0],a[1],a[2],n[0],n[1],n[2],col,m);v(b[0],b[1],b[2],n[0],n[1],n[2],col,m);v(c[0],c[1],c[2],n[0],n[1],n[2],col,m);v(a[0],a[1],a[2],n[0],n[1],n[2],col,m);v(c[0],c[1],c[2],n[0],n[1],n[2],col,m);v(d[0],d[1],d[2],n[0],n[1],n[2],col,m)}
 var B={
  /* kutija: x,z sredina, y dno */
  box:function(x,y,z,w,h,d,col,m){var x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
   quad([x0,y1,z1],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[0,0,1],col,m);
   quad([x1,y1,z0],[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[0,0,-1],col,m);
   quad([x1,y1,z1],[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[1,0,0],col,m);
   quad([x0,y1,z0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[-1,0,0],col,m);
   quad([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[0,1,0],col,m);
   if(h>0.05)quad([x0,y0,z1],[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[0,-1,0],col,m);return B},
  cyl:function(x,y,z,r,h,col,sides,m,r2){sides=sides||8;r2=r2==null?r:r2;for(var i=0;i<sides;i++){var a0=i/sides*6.2832,a1=(i+1)/sides*6.2832,am=(a0+a1)/2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),nx=Math.cos(am),nz=Math.sin(am);
   quad([x+c0*r2,y+h,z+s0*r2],[x+c0*r,y,z+s0*r],[x+c1*r,y,z+s1*r],[x+c1*r2,y+h,z+s1*r2],[nx,0,nz],col,m);
   v(x,y+h,z,0,1,0,col,m);v(x+c1*r2,y+h,z+s1*r2,0,1,0,col,m);v(x+c0*r2,y+h,z+s0*r2,0,1,0,col,m)}return B},
  /* ravna ploha (npr. voda, cesta) na visini y */
  plane:function(x,y,z,w,d,col,m){var x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],[0,1,0],col,m);return B},
  /* klin/krov dvostrešni, ravnica po osi X */
  roof:function(x,y,z,w,h,d,col,m){var x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,xm=x,ym=y+h;
   var nl=Math.hypot(h,d/2),ny=(d/2)/nl,nz=h/nl;
   quad([x0,y,z1],[x1,y,z1],[x1,ym,z],[x0,ym,z],[0,ny,nz],col,m);
   quad([x1,y,z0],[x0,y,z0],[x0,ym,z],[x1,ym,z],[0,ny,-nz],col,m);
   v(x0,y,z0,-1,0,0,col,m);v(x0,y,z1,-1,0,0,col,m);v(x0,ym,z,-1,0,0,col,m);
   v(x1,y,z1,1,0,0,col,m);v(x1,y,z0,1,0,0,col,m);v(x1,ym,z,1,0,0,col,m);return B},
  build:function(){var f=new Float32Array(V),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);return {buf:b,n:f.length/10}}
 };return B}
function init(canvas,o){o=o||{};cv=canvas;gl=cv.getContext("webgl",{antialias:true,alpha:false})||cv.getContext("experimental-webgl");
 if(!gl)throw new Error("WebGL nije dostupan");
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
 ["vp","m","sun","fogc","fogd","time","night","tint"].forEach(function(k){U[k]=gl.getUniformLocation(prog,k)});
 ["p","n","c"].forEach(function(k){A[k]=gl.getAttribLocation(prog,k);gl.enableVertexAttribArray(A[k])});
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 resize();addEventListener("resize",resize);return gl}
function resize(){var tch="ontouchstart"in window||navigator.maxTouchPoints>0,d=Math.min(devicePixelRatio||1,tch?1.25:2);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);gl.viewport(0,0,cv.width,cv.height)}
function frame(eye,target,fov,o){o=o||{};tm=o.time!=null?o.time:tm;if(o.fog)fogCol=o.fog;if(o.fogd!=null)fogD=o.fogd;if(o.sun)sun=o.sun;if(o.night!=null)night=o.night;
 gl.clearColor(fogCol[0],fogCol[1],fogCol[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 var vp=mul(persp(fov||1.0,cv.width/cv.height,.3,o.far||1200),look(eye,target));
 gl.uniformMatrix4fv(U.vp,false,vp);gl.uniform3fv(U.sun,sun);gl.uniform3fv(U.fogc,fogCol);gl.uniform1f(U.fogd,fogD);gl.uniform1f(U.time,tm);gl.uniform1f(U.night,night);gl.uniform3f(U.tint,1,1,1)}
var I=ident();
function draw(mesh,m,tint){if(!mesh||!mesh.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);
 gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(A.c,4,gl.FLOAT,false,40,24);
 gl.uniformMatrix4fv(U.m,false,m||I);var t=tint||[1,1,1];gl.uniform3f(U.tint,t[0],t[1],t[2]);gl.drawArrays(gl.TRIANGLES,0,mesh.n)}
/* upravljanje: tipkovnica, miš (povlačenje/pointer lock) i dodir (joystick) */
function pad(opts){opts=opts||{};if(opts.canvas)cv=opts.canvas;var P={keys:{},jx:0,jy:0,lx:0,ly:0,btn:{},press:{}};
 addEventListener("keydown",function(e){var k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].indexOf(k)>=0)e.preventDefault();if(!P.keys[k])P.press[k]=1;P.keys[k]=1});
 addEventListener("keyup",function(e){P.keys[e.key.toLowerCase()]=0});
 var dragging=false,lastX=0,lastY=0;
 cv.addEventListener("mousedown",function(e){if(document.pointerLockElement!==cv&&opts.lock&&e.button===0){try{cv.requestPointerLock()}catch(x){}}dragging=true;lastX=e.clientX;lastY=e.clientY});
 addEventListener("mouseup",function(){dragging=false});
 addEventListener("mousemove",function(e){if(document.pointerLockElement===cv){P.lx+=e.movementX;P.ly+=e.movementY}else if(dragging){P.lx+=e.clientX-lastX;P.ly+=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY}});
 /* dodir */
 var isT="ontouchstart"in window||navigator.maxTouchPoints>0;P.touch=isT;
 if(isT||opts.forceTouch){var root=document.createElement("div");root.style.cssText="position:fixed;inset:0;z-index:30;pointer-events:none;touch-action:none";document.body.appendChild(root);
  var jb=document.createElement("div");jb.style.cssText="position:absolute;left:18px;bottom:22px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.4);pointer-events:auto;touch-action:none";
  var jk=document.createElement("div");jk.style.cssText="position:absolute;left:35px;top:35px;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.5)";jb.appendChild(jk);root.appendChild(jb);
  var jid=null;function jm(t){var r=jb.getBoundingClientRect(),dx=t.clientX-(r.left+65),dy=t.clientY-(r.top+65),l=Math.hypot(dx,dy),m=Math.min(l,55);if(l>0){dx=dx/l*m;dy=dy/l*m}jk.style.transform="translate("+dx+"px,"+dy+"px)";P.jx=dx/55;P.jy=dy/55}
  jb.addEventListener("touchstart",function(e){e.preventDefault();var t=e.changedTouches[0];jid=t.identifier;jm(t)},{passive:false});
  jb.addEventListener("touchmove",function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===jid)jm(e.changedTouches[i])},{passive:false});
  function je(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===jid){jid=null;jk.style.transform="";P.jx=P.jy=0}}
  jb.addEventListener("touchend",je);jb.addEventListener("touchcancel",je);
  var rh=document.createElement("div");rh.style.cssText="position:fixed;inset:0;z-index:90;background:#0b1030;color:#fff;font:800 22px system-ui;display:none;align-items:center;justify-content:center;text-align:center;padding:30px;pointer-events:auto";rh.innerHTML="📱↻<br><br>Okreni mobitel vodoravno<br>za igranje";document.body.appendChild(rh);
 var chk=function(){rh.style.display=innerHeight>innerWidth*1.05?"flex":"none"};addEventListener("resize",chk);chk();
 /* gledanje: povuci po desnoj polovici */
  var lid=null,lx0=0,ly0=0;
  cv.addEventListener("touchstart",function(e){var t=e.changedTouches[0];if(t.clientX>innerWidth*.35&&lid===null){lid=t.identifier;lx0=t.clientX;ly0=t.clientY}},{passive:true});
  cv.addEventListener("touchmove",function(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(t.identifier===lid){P.lx+=(t.clientX-lx0)*1.6;P.ly+=(t.clientY-ly0)*1.6;lx0=t.clientX;ly0=t.clientY}}},{passive:true});
  var le=function(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===lid)lid=null};cv.addEventListener("touchend",le);cv.addEventListener("touchcancel",le);
  (opts.buttons||[]).forEach(function(b,i){var d=document.createElement("div");d.textContent=b.label;
   d.style.cssText="position:absolute;right:"+(b.x!==undefined?b.x:14+(i%3)*66)+"px;bottom:"+(b.y!==undefined?b.y:20+Math.floor(i/3)*66)+"px;width:"+(b.size||58)+"px;height:"+(b.size||58)+"px;border-radius:50%;background:rgba(255,255,255,.22);border:2px solid rgba(255,255,255,.55);color:#fff;font:800 12px system-ui;display:grid;place-items:center;text-align:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none";
   d.addEventListener("touchstart",function(e){e.preventDefault();P.btn[b.id]=1;P.press[b.id]=1;d.style.background="rgba(255,255,255,.5)"},{passive:false});
   var up=function(e){e.preventDefault();P.btn[b.id]=0;d.style.background="rgba(255,255,255,.22)"};d.addEventListener("touchend",up);d.addEventListener("touchcancel",up);root.appendChild(d)})}
 P.mobileStart=function(){if(!isT)return;var e=document.documentElement;try{(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}catch(x){}try{screen.orientation.lock("landscape").catch(function(){})}catch(x){}};
 P.down=function(k,id){return !!(P.keys[k]||P.btn[id||k])};
 P.hit=function(k,id){var r=!!(P.press[k]||P.press[id||k]);P.press[k]=0;if(id)P.press[id]=0;return r};
 P.look=function(){var x=P.lx,y=P.ly;P.lx=P.ly=0;return [x,y]};
 return P}
/* čovječuljak od kutija */
function makeHuman(c){c=c||{};var skin=c.skin||[.95,.78,.62],shirt=c.shirt||[.2,.45,.9],pants=c.pants||[.2,.22,.35],hair=c.hair||[.2,.13,.08],shoe=c.shoe||[.9,.9,.9];
 var H={};
 H.torso=builder().box(0,.85,0,.5,.62,.28,shirt).box(0,.85,0,.52,.14,.3,pants).build();
 H.head=builder().box(0,1.47,0,.3,.3,.3,skin).box(0,1.69,0,.32,.1,.32,hair).box(0,1.5,-.16,.32,.2,.04,hair).build();
 H.leg=builder().box(0,-.85,0,.21,.78,.21,pants).box(0,-.85,.02,.23,.09,.26,shoe).build();
 H.arm=builder().box(0,-.6,0,.15,.6,.15,skin).box(0,-.2,0,.17,.2,.17,shirt).build();return H}
function drawHuman(H,x,y,z,ry,ph,amp,s,tint,pose){s=s||1;var P=model(x,y,z,ry,s),sw=Math.sin(ph)*amp,t=tint;pose=pose||{};
 draw(H.torso,P,t);draw(H.head,P,t);
 draw(H.leg,mul(P,model(-.12,.85,0,0,1,pose.sit?-1.5:sw)),t);draw(H.leg,mul(P,model(.12,.85,0,0,1,pose.sit?-1.5:-sw)),t);
 draw(H.arm,mul(P,model(-.34,1.4,0,0,1,pose.armsUp?2.8:(pose.hold?-1.2:-sw))),t);draw(H.arm,mul(P,model(.34,1.4,0,0,1,pose.armsUp?2.8:(pose.hold?-1.2:sw))),t)}
return {makeHuman:makeHuman,drawHuman:drawHuman,init:init,builder:builder,frame:frame,draw:draw,model:model,mul:mul,pad:pad,resize:resize,get gl(){return gl},get canvas(){return cv}};
})();
