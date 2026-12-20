/* g3r.js - "G3R": malo napredniji WebGL2 3D motor (bez knjižnica).
   - zaglađeni modeli (kugle, valjci, kapsule), sjene (shadow map + PCF), hemisfersko svjetlo,
   - procedurno nebo, snijeg (neravan, svjetluca), prozori na zgradama, magla, tone mapping,
   - snježne pahulje i svjetleći sprite-ovi, automatska rezolucija za mobitele. */
(function(){
"use strict";
var gl,cv,P={},sh={fbo:null,tex:null,size:0,on:true},W=1,H=1,scale=1,fovY=1,tanH=.5,camE=[0,0,0],tch=false;
var snowBuf=null,snowN=0,sprBuf=null,glowBuf=null,glowN=0,perfAcc=0,perfN=0,perfT=0,lastScaleT=0;
/* ---------- matrice (column-major) ---------- */
function ident(){var m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m}
function mul(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function persp(fov,asp,n,f){var t=1/Math.tan(fov/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m}
function ortho(l,r,b,t,n,f){var m=ident();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m}
function nrm(v){var l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function lookAt(e,t,up){var z=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nrm(cross(up,z)),y=cross(z,x),m=new Float32Array(16);
 m[0]=x[0];m[1]=y[0];m[2]=z[0];m[4]=x[1];m[5]=y[1];m[6]=z[1];m[8]=x[2];m[9]=y[2];m[10]=z[2];m[12]=-dot(x,e);m[13]=-dot(y,e);m[14]=-dot(z,e);m[15]=1;return m}
function trans(x,y,z){var m=ident();m[12]=x;m[13]=y;m[14]=z;return m}
function scl(x,y,z){var m=ident();m[0]=x;m[5]=y;m[10]=z;return m}
function rotY(a){var c=Math.cos(a),s=Math.sin(a),m=ident();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rotX(a){var c=Math.cos(a),s=Math.sin(a),m=ident();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function rotZ(a){var c=Math.cos(a),s=Math.sin(a),m=ident();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m}
/* xf(x,y,z, ry, rx, rz, sx,sy,sz): T * Ry * Rx * Rz * S */
function xf(x,y,z,ry,rx,rz,sx,sy,sz){var m=trans(x,y,z);if(ry)m=mul(m,rotY(ry));if(rx)m=mul(m,rotX(rx));if(rz)m=mul(m,rotZ(rz));if(sx!==undefined)m=mul(m,scl(sx,sy===undefined?sx:sy,sz===undefined?sx:sz));return m}
/* ---------- builder ---------- */
function builder(){
 var V=[],self={};
 function pv(p,n,c,m){V.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}
 function tri(a,b,c,n,col,m){pv(a,n,col,m);pv(b,n,col,m);pv(c,n,col,m)}
 function quad(a,b,c,d,n,col,m){tri(a,b,c,n,col,m);tri(a,c,d,n,col,m)}
 self.tri=tri;self.quad=quad;
 self.box=function(x,y,z,w,h,d,col,m){m=m||0;var x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col,m);
  quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col,m);
  quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col,m);
  quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col,m);
  quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],col,m);
  quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],col,m);return self};
 self.plane=function(x,y,z,w,d,col,m){quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[0,1,0],col,m||0);return self};
 self.ell=function(x,y,z,rx,ry,rz,col,m,seg){m=m||0;var lon=seg||12,lat=Math.max(4,Math.round(lon*.6)),i,j;
  function pt(i,j){var th=i/lat*Math.PI,ph=j/lon*Math.PI*2,sx=Math.sin(th)*Math.cos(ph),cy=Math.cos(th),sz=Math.sin(th)*Math.sin(ph);
   return {p:[x+sx*rx,y+cy*ry,z+sz*rz],n:nrm([sx/rx,cy/ry,sz/rz])}}
  for(i=0;i<lat;i++)for(j=0;j<lon;j++){var a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
   pv(a.p,a.n,col,m);pv(b.p,b.n,col,m);pv(c.p,c.n,col,m);pv(a.p,a.n,col,m);pv(c.p,c.n,col,m);pv(d.p,d.n,col,m)}return self};
 self.sphere=function(x,y,z,r,col,m,seg){return self.ell(x,y,z,r,r,r,col,m,seg)};
 self.cyl=function(x,y,z,r,h,col,m,seg,r2,rot){m=m||0;seg=seg||12;if(r2===undefined)r2=r;rot=rot||0;
  for(var j=0;j<seg;j++){var a0=rot+j/seg*Math.PI*2,a1=rot+(j+1)/seg*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),sl=(r-r2)/h;
   var n0=nrm([c0,sl,s0]),n1=nrm([c1,sl,s1]);
   pv([x+c0*r,y,z+s0*r],n0,col,m);pv([x+c1*r,y,z+s1*r],n1,col,m);pv([x+c1*r2,y+h,z+s1*r2],n1,col,m);
   pv([x+c0*r,y,z+s0*r],n0,col,m);pv([x+c1*r2,y+h,z+s1*r2],n1,col,m);pv([x+c0*r2,y+h,z+s0*r2],n0,col,m);
   if(r>0)tri([x,y,z],[x+c1*r,y,z+s1*r],[x+c0*r,y,z+s0*r],[0,-1,0],col,m);
   if(r2>0)tri([x,y+h,z],[x+c0*r2,y+h,z+s0*r2],[x+c1*r2,y+h,z+s1*r2],[0,1,0],col,m)}return self};
 /* dvovodni krov, sljeme uzduž osi x (w=duljina po x, d=širina po z), h=visina */
 self.roof=function(x,y,z,w,h,d,col,m){m=m||0;var x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,yt=y+h,zm=z,
  nF=nrm([0,d/2,h]),nB=nrm([0,d/2,-h]);
  quad([x0,y,z1],[x1,y,z1],[x1,yt,zm],[x0,yt,zm],nF,col,m);
  quad([x1,y,z0],[x0,y,z0],[x0,yt,zm],[x1,yt,zm],nB,col,m);
  tri([x0,y,z1],[x0,yt,zm],[x0,y,z0],[-1,0,0],col,m);tri([x1,y,z0],[x1,yt,zm],[x1,y,z1],[1,0,0],col,m);return self};
 self.roofZ=function(x,y,z,w,h,d,col,m){m=m||0;var x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,yt=y+h,nR=nrm([h,w/2,0]),nL=nrm([-h,w/2,0]);
  quad([x1,y,z0],[x1,y,z1],[x,yt,z1],[x,yt,z0],nR,col,m);quad([x0,y,z1],[x0,y,z0],[x,yt,z0],[x,yt,z1],nL,col,m);
  tri([x0,y,z1],[x1,y,z1],[x,yt,z1],[0,0,1],col,m);tri([x1,y,z0],[x0,y,z0],[x,yt,z0],[0,0,-1],col,m);return self};
 self.build=function(){var buf=gl.createBuffer(),vao=gl.createVertexArray(),f=new Float32Array(V);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
  var S=40;gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,S,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,S,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,S,24);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,S,36);
  gl.bindVertexArray(null);return {vao:vao,n:f.length/10,buf:buf}};
 return self}
