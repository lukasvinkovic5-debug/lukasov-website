/* engine.js - mali WebGL2 motor za Kucu 3D: statična mreža, dinamički objekti, svjetla po sobama, TV tekstura */
"use strict";
var $=function(i){return document.getElementById(i)};
var E={};
(function(){
var cv=$("c"),gl=cv.getContext("webgl2",{antialias:true,powerPreference:"high-performance"});
E.cv=cv;E.gl=gl;if(!gl){document.body.innerHTML='<p style="padding:30px;color:#fff">Tvoj preglednik ne podržava WebGL2.</p>';return}
/* ---------- sobe ---------- */
var RECTS=[[0,3.2,3,7],[0,0,3,3.2],[3,0,4.4,2.4],[4.4,0,6.4,2.4],[6.4,0,9,2.4],[3,2.4,9,7],[3,7,6.4,9.8],[0,7,3,9.8]];
E.ROOMS=["Lukasova soba","Martinina soba","Ulaz","Kupaonica","Kuhinja","Dnevni boravak","Hodnik","Sestrina soba"];
E.roomAt=function(x,z){for(var i=0;i<RECTS.length;i++){var r=RECTS[i];if(x>=r[0]&&x<r[2]&&z>=r[1]&&z<r[3])return i}return -1};
/* ---------- builder ---------- */
var V=[],SOL=[];E.SOL=SOL;
function H(s){if(s.length===4)s="#"+s[1]+s[1]+s[2]+s[2]+s[3]+s[3];return[parseInt(s.substr(1,2),16)/255,parseInt(s.substr(3,2),16)/255,parseInt(s.substr(5,2),16)/255]}E.H=H;
var curRoom=null,OFFX=0,OFFZ=0;E.setOff=function(x,z){OFFX=x||0;OFFZ=z||0};
function pv(p,n,c,uv,m,room){
 var px=p[0]+OFFX,pz=p[2]+OFFZ;if(room===undefined){room=curRoom!==null?curRoom:E.roomAt(px+n[0]*.15,pz+n[2]*.15);if(room<0)room=E.roomAt(px+n[0]*.4,pz+n[2]*.4)}
 V.push(px,p[1],pz,n[0],n[1],n[2],c[0],c[1],c[2],uv[0],uv[1],m,room)}
function quad(a,b,c,d,n,col,m,uv){uv=uv||[0,0,1,0,1,1,0,1];
 pv(a,n,col,[uv[0],uv[1]],m);pv(b,n,col,[uv[2],uv[3]],m);pv(c,n,col,[uv[4],uv[5]],m);pv(a,n,col,[uv[0],uv[1]],m);pv(c,n,col,[uv[4],uv[5]],m);pv(d,n,col,[uv[6],uv[7]],m)}
E.quad=quad;
var Z8=[0,0,0,0,0,0,0,0];
function boxFaces(x0,y0,z0,x1,y1,z1,col,m,skip){
 var f=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],1],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],.82],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],.9],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],.9],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],1],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],.7]];
 for(var i=0;i<6;i++){if(skip&&skip.indexOf(i)>=0)continue;var q=f[i];quad(q[0],q[1],q[2],q[3],q[4],col,m,Z8)}}
/* box(x0,y0,z0,x1,y1,z1,boja,materijal,solid,roomOverride) */
E.box=function(x0,y0,z0,x1,y1,z1,col,m,solid,room){if(typeof col==="string")col=H(col);m=m||0;var old=curRoom;if(room!==undefined)curRoom=room;
 boxFaces(x0,y0,z0,x1,y1,z1,col,m);curRoom=old;if(solid!==false)SOL.push([x0+OFFX,y0,z0+OFFZ,x1+OFFX,y1,z1+OFFZ]);return SOL.length-1};
