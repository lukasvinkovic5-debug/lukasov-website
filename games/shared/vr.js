/* VR.js - mala WebXR/WebGL2 biblioteka za Lukasove VR igre (Meta Quest preglednik + ekran/miš kao rezerva) */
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
var FS="#version 300 es\nprecision mediump float;in vec3 vc,vn,vw;uniform vec3 uEye,uTint,uSky;uniform vec2 uFog;uniform float uEm;out vec4 o;"+
"highp float hsh(highp vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}"+
"highp float vns(highp vec3 x){highp vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z);}"+
"void main(){vec3 n=normalize(vn);float d=max(dot(n,normalize(vec3(.4,1.,.3))),0.)*.6+.4*(n.y*.5+.5);"+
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
 var U1={VP:gl.getUniformLocation(P1,"uVP"),M:gl.getUniformLocation(P1,"uM"),Eye:gl.getUniformLocation(P1,"uEye"),Tint:gl.getUniformLocation(P1,"uTint"),Sky:gl.getUniformLocation(P1,"uSky"),Fog:gl.getUniformLocation(P1,"uFog"),Em:gl.getUniformLocation(P1,"uEm")};
 var U2={VP:gl.getUniformLocation(P2,"uVP"),M:gl.getUniformLocation(P2,"uM"),T:gl.getUniformLocation(P2,"uT"),A:gl.getUniformLocation(P2,"uA")};
 var sky=o.sky||[.5,.75,.95],fog=o.fog||[25,80];
 var app={gl:gl,cv:cv,VP:M4.id(),eye:[0,1.6,0],M4:M4,inVR:false,t:0,rig:{x:o.start?o.start[0]:0,z:o.start?o.start[1]:0,yaw:0},hands:[],mouse:{dx:0,dy:0},keys:{},head:{pos:[0,1.6,0],dir:[0,0,-1]},flat:{yaw:0,pitch:0},opts:o};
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
 function wp(l){var c=Math.cos(app.rig.yaw),s=Math.sin(app.rig.yaw);return [c*l[0]+s*l[2]+app.rig.x,l[1],-s*l[0]+c*l[2]+app.rig.z]}
 function wd(l){var c=Math.cos(app.rig.yaw),s=Math.sin(app.rig.yaw);return [c*l[0]+s*l[2],l[1],-s*l[0]+c*l[2]]}
 function rigM(){return M4.mul(M4.tr(app.rig.x,0,app.rig.z),M4.ry(app.rig.yaw))}
 function histVel(h,now){h.hist.push([now,h.pos[0],h.pos[1],h.pos[2]]);while(h.hist.length>2&&now-h.hist[0][0]>.1)h.hist.shift();var a=h.hist[0],b=h.hist[h.hist.length-1],dt=b[0]-a[0];h.vel=dt>.01?[(b[1]-a[1])/dt,(b[2]-a[2])/dt,(b[3]-a[3])/dt]:[0,0,0]}
 function edges(h,trig,grip){h.trig=trig;var d=trig>.5;h.trigPressed=d&&!h._t;h.trigReleased=!d&&h._t;h._t=d;h.trigDown=d;var g=grip>.5;h.gripPressed=g&&!h._g;h.gripReleased=!g&&h._g;h._g=g;h.gripDown=g}
 var snapCd=0,last=0,xr=null,ref=null,layer=null;
 function beginView(V,Pm,eyeW){app.VP=M4.mul(Pm,V);app.eye=eyeW;gl.useProgram(P1);gl.uniform3fv(U1.Eye,eyeW);gl.uniform3fv(U1.Sky,sky);gl.uniform2fv(U1.Fog,fog)}
 function frameCommon(dt){app.t+=dt;if(o.update)o.update(dt,app)}
 function drawHands(){if(!app.handMesh){var b=app.mesh();b.box(0,0,.03,.045,.045,.14,[.2,.2,.24]).box(0,.04,.06,.03,.03,.03,[.9,.2,.2]);app.handMesh=b.build();
   var pm=app.mesh();pm.sphere(0,0,.015,.058,[.34,.26,.21],6);app.palmMesh=pm.build();
   var fm=app.mesh();fm.box(0,0,.032,.019,.019,.064,[.3,.23,.19]).sphere(0,0,.064,.011,[.3,.23,.19],5);app.fingerMesh=fm.build();
   var l=app.mesh();l.box(0,0,-.5,.006,.006,1,[1,.2,.2]);app.laserMesh=l.build();var d=app.mesh();d.sphere(0,0,0,1,[1,1,1],6);app.dotMesh=d.build();app._fx=[-.034,0,.034]}
  app.hands.forEach(function(h,i){if(!h.ok)return;
   if(o.paw){var curl=Math.min(1,Math.max(h.trig||0,h.a?1:0));var ang=.15+curl*1.45;
    app.draw(app.palmMesh,h.M,[.34,.26,.21]);
    for(var k=0;k<3;k++){var fM=M4.mul(h.M,M4.mul(M4.tr(app._fx[k],-.004,.062),M4.rx(ang)));app.draw(app.fingerMesh,fM,[.31,.24,.2])}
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
   app._src[idx]=src;h.ok=true;var gpd=src.gamepad,B=gpd.buttons,ax=gpd.axes;
   h.pos=wp([gm[12],gm[13],gm[14]]);h.rpos=wp([rm[12],rm[13],rm[14]]);h.dir=wd([-rm[8],-rm[9],-rm[10]]);h.M=M4.mul(rigM(),gm);h.lpos=[gm[12],gm[13],gm[14]];
   edges(h,B[0]?B[0].value:0,B[1]?B[1].value:0);h.a=!!(B[4]&&B[4].pressed);h.b=!!(B[5]&&B[5].pressed);
   var sx=ax.length>=4?ax[2]:(ax[0]||0),sy=ax.length>=4?ax[3]:(ax[1]||0);h.stick=[sx,sy];histVel(h,now)}
  /* kretanje */
  if((o.armSwing||o.gorilla)&&app.inVR){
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
  var rinv=M4.mul(M4.ry(-app.rig.yaw),M4.tr(-app.rig.x,0,-app.rig.z));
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
  if(o.move!==false&&(mv[0]||mv[1])){var c=Math.cos(f.yaw),s=Math.sin(f.yaw),sp=(o.speed||2.4)*dt,fx=-s,fz=-c,rx=c,rz=-s;app.rig.x+=(rx*mv[0]-fx*mv[1])*sp;app.rig.z+=(rz*mv[0]-fz*mv[1])*sp;var bd=o.bounds||12,rr=Math.hypot(app.rig.x,app.rig.z);if(rr>bd){app.rig.x*=bd/rr;app.rig.z*=bd/rr}}
  app.rig.yaw=0;var eyeH=1.6,eye=[app.rig.x,eyeH,app.rig.z],cp=Math.cos(f.pitch),fd=[-Math.sin(f.yaw)*cp,Math.sin(f.pitch),-Math.cos(f.yaw)*cp];
  app.head.pos=eye;app.head.dir=fd;
  var h=app.hands[0];h.ok=true;var hp=[eye[0]+fd[0]*.45+Math.cos(f.yaw)*.18,eye[1]+fd[1]*.45-.2,eye[2]+fd[2]*.45-Math.sin(f.yaw)*.18];
  h.pos=hp;h.rpos=eye.slice();h.dir=fd;h.M=M4.mul(M4.tr(hp[0],hp[1],hp[2]),M4.mul(M4.ry(f.yaw),M4.rx(f.pitch)));
  edges(h,mb[0]?1:0,(mb[1]||K.Space)?1:0);histVel(h,now);app.hands[1].ok=false;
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