/* ---------- shaderi ---------- */
var VS="#version 300 es\nlayout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in float aM;\n"+
"uniform mat4 uVP,uM,uLS;out vec3 vW,vN,vC;out float vMat;out vec4 vL;\n"+
"void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vC=aC;vMat=aM;vL=uLS*w;gl_Position=uVP*w;}";
var FS="#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n"+
"in vec3 vW,vN,vC;in float vMat;in vec4 vL;\n"+
"uniform vec3 uCam,uSun,uSunC,uSkyA,uGndA,uFog,uTint,uTint2;uniform float uFogD,uTime,uCover,uExp,uShOn,uLampOn;uniform vec2 uShT;uniform sampler2DShadow uSh;uniform vec4 uLamp[12];uniform int uNL;uniform float uAlpha;\n"+
"out vec4 o;\n"+
"float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n"+
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n"+
"float fbm(vec2 p){return vn(p)*.55+vn(p*2.13)*.3+vn(p*4.7)*.15;}\n"+
"float shadow(vec3 n){if(uShOn<.5)return 1.;vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<.001||p.x>.999||p.y<.001||p.y>.999||p.z>1.)return 1.;\n"+
" float b=.0007+.0022*(1.-max(dot(n,uSun),0.));float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(float(i),float(j))*uShT,p.z-b));s/=9.;\n"+
" float e=min(min(p.x,1.-p.x),min(p.y,1.-p.y));return mix(1.,s,smoothstep(0.,.06,e));}\n"+
"void main(){\n"+
" vec3 N=normalize(vN);int m=int(vMat+.5);vec3 c=vC*vC;vec3 V=normalize(uCam-vW);float em=0.,spec=0.,gl=0.;vec3 glow=vec3(0.);\n"+
" if(m==6)c*=uTint*uTint;else if(m==7)c*=uTint2*uTint2;\n"+
" if(m==1){vec2 q=vW.xz;float e=.06,h0=fbm(q*1.1),hx=fbm((q+vec2(e,0.))*1.1),hz=fbm((q+vec2(0.,e))*1.1);\n"+
"  float up=step(.6,N.y);N=normalize(N+vec3(-(hx-h0),0.,-(hz-h0))*(10.*up+1.5*(1.-up)));c*=.93+.12*fbm(q*.35);spec=1.;\n"+
"  float g=pow(h21(floor(vW.xz*60.)+floor(vW.y*60.)),26.);gl=g*step(.5,N.y);}\n"+
" if(m==0||m==5||m==8||m==9||m==6||m==7||m==3){float nn=N.y+(vn(vW.xz*2.5+vW.y)-.5)*.35;float su=smoothstep(.5,.85,nn);if(m==6||m==7)su*=.4;if(m==3)su*=.9;c=mix(c,vec3(.72,.78,.9),su*uCover);spec=su*uCover;}\n"+
" if(m==5){float g=vn(vec2(vW.y*14.+vW.x*2.,vW.z*3.+vW.x*2.));c*=.82+.3*g;}\n"+
" if(m==8){c*=.8+.4*vn(vW.xz*4.+vW.y*3.);}\n"+
" if(m==3&&abs(N.y)<.35){float u=abs(N.x)>abs(N.z)?vW.z:vW.x;vec2 cell=vec2(u/2.5,vW.y/3.3);vec2 id=floor(cell),f=fract(cell);\n"+
"  float win=step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.82)*step(1.,vW.y);\n"+
"  if(win>.5){float lit=step(.38,h21(id+floor(u*.001)));float cross_=step(.47,f.x)*step(f.x,.53)+step(.5,f.y)*step(f.y,.55);\n"+
"   vec3 glass=mix(vec3(.05,.07,.14),vec3(1.,.62,.26)*(.8+.4*h21(id+3.)),lit);glass+=uSkyA*.25*(1.-lit);c=mix(glass,vec3(.18,.12,.09),clamp(cross_,0.,1.)*.9);em=lit*(1.-clamp(cross_,0.,1.));glow=vec3(1.,.55,.2)*em*1.6;spec=0.;}\n"+
"  else if(f.y>.26&&f.y<.31&&f.x>.12&&f.x<.88&&vW.y>1.){c=vec3(.78,.84,.95);}\n"+
"  float cor=smoothstep(.0,.35,vW.y);c*=.7+.3*cor;}\n"+
" float sh=shadow(N);float nl=max(dot(N,uSun),0.);vec3 amb=mix(uGndA,uSkyA,N.y*.5+.5);\n"+
" vec3 lamp=vec3(0.);for(int i=0;i<12;i++){if(i>=uNL)break;vec3 d=uLamp[i].xyz-vW;float L=length(d);float at=clamp(1.-L/uLamp[i].w,0.,1.);at*=at;lamp+=vec3(1.,.68,.34)*at*max(dot(N,d/L)*.7+.3,0.)*uLampOn;}\n"+
" vec3 col=c*(uSunC*nl*sh+amb+lamp*1.4)+c*pow(1.-max(dot(N,V),0.),3.)*uSkyA*.45;\n"+
" if(spec>0.){vec3 Hh=normalize(uSun+V);col+=uSunC*sh*pow(max(dot(N,Hh),0.),30.)*.1*spec;col+=gl*uSunC*sh*1.6;}\n"+
" if(m==4){vec3 Hh=normalize(uSun+V);col+=uSunC*sh*pow(max(dot(N,Hh),0.),70.)*.9+uSkyA*pow(1.-max(dot(N,V),0.),3.)*.8;}\n"+
" if(m==2)col=c*2.6;col+=glow;\n"+
" float d=length(uCam-vW);float fg=1.-exp(-d*d*uFogD*uFogD);fg*=1.-.35*clamp(vW.y/30.,0.,1.);col=mix(col,uFog,clamp(fg,0.,1.));\n"+
" col*=uExp;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(1./2.2));o=vec4(col,uAlpha);}";
var DVS="#version 300 es\nlayout(location=0) in vec3 aP;uniform mat4 uLS,uM;void main(){gl_Position=uLS*uM*vec4(aP,1.);}";
var DFS="#version 300 es\nprecision mediump float;void main(){}";
var SVS="#version 300 es\nout vec2 vU;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vU=p*2.-1.;gl_Position=vec4(vU,.9999,1.);}";
var SFS="#version 300 es\nprecision highp float;in vec2 vU;uniform vec3 uF,uR,uU,uSun,uZen,uHor,uSunC;uniform float uT,uAsp,uTan;out vec4 o;\n"+
"float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n"+
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n"+
"void main(){vec3 d=normalize(uF+uR*vU.x*uAsp*uTan+uU*vU.y*uTan);float h=clamp(d.y,0.,1.);\n"+
" vec3 col=mix(uHor,uZen,pow(h,.55));float sd=max(dot(d,uSun),0.);col+=uSunC*(pow(sd,900.)*3.+pow(sd,16.)*.35+pow(sd,3.)*.12);\n"+
" if(d.y>.02){vec2 q=d.xz/(d.y+.15)*1.6+vec2(uT*.01,0.);float cl=vn(q)*.55+vn(q*2.3)*.3+vn(q*5.1)*.15;cl=smoothstep(.5,.85,cl)*smoothstep(.02,.25,d.y);col=mix(col,mix(uHor*1.15,vec3(1.),.5)*(.7+.5*pow(sd,2.)),cl*.55);}\n"+
" if(d.y<0.)col=mix(uHor,uHor*.8,clamp(-d.y*4.,0.,1.));\n"+
" col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}";
var PVS="#version 300 es\nlayout(location=0) in vec3 aP;layout(location=1) in vec4 aS;uniform mat4 uVP;uniform float uPx;out vec4 vC;\n"+
"void main(){gl_Position=uVP*vec4(aP,1.);vC=vec4(aS.yzw,1.);gl_PointSize=clamp(aS.x*uPx/gl_Position.w,1.,180.);}";
/* aS = (size, r,g,b); alfa iz uniforma */
var PFS="#version 300 es\nprecision mediump float;in vec4 vC;uniform float uA,uAdd;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r);o=vec4(uAdd>.5?vC.rgb*a*uA:vC.rgb,a*uA);}";
var NVS="#version 300 es\nlayout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec3 uCam;uniform float uT,uBox,uPx;out float vA;\n"+
"void main(){vec3 p=aP*uBox;p.y-=uT*(1.1+aP.x*.9);p.x+=sin(uT*.6+aP.z*25.)*.7+uT*.5;p.z+=cos(uT*.5+aP.x*19.)*.6;vec3 b=uCam-vec3(uBox*.5);p=b+mod(p-b,uBox);\n"+
" gl_Position=uVP*vec4(p,1.);gl_PointSize=clamp((.035+aP.y*.03)*uPx/gl_Position.w,1.5,14.);vA=.85*smoothstep(uBox*.5,uBox*.3,length(p-uCam));}";
var NFS="#version 300 es\nprecision mediump float;in float vA;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.3,r)*vA;o=vec4(vec3(.95,.97,1.)*a,a);}";
function mkProg(vs,fs){var p=gl.createProgram();function sh1(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)+"\n"+s.slice(0,60));return o}
 gl.attachShader(p,sh1(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh1(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));p._u={};return p}