E.decal=function(p0,p1,p2,p3,n,reg,m,tint){var u=E.rg(reg);quad(p0,p1,p2,p3,n,tint||[1,1,1],m||2,[u[0],u[1],u[2],u[1],u[2],u[3],u[0],u[3]])};
E.sph=function(x,y,z,r,col,m,seg,fn){seg=seg||10;var lat=Math.max(4,Math.round(seg*.6));if(typeof col==="string")col=H(col);
 function pt(i,j){var th=i/lat*Math.PI,ph=j/seg*Math.PI*2,sx=Math.sin(th)*Math.cos(ph),cy=Math.cos(th),sz=Math.sin(th)*Math.sin(ph);return[[x+sx*r,y+cy*r,z+sz*r],[sx,cy,sz]]}
 for(var i=0;i<lat;i++)for(var j=0;j<seg;j++){var a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),cc=fn?fn(i,j,lat,seg):col;
  pv(a[0],a[1],cc,[0,0],m);pv(b[0],b[1],cc,[0,0],m);pv(c[0],c[1],cc,[0,0],m);pv(a[0],a[1],cc,[0,0],m);pv(c[0],c[1],cc,[0,0],m);pv(d[0],d[1],cc,[0,0],m)}};
E.cyl=function(x,y,z,r,h,col,m,seg,r2,solid){if(typeof col==="string")col=H(col);seg=seg||12;if(r2===undefined)r2=r;m=m||0;
 for(var j=0;j<seg;j++){var a0=j/seg*6.2832,a1=(j+1)/seg*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  pv([x+c0*r,y,z+s0*r],[c0,0,s0],col,[0,0],m);pv([x+c1*r,y,z+s1*r],[c1,0,s1],col,[0,0],m);pv([x+c1*r2,y+h,z+s1*r2],[c1,0,s1],col,[0,0],m);
  pv([x+c0*r,y,z+s0*r],[c0,0,s0],col,[0,0],m);pv([x+c1*r2,y+h,z+s1*r2],[c1,0,s1],col,[0,0],m);pv([x+c0*r2,y+h,z+s0*r2],[c0,0,s0],col,[0,0],m);
  pv([x,y+h,z],[0,1,0],col,[0,0],m);pv([x+c0*r2,y+h,z+s0*r2],[0,1,0],col,[0,0],m);pv([x+c1*r2,y+h,z+s1*r2],[0,1,0],col,[0,0],m)}
 if(solid)SOL.push([x-r+OFFX,y,z-r+OFFZ,x+r+OFFX,y+h,z+r+OFFZ])};
/* ---------- jedinične mreže za dinamične objekte ---------- */
var UM={};
E.initUnit=function(){
 var base=V.length/13,save=curRoom;curRoom=0;
 var W=[1,1,1];
 function mark(n){var s=V.length/13;return s}
 var s0=V.length/13;boxFaces(-.5,-.5,-.5,.5,.5,.5,W,0);UM.cube=[s0,V.length/13-s0];
 s0=V.length/13;
 (function(){var seg=14;for(var j=0;j<seg;j++){var a0=j/seg*6.2832,a1=(j+1)/seg*6.2832,c0=Math.cos(a0),s0_=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  pv([c0*.5,-.5,s0_*.5],[c0,0,s0_],W,[0,0],0);pv([c1*.5,-.5,s1*.5],[c1,0,s1],W,[0,0],0);pv([c1*.5,.5,s1*.5],[c1,0,s1],W,[0,0],0);
  pv([c0*.5,-.5,s0_*.5],[c0,0,s0_],W,[0,0],0);pv([c1*.5,.5,s1*.5],[c1,0,s1],W,[0,0],0);pv([c0*.5,.5,s0_*.5],[c0,0,s0_],W,[0,0],0);
  pv([0,.5,0],[0,1,0],W,[0,0],0);pv([c0*.5,.5,s0_*.5],[0,1,0],W,[0,0],0);pv([c1*.5,.5,s1*.5],[0,1,0],W,[0,0],0);
  pv([0,-.5,0],[0,-1,0],W,[0,0],0);pv([c1*.5,-.5,s1*.5],[0,-1,0],W,[0,0],0);pv([c0*.5,-.5,s0_*.5],[0,-1,0],W,[0,0],0)}})();
 UM.cyl=[s0,V.length/13-s0];
 s0=V.length/13;E.sph(0,0,0,.5,W,0,12);UM.sph=[s0,V.length/13-s0];
 curRoom=save;E.UM=UM};
