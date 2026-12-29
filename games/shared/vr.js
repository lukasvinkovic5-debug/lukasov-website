/* VR.js - mala WebXR/WebGL2 biblioteka za Breeze Panda VR igre (Meta Quest preglednik + ekran/miš kao rezerva) */
(function(){"use strict";var VR=window.VR={};
var M4={
 id:function(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},
 mul:function(a,b){var o=new Float32Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 tr:function(x,y,z){var m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m},
 sc:function(x,y,z){var m=M4.id();m[0]=x;m[5]=y===undefined?x:y;m[10]=z===undefined?x:z;return m},
 ry:function(a){var c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
 rx:function(a){var c=Math.cos(a),s=Math.sin(a),m=M4.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
 rz:function(a){var c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
 persp:function(f,a,n,fa){var t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m},
 /* matrica koja gleda iz tocke p u smjeru d (kao model matrica) */
 face:function(p,d,up){var z=[-d[0],-d[1],-d[2]],l=Math.hypot(z[0],z[1],z[2])||1;z=[z[0]/l,z[1]/l,z[2]/l];up=up||[0,1,0];var x=[up[1]*z[2]-up[2]*z[1],up[2]*z[0]-up[0]*z[2],up[0]*z[1]-up[1]*z[0]];l=Math.hypot(x[0],x[1],x[2]);if(l<1e-4){x=[1,0,0];l=1}x=[x[0]/l,x[1]/l,x[2]/l];var y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  return new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1])}
};
VR.M4=M4;
function fail(msg){var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;background:#111;color:#fff;font:18px system-ui;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;z-index:99";d.textContent=msg;document.body.append(d)}
function sh(gl,t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function prog(gl,v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl,gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl,gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
var VS="#version 300 es\nin vec3 p;in vec3 n;in vec3 c;uniform mat4 uVP,uM;out vec3 vc,vn,vw;void main(){vec4 w=uM*vec4(p,1.);vw=w.xyz;vn=mat3(uM)*n;vc=c;gl_Position=uVP*w;}";
var FS="#version 300 es\nprecision mediump float;in vec3 vc,vn,vw;uniform vec3 uEye,uTint,uSky;uniform vec2 uFog;uniform float uEm,uAmb;out vec4 o;"+
"highp float hsh(highp vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}"+
"highp float vns(highp vec3 x){highp vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z);}"+
"void main(){vec3 n=normalize(vn);float d=max(dot(n,normalize(vec3(.4,1.,.3))),0.)*.6+.4*(n.y*.5+.5)+uAmb;"+
"float t=vns(vw*2.3);float g=hsh(floor(vw*22.0));t=t*0.82+g*0.18;"+
"vec3 base=vc*uTint;vec3 col=base*d*(0.74+0.46*t)+base*uEm;"+
"float f=clamp((distance(vw,uEye)-uFog.x)/(uFog.y-uFog.x),0.,1.);o=vec4(mix(col,uSky,f),1.);}";
var VS2="#version 300 es\nin vec3 p;in vec2 t;uniform mat4 uVP,uM;out vec2 vt;void main(){vt=t;gl_Position=uVP*uM*vec4(p,1.);}";
var FS2="#version 300 es\nprecision mediump float;in vec2 vt;uniform sampler2D uT;uniform float uA;out vec4 o;void main(){vec4 c=texture(uT,vt);o=vec4(c.rgb,c.a*uA);}";

VR.mesh=function(){var P=[],N=[],C=[],B={};
 function tri(a,b,c,n,col){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(var i=0;i<3;i++){N.push(n[0],n[1],n[2]);C.push(col[0],col[1],col[2])}}
 function quad(a,b,c,d,n,col){tri(a,b,c,n,col);tri(a,c,d,n,col)}
 B.box=function(x,y,z,sx,sy,sz,col){var hx=sx/2,hy=sy/2,hz=sz/2,x0=x-hx,x1=x+hx,y0=y-hy,y1=y+hy,z0=z-hz,z1=z+hz;
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col);quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col);
  quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col);
  quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],col);quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],col);return B};
 B.cyl=function(x,y,z,r,h,col,seg){seg=seg||12;var y0=y-h/2,y1=y+h/2;for(var i=0;i<seg;i++){var a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),am=(a0+a1)/2,n=[Math.cos(am),0,Math.sin(am)];
  quad([x+c0*r,y0,z+s0*r],[x+c1*r,y0,z+s1*r],[x+c1*r,y1,z+s1*r],[x+c0*r,y1,z+s0*r],n,col);
  tri([x,y1,z],[x+c0*r,y1,z+s0*r],[x+c1*r,y1,z+s1*r],[0,1,0],col);tri([x,y0,z],[x+c1*r,y0,z+s1*r],[x+c0*r,y0,z+s0*r],[0,-1,0],col)}return B};
 B.sphere=function(x,y,z,r,col,seg){seg=seg||10;var rows=Math.max(4,seg>>1);function pt(i,j){var th=i/rows*Math.PI,ph=j/seg*6.2832;return [Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)]}
  for(var i=0;i<rows;i++)for(var j=0;j<seg;j++){var a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);function V(q){return [x+q[0]*r,y+q[1]*r,z+q[2]*r]}
   tri(V(a),V(b),V(c),a,col);tri(V(a),V(c),V(d),d,col)}return B};
 B.build=function(gl,loc){var vao=gl.createVertexArray();gl.bindVertexArray(vao);
  [[P,loc.p],[N,loc.n],[C,loc.c]].forEach(function(q){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q[0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(q[1]);gl.vertexAttribPointer(q[1],3,gl.FLOAT,false,0,0)});
  return {vao:vao,n:P.length/3}};
 return B};