function U(p,n){var u=p._u;if(u[n]===undefined)u[n]=gl.getUniformLocation(p,n);return u[n]}
/* ---------- init ---------- */
function init(canvas,opts){opts=opts||{};cv=canvas;tch="ontouchstart"in window||navigator.maxTouchPoints>0;
 gl=cv.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:!!opts.keep});
 if(!gl)throw new Error("WebGL2 nije podržan");
 P.lit=mkProg(VS,FS);P.depth=mkProg(DVS,DFS);P.sky=mkProg(SVS,SFS);P.spr=mkProg(PVS,PFS);P.snow=mkProg(NVS,NFS);
 sh.size=opts.shadowSize||(tch?1024:2048);sh.on=opts.shadow!==false;
 sh.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sh.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,sh.size,sh.size);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 sh.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sh.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sh.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 var st=gl.checkFramebufferStatus(gl.FRAMEBUFFER);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(st!==gl.FRAMEBUFFER_COMPLETE)sh.on=false;
 /* snijeg */
 snowN=opts.flakes||(tch?900:2200);var a=new Float32Array(snowN*3);for(var i=0;i<a.length;i++)a[i]=Math.random();
 snowBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,snowBuf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
 snowVao=gl.createVertexArray();gl.bindVertexArray(snowVao);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.bindVertexArray(null);
 sprBuf=gl.createBuffer();sprVao=gl.createVertexArray();gl.bindVertexArray(sprVao);gl.bindBuffer(gl.ARRAY_BUFFER,sprBuf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
 glowBuf=gl.createBuffer();glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,glowBuf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
 scale=opts.scale||(tch?.8:1);resize();addEventListener("resize",resize);return gl}
