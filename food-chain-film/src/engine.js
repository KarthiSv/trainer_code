import * as THREE from 'three';
import {NOISE,GLOBALS,LIGHT} from './glsl.js';
const v3=(x=0,y=0,z=0)=>({value:new THREE.Vector3(x,y,z)}), f=(x=0)=>({value:x});
export const G={uTime:f(),uD:f(1),uFogW:f(),uFogA:f(),uWaterY:f(),uCaus:f(),uBroth:f(),uRim:f(),uShOn:f(1),uShBias:f(.004),uMicro:f(),uFlip:f(),uReflOn:f(),uRefl:{value:null},uRes:{value:new THREE.Vector2(1,1)},
 uT:v3(),uCam:v3(),uKeyCol:v3(),uTop:v3(),uMid:v3(),uBot:v3(),uWTop:v3(),uWBot:v3(),uAir:v3(),uSkyT:v3(),uSkyH:v3(),
 uKey:{value:new THREE.Vector4(0,1,0,0)},uShM:{value:new THREE.Matrix4()},uSh:{value:null},uJit:{value:new THREE.Vector4()}};
// Material factory. pre: shared declarations; vert: edits p,n; surf: edits alb,rough,f0,h,emi,alpha,trans,ao,wrap
export function mat(o={}){
 const vs=`${o.attr||''}
 varying vec3 vW,vN,vO,vP;varying vec2 vU;varying vec4 vC;
 ${GLOBALS}${NOISE}${o.pre||''}
 void main(){vec3 p=position,n=normal;vU=uv;vO=position;vC=vec4(1);
 #ifdef HAS_COL
 vC=aC;
 #endif
 mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
 #endif
 vec4 w;bool done=false;
 ${o.vert||''}
 if(!done)w=M*vec4(p,1.);
 vW=w.xyz;vP=vW*uD+uT;vN=mat3(M)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const attr=(o.col?'attribute vec4 aC;\n#define HAS_COL\n':'');
 const fs=`varying vec3 vW,vN,vO,vP;varying vec2 vU;varying vec4 vC;
 ${GLOBALS}${NOISE}${LIGHT}${o.pre||''}
 uniform mat4 modelMatrix;
 void main(){
 #ifdef DEPTHPASS
 gl_FragColor=vec4(1);
 #else
 vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);if(uFlip>.5&&vW.y<uWaterY-.0005)discard;if(gl_FrontFacing==(uFlip>.5))N=-N;
 ${o.dbl===false?'':''}
 vec3 alb=vec3(.6),emi=vec3(0);float rough=.6,f0=.04,h=0.,alpha=1.,trans=0.,ao=1.,wrap=0.,rim=1.,env1=1.,metal=0.;vec3 tcol=vec3(1);
 float nv=max(dot(N,V),0.);
 {${o.surf||''}}
 if(alpha<.004)discard;
 ${o.raw?'gl_FragColor=vec4(emi,alpha);':`
 ${o.bump?`{float sc=length(modelMatrix[0].xyz);float H=h*sc;vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);
 vec3 gr=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);N=normalize(abs(det)*N-gr);if(any(isnan(N)))N=normalize(vN);}`:''}
 nv=max(dot(N,V),.02);
 vec3 L=uKey.xyz-vW*uKey.w;float ld=length(L);L/=ld;float at=mix(1.,1./(ld*ld),uKey.w);
 float nl=dot(N,L);float sh=${o.noShadow?'1.':'shadowAt(vW,N)'};
 float dif=max((nl+wrap)/(1.+wrap),0.)*mix(1.,sh,step(0.,nl));
 vec3 K=uKeyCol*at;
 float und=smoothstep(0.,.02,uWaterY-vW.y);
 if(uCaus>0.)K*=1.+und*uCaus*(caustic(vP)-.55)*max(N.y+.35,0.);
 vec3 amb=mix(uMid,uTop,max(N.y,0.));amb=mix(amb,uBot,max(-N.y,0.));
 vec3 F0=mix(vec3(f0),alb,metal);
 vec3 c=alb*(1.-metal)*(K*dif+amb*ao);
 c+=alb*tcol*K*trans*(max(-nl,0.)*.8+pow(max(dot(-V,L),0.),3.)*1.2)*mix(.5,1.,sh);
 vec3 Hh=normalize(L+V);float a=rough*rough,nh=max(dot(N,Hh),0.);float dd=nh*nh*(a*a-1.)+1.;float D=a*a/(3.14159*dd*dd);
 float k=(rough+1.)*(rough+1.)/8.;float nlc=max(nl,0.);float Gg=1./((nv*(1.-k)+k)*(nlc*(1.-k)+k)*4.);
 vec3 Fr=F0+(1.-F0)*pow(1.-max(dot(Hh,V),0.),5.);
 c+=min(D*Gg*nlc,30.)*Fr*K*sh;
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 c+=Fe*envC(reflect(-V,N),rough)*ao*env1;
 c+=uRim*rim*pow(1.-nv,3.)*(uKeyCol*(1.-uKey.w)+uTop)*.5*(.35+.65*max(dot(-V,normalize(uKey.xyz))*.5+.5,0.))*mix(vec3(1),alb,.5);
 c+=emi;
 ${o.noFog?'':'c=fogIt(c,vW);'}
 gl_FragColor=vec4(c,alpha);`}
 #endif
 }`;
 const u=Object.assign({},G,o.uniforms||{});
 const base={uniforms:u,vertexShader:attr+vs,fragmentShader:fs,side:o.side??THREE.DoubleSide};
 const m=new THREE.ShaderMaterial({...base,transparent:!!o.transparent,depthWrite:o.depthWrite??!o.transparent,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending});
 m.uniforms=u;
 if(!o.transparent&&!o.noCast){const d=new THREE.ShaderMaterial({...base,defines:{DEPTHPASS:1}});d.uniforms=u;m.userData.depth=d;}
 return m;
}
const quadV=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Engine{
 constructor(canvas,W,H,N){
  this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  const r=this.r;r.setPixelRatio(1);r.setSize(W,H,false);r.autoClear=false;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.info.autoReset=false;
  this.W=W;this.H=H;this.N=N;this.scene=new THREE.Scene();this.scene.matrixWorldAutoUpdate=false;this.root=new THREE.Group();this.scene.add(this.root);
  this.cam=new THREE.PerspectiveCamera(45,W/H,.02,900);
  const dt=(w,h)=>{const t=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);return t;};
  const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
  this.main=rt(W,H,{depthTexture:dt(W,H)});this.acc=rt(W,H);
  this.sh=new THREE.WebGLRenderTarget(1536,1536,{depthTexture:dt(1536,1536)});this.sh.depthTexture.minFilter=this.sh.depthTexture.magFilter=THREE.NearestFilter;
  G.uSh.value=this.sh.depthTexture;
  this.rf=rt(W>>1,H>>1);G.uRes.value.set(W,H);this.cam2=new THREE.PerspectiveCamera();this.cam2.matrixAutoUpdate=false;this.cam2.matrixWorldAutoUpdate=false;this.bl=[];let w=W,h=H;for(let i=0;i<6;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);this.bl.push([rt(w,h),rt(w,h)]);}
  this.shO=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);this.shP=new THREE.PerspectiveCamera(110,1,.08,4);
  this.qs=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs.add(this.q);
  const q=(fs,u,x={})=>new THREE.ShaderMaterial({vertexShader:quadV,fragmentShader:NOISE+fs,uniforms:u,depthTest:false,depthWrite:false,...x});
  this.mComp=q(`varying vec2 vU;uniform sampler2D tC,tD;uniform vec2 px;uniform vec4 P;uniform float uAO,uFoc,uAp,uK;uniform vec4 J;uniform mat4 IP;
  float lin(vec2 u){float z=texture2D(tD,u).r*2.-1.;return P.y/(z+P.x);} 
  vec3 pos(vec2 u){float d=lin(u);return vec3((u*2.-1.)*P.zw*d,-d);}
  void main(){float d=lin(vU);float coc=clamp(abs(d-uFoc)/max(d,.01)*uAp*uK,0.,26.);vec3 c=vec3(0);
  for(int i=0;i<5;i++){float a=J.x*6.283+float(i)*2.4;float r=sqrt(float(i)/5.)*coc;vec3 s=texture2D(tC,vU+vec2(cos(a),sin(a))*r*px).rgb;c+=min(s,vec3(14.));}c/=5.;
  if(any(isnan(c))||any(isinf(c)))c=vec3(0);
  if(uAO>0.&&d<60.){vec3 p=pos(vU);vec3 n=normalize(cross(dFdx(p),dFdy(p)));float o=0.;float R=.075*min(d,3.);
   for(int i=0;i<7;i++){float a=(J.y+h21(gl_FragCoord.xy+J.zw*91.))*6.283+float(i)*2.4;float r=R*sqrt((float(i)+.6)/7.);vec2 u=vU+vec2(cos(a),sin(a))*r/d/P.zw*.5;vec3 v=pos(u)-p;float l=length(v)+1e-5;
    o+=max(dot(v/l,n)-.12,0.)*smoothstep(R*2.2,R*.4,l);}
   c*=1.-uAO*min(o/7.*2.1,.85);}
  gl_FragColor=vec4(c/J.w,1.);}`,{tC:{value:this.main.texture},tD:{value:this.main.depthTexture},px:{value:new THREE.Vector2(1/W,1/H)},P:{value:new THREE.Vector4()},J:{value:new THREE.Vector4()},uAO:f(),uFoc:f(1),uAp:f(),uK:f()},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation});
  this.mDown=q(`varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 s=texture2D(t,vU+vec2(x,y)*px).rgb;c+=min(s,vec3(12.))*(x==0?2.:1.)*(y==0?2.:1.)/16.;}
  float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th*.5,th*1.8,l):1.;gl_FragColor=vec4(c,1);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:f()});
  this.mUp=q(`varying vec2 vU;uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(b,vU+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(t,vU).rgb+c*.85,1);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
  this.mFin=q(`varying vec2 vU;uniform sampler2D tA,tB;uniform float uSteam,uExp,uWet,uBloom,uT,uAsp,uVig,uSat;uniform vec3 uTintS,uTintH;
  vec3 aces(vec3 x){x*=.62;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
  void main(){vec2 u=vU;float wet=0.;
  if(uWet>0.){vec2 p=vec2(u.x*uAsp,u.y);vec2 o=vec2(0);for(int k=0;k<3;k++){float s=5.+float(k)*5.;vec2 q=p*vec2(s*1.6,s*.55)+vec2(float(k)*7.3,uT*(.5+.35*float(k)));vec2 i=floor(q),g=fract(q)-.5;vec2 r=h22(i+3.);g-=(r-.5)*vec2(.6,.5);float d=length(g*vec2(1.,.6+.5*r.x));float m=smoothstep(.3*r.y,.0,d);o+=g*m*.13;wet+=m;}
   float sheet=smoothstep(.0,.9,uWet)*(fbm2(p*vec2(9.,3.)+vec2(0.,uT*3.))-.47);u+=(o+vec2(sheet*.06,sheet*.028))*uWet;}
  vec2 q=vU-.5;float r2=dot(q*vec2(uAsp*1.4,1.),q*vec2(uAsp*1.4,1.));vec2 ca=q*r2*.006;
  vec3 c=vec3(texture2D(tA,u+ca).r,texture2D(tA,u).g,texture2D(tA,u-ca).b);c+=texture2D(tB,u).rgb*uBloom;
  if(uSteam>0.){vec2 p=vec2(u.x*uAsp,u.y)*1.5;float a1=fbm2(p*1.6+vec2(0.,-uT*1.3)),a2=fbm2(p*3.4+a1*1.8+vec2(uT*.3,-uT*2.1));float f=a1*.6+a2*.45;float k=smoothstep(1.02-uSteam*1.05,1.32-uSteam*1.05,f);c=mix(c,vec3(1.55,1.06,.66)*(.45+1.05*a2),k*.97);}
  c*=uExp*(1.-uVig*smoothstep(.05,.42,r2));c=aces(c);
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=mix(c*uTintS,c*uTintH,smoothstep(0.,.7,l));
  c=pow(max(c,0.),vec3(1./2.2));float g=h21(gl_FragCoord.xy+fract(uT*7.13)*619.)+h21(gl_FragCoord.xy*1.3+fract(uT*3.7)*311.)-1.;c+=g*.017*(1.-l*.6);gl_FragColor=vec4(c,1);}`,
  {uSteam:f(),tA:{value:this.acc.texture},tB:{value:this.bl[0][1].texture},uExp:f(1),uWet:f(),uBloom:f(.12),uT:f(),uAsp:f(W/H),uVig:f(.5),uSat:f(1),uTintS:v3(1,1,1),uTintH:v3(1,1,1)});
 }
 pass(m,t,clear){this.q.material=m;this.r.setRenderTarget(t);if(clear)this.r.clear();this.r.render(this.qs,this.qc);}
 // update(t) poses world and returns a state object
 frame(t,update,dt=1/24){
  const {r,N,cam}=this;r.setRenderTarget(this.acc);r.setClearColor(0,1);r.clear();let st;
  for(let i=0;i<N;i++){
   const g1=.5+i*.754877666,g2=.5+i*.569840291,h=x=>x-Math.floor(x);
   const tt=N>1?t+(i/N-.5)*dt*.5:t; st=update(tt);
   const a=i*2.39996,rad=N>1?Math.sqrt((i+.5)/N):0;
   G.uJit.value.set(h(i*.618+.1),h(i*.7548),h(i*.5698),N);
   // light jitter -> soft shadow
   const kx=st.keyDir.clone();const s1=new THREE.Vector3(1,0,0).cross(kx).normalize(),s2=kx.clone().cross(s1).normalize();
   if(st.lamp){kx.addScaledVector(s1,rad*Math.cos(a)*st.soft).addScaledVector(s2,rad*Math.sin(a)*st.soft);G.uKey.value.set(kx.x,kx.y,kx.z,1);}
   else{kx.normalize().addScaledVector(s1.normalize(),rad*Math.cos(a)*st.soft).addScaledVector(s2.normalize(),rad*Math.sin(a)*st.soft).normalize();G.uKey.value.set(kx.x,kx.y,kx.z,0);}
   this.root.updateMatrixWorld(true);
   const list=[];if(st.shadow)this.root.traverseVisible(o=>{if(o.isMesh&&o.material.userData.depth&&!o.userData.noCast)list.push(o);});
   G.uShOn.value=st.shadow?1:0;
   if(st.shadow){const c=st.lamp?this.shP:this.shO;
    if(st.lamp){c.position.copy(kx);c.up.set(0,0,1);c.lookAt(kx.x,kx.y-1,kx.z);c.near=st.shNear;c.far=st.shFar;G.uShBias.value=.004;}
    else{const e=st.shExt;c.left=c.bottom=-e;c.right=c.top=e;c.near=.1;c.far=e*8;c.position.copy(st.shC).addScaledVector(kx,e*4);c.up.set(0,1,.01);c.lookAt(st.shC);G.uShBias.value=.005;}
    c.updateProjectionMatrix();c.updateMatrixWorld(true);G.uShM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    const vis=[];this.scene.traverseVisible(o=>{if(o.isMesh)vis.push(o);});
    const keep=new Set(list);const hid=vis.filter(o=>!keep.has(o));const om=list.map(o=>o.material);hid.forEach(o=>o.layers.disable(0));list.forEach(o=>o.material=o.material.userData.depth);
    r.setRenderTarget(this.sh);r.clear();r.render(this.scene,c);
    list.forEach((o,j)=>o.material=om[j]);hid.forEach(o=>o.layers.enable(0));}
   // camera with lens + pixel jitter
   cam.fov=st.fov;cam.near=st.near||.03;cam.far=st.far||900;cam.position.copy(st.camPos);cam.up.copy(st.up);cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;cam.updateMatrix();cam.matrixWorld.copy(cam.matrix);cam.lookAt(st.look);cam.updateMatrix();cam.matrixWorld.copy(cam.matrix);cam.updateProjectionMatrix();
   const P=cam.projectionMatrix.elements,lx=rad*Math.cos(a)*st.ap,ly=rad*Math.sin(a)*st.ap;
   const rt=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
   cam.position.addScaledVector(rt,lx).addScaledVector(up,ly);
   cam.matrix.compose(cam.position,cam.quaternion,cam.scale);cam.matrixWorld.copy(cam.matrix);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
   const p0=P[0],p5=P[5];
   P[8]-=p0*lx/st.focus;P[9]-=p5*ly/st.focus;
   if(N>1){P[8]+=(h(g1)-.5)*2/this.W;P[9]+=(h(g2)-.5)*2/this.H;}
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   G.uCam.value.copy(cam.position);
   G.uReflOn.value=st.mirror?1:0;
   if(st.mirror){const c2=this.cam2,wy=G.uWaterY.value;const R=new THREE.Matrix4().set(1,0,0,0, 0,-1,0,2*wy, 0,0,1,0, 0,0,0,1);c2.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(R);c2.matrixWorld.copy(c2.matrixWorldInverse).invert();c2.projectionMatrix.copy(cam.projectionMatrix);c2.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    const hs=st.mirrorHide.filter(o=>o.visible);hs.forEach(o=>o.visible=false);G.uFlip.value=1;G.uRefl.value=null;r.setRenderTarget(this.rf);r.setClearColor(0,1);r.clear();r.render(this.scene,c2);G.uFlip.value=0;hs.forEach(o=>o.visible=true);G.uRefl.value=this.rf.texture;}
   r.setRenderTarget(this.main);r.setClearColor(0,1);r.clear();r.render(this.scene,cam);
   const u=this.mComp.uniforms;u.P.value.set(P[10],P[14],1/p0,1/p5);
   u.J.value.copy(G.uJit.value);u.uAO.value=st.ao;u.uFoc.value=st.focus;u.uAp.value=st.ap;u.uK.value=p5*this.H*.5*(N>1?1.1/Math.sqrt(N):.6)/st.focus;
   this.pass(this.mComp,this.acc,false);
  }
  let src=this.acc;this.bl.forEach(([a],i)=>{const u=this.mDown.uniforms;u.t.value=src.texture;u.px.value.set(1/src.width,1/src.height);u.th.value=i?0:st.bloomTh||.9;this.pass(this.mDown,a,true);src=a;});
  let b=this.bl[5][0];for(let i=4;i>=0;i--){const u=this.mUp.uniforms;u.t.value=this.bl[i][0].texture;u.b.value=b.texture;u.px.value.set(1/b.width,1/b.height);this.pass(this.mUp,this.bl[i][1],true);b=this.bl[i][1];}
  const u=this.mFin.uniforms;u.uExp.value=st.exp;u.uSteam.value=st.steam;u.uWet.value=st.wet;u.uT.value=t;u.uBloom.value=st.bloom;u.uSat.value=st.sat;u.uTintS.value.fromArray(st.tintS);u.uTintH.value.fromArray(st.tintH);u.uVig.value=st.vig;
  this.pass(this.mFin,null,true);return st;
 }
}