/* ---------- atlas ---------- */
var AT=document.createElement("canvas");AT.width=AT.height=1024;var X=AT.getContext("2d");E.AT=AT;E.X=X;
var R={poster:[0,0,256,360],paper:[256,0,256,300],screen:[512,0,256,160],blinds:[768,0,256,256],jersey:[0,384,200,260],board:[256,384,300,210],note:[600,384,160,200],cur:[800,300,160,200],
 mirror:[0,660,220,300],magnets:[240,660,260,300],picture:[520,660,200,300],tile:[740,560,200,200],rug:[740,780,200,200]};E.R=R;
E.rg=function(n){var r=R[n];return[r[0]/1024,r[1]/1024,(r[0]+r[2])/1024,(r[1]+r[3])/1024]};
/* ---------- shader ---------- */
var NL=12;E.NL=NL;
var VS="#version 300 es\nlayout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 uv;layout(location=4)in float m;layout(location=5)in float rm;uniform mat4 vp,mo;uniform vec4 tint;out vec3 vP,vN,vC;out vec2 vU;out float vM,vR;void main(){vec4 w=mo*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(mo)*n);vC=c*tint.rgb;vU=uv;vM=m;vR=rm;gl_Position=vp*w;}";
var FS="#version 300 es\nprecision highp float;in vec3 vP,vN,vC;in vec2 vU;in float vM,vR;uniform sampler2D tx,tv;uniform vec3 lp["+NL+"],lc["+NL+"];uniform float lr["+NL+"];uniform float roomOv,emis,alpha,amb;out vec4 o;"+
"void main(){vec3 N=normalize(vN);vec3 col=vC;float mt=vM;"+
"if(mt>1.5&&mt<3.5)col*=texture(tx,vU).rgb;if(mt>3.5){o=vec4(texture(tv,vU).rgb,1.);return;}"+
"if(emis>.5||(mt>.5&&mt<1.5)||(mt>2.5&&mt<3.5)){o=vec4(col*(emis>.5?emis:1.),alpha);return;}"+
"float rm=roomOv>-2.5?roomOv:vR;vec3 li=mix(vec3(.2,.19,.17),vec3(.22,.23,.27),N.y*.5+.5)*amb;"+
"for(int i=0;i<"+NL+";i++){if(lc[i]==vec3(0.))continue;float lrm=lr[i];if(lrm>-.5&&abs(lrm-rm)>.5)continue;vec3 L=lp[i]-vP;float d2=dot(L,L);float df=max(dot(N,normalize(L)),0.);float k=1./(1.+.3*d2);li+=lc[i]*(df*.95+.15)*k*2.2;}"+
"vec3 r=col*li;r=r/(1.+r*.22);o=vec4(pow(r,vec3(.82)),alpha);}";
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
var pr,vao,vbuf,U={},tex,tvTex,tvCanvas,tvCtx,videoEl=null;
E.tvCanvas=tvCanvas=document.createElement("canvas");tvCanvas.width=320;tvCanvas.height=180;tvCtx=E.tvCtx=tvCanvas.getContext("2d");
E.finish=function(){
 vbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);E.NV=V.length/13;
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);
 [[0,3,0],[1,3,12],[2,3,24],[3,2,36],[4,1,44],[5,1,48]].forEach(function(a){gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,52,a[2])});
 tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,AT);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 tvTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tvTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tvCanvas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 ["vp","mo","tx","tv","tint","roomOv","emis","alpha","amb"].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
 U.lp=gl.getUniformLocation(pr,"lp[0]");U.lc=gl.getUniformLocation(pr,"lc[0]");U.lr=gl.getUniformLocation(pr,"lr[0]");
 gl.uniform1i(U.tx,0);gl.uniform1i(U.tv,1);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 E.lp=new Float32Array(NL*3);E.lc=new Float32Array(NL*3);E.lr=new Float32Array(NL).fill(-1)};