var snowVao,sprVao,glowVao;
function resize(){var d=Math.min(devicePixelRatio||1,tch?1.5:2)*scale;W=Math.max(2,Math.floor(cv.clientWidth*d));H=Math.max(2,Math.floor(cv.clientHeight*d));cv.width=W;cv.height=H}
function setScale(s){scale=Math.max(.45,Math.min(1,s));resize()}
function glows(list){/* [x,y,z,size,r,g,b] */var a=new Float32Array(list.length*7);for(var i=0;i<list.length;i++)for(var k=0;k<7;k++)a[i*7+k]=list[i][k];glowN=list.length;gl.bindBuffer(gl.ARRAY_BUFFER,glowBuf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW)}
/* ---------- crtanje ---------- */
var cur=null,curTint=[1,1,1],curTint2=[1,1,1];
function drawMesh(prog,mesh,model,t1,t2,alpha){gl.uniformMatrix4fv(U(prog,"uM"),false,model||IDENT);
 if(prog===P.lit){var a=t1||curTint,b=t2||curTint2;gl.uniform3f(U(prog,"uTint"),a[0],a[1],a[2]);gl.uniform3f(U(prog,"uTint2"),b[0],b[1],b[2]);gl.uniform1f(U(prog,"uAlpha"),alpha===undefined?1:alpha);if(alpha!==undefined&&alpha<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
 gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.n)}
var IDENT=ident();
/* c: {eye,target,fov,time,sun,sunC,skyA,gndA,zen,hor,fog,fogD,cover,exposure,lamps,lampOn,shadowCenter,shadowSize, sprites:Float32Array,nSprites} */
function render(c,drawFn){
 var t0=performance.now();var asp=W/H;fovY=c.fov||1;tanH=Math.tan(fovY/2);camE=c.eye;
 var up=[0,1,0],view=lookAt(c.eye,c.target,up),proj=persp(fovY,asp,.15,c.far||420),vp=mul(proj,view);
 var sun=nrm(c.sun),ctr=c.shadowCenter||[0,0,0],S=c.shadowSize||64,lv=lookAt([ctr[0]+sun[0]*140,ctr[1]+sun[1]*140,ctr[2]+sun[2]*140],ctr,up),ls=mul(ortho(-S,S,-S,S,10,300),lv);
 /* sjene */
 var useSh=sh.on&&c.shadows!==false;
 if(useSh){gl.bindFramebuffer(gl.FRAMEBUFFER,sh.fbo);gl.viewport(0,0,sh.size,sh.size);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,4);gl.disable(gl.CULL_FACE);
  gl.useProgram(P.depth);gl.uniformMatrix4fv(U(P.depth,"uLS"),false,ls);
  drawFn(function(mesh,model,t1,t2,noShadow,alpha){if(noShadow)return;drawMesh(P.depth,mesh,model)},true);
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.viewport(0,0,W,H);gl.clearColor(.5,.6,.8,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);
 /* nebo */
 var f=nrm([c.target[0]-c.eye[0],c.target[1]-c.eye[1],c.target[2]-c.eye[2]]),r=nrm(cross(f,up)),u=cross(r,f);
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(P.sky);gl.bindVertexArray(null);
 gl.uniform3fv(U(P.sky,"uF"),f);gl.uniform3fv(U(P.sky,"uR"),r);gl.uniform3fv(U(P.sky,"uU"),u);gl.uniform3fv(U(P.sky,"uSun"),sun);gl.uniform3fv(U(P.sky,"uZen"),c.zen);gl.uniform3fv(U(P.sky,"uHor"),c.hor);gl.uniform3fv(U(P.sky,"uSunC"),c.sunC);
 gl.uniform1f(U(P.sky,"uT"),c.time||0);gl.uniform1f(U(P.sky,"uAsp"),asp);gl.uniform1f(U(P.sky,"uTan"),tanH);gl.drawArrays(gl.TRIANGLES,0,3);
 /* scena */
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 gl.useProgram(P.lit);var L=P.lit;gl.uniformMatrix4fv(U(L,"uVP"),false,vp);gl.uniformMatrix4fv(U(L,"uLS"),false,ls);
 gl.uniform3fv(U(L,"uCam"),c.eye);gl.uniform3fv(U(L,"uSun"),sun);gl.uniform3fv(U(L,"uSunC"),c.sunC);gl.uniform3fv(U(L,"uSkyA"),c.skyA);gl.uniform3fv(U(L,"uGndA"),c.gndA);gl.uniform3fv(U(L,"uFog"),c.fogC||c.hor);
 gl.uniform1f(U(L,"uFogD"),c.fogD||.012);gl.uniform1f(U(L,"uTime"),c.time||0);gl.uniform1f(U(L,"uCover"),c.cover===undefined?1:c.cover);gl.uniform1f(U(L,"uExp"),c.exposure||1);gl.uniform1f(U(L,"uShOn"),useSh?1:0);
 gl.uniform2f(U(L,"uShT"),1/sh.size,1/sh.size);gl.uniform1f(U(L,"uLampOn"),c.lampOn===undefined?1:c.lampOn);
 var lp=c.lamps||[],arr=new Float32Array(48);for(var i=0;i<Math.min(12,lp.length);i++){arr[i*4]=lp[i][0];arr[i*4+1]=lp[i][1];arr[i*4+2]=lp[i][2];arr[i*4+3]=lp[i][3]}
 gl.uniform4fv(U(L,"uLamp[0]"),arr);gl.uniform1i(U(L,"uNL"),Math.min(12,lp.length));
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sh.tex);gl.uniform1i(U(L,"uSh"),0);
 curTint=[1,1,1];curTint2=[1,1,1];
 drawFn(function(mesh,model,t1,t2,noShadow,alpha){drawMesh(L,mesh,model,t1,t2,alpha)},false);
 /* sprite-ovi: sjaj (aditivno) i čestice */
 var px=H/(2*tanH);gl.depthMask(false);gl.enable(gl.BLEND);
 gl.useProgram(P.spr);gl.uniformMatrix4fv(U(P.spr,"uVP"),false,vp);gl.uniform1f(U(P.spr,"uPx"),px);
 if(glowN){gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(U(P.spr,"uA"),c.glowA===undefined?.55:c.glowA);gl.uniform1f(U(P.spr,"uAdd"),1);gl.bindVertexArray(glowVao);gl.drawArrays(gl.POINTS,0,glowN)}
 if(c.sprites&&c.nSprites){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(U(P.spr,"uA"),1);gl.uniform1f(U(P.spr,"uAdd"),0);gl.bindVertexArray(sprVao);gl.bindBuffer(gl.ARRAY_BUFFER,sprBuf);gl.bufferData(gl.ARRAY_BUFFER,c.sprites,gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,c.nSprites)}
 if(c.snow!==false){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P.snow);gl.uniformMatrix4fv(U(P.snow,"uVP"),false,vp);gl.uniform3fv(U(P.snow,"uCam"),c.eye);gl.uniform1f(U(P.snow,"uT"),c.time||0);gl.uniform1f(U(P.snow,"uBox"),34);gl.uniform1f(U(P.snow,"uPx"),px);gl.bindVertexArray(snowVao);gl.drawArrays(gl.POINTS,0,snowN)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
 /* projekcija točke na ekran (za oznake) */
 G.vp=vp;
 /* automatska rezolucija */
 var ms=performance.now()-t0;perfAcc+=ms;perfN++;
}
/* automatska kvaliteta: poziva se jednom po okviru sa stvarnim dt (ms) */
function autoScale(dtMs){perfT+=dtMs;perfAcc+=0;perfN++;if(perfT>1600){var avg=perfT/perfN;perfT=0;perfN=0;if(avg>26&&scale>.5)setScale(scale*.85);else if(avg<15&&scale<(tch?.9:1))setScale(Math.min(tch?.9:1,scale*1.1))}}
function project(x,y,z){var m=G.vp;if(!m)return null;var cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<=.05)return null;return [(cx/cw*.5+.5)*100,(1-(cy/cw*.5+.5))*100,cw]}
var G=window.G3R={init:init,builder:builder,render:render,xf:xf,mul:mul,trans:trans,scl:scl,rotX:rotX,rotY:rotY,rotZ:rotZ,ident:ident,glows:glows,setScale:setScale,autoScale:autoScale,project:project,
 scale:function(){return scale},gl:function(){return gl},size:function(){return [W,H]},touch:function(){return tch},vp:null};
})();