VR.create=function(o){
 var cv=o.canvas||document.getElementById("c"),gl=cv.getContext("webgl2",{antialias:true,alpha:false,xrCompatible:true});
 if(!gl){fail("Ovaj preglednik ne podržava WebGL2.");return null}
 var P1=prog(gl,VS,FS),P2=prog(gl,VS2,FS2),L={p:gl.getAttribLocation(P1,"p"),n:gl.getAttribLocation(P1,"n"),c:gl.getAttribLocation(P1,"c")};
 var U1={VP:gl.getUniformLocation(P1,"uVP"),M:gl.getUniformLocation(P1,"uM"),Eye:gl.getUniformLocation(P1,"uEye"),Tint:gl.getUniformLocation(P1,"uTint"),Sky:gl.getUniformLocation(P1,"uSky"),Fog:gl.getUniformLocation(P1,"uFog"),Em:gl.getUniformLocation(P1,"uEm"),Amb:gl.getUniformLocation(P1,"uAmb")};
 var U2={VP:gl.getUniformLocation(P2,"uVP"),M:gl.getUniformLocation(P2,"uM"),T:gl.getUniformLocation(P2,"uT"),A:gl.getUniformLocation(P2,"uA")};
 var sky=o.sky||[.5,.75,.95],fog=o.fog||[25,80];
 var app={gl:gl,cv:cv,VP:M4.id(),eye:[0,1.6,0],M4:M4,inVR:false,t:0,rig:{x:o.start?o.start[0]:0,y:o.startY||0,z:o.start?o.start[1]:0,yaw:0},vel:[0,0,0],colliders:[],hands:[],mouse:{dx:0,dy:0},keys:{},head:{pos:[0,1.6,0],dir:[0,0,-1]},flat:{yaw:0,pitch:0},opts:o};
 for(var i=0;i<2;i++)app.hands.push({ok:false,pos:[0,0,0],rpos:[0,0,0],lpos:[0,0,0],dir:[0,0,-1],vel:[0,0,0],M:M4.id(),trig:0,trigDown:false,trigPressed:false,trigReleased:false,gripDown:false,gripPressed:false,gripReleased:false,a:false,b:false,stick:[0,0],hist:[],_t:false,_g:false,_swingGrip:false,_lastV:[0,0]});
 gl.useProgram(P1);
 app.mesh=function(){var b=VR.mesh();var b2=b.build;b.build=function(){return b2(gl,L)};return b};
 app.draw=function(m,M,tint,em){gl.useProgram(P1);gl.uniformMatrix4fv(U1.VP,false,app.VP);gl.uniformMatrix4fv(U1.M,false,M);gl.uniform3fv(U1.Tint,tint||[1,1,1]);gl.uniform1f(U1.Em,em||0);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)};
 /* tekstni paneli */
 var qv=gl.createVertexArray();gl.bindVertexArray(qv);var qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,0,0,0, .5,-.5,0,1,0, .5,.5,0,1,1, -.5,-.5,0,0,0, .5,.5,0,1,1, -.5,.5,0,0,1]),gl.STATIC_DRAW);
 var lp=gl.getAttribLocation(P2,"p"),lt=gl.getAttribLocation(P2,"t");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(lt);gl.vertexAttribPointer(lt,2,gl.FLOAT,false,20,12);
 app.panel=function(pw,ph,ww,wh){var c=document.createElement("canvas");c.width=pw;c.height=ph;var tex=gl.createTexture(),p={c:c,x:c.getContext("2d"),w:ww,h:wh,tex:tex};
  p.upd=function(){gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
  p.text=function(lines,bg){var x=p.x,W=c.width,H=c.height;x.clearRect(0,0,W,H);x.fillStyle=bg||"rgba(10,14,30,.78)";x.beginPath();x.roundRect?x.roundRect(0,0,W,H,H*.08):x.rect(0,0,W,H);x.fill();x.textAlign="center";x.textBaseline="middle";
   var n=lines.length,y=H/(n+1);lines.forEach(function(l,i){var s=typeof l==="string"?{t:l}:l;var fs=s.s||Math.round(H/(n+2));x.font="bold "+fs+"px system-ui,Arial";var mw=x.measureText(s.t).width;if(mw>W*.92){fs=Math.floor(fs*W*.92/mw);x.font="bold "+fs+"px system-ui,Arial"}x.fillStyle=s.c||"#fff";x.fillText(s.t,W/2,y*(i+1))});p.upd()};
  p.upd();return p};
 app.drawPanel=function(p,M,a){gl.useProgram(P2);gl.uniformMatrix4fv(U2.VP,false,app.VP);gl.uniformMatrix4fv(U2.M,false,M4.mul(M,M4.sc(p.w,p.h,1)));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.tex);gl.uniform1i(U2.T,0);gl.uniform1f(U2.A,a===undefined?1:a);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND)};
 /* zvuk */
 var ac=null;app.audio=function(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==="suspended")ac.resume()};
 app.beep=function(f,d,type,v){if(!ac)return;try{var os=ac.createOscillator(),g=ac.createGain();os.type=type||"sine";os.frequency.value=f;g.gain.value=v||.15;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(d||.1));os.connect(g);g.connect(ac.destination);os.start();os.stop(ac.currentTime+(d||.1)+.02)}catch(e){}};
 app.buzz=function(i,s,ms){try{var gp=app._src&&app._src[i]&&app._src[i].gamepad;if(!gp)return;if(gp.hapticActuators&&gp.hapticActuators[0])gp.hapticActuators[0].pulse(s||.5,ms||40);else if(gp.vibrationActuator)gp.vibrationActuator.playEffect("dual-rumble",{duration:ms||40,strongMagnitude:s||.5,weakMagnitude:s||.5})}catch(e){}};
 /* svijet <-> lokalno */
 function wp(l){var c=Math.cos(app.rig.yaw),s=Math.sin(app.rig.yaw);return [c*l[0]+s*l[2]+app.rig.x,l[1]+(app.rig.y||0),-s*l[0]+c*l[2]+app.rig.z]}
 function wd(l){var c=Math.cos(app.rig.yaw),s=Math.sin(app.rig.yaw);return [c*l[0]+s*l[2],l[1],-s*l[0]+c*l[2]]}
 function rigM(){return M4.mul(M4.tr(app.rig.x,app.rig.y||0,app.rig.z),M4.ry(app.rig.yaw))}
 function histVel(h,now){h.hist.push([now,h.pos[0],h.pos[1],h.pos[2]]);while(h.hist.length>2&&now-h.hist[0][0]>.1)h.hist.shift();var a=h.hist[0],b=h.hist[h.hist.length-1],dt=b[0]-a[0];h.vel=dt>.01?[(b[1]-a[1])/dt,(b[2]-a[2])/dt,(b[3]-a[3])/dt]:[0,0,0]}
 function curlUpd(h,dt){var k=Math.min(1,dt*18);h._ci=(h._ci||0)+((h.trig||0)-(h._ci||0))*k;h._cm=(h._cm||0)+((h.grip||0)-(h._cm||0))*k;h._ct=(h._ct||0)+((h.thumbT||0)-(h._ct||0))*k}
 /* 2-kosti IK: rame S, zglob W, duljine a (nadlaktica) i b (podlaktica), pole = smjer lakta */
 function armIK(S,W,a,b,pole){var D=[W[0]-S[0],W[1]-S[1],W[2]-S[2]],d=Math.hypot(D[0],D[1],D[2])||1e-4,u=[D[0]/d,D[1]/d,D[2]/d];
  if(d>=a+b-1e-4){var f=a/(a+b);return [S[0]+D[0]*f,S[1]+D[1]*f,S[2]+D[2]*f]}
  var dd=Math.max(d,Math.abs(a-b)+1e-3),cA=(a*a+dd*dd-b*b)/(2*a*dd),sA=Math.sqrt(Math.max(0,1-cA*cA));
  var pd=pole[0]*u[0]+pole[1]*u[1]+pole[2]*u[2],v=[pole[0]-u[0]*pd,pole[1]-u[1]*pd,pole[2]-u[2]*pd],vl=Math.hypot(v[0],v[1],v[2]);
  if(vl<1e-5){v=[0,-1,0];vl=1}v=[v[0]/vl,v[1]/vl,v[2]/vl];
  return [S[0]+a*(cA*u[0]+sA*v[0]),S[1]+a*(cA*u[1]+sA*v[1]),S[2]+a*(cA*u[2]+sA*v[2])]}
 function seg(mesh,A,B,col){var dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1e-3;app.draw(mesh,M4.mul(M4.face(A,[dx/L,dy/L,dz/L]),M4.sc(1,1,L)),col||[1,1,1])}
 app.armIK=armIK;app.drawSeg=seg;
 function edges(h,trig,grip){h.trig=trig;var d=trig>.5;h.trigPressed=d&&!h._t;h.trigReleased=!d&&h._t;h._t=d;h.trigDown=d;var g=grip>.5;h.gripPressed=g&&!h._g;h.gripReleased=!g&&h._g;h._g=g;h.gripDown=g}
 var snapCd=0,last=0,xr=null,ref=null,layer=null;
 /* ---------- APE fizika (gorila-stil): ruke se lijepe za povrsine, gravitacija, zamah baca tijelo ----------
    app.colliders = [{t:"box",min:[x,y,z],max:[x,y,z]} | {t:"cyl",x,z,r,y0,y1}]  (postavlja igra) */
 var AP={G:o.gravity||9.8,HR:.045,RB:.22,HREST:o.bodyH||.75,STEP:.25,JM:o.jumpMul||1.25,VMAX:o.maxSpeed||7.5,REL:.03,STRETCH:.55};
 var NB=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]],bodyHist=[],wasHold=false;
 function colQuery(P,pad){var cs=app.colliders,best=null;for(var i=0;i<cs.length;i++){var c=cs[i],r=null;if(c.off)continue;
   if(c.t==="box"){var x0=c.min[0]-pad,y0=c.min[1]-pad,z0=c.min[2]-pad,x1=c.max[0]+pad,y1=c.max[1]+pad,z1=c.max[2]+pad;
    if(P[0]>x0&&P[0]<x1&&P[1]>y0&&P[1]<y1&&P[2]>z0&&P[2]<z1){var d=[P[0]-x0,x1-P[0],P[1]-y0,y1-P[1],P[2]-z0,z1-P[2]],k=0;for(var j=1;j<6;j++)if(d[j]<d[k])k=j;
     var n=NB[k];r={c:c,S:[P[0]+n[0]*d[k],P[1]+n[1]*d[k],P[2]+n[2]*d[k]],n:n,pen:d[k]}}}
   else{var dx=P[0]-c.x,dz=P[2]-c.z,hd=Math.hypot(dx,dz),R=c.r+pad,cy0=c.y0-pad,cy1=c.y1+pad;
    if(hd<R&&P[1]>cy0&&P[1]<cy1){var dr=R-hd,dtp=cy1-P[1],dbt=P[1]-cy0;
     if(dr<=dtp&&dr<=dbt){var nx=hd>1e-5?dx/hd:1,nz=hd>1e-5?dz/hd:0;r={c:c,S:[c.x+nx*R,P[1],c.z+nz*R],n:[nx,0,nz],pen:dr}}
     else if(dtp<=dbt)r={c:c,S:[P[0],cy1,P[2]],n:[0,1,0],pen:dtp};else r={c:c,S:[P[0],cy0,P[2]],n:[0,-1,0],pen:dbt}}}
   if(r&&(!best||r.pen>best.pen))best=r}return best}
 /* sweep: segment P0->P1, vraca prvu povrsinu u koju je ruka USLA (ispravna strana i kod tankih zidova) */
 function sweepQuery(P0,P1,pad){var cs=app.colliders,best=null,bt=2,d=[P1[0]-P0[0],P1[1]-P0[1],P1[2]-P0[2]];
  for(var i=0;i<cs.length;i++){var c=cs[i];if(c.off)continue;var te=-1e9,tx=1e9,n=null,ok=true;
   if(c.t==="box"){for(var a=0;a<3&&ok;a++){var lo=c.min[a]-pad,hi=c.max[a]+pad;
     if(Math.abs(d[a])<1e-9){if(P0[a]<lo||P0[a]>hi)ok=false}
     else{var t1=(lo-P0[a])/d[a],t2=(hi-P0[a])/d[a],tn=Math.min(t1,t2),tf=Math.max(t1,t2);
      if(tn>te){te=tn;n=[0,0,0];n[a]=d[a]>0?-1:1}if(tf<tx)tx=tf}}}
   else{var px=P0[0]-c.x,pz=P0[2]-c.z,R=c.r+pad,A=d[0]*d[0]+d[2]*d[2],Bq=2*(px*d[0]+pz*d[2]),Cq=px*px+pz*pz-R*R,re=-1e9,rx=1e9;
    if(Cq<0){re=-1e9;if(A>1e-12)rx=(-Bq+Math.sqrt(Bq*Bq-4*A*Cq))/(2*A)}
    else if(A<1e-12)ok=false;else{var D=Bq*Bq-4*A*Cq;if(D<0)ok=false;else{var sq=Math.sqrt(D);re=(-Bq-sq)/(2*A);rx=(-Bq+sq)/(2*A)}}
    if(ok){var lo2=c.y0-pad,hi2=c.y1+pad,ye=-1e9,yx=1e9,yn=null;
     if(Math.abs(d[1])<1e-9){if(P0[1]<lo2||P0[1]>hi2)ok=false}else{var u1=(lo2-P0[1])/d[1],u2=(hi2-P0[1])/d[1];ye=Math.min(u1,u2);yx=Math.max(u1,u2);yn=[0,d[1]>0?-1:1,0]}
     if(ok){te=Math.max(re,ye);tx=Math.min(rx,yx);if(re>=ye){var ex_=P0[0]+d[0]*re-c.x,ez_=P0[2]+d[2]*re-c.z,el=Math.hypot(ex_,ez_)||1;n=[ex_/el,0,ez_/el]}else n=yn}}}
   if(ok&&n&&te<=tx&&te>=0&&te<=1&&te<bt){bt=te;best={c:c,S:[P0[0]+d[0]*te,P0[1]+d[1]*te,P0[2]+d[2]*te],n:n}}}
  return best}
 app.sweepQuery=sweepQuery;
 function cTop(c){return c.t==="box"?c.max[1]:c.y1}
 function cBot(c){return c.t==="box"?c.min[1]:c.y0}
 function inXZ(c,x,z){if(c.t==="box")return x>c.min[0]&&x<c.max[0]&&z>c.min[2]&&z<c.max[2];return Math.hypot(x-c.x,z-c.z)<c.r}
 /* gurni tocku (x,z) van zidova koji se preklapaju s visinom [ylo,yhi] */
 function pushXZ(x,z,ylo,yhi,r,vel){var cs=app.colliders;for(var it=0;it<2;it++)for(var i=0;i<cs.length;i++){var c=cs[i];if(c.off||cTop(c)<=ylo||cBot(c)>=yhi)continue;var nx=0,nz=0,hit=false;
   if(c.t==="box"){var qx=Math.max(c.min[0],Math.min(x,c.max[0])),qz=Math.max(c.min[2],Math.min(z,c.max[2])),dx=x-qx,dz=z-qz,d=Math.hypot(dx,dz);
    if(d<r){hit=true;if(d>1e-5){nx=dx/d;nz=dz/d;x=qx+nx*r;z=qz+nz*r}else{var e=[x-c.min[0],c.max[0]-x,z-c.min[2],c.max[2]-z],k=0;for(var j=1;j<4;j++)if(e[j]<e[k])k=j;
      if(k===0){nx=-1;x=c.min[0]-r}else if(k===1){nx=1;x=c.max[0]+r}else if(k===2){nz=-1;z=c.min[2]-r}else{nz=1;z=c.max[2]+r}}}}
   else{var dx2=x-c.x,dz2=z-c.z,d2=Math.hypot(dx2,dz2),R=c.r+r;if(d2<R){hit=true;nx=d2>1e-5?dx2/d2:1;nz=d2>1e-5?dz2/d2:0;x=c.x+nx*R;z=c.z+nz*R}}
   if(hit&&vel){var vn=vel[0]*nx+vel[2]*nz;if(vn<0){vel[0]-=vn*nx;vel[2]-=vn*nz}}}
  return [x,z]}
 app.pushXZ=pushXZ;app.colQuery=colQuery;
 function bodyResolve(hl){var hp=wp(hl),bot=hp[1]-AP.HREST,cs=app.colliders,sup=-1e9,grounded=false,i;
  for(i=0;i<cs.length;i++){var c=cs[i];if(c.off)continue;var tp=cTop(c);if(tp<=bot+AP.STEP&&tp>sup&&inXZ(c,hp[0],hp[2]))sup=tp}
  if(bot<sup){var up=sup-bot;app.rig.y+=up;hp[1]+=up;bot=sup;if(app.vel[1]<0)app.vel[1]=0;grounded=true}
  for(i=0;i<cs.length;i++){var c2=cs[i];if(c2.off)continue;var cb=cBot(c2);if(hp[1]<=cb&&hp[1]+AP.RB>cb&&inXZ(c2,hp[0],hp[2])){var dy=cb-AP.RB-hp[1];app.rig.y+=dy;hp[1]+=dy;if(app.vel[1]>0)app.vel[1]=0}}
  var q=pushXZ(hp[0],hp[2],bot+AP.STEP,hp[1],AP.RB,app.vel);app.rig.x+=q[0]-hp[0];app.rig.z+=q[1]-hp[2];
  return grounded}
 function apeStep(dt,now,hl){var cx=0,cy=0,cz=0,nc=0,C=[null,null];
  app.hands.forEach(function(h,i){if(!h.ok){h._anc=null;h.touching=false;return}
   var Hu=wp(h.lpos);
   if(h._anc&&h._anc.c){var ac_=h._anc.c;if(ac_.off){h._anc=null;h._freeT=now}
    else if(ac_.t==="box"){var mv=h._anc.m;for(var q3=0;q3<3;q3++){h._anc.S[q3]+=ac_.max[q3]-mv[q3];mv[q3]=ac_.max[q3]}}}
   if(h._anc){var A=h._anc.S,n=h._anc.n,ex=A[0]-Hu[0],ey=A[1]-Hu[1],ez=A[2]-Hu[2],pen=ex*n[0]+ey*n[1]+ez*n[2];
    if(pen<-AP.REL||Math.hypot(ex,ey,ez)>AP.STRETCH){h._anc=null;h._freeT=now}else C[i]=[ex,ey,ez]}
   if(!h._anc){var q=(h._prevW&&sweepQuery(h._prevW,Hu,AP.HR))||colQuery(Hu,AP.HR);if(q){h._anc={S:q.S,n:q.n,c:q.c,m:q.c.t==="box"?q.c.max.slice():null};C[i]=[q.S[0]-Hu[0],q.S[1]-Hu[1],q.S[2]-Hu[2]];
     if(!h.touching&&now-(h._freeT||0)>.15){app.buzz(i,.3,18);if(o.onTouch)o.onTouch(i,q,h)}}}});
  /* ruka koja bi vukla tijelo dolje dok ga druga dize gore se pusta (penjanje rukom preko ruke) */
  if(C[0]&&C[1]){var up0=C[0][1]>.004,up1=C[1][1]>.004,dn0=C[0][1]<-.004,dn1=C[1][1]<-.004;
   if(up0&&dn1){app.hands[1]._anc=null;app.hands[1]._freeT=now;C[1]=null}else if(up1&&dn0){app.hands[0]._anc=null;app.hands[0]._freeT=now;C[0]=null}}
  for(var ci=0;ci<2;ci++){if(C[ci]){cx+=C[ci][0];cy+=C[ci][1];cz+=C[ci][2];nc++}app.hands[ci].touching=!!app.hands[ci]._anc&&app.hands[ci].ok}
  var hold=nc>0;
  if(hold){app.rig.x+=cx/nc;app.rig.y+=cy/nc;app.rig.z+=cz/nc;bodyHist.push([now,app.rig.x,app.rig.y,app.rig.z]);while(bodyHist.length>2&&now-bodyHist[0][0]>.1)bodyHist.shift();
   var a=bodyHist[0],b=bodyHist[bodyHist.length-1],tt=b[0]-a[0];if(tt>.015)app.vel=[(b[1]-a[1])/tt,(b[2]-a[2])/tt,(b[3]-a[3])/tt]}
  else{if(wasHold){var v=app.vel,m=AP.JM;v=[v[0]*m,v[1]*m,v[2]*m];var sp=Math.hypot(v[0],v[1],v[2]);if(sp>AP.VMAX){var f=AP.VMAX/sp;v=[v[0]*f,v[1]*f,v[2]*f]}app.vel=v}
   bodyHist.length=0;app.vel[1]-=AP.G*dt;var ad=Math.pow(o.airDrag||.85,dt);app.vel[0]*=ad;app.vel[2]*=ad;
   app.rig.x+=app.vel[0]*dt;app.rig.y+=app.vel[1]*dt;app.rig.z+=app.vel[2]*dt}
  wasHold=hold;app.holding=hold;
  var gr=bodyResolve(hl);app.grounded=gr;app.hands.forEach(function(h){h._prevW=h.ok?wp(h.lpos):null});
  if(gr&&!hold){var gf=Math.pow(.02,dt);app.vel[0]*=gf;app.vel[2]*=gf}
  if(app.rig.y<-25){if(o.onFall)o.onFall();else{app.rig.x=0;app.rig.y=0;app.rig.z=0}app.vel=[0,0,0]}}
 app.releaseHands=function(){app.hands.forEach(function(h){h._anc=null;h._prevW=null});bodyHist.length=0;wasHold=false};
 /* postavi GLAVU na tocku (radi i kad igrac u sobi ne stoji u sredini) */
 app.placeHead=function(x,y,z){app.releaseHands();var hp=app.head.pos;app.rig.x+=x-hp[0];app.rig.z+=z-hp[2];if(app.inVR)app.rig.y+=y-hp[1];app.head.pos=[x,app.inVR?y:hp[1],z];app.vel=[0,0,0]};
 app.teleport=function(x,y,z){app.releaseHands();app.rig.x=x;if(y!==undefined&&y!==null)app.rig.y=y;app.rig.z=z;app.vel=[0,0,0]};
 function beginView(V,Pm,eyeW){app.VP=M4.mul(Pm,V);app.eye=eyeW;gl.useProgram(P1);gl.uniform3fv(U1.Eye,eyeW);gl.uniform3fv(U1.Sky,sky);gl.uniform2fv(U1.Fog,fog);gl.uniform1f(U1.Amb,o.amb||0)}
 function frameCommon(dt){app.t+=dt;if(o.update)o.update(dt,app)}
 function drawHands(){if(!app.handMesh){var b=app.mesh();b.box(0,0,.03,.045,.045,.14,[.2,.2,.24]).box(0,.04,.06,.03,.03,.03,[.9,.2,.2]);app.handMesh=b.build();
   /* majmunska sapa u WebXR grip prostoru: -Y = naprijed (preko zglobova), -Z = prema palcu, dlan desne ruke gleda -X, lijeve +X */
   var pm=app.mesh();pm.sphere(0,-.005,0,.06,[.37,.28,.22],7).box(0,.075,0,.052,.075,.056,[.33,.25,.2]);app.palmMesh=pm.build();
   var fm=app.mesh();fm.box(0,-.036,0,.026,.072,.026,[.32,.245,.2]).sphere(0,-.072,0,.015,[.28,.21,.17],5);app.fingerMesh=fm.build();
   var tm=app.mesh();tm.box(0,-.027,0,.028,.054,.028,[.32,.245,.2]).sphere(0,-.054,0,.016,[.28,.21,.17],5);app.thumbMesh=tm.build();
   var ua=app.mesh();ua.box(0,0,-.5,.115,.115,1,[.33,.25,.2]);app.uArmMesh=ua.build();
   var fa=app.mesh();fa.box(0,0,-.5,.095,.095,1,[.36,.27,.21]);app.fArmMesh=fa.build();
   var jm=app.mesh();jm.sphere(0,0,0,.063,[.34,.26,.2],6);app.jointMesh=jm.build();
   var l=app.mesh();l.box(0,0,-.5,.006,.006,1,[1,.2,.2]);app.laserMesh=l.build();var d=app.mesh();d.sphere(0,0,0,1,[1,1,1],6);app.dotMesh=d.build();app._fz=[-.032,0,.032]}
  app.hands.forEach(function(h,i){if(!h.ok)return;
   if(o.paw){var sg=i===1?-1:1;
    app.draw(app.palmMesh,M4.mul(h.M,M4.sc(.62,1,1)),[1,1,1]);
    /* kaziprst = trigger, srednji = grip (donji trigger), palac = A / X */
    app.draw(app.fingerMesh,M4.mul(h.M,M4.mul(M4.tr(0,-.05,-.019),M4.rz(sg*(.12+(h._ci||0)*1.55)))),[1,1,1]);
    app.draw(app.fingerMesh,M4.mul(h.M,M4.mul(M4.tr(0,-.05,.021),M4.rz(sg*(.12+(h._cm||0)*1.55)))),[1,1,1]);
    app.draw(app.thumbMesh,M4.mul(h.M,M4.mul(M4.tr(sg*.012,-.012,-.05),M4.rx(.42-(h._ct||0)*1.3))),[1,1,1]);
    if(o.arms&&app.inVR){var hd=app.head.dir,yw=Math.atan2(-hd[0],-hd[2]),cy=Math.cos(yw),sy=Math.sin(yw),side=i===1?1:-1,r=[cy,0,-sy],bk=[sy,0,cy],hp=app.head.pos,ka=o.armScale||1;
     var S=[hp[0]+r[0]*side*.17+bk[0]*.07,hp[1]-.22,hp[2]+r[2]*side*.17+bk[2]*.07],M=h.M,W=[M[12]+M[4]*.1,M[13]+M[5]*.1,M[14]+M[6]*.1];
     var E=armIK(S,W,.3*ka,.3*ka,[r[0]*side*.9+bk[0]*.4,-.5,r[2]*side*.9+bk[2]*.4]);
     seg(app.uArmMesh,S,E);seg(app.fArmMesh,E,W);app.draw(app.jointMesh,M4.tr(E[0],E[1],E[2]),[1,1,1])}
   }else{app.draw(app.handMesh,h.M,i?[.5,.8,1]:[1,.7,.5])}
   if(o.laser&&!app.inVR){var L0=app.laserLen!==undefined?app.laserLen[i]:8;L0=Math.min(L0,12);app.draw(app.dotMesh,M4.mul(M4.tr(h.rpos[0]+h.dir[0]*L0,h.rpos[1]+h.dir[1]*L0,h.rpos[2]+h.dir[2]*L0),M4.sc(Math.max(.012,.006*L0))),[1,.3,.3],1)}else if(o.laser){var L=app.laserLen!==undefined?app.laserLen[i]:6;app.draw(app.laserMesh,M4.mul(M4.face(h.rpos,h.dir),M4.sc(1,1,L)),[1,1,1],1)}})}
 app.drawHands=drawHands;
 function renderScene(){gl.clearColor(sky[0],sky[1],sky[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);if(o.render)o.render(app);if(o.hands!==false)drawHands()}
 /* ---------- XR ---------- */
 function xrFrame(t,frame){var s=frame.session;s.requestAnimationFrame(xrFrame);var now=t/1000,dt=Math.min(.05,Math.max(.001,now-last));last=now;
  var pose=frame.getViewerPose(ref);if(!pose)return;
  var hm=pose.transform.matrix,hl=[hm[12],hm[13],hm[14]],fl=[-hm[8],-hm[9],-hm[10]];
  app.head.pos=wp(hl);app.head.dir=wd(fl);
  app._src=[];var stickL=[0,0],stickR=[0,0];
  app.hands.forEach(function(h){h.ok=false});
  for(var k=0;k<s.inputSources.length;k++){var src=s.inputSources[k],idx=src.handedness==="left"?0:src.handedness==="right"?1:-1;if(idx<0||!src.gamepad||!src.targetRaySpace)continue;
   var rp=frame.getPose(src.targetRaySpace,ref);if(!rp)continue;var gpz=src.gripSpace?frame.getPose(src.gripSpace,ref):null,gm=(gpz||rp).transform.matrix,rm=rp.transform.matrix,h=app.hands[idx];
   /* duge ruke (opcija armScale): ruke se produze od tocke ispod glave (ramena) */
   if(o.armScale&&o.armScale!==1){var kS=o.armScale,pv=[hl[0],hl[1]-.15,hl[2]];var ext=function(m){var c=new Float32Array(m);c[12]=pv[0]+(m[12]-pv[0])*kS;c[13]=pv[1]+(m[13]-pv[1])*kS;c[14]=pv[2]+(m[14]-pv[2])*kS;return c};gm=ext(gm);rm=ext(rm)}
   app._src[idx]=src;h.ok=true;var gpd=src.gamepad,B=gpd.buttons,ax=gpd.axes;
   h.pos=wp([gm[12],gm[13],gm[14]]);h.rpos=wp([rm[12],rm[13],rm[14]]);h.dir=wd([-rm[8],-rm[9],-rm[10]]);h.M=M4.mul(rigM(),gm);h.lpos=[gm[12],gm[13],gm[14]];h._gm=gm;h._rl=[rm[12],rm[13],rm[14]];
   edges(h,B[0]?B[0].value:0,B[1]?B[1].value:0);h.a=!!(B[4]&&B[4].pressed);h.b=!!(B[5]&&B[5].pressed);h.grip=B[1]?B[1].value:0;var tch=(B[3]&&B[3].touched)||(B[4]&&B[4].touched)||(B[5]&&B[5].touched);h.thumbT=h.a?1:(tch?.55:0);curlUpd(h,dt);
   var sx=ax.length>=4?ax[2]:(ax[0]||0),sy=ax.length>=4?ax[3]:(ax[1]||0);h.stick=[sx,sy];histVel(h,now)}
  /* kretanje */
  if(o.ape&&app.inVR){
   apeStep(dt,now,hl);
   /* snap turn desnim stickom (oko glave); pusti ruke da se ne trgnu */
   var srA=app.hands[1].ok?app.hands[1].stick:[0,0];snapCd-=dt;if(Math.abs(srA[0])>.7&&snapCd<=0){snapCd=.3;app.releaseHands();var bA=wp(hl);app.rig.yaw+=(srA[0]>0?-1:1)*Math.PI/6;var aA=wp(hl);app.rig.x+=bA[0]-aA[0];app.rig.z+=bA[2]-aA[2]}
   app.head.pos=wp(hl);
   app.hands.forEach(function(h){if(h.ok){var g=h._gm;h.pos=wp([g[12],g[13],g[14]]);h.M=M4.mul(rigM(),g);h.rpos=wp(h._rl)}});
  }else if((o.armSwing||o.gorilla)&&app.inVR){
   app._mom=app._mom||[0,0];var anyHeld=false;
   app.hands.forEach(function(h){
    if(!h.ok){if(h._swingGrip){app._mom=[h._lastV[0],h._lastV[1]]}h._swingGrip=false;return}
    /* gorilla: kontakt kad je ruka blizu poda (bez grip gumba); inace drzi grip */
    var held=o.gorilla?(h.lpos[1]<(o.reach||.6)||h.gripDown):h.gripDown;
    if(held&&!h._swingGrip){h._swingGrip=true;h._swingRl=wd(h.lpos)}
    else if(held&&h._swingGrip){var rl=wd(h.lpos),dx=rl[0]-h._swingRl[0],dz=rl[2]-h._swingRl[2];app.rig.x-=dx;app.rig.z-=dz;h._swingRl=rl;
     h._lastV=[-dx/dt,-dz/dt];anyHeld=true}
    else{if(h._swingGrip)app._mom=[h._lastV[0],h._lastV[1]];h._swingGrip=false}});
   /* nakon pustanja ostaje inercija (klizanje) koje polako usporava */
   if(!anyHeld){var fr=Math.pow(.15,dt);app.rig.x+=app._mom[0]*dt;app.rig.z+=app._mom[1]*dt;app._mom[0]*=fr;app._mom[1]*=fr}
   var bd=o.bounds||30,rr=Math.hypot(app.rig.x,app.rig.z);if(rr>bd){app.rig.x*=bd/rr;app.rig.z*=bd/rr}
   /* snap turn s desnim stickom i dalje radi */
   var sr0=app.hands[1].ok?app.hands[1].stick:[0,0];snapCd-=dt;if(Math.abs(sr0[0])>.7&&snapCd<=0){snapCd=.3;var before0=wp(hl);app.rig.yaw+=(sr0[0]>0?-1:1)*Math.PI/6;var after0=wp(hl);app.rig.x+=before0[0]-after0[0];app.rig.z+=before0[2]-after0[2]}
  }else if(o.move!==false){var sl=app.hands[0].ok?app.hands[0].stick:[0,0],sr=app.hands[1].ok?app.hands[1].stick:[0,0];
   if(Math.hypot(sl[0],sl[1])>.15){var fw=app.head.dir,fl2=Math.hypot(fw[0],fw[2])||1,fx=fw[0]/fl2,fz=fw[2]/fl2,rx=-fz,rz=fx,sp=(o.speed||2.4)*dt;app.rig.x+=(fx*-sl[1]+rx*sl[0])*sp;app.rig.z+=(fz*-sl[1]+rz*sl[0])*sp}
   snapCd-=dt;if(Math.abs(sr[0])>.7&&snapCd<=0){snapCd=.3;var before=wp(hl);app.rig.yaw+=(sr[0]>0?-1:1)*Math.PI/6;var after=wp(hl);app.rig.x+=before[0]-after[0];app.rig.z+=before[2]-after[2]}
   var bd=o.bounds||12,rr=Math.hypot(app.rig.x,app.rig.z);if(rr>bd){app.rig.x*=bd/rr;app.rig.z*=bd/rr}}
  frameCommon(dt);
  gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clearColor(sky[0],sky[1],sky[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  var rinv=M4.mul(M4.ry(-app.rig.yaw),M4.tr(-app.rig.x,-(app.rig.y||0),-app.rig.z));
  pose.views.forEach(function(v){var vp=layer.getViewport(v);gl.viewport(vp.x,vp.y,vp.width,vp.height);var vm=v.transform.matrix;beginView(M4.mul(v.transform.inverse.matrix,rinv),v.projectionMatrix,wp([vm[12],vm[13],vm[14]]));gl.enable(gl.DEPTH_TEST);if(o.render)o.render(app);if(o.hands!==false)drawHands()})}
 /* ---------- ravni zaslon ---------- */
 var pl=false;
 function onKey(e,d){app.keys[e.code]=d;if(d&&e.code==="Space")e.preventDefault()}
 addEventListener("keydown",function(e){onKey(e,true)});addEventListener("keyup",function(e){onKey(e,false)});
 var mb=[false,false],mbPrev=[false,false];
 cv.addEventListener("mousedown",function(e){if(!app.running)return;app.audio();if(!pl&&cv.requestPointerLock&&!o.noLock)try{cv.requestPointerLock()}catch(x){}mb[e.button===2?1:0]=true});
 addEventListener("mouseup",function(e){mb[e.button===2?1:0]=false});cv.addEventListener("contextmenu",function(e){e.preventDefault()});
 document.addEventListener("pointerlockchange",function(){pl=document.pointerLockElement===cv});
 addEventListener("mousemove",function(e){if(pl||!o.noLock&&false){app.mouse.dx+=e.movementX;app.mouse.dy+=e.movementY}else if(o.noLock){var r=cv.getBoundingClientRect();app.mouse.px=(e.clientX-r.left)/r.width;app.mouse.py=(e.clientY-r.top)/r.height;app.mouse.dx+=e.movementX||0;app.mouse.dy+=e.movementY||0}});
 function flatFrame(t){if(xr)return;requestAnimationFrame(flatFrame);var now=t/1000,dt=Math.min(.05,Math.max(.001,now-last));last=now;
  var w=cv.clientWidth,hgt=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(hgt*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(hgt*dpr)}
  var f=app.flat;f.yaw-=app.mouse.dx*.0025;f.pitch=Math.max(-1.4,Math.min(1.4,f.pitch-app.mouse.dy*.0025));app.mouse.dx=app.mouse.dy=0;
  var K=app.keys,mv=[(K.KeyD?1:0)-(K.KeyA?1:0),(K.KeyS?1:0)-(K.KeyW?1:0)];
  var eyeH=o.flatEye||1.6;
  if(o.move!==false&&(mv[0]||mv[1])){var c=Math.cos(f.yaw),s=Math.sin(f.yaw),sp=(o.speed||2.4)*dt,fx=-s,fz=-c,rx=c,rz=-s;app.rig.x+=(rx*mv[0]-fx*mv[1])*sp;app.rig.z+=(rz*mv[0]-fz*mv[1])*sp;var bd=o.bounds||12,rr=Math.hypot(app.rig.x,app.rig.z);if(rr>bd){app.rig.x*=bd/rr;app.rig.z*=bd/rr}}
  if(o.ape){var qf=pushXZ(app.rig.x,app.rig.z,eyeH-AP.HREST+AP.STEP,eyeH,AP.RB,null);app.rig.x=qf[0];app.rig.z=qf[1]}
  app.rig.yaw=0;var eye=[app.rig.x,eyeH,app.rig.z],cp=Math.cos(f.pitch),fd=[-Math.sin(f.yaw)*cp,Math.sin(f.pitch),-Math.cos(f.yaw)*cp];
  app.head.pos=eye;app.head.dir=fd;
  var h=app.hands[0];h.ok=true;var hp=[eye[0]+fd[0]*.45+Math.cos(f.yaw)*.18,eye[1]+fd[1]*.45-.2,eye[2]+fd[2]*.45-Math.sin(f.yaw)*.18];
  h.pos=hp;h.rpos=eye.slice();h.dir=fd;h.M=M4.mul(M4.tr(hp[0],hp[1],hp[2]),M4.mul(M4.ry(f.yaw),M4.rx(f.pitch)));if(o.paw)h.M=M4.mul(h.M,M4.rx(Math.PI/2));
  edges(h,mb[0]?1:0,(mb[1]||K.Space)?1:0);h.grip=(mb[1]||K.Space)?1:0;h.thumbT=K.KeyQ?1:0;curlUpd(h,dt);histVel(h,now);app.hands[1].ok=false;
  frameCommon(dt);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
  var V=M4.mul(M4.rx(-f.pitch),M4.mul(M4.ry(-f.yaw),M4.tr(-eye[0],-eye[1],-eye[2])));beginView(V,M4.persp(1.15,cv.width/cv.height,.05,300),eye);renderScene()}
 app.flatFrame=function(){last=performance.now()/1000;requestAnimationFrame(flatFrame)};
 app.start=function(){app.running=true;app.audio();if(!xr){last=performance.now()/1000;requestAnimationFrame(flatFrame)}};
 app.enterVR=function(done){if(!navigator.xr)return;navigator.xr.requestSession("immersive-vr",{requiredFeatures:["local-floor"],optionalFeatures:["bounded-floor"]}).then(function(s){xr=s;app.inVR=true;app.running=true;app.audio();layer=new XRWebGLLayer(s,gl);s.updateRenderState({baseLayer:layer});
   s.addEventListener("end",function(){xr=null;app.inVR=false;app.hands.forEach(function(h){h.ok=false});app.rig.yaw=0;if(o.onEnd)o.onEnd();last=performance.now()/1000;requestAnimationFrame(flatFrame)});
   return s.requestReferenceSpace("local-floor")}).then(function(r){ref=r;last=performance.now()/1000;xr.requestAnimationFrame(xrFrame);if(done)done(true)}).catch(function(e){if(done)done(false,e)})};
 app.exitVR=function(){if(xr)xr.end()};
 app.supportsVR=function(cb){if(!navigator.xr||!navigator.xr.isSessionSupported){cb(false);return}navigator.xr.isSessionSupported("immersive-vr").then(cb,function(){cb(false)})};
 /* pomocni geometrijski testovi */
 app.rayHit=function(o_,d,c,r){var ox=c[0]-o_[0],oy=c[1]-o_[1],oz=c[2]-o_[2],t=ox*d[0]+oy*d[1]+oz*d[2];if(t<0)return -1;var px=o_[0]+d[0]*t-c[0],py=o_[1]+d[1]*t-c[1],pz=o_[2]+d[2]*t-c[2];return px*px+py*py+pz*pz<=r*r?t:-1};
 app.dist=function(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
 app.wp=wp;app.wd=wd;
 return app};

/* standardni pocetni zaslon: gumbi za VR / ekran */
VR.menu=function(app,o){var ov=document.getElementById("ov");if(!ov)return;var vrb=document.getElementById("vrb"),fb=document.getElementById("fb"),note=document.getElementById("vrnote");
 function begin(){ov.style.display="none";if(o&&o.onStart)o.onStart()}
 fb.onclick=function(){app.start();begin()};
 app.supportsVR(function(ok){if(ok){vrb.style.display="";vrb.onclick=function(){app.enterVR(function(good,e){if(good)begin();else if(note)note.textContent="VR nije uspio: "+(e&&e.message||e)})}}else if(note){note.textContent="VR nije dostupan u ovom pregledniku. Na Meta Quest 3S otvori ovu stranicu u Meta Quest pregledniku. Ovdje možeš isprobati na ekranu."}});
 var bk=document.getElementById("bk");if(bk)bk.onclick=function(){location.href="../../index.html#vr"}};
})();