/* ---------- matrice ---------- */
function mmul(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}E.mmul=mmul;
E.persp=function(f,a,n,fa){var t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m};
E.view=function(e,yaw,pit){var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 var f=[sy*cp,sp,-cy*cp],x=[cy,0,sy],z=[-f[0],-f[1],-f[2]],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 var m=new Float32Array(16);m[0]=x[0];m[1]=y[0];m[2]=z[0];m[4]=x[1];m[5]=y[1];m[6]=z[1];m[8]=x[2];m[9]=y[2];m[10]=z[2];
 m[12]=-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]);m[13]=-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]);m[14]=-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]);m[15]=1;return m};
function ident(){var m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m}E.ident=ident;
/* model: pozicija, y-rotacija, mjerilo (sx,sy,sz) */
E.model=function(x,y,z,ry,sx,sy,sz,rx){var c=Math.cos(ry||0),s=Math.sin(ry||0),m=ident();sy=sy===undefined?sx:sy;sz=sz===undefined?sx:sz;
 if(rx){var cx=Math.cos(rx),sx2=Math.sin(rx);/* nagib oko x osi pa y osi */
  m[0]=c*sx;m[1]=0;m[2]=-s*sx;m[4]=s*sx2*sy;m[5]=cx*sy;m[6]=c*sx2*sy;m[8]=s*cx*sz;m[9]=-sx2*sz;m[10]=c*cx*sz}
 else{m[0]=c*sx;m[2]=-s*sx;m[5]=sy;m[8]=s*sz;m[10]=c*sz}
 m[12]=x;m[13]=y;m[14]=z;return m};
/* ---------- crtanje ---------- */
var camVP=null;
E.begin=function(eye,yaw,pit,fov,amb){var w=cv.width,h=cv.height;gl.viewport(0,0,w,h);gl.clearColor(.02,.03,.06,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 camVP=mmul(E.persp(fov||1.2,w/h,.04,40),E.view(eye,yaw,pit));gl.useProgram(pr);gl.bindVertexArray(vao);
 gl.uniformMatrix4fv(U.vp,false,camVP);gl.uniform3fv(U.lp,E.lp);gl.uniform3fv(U.lc,E.lc);gl.uniform1fv(U.lr,E.lr);gl.uniform1f(U.amb,amb===undefined?1:amb);
 gl.uniform4f(U.tint,1,1,1,1);gl.uniform1f(U.roomOv,-3);gl.uniform1f(U.emis,0);gl.uniform1f(U.alpha,1);
 /* TV tekstura */
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tvTex);if(E.tvDirty!==false)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tvCanvas);gl.activeTexture(gl.TEXTURE0)};
E.drawStatic=function(){gl.uniformMatrix4fv(U.mo,false,ident());gl.uniform1f(U.roomOv,-3);gl.drawArrays(gl.TRIANGLES,0,E.statEnd)};
/* dinamički: kind 'cube','cyl','sph'; model matrica, boja [r,g,b], alpha, emisija, soba (-3 = iz vrha) */
E.draw=function(kind,mo,col,alpha,emis,room){var u=UM[kind];gl.uniformMatrix4fv(U.mo,false,mo);gl.uniform4f(U.tint,col[0],col[1],col[2],1);gl.uniform1f(U.roomOv,room===undefined?0:room);gl.uniform1f(U.emis,emis||0);
 if(alpha!==undefined&&alpha<1){gl.enable(gl.BLEND);gl.uniform1f(U.alpha,alpha);gl.depthMask(false)}
 gl.drawArrays(gl.TRIANGLES,u[0],u[1]);
 if(alpha!==undefined&&alpha<1){gl.disable(gl.BLEND);gl.uniform1f(U.alpha,1);gl.depthMask(true)}if(emis)gl.uniform1f(U.emis,0)};
E.project=function(p){var m=camVP,x=p[0],y=p[1],z=p[2],cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<=.01)return null;return[(cx/cw*.5+.5)*cv.clientWidth,(1-(cy/cw*.5+.5))*cv.clientHeight]};
E.fit=function(){var d=Math.min(devicePixelRatio||1,E.touch?1.5:2),w=Math.floor(innerWidth*d),h=Math.floor(innerHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
E.setStatEnd=function(){E.statEnd=V.length/13};
E.markStatic=function(){E.statEnd=V.length/13};
E.setRoomForBuild=function(r){curRoom=r===undefined?null:r};
})();
