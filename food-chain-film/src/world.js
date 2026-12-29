import * as THREE from 'three';
import {mat,G} from './engine.js';
import {V,clamp,lerp,ss,rng,curve,grid,tube,lathe,merge,tag,xf,sphere,smin,sdE,sdC,nets,inst,M4,mesh} from './geo.js';
import {fish} from './creatures.js';
import {bowlMat,bowlGeo,broccoliGeo,broccoliMat,dillGeo,person,handSpoon} from './table.js';
const u=x=>({value:x});
export function sky(){const m=mat({raw:true,noCast:true,side:THREE.BackSide,depthWrite:false,noShadow:true,surf:`vec3 d=normalize(vW-uCam);float e=d.y;vec3 c=mix(uSkyH,uSkyT,smoothstep(-.02,.75,e));
 vec3 k=normalize(uKey.xyz);float s=max(dot(d,k),0.)*(1.-uKey.w);c+=uKeyCol*(pow(s,900.)*2.5+pow(s,40.)*.16+pow(s,6.)*.09);
 float cl=fbm2(vec2(atan(d.x,-d.z)*3.,e*11.)+vec2(uTime*.01,0.));c+=uKeyCol*smoothstep(.45,.8,cl)*smoothstep(0.,.25,e)*.06*(1.-uKey.w);
 emi=fogIt(c,uCam+d*mix(5.,400.,step(uCam.y,uWaterY)+step(d.y,-.02)*step(uWaterY,uCam.y)));if(uMicro>0.){vec2 q=d.xy*3.;float b=fbm2(q*1.2+uTime*.02);emi+=mix(vec3(.0,.09,.07),vec3(.10,.09,.01),b)*uMicro*b*b*1.6;}`});const o=mesh(sphere(48,32),m);o.scale.setScalar(450);o.renderOrder=-10;return o;}
export function dust(n=420){const R=rng(8),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n;
 const a=new Float32Array(n*4);for(let i=0;i<n;i++){const y=R()*2-1,t=R()*6.283,r=Math.sqrt(1-y*y);a.set([r*Math.cos(t),y,r*Math.sin(t),R()],i*4);}g.setAttribute('iA',new THREE.InstancedBufferAttribute(a,4));
 const U={uAmt:u(1)};const m=mat({raw:true,transparent:true,depthWrite:false,add:true,noShadow:true,uniforms:U,attr:'attribute vec4 iA;',pre:'uniform float uAmt;varying float vF;varying float vS;',
 vert:`float L=3.4;float q=mod(iA.w*L*7.-log(uD),L);float r=.22*exp(q);vF=smoothstep(0.,.5,q)*smoothstep(L,L-.7,q);vec3 c=iA.xyz*r+.02*r*vec3(sin(uTime*.5+iA.w*50.),cos(uTime*.4+iA.w*90.),0.);vS=fract(iA.w*37.);
 float d=distance(c,uCam);vF*=smoothstep(.12,.5,d);vec3 V2=normalize(uCam-c),X=normalize(cross(vec3(0,1,0),V2)),Y=cross(V2,X);float s=.0035*(.4+vS*vS*1.8)*(.5+d*.7);w=vec4(c+(X*p.x+Y*p.y)*s,1.);done=true;`,
 surf:`float r=length(vU-.5)*2.;alpha=smoothstep(1.,.2,r)*vF*uAmt*(.25+.5*vS);emi=(uTop*1.2+uKeyCol*.22)*exp(-length(vW-uCam)*uFogW);`});const o=mesh(g,m);o.U=U;o.noRoot=true;return o;}
/* ripple uniforms shared with water */
export const RING={uR:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-99,0))}};
export function water(C,Rad){const g=grid(90,160,(a,b)=>{const r=Math.pow(a,2.2)*1.026,t=b*6.2832;return[r*Math.cos(t),0,r*Math.sin(t)];});
 const m=mat({transparent:true,depthWrite:true,noShadow:false,uniforms:RING,pre:`uniform vec4 uR[4];
 float wv(vec2 p){float s=0.;float L[4];L[0]=700.;L[1]=2300.;L[2]=7000.;L[3]=19000.;for(int i=0;i<4;i++){float l=L[i];float w=smoothstep(uD*.006,uD*.03,l);vec2 q=p/l+vec2(uTime*(.5-.1*float(i)),uTime*.23)*(i==1?-1.:1.);s+=w*l*.055*(n2(q)+.5*n2(q*vec2(1.9,2.3)+uTime*.3));}
  for(int i=0;i<4;i++){vec4 r=uR[i];float a=uTime-r.z;if(a>0.&&a<7.){float d=distance(p,r.xy);float R=a*6500.*r.w;float W=1500.*r.w;float x=(d-R)/W;s+=r.w*330.*sin(x*4.5)*exp(-x*x*.5)*exp(-a*.55);x=(d-R*.55)/W;s+=r.w*200.*sin(x*4.5)*exp(-x*x*.5)*exp(-a*.6);}}return s;}`,
 surf:`float under=step(uCam.y,uWaterY);vec2 P=vP.xz;float e=max(uD*.002,60.);float a0=wv(P),a1=wv(P+vec2(e,0)),a2=wv(P+vec2(0,e));float amp=mix(1.,.35,uBroth);
  vec3 n0=normalize(vec3(-(a1-a0)/e*amp,1.,-(a2-a0)/e*amp));N=under>.5?-n0:n0;
  if(under>.5){float c=max(-dot(N,V)*-1.,0.);c=abs(dot(n0,V));float win=smoothstep(.45,.75,c+.15*(a1-a0)/e);alb=vec3(0);f0=0.;rough=1.;emi=mix(waterCol(vec3(0,.2,0))*1.2,uSkyH*.9+uKeyCol*.25,win)+uKeyCol*.12*pow(sat((a0/160.)-.35),2.);rim=0.;alpha=.88;}
  else{float fr=pow(1.-max(dot(N,V),0.),5.);vec3 teal=mix(vec3(.012,.07,.065),vec3(.03,.10,.07),n2(P/9000.));vec3 br=mix(vec3(.50,.19,.022),vec3(.66,.30,.05),fbm2(P/14000.));alb=mix(teal,br,uBroth);f0=.03;rough=mix(.07,.10,uBroth);
   if(uBroth>.01){for(int i=0;i<2;i++){float s=i==0?7600.:3300.;vec2 v=vor(P/s+vec2(uTime*.02));float r=.16+.16*n2(floor(P/s)+3.);float d=v.x-r;float ring=smoothstep(.05,.0,abs(d));float in1=smoothstep(.02,-.02,d);alb=mix(alb,alb*vec3(1.25,1.2,.9)+vec3(.04,.02,0.),in1*uBroth*.7);emi+=vec3(.9,.55,.12)*ring*.07*uBroth;}
    float edge=length((vP.xz-vec2(${C.x.toFixed(1)},${C.z.toFixed(1)}))/${Rad.toFixed(1)});alb=mix(alb,alb*vec3(1.5,1.4,1.2),smoothstep(.9,1.02,edge)*uBroth);emi+=alb*.08*uBroth;}
   alpha=mix(mix(.72,.97,fr*2.+smoothstep(12000.,50000.,uD)*.7),.97,uBroth);alpha=min(alpha,1.);wrap=.4;rim=0.;
   if(uReflOn>.5){float dd=length(vW-uCam);vec2 off=vec2(N.x*.55,N.z*.9+abs(N.x)*.1)*min(.22,.16/dd);vec3 rf=texture2D(uRefl,clamp(gl_FragCoord.xy/uRes+off,.002,.998)).rgb;float F1=.05+.95*fr;F1=mix(F1,1.,.25*smoothstep(.6,.1,abs(V.y)));emi+=min(rf,vec3(4.))*F1*(1.-uBroth*.85);env1=uBroth;alpha=max(alpha,F1);}
   float gl=pow(max(dot(reflect(-V,N),normalize(uKey.xyz)),0.),240.)*(1.-uKey.w);emi+=uKeyCol*gl*1.6;}`});
 const o=mesh(g,m);o.position.copy(C);o.scale.set(Rad,1,Rad);o.renderOrder=3;o.userData.noCast=true;return o;}
export function lakebed(C,Rad,depth,F){const g=new THREE.Group(),R=rng(31);
 const bm=mat({bump:true,surf:`vec2 q=vP.xz/520.;vec2 v=vor(q),v2=vor(q*2.7+4.);float id=h21(floor(q+.5)+3.);alb=mix(vec3(.20,.19,.13),vec3(.38,.33,.22),fbm2(q*.7));alb*=.55+.8*smoothstep(.55,.1,v.x);alb*=.8+.3*smoothstep(.5,.1,v2.x);h=(smoothstep(.6,.0,v.x)*130.+smoothstep(.5,0.,v2.x)*40.)/1.;rough=.8;alb=mix(alb,vec3(.10,.16,.05),smoothstep(.5,.75,fbm2(q*.33+9.))*.7);`});
 const pl=mesh(grid(60,60,(a,b)=>{const x=(a-.5)*2,z=(b-.5)*2;return[x*60000,Math.sin(x*41)*160+Math.sin(z*37+x*20)*160,z*60000];}),bm);pl.position.set(C.x,C.y-depth,F.z);g.add(pl);
 const rk=nets((x,y,z)=>{let d=sdE(x,y,z,[0,0,0],[1,.62,.8]);return d+.07*Math.sin(x*5+z*3)*Math.sin(y*6+1)+.05*Math.sin(z*7+x*2);},[-1.2,-.9,-1.1],[1.2,.9,1.1],30);
 const rm=mat({bump:true,surf:`float f=fbm3(vP/600.);alb=mix(vec3(.13,.13,.10),vec3(.34,.31,.24),f);alb=mix(alb,vec3(.08,.17,.03),smoothstep(.1,.8,N.y)*smoothstep(.35,.6,fbm3(vP/900.+4.))*.9);h=f*.16+n3(vP/120.)*.03;rough=.75;`});
 const ms=[];ms.push(M4(V(F.x-500,F.y-1500,F.z-500),new THREE.Euler(0,.4,0),V(2500,2350,2100)));
 for(let i=0;i<34;i++){const a=R()*6.283,r=3500+R()*13000;const s=350+R()*R()*2100;const p=V(F.x+3000+Math.cos(a)*r,C.y-depth+s*.2,F.z+Math.sin(a)*r-2500);if(p.z>F.z+2500&&Math.abs(p.x-F.x-2700)<4200)continue;ms.push(M4(p,new THREE.Euler(R(),R()*6,R()),s));}
 g.add(inst(rk,rm,ms));
 // weeds
 const wb=[],col=[];for(let i=0;i<190;i++){const back=i<150;const x=F.x+2700+(R()-.5)*(back?19000:15000),z=F.z+(back?-1700-R()*9000:1500+R()*3500);if(!back&&Math.abs(x-F.x-2700)<2300+(z-F.z)*.25)continue;const h=1600+R()*2500,w=70+R()*110,a=R()*6;const b=grid(16,2,(s,t)=>{const tt=(t-.5)*2,ww=w*Math.pow(Math.sin(Math.min(1,s*.97+.06)*3.05),.5);return[x+Math.cos(a+s*2)*ww*tt+260*Math.sin(s*3+a)*s,C.y-depth-50+h*s,z+Math.sin(a+s*2)*ww*tt];});wb.push(tag(b,R(),R(),0));}
 const wm=mat({col:true,vert:`float s=uv.x;p.x+=s*s*420.*sin(uTime*.9+position.z*.0006+position.x*.0004+s*1.5);p.z+=s*s*200.*cos(uTime*.7+position.x*.0007);`,surf:`float r=abs(vU.y-.5)*2.;alb=mix(vec3(.05,.17,.035),vec3(.24,.36,.06),vU.x*.8+vC.r*.3)*(1.-.35*smoothstep(.15,.0,r));trans=1.;tcol=vec3(1.1,1.2,.5);rough=.4;wrap=.4;`});
 g.add(mesh(merge(wb),wm));return g;}
export function rays(y,cx,cz){const R=rng(44),q=[];for(let i=0;i<17;i++){const x=cx+(R()-.5)*15000,z=cz-1000-R()*6500,w=160+R()*620,L=5400;q.push(tag(grid(1,1,(a,b)=>[x+(b-.5)*w*(1+a*.9)-a*L*.42,y-a*L,z+a*300]),R(),R()));}
 return mesh(merge(q),mat({raw:true,transparent:true,depthWrite:false,add:true,noShadow:true,col:true,surf:`float s=smoothstep(0.,.45,vU.y)*smoothstep(1.,.55,vU.y);float fl=.55+.45*sin(uTime*(.6+vC.g)+vC.r*30.);alpha=s*fl*pow(1.-vU.x,1.3)*.17*step(uCam.y,uWaterY);emi=(uKeyCol*.55+uWTop*1.5)*exp(-length(vW-uCam)*uFogW*.35);`}));}
/* analytic particle bursts: bubbles (rise) and drops (fall) */
export function burst(n,seed,bubble){const R=rng(seed),L=[];for(let i=0;i<n;i++){const a=R()*6.283,e=R();L.push({d:V(Math.cos(a)*(.3+R()),.3+e*1.4,Math.sin(a)*(.3+R())),s:.3+R()*R()*1.5,dl:R()*.28,w:R()*6});}
 const m=mat(bubble?{raw:true,transparent:true,depthWrite:false,noShadow:true,surf:`float fr=pow(1.-nv,2.2);emi=mix(uWTop*2.+uTop,uKeyCol*.7+uTop,fr)*(.25+fr*1.4)+vec3(1.)*pow(max(dot(N,normalize(V+vec3(-.5,.9,0.))),0.),40.)*1.4;alpha=.12+fr*.8;`}
  :{raw:true,transparent:true,depthWrite:false,noShadow:true,surf:`float fr=pow(1.-nv,2.);vec3 r=refract(-V,N,.75);emi=envC(r,.2)*.8+envC(reflect(-V,N),.05)*(.1+fr)+uKeyCol*(pow(max(dot(-V,normalize(uKey.xyz)),0.),4.)*.5+pow(max(dot(N,normalize(normalize(uKey.xyz)+V)),0.),50.)*1.5);alpha=.55;`});
 const o=inst(sphere(12,8),m,L.map(()=>new THREE.Matrix4()));o.renderOrder=4;
 o.sim=(t,t0,p,sc,life,opt={})=>{const a0=t-t0;o.visible=a0>0&&a0<life+.4;if(!o.visible)return;L.forEach((q,i)=>{const a=a0-q.dl*(opt.spread??1);let s=0;const P=V(0,0,0);if(a>0&&a<life){if(bubble){const k=1-Math.exp(-a*4);P.set(q.d.x*k+.12*Math.sin(a*7+q.w),q.d.y*k*.4+a*(.7+q.s*.3),q.d.z*k);s=.055*q.s*Math.min(1,a*8)*(1-ss(life*.7,life,a));}else{const v=1.7;P.set(q.d.x*a*v,q.d.y*a*v*1.5-a*a*(opt.g||2.6),q.d.z*a*v);s=.022*q.s*Math.min(1,a*10)*(1-ss(life*.8,life,a));}}
   if(!bubble&&opt.floor!==undefined&&p.y+P.y*sc<opt.floor)s=0;o.setMatrixAt(i,M4(p.clone().addScaledVector(P,sc),new THREE.Euler(),Math.max(s*sc,1e-9)));});o.instanceMatrix.needsUpdate=true;};return o;}
/* soft billboards: mist / steam */
export function puffs(list,o={}){const n=list.length,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n;
 g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>[l.p.x,l.p.y,l.p.z,l.w])),4));g.setAttribute('iQ',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>[l.h,l.s,l.a??1,l.r??0])),4));
 const U={uAmt:u(1)};const m=mat({raw:true,transparent:true,depthWrite:false,noShadow:true,uniforms:U,attr:'attribute vec4 iP,iQ;',pre:'uniform float uAmt;varying vec4 vQ;varying float vNear;',
 vert:`vQ=iQ;vec3 c=(M*vec4(iP.xyz,1.)).xyz;float sc=length(M[0].xyz);vec3 F=normalize(uCam-c);vec3 X=normalize(cross(vec3(0,1,0),F));vec3 Y=mix(vec3(0,1,0),normalize(cross(F,X)),${(o.face??0).toFixed(1)});w=vec4(c+X*p.x*iP.w*sc+Y*p.y*iQ.x*sc,1.);vNear=distance(w.xyz,uCam);done=true;`,
 surf:o.steam?`vec2 q=vU;float t=uTime*.32;float wob=(fbm2(vec2(q.y*2.2-t*1.5,vQ.y*9.))-.47)*.9*q.y;float x=(q.x-.5-wob*.55)/(.16+.34*q.y);float f=fbm2(vec2(q.x*3.2+vQ.y*17.+wob*2.,q.y*3.2-t*2.6));float f2=fbm2(vec2(q.x*7.+f*2.5,q.y*5.-t*4.+vQ.y*3.));float dn=smoothstep(.40,.72,f*.65+f2*.42);alpha=dn*exp(-x*x*2.6)*smoothstep(0.,.14,q.y)*smoothstep(1.,.45,q.y)*vQ.z*uAmt;alpha*=smoothstep(.0,.25,vNear);vec3 KK=uKeyCol/clamp(dot(uKey.xyz-vW,uKey.xyz-vW),dot(uKey.xyz,uKey.xyz)*.12,1e6);emi=(uTop*.8+uMid*.7+KK*.42*(.6+.6*f2));`
 :`vec2 q=(vU-.5)*2.;float f=fbm2(vU*vec2(2.6,1.8)+vec2(vQ.y*13.+uTime*.05*(.5+vQ.y),vQ.y*5.));float f2=fbm2(vU*vec2(6.,4.)+f*1.6-uTime*.04);float e=smoothstep(1.,.15,length(q));alpha=e*smoothstep(.28,.75,f*.7+f2*.35)*vQ.z*uAmt*smoothstep(${(o.n0??.45).toFixed(2)},${(o.n1??1.7).toFixed(2)},vNear);vec3 KK=uKeyCol*mix(1.,min(1./dot(uKey.xyz-vW,uKey.xyz-vW),4.),uKey.w);vec3 d=normalize(vW-uCam);float s=pow(max(dot(d,normalize(uKey.xyz)),0.),5.)*(1.-uKey.w);emi=uAir*1.15+uTop*.25+KK*(s*.5+.05+.1*uKey.w)*(.7+.6*f2);`});
 const q=mesh(g,m);q.U=U;q.renderOrder=o.order??7;return q;}
export function soup(C,Rad,F){const g=new THREE.Group(),R=rng(77);const S=Rad;
 const bowl=mesh(bowlGeo(),bowlMat());bowl.position.copy(C);bowl.scale.setScalar(S);g.add(bowl);
 const late=new THREE.Group();g.add(late);g.late=late;const isLate=m=>{const x=m.elements[12]-F.x,z=m.elements[14]-F.z;return z>-15000&&Math.abs(x-3000)<62000;};const put2=(geo,mt,ms)=>{const a=ms.filter(m=>!isLate(m)),b=ms.filter(isLate);if(a.length)g.add(inst(geo,mt,a));if(b.length)late.add(inst(geo,mt,b));};
 const place=(r,a)=>V(C.x+Math.cos(a)*r*S,C.y,C.z+Math.sin(a)*r*S);// a=-pi/2 is far shore
 const bm=broccoliMat();const bg=[1,2,3].map(s=>broccoliGeo(s)),b0=[1,2,3].map(s=>broccoliGeo(s,0)),far=new THREE.Group(),near=new THREE.Group();g.add(far,near);g.far=far;g.near=near;const bl=[[],[],[]];
 const T=[[.86,-1.95,.30],[.80,-2.35,.34],[.90,-1.55,.26],[.66,-2.15,.20],[.84,-1.15,.32],[.72,-.82,.27],[.90,-.62,.30],[.92,-2.8,.30],[.80,3.0,.25],[.62,-1.72,.13],[.70,-1.28,.17],[.86,.25,.3],[.78,1.9,.3],[.62,2.15,.24]];
 T.forEach(([r,a,s],i)=>{const p=place(r,a);p.y-=s*S*.17;bl[i%3].push(M4(p,new THREE.Euler((R()-.5)*.35,R()*6,(R()-.5)*.35),s*S));});bl.forEach((l,i)=>{const f=l.filter(m=>!isLate(m));near.add(inst(bg[i],bm,l));if(f.length)far.add(inst(b0[i],bm,f));});
 const dl=[],dg=dillGeo(4);[[.52,-2.55,.25],[.50,-2.4,.20],[.56,-2.68,.21],[.55,-.62,.24],[.6,-.5,.2],[.52,-.45,.17],[.95,-1.75,.25],[.95,-1.35,.27],[.93,-2.15,.25],[.93,-.98,.25],[.45,.6,.2],[.6,2.6,.23]].forEach(([r,a,s])=>{const p=place(r,a);p.y-=S*.012;dl.push(M4(p,new THREE.Euler((R()-.5)*.5,R()*6,(R()-.5)*.5),s*S));});
 put2(dg,mat({surf:`alb=mix(vec3(.05,.16,.03),vec3(.16,.32,.06),vO.y);trans=.7;tcol=vec3(1.1,1.2,.5);rough=.5;wrap=.4;`}),dl);
 // potato boulders
 const pg=nets((x,y,z)=>{const q=[Math.abs(x)-.45,Math.abs(y)-.26,Math.abs(z)-.36];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(...q),0)-.36+.03*Math.sin(x*3+y*2)+.025*Math.sin(z*3+y*3);},[-1,-.8,-.9],[1,.8,.9],34);
 const pl=[];[[.48,-2.05,.105],[.60,-1.0,.13],[.36,-.35,.10],[.52,2.9,.13],[.5,.95,.14],[.7,.9,.12],[.32,2.2,.11]].forEach(([r,a,s])=>{const p=place(r,a);p.y+=s*S*.12;pl.push(M4(p,new THREE.Euler(R()*.6,R()*6,R()*.6),s*S));});
 put2(pg,mat({bump:true,surf:`float f=fbm3(vO*5.);alb=mix(vec3(.72,.55,.24),vec3(.86,.72,.42),f);alb=mix(alb,vec3(.55,.3,.08),smoothstep(-.05,-.35,vO.y)*.6);h=f*.05+n3(vO*24.)*.012;rough=.42;trans=.35*uBroth;vec3 rk=mix(vec3(.10,.095,.09),vec3(.27,.25,.23),fbm3(vO*7.));rk=mix(rk,vec3(.09,.15,.035),smoothstep(.3,.8,N.y)*smoothstep(.35,.6,fbm3(vO*4.+3.)));alb=mix(rk,alb,uBroth);h+=(1.-uBroth)*(fbm3(vO*9.)*.16);wrap=.35;tcol=vec3(1.2,.8,.4);`}),pl);
 // salmon / trout chunks
 const sg=nets((x,y,z)=>{const q=[Math.abs(x)-.8,Math.abs(y+.18*x*x)-.26,Math.abs(z)-.42];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(...q),0)-.13+.018*Math.sin(x*16+Math.abs(z)*9);},[-1.1,-.8,-.7],[1.1,.6,.7],46);
 const sl=[];[[.34,1.55,.19],[.5,-2.95,.15],[.62,.38,.17]].forEach(([r,a,s])=>{const p=place(r,a);p.y+=s*S*.13;sl.push(M4(p,new THREE.Euler(.15,R()*6,.12),s*S));});
 late.add(inst(sg,mat({bump:true,surf:`float w=abs(vO.z)*9.+vO.x*16.+fbm3(vO*3.)*2.;float l=smoothstep(.75,1.,sin(w)*.5+.5);alb=mix(vec3(.86,.33,.16),vec3(.98,.78,.62),l);float top=smoothstep(.22,.32,vO.y+.18*vO.x*vO.x);h=-l*.02+n3(vO*20.)*.012;rough=.35;trans=.4;wrap=.35;tcol=vec3(1.3,.6,.4);`}),sl));
 // carrot coins
 const cg=lathe([[0.01,.12],[.6,.13],[.93,.11],[1,.05],[1,-.05],[.93,-.11],[.6,-.12],[.01,-.12]],48);const cl=[];[[.2,-.2,.1,.2],[.58,1.35,.115,-.1],[.42,.1,.1,.3],[.3,3.0,.095,.1],[.74,2.55,.11,-.25],[.78,-.12,.12,.2],[.16,1.9,.09,.15]].forEach(([r,a,s,t])=>{const p=place(r,a);p.y+=s*S*.05;cl.push(M4(p,new THREE.Euler(t,R()*6,t*.7),s*S));});
 late.add(inst(cg,mat({bump:true,surf:`float r=length(vO.xz),a=atan(vO.z,vO.x);float st=smoothstep(.4,.8,n2(vec2(a*9.,r*2.)));alb=mix(vec3(.95,.34,.03),vec3(1.,.55,.10),smoothstep(.45,.4,r+.05*sin(a*7.))*.8+st*.2);h=st*.02+smoothstep(.05,.0,abs(r-.45))*.03;rough=.3;trans=.4;wrap=.3;tcol=vec3(1.3,.6,.2);`}),cl));
 // mushrooms stand where bear and heron stood
 const mg=merge([tag(lathe([[.01,.52],[.35,.5],[.7,.38],[.95,.12],[1,-.02],[.92,-.08],[.6,-.03],[.25,-.02]],48),0),tag(lathe([[.24,.0],[.2,-.3],[.24,-.6],[.01,-.62]],24),1)]);
 const garn=inst(mg,mat({col:true,bump:true,surf:`float a=atan(vO.z,vO.x),r=length(vO.xz);float f=fbm3(vO*5.);if(vC.r<.5){alb=mix(vec3(.20,.085,.03),vec3(.40,.20,.08),f);float s=min(abs(vO.x),min(abs(dot(vO.xz,vec2(.5,.866))),abs(dot(vO.xz,vec2(.5,-.866)))));float c=smoothstep(.075,.04,s)*smoothstep(.72,.6,r)*step(.0,vO.y);alb=mix(alb,vec3(.88,.74,.50),c);h=-c*.05+f*.03;}else alb=vec3(.8,.68,.48);rough=.32;wrap=.25;trans=.2;`}),[M4(place(.10,-1.0).add(V(0,S*.02,0)),new THREE.Euler(.18,.5,.1),S*.15),M4(place(.30,.95).add(V(0,S*.015,0)),new THREE.Euler(-.2,1.5,.15),S*.12),M4(place(.45,-1.45).add(V(0,S*.015,0)),new THREE.Euler(.2,1.5,.15),S*.11)]);g.add(garn);
 // scallion rings
 const rg=lathe([[1,.25],[.8,.25],[.78,-.25],[1,-.25],[1.0,.25]],24);const rl=[];for(let i=0;i<46;i++){const r=.08+Math.sqrt(R())*.82,p=place(r,R()*6.283);p.y+=S*.004;rl.push(M4(p,new THREE.Euler((R()-.5)*.6,R()*6,(R()-.5)*.6),S*(.018+.016*R())));}
 const ringM=inst(rg,mat({surf:`float r=length(vO.xz);alb=mix(vec3(.62,.78,.35),vec3(.13,.36,.05),smoothstep(.85,1.,r));rough=.35;trans=.5;wrap=.3;`}),rl);g.add(ringM);
 g.garn=garn;g.rings=ringM;g.bowl=bowl;return g;}
/* full table. local unit = 1 cm, origin = hero bowl centre on the table top */
export function dining(broth){const g=new THREE.Group(),R=rng(19);const TC=V(0,0,25),TR=45;
 const wood=mat({bump:true,surf:`vec2 q=vO.xz;float pl=floor(q.x/11.+.5);float lx=fract(q.x/11.+.5);vec2 w=vec2(q.x*.55+pl*7.,q.y*.045+pl*3.);float f=fbm2(w*vec2(1.6,1.)+fbm2(w*2.)*1.2);float gr=n2(vec2(q.x*9.,q.y*.35+pl*5.));alb=mix(vec3(.17,.075,.028),vec3(.42,.21,.085),f);alb*=.72+.4*gr;alb*=.85+.3*h11(pl+3.);float gap=smoothstep(.035,.01,min(lx,1.-lx));alb*=1.-gap*.75;h=f*.06+gr*.03-gap*.25;rough=.33+.25*gr;f0=.045;`});
 const top=[[.01,0],[TR-1.2,0],[TR-.4,-.3],[TR,-1.2],[TR-.2,-2.6],[TR-1.5,-3.4],[TR-8,-4],[.01,-4]];const tb=mesh(lathe(top,140),wood);tb.position.copy(TC);g.add(tb);
 const ped=mesh(lathe([[9,-4],[6,-12],[5,-40],[9,-62],[26,-70],[26,-74]],40),wood);ped.position.copy(TC);g.add(ped);
 // cloth runner / placemats
 const matM=mat({bump:true,surf:`float r=length(vO.xz),a=atan(vO.z,vO.x);float w=sin(r*7.)*.5+.5;float k=.5+.5*sin(a*r*5.);alb=mix(vec3(.55,.42,.26),vec3(.72,.58,.38),w*.6+k*.3);h=w*.12+k*.05;rough=.95;f0=.02;`});
 const mg=lathe([[.01,.25],[13.4,.25],[14,.1],[14,0]],80);
 const seats=[[0,0],[-25,30],[25,30]];g.add(inst(mg,matM,seats.map(s=>M4(V(s[0],0,s[1]),new THREE.Euler(),1))));
 // other bowls
 const by=5.4*(7.6/8.)+.55,sc=7.1;const bg=bowlGeo(),bm=bowlMat();g.add(inst(bg,bm,seats.slice(1).map((s,i)=>M4(V(s[0],.8*sc+.25,s[1]),new THREE.Euler(0,i*2+1,0),sc))));
 const sm=mat({surf:`vec2 q=vP.xz/9870.;float v=fbm2(q*.7);alb=mix(vec3(.50,.19,.022),vec3(.66,.30,.05),v);vec2 w=vor(q*1.1);emi=vec3(.9,.55,.12)*smoothstep(.05,.0,abs(w.x-.25))*.06+alb*.08;rough=.08;wrap=.4;`});
 const br=broccoliMat(),bgeo=broccoliGeo(6);for(const s of seats.slice(1)){const d=mesh(new THREE.CircleGeometry(1.02*sc,64).rotateX(-Math.PI/2),sm);d.position.set(s[0],.8*sc+.25,s[1]);g.add(d);
  const l=[];for(let i=0;i<4;i++){const a=i*1.7+s[0],r=4.4;l.push(M4(V(s[0]+Math.cos(a)*r,.8*sc-.2,s[1]+Math.sin(a)*r),new THREE.Euler(.2,i,.2),2.5));}g.add(inst(bgeo,br,l));
  const cc=lathe([[0.01,.12],[.93,.11],[1,0],[.93,-.11],[.01,-.12]],30);g.add(inst(cc,mat({surf:`alb=vec3(.98,.42,.05);rough=.3;trans=.3;`}),[0,1,2].map(i=>M4(V(s[0]+Math.cos(i*2.2+1)*2.4,.8*sc+.4,s[1]+Math.sin(i*2.2+1)*2.6),new THREE.Euler(.15,0,.1),1.1))));}
 // centre platter with the trout
 const pc=V(0,0,31);const ch=mat({bump:true,surf:`float r=length(vO.xz*vec2(.55,1.));alb=vec3(.84,.83,.78);float b=smoothstep(.12,.05,abs(r-9.4));float a=atan(vO.z,vO.x*.55);b=max(b,smoothstep(.35,.2,abs(r-10.4-.35*sin(a*22.))));alb=mix(alb,vec3(.05,.13,.36),b*.9);rough=.13;f0=.05;`});
 const pt=mesh(lathe([[.01,.5],[7.5,.5],[8.6,.9],[11,1.9],[11.2,1.8],[8.7,.4],[7,0]],96),ch);pt.scale.set(1.75,1,1);pt.position.copy(pc);g.add(pt);
 const f=fish('trout');f.U.uCook.value=1;f.U.uAmp.value=.02;f.U.uPh.value=1;f.U.uOpen.value=.12;f.scale.setScalar(27);f.position.set(14,3.0,32);f.rotation.set(-1.15,.12,0);g.add(f);
 const lem=lathe([[0.01,.12],[1.8,.12],[2.05,.02],[1.8,-.12],[.01,-.12]],40);g.add(inst(lem,mat({bump:true,surf:`float r=length(vO.xz),a=atan(vO.z,vO.x);float s=abs(fract(a/6.2832*9.)-.5)*2.;float seg=smoothstep(.08,.2,(1.-s)*r)*smoothstep(1.7,1.55,r)*smoothstep(.15,.3,r);alb=mix(vec3(.97,.93,.72),vec3(.98,.82,.12),seg);alb=mix(alb,vec3(.98,.72,.05),smoothstep(1.8,1.9,r));h=seg*.05*n2(vec2(a*40.,r*4.));rough=.25;trans=.6;wrap=.3;tcol=vec3(1.2,1.,.4);`}),[[-8,36.5,.2],[-4.5,37.4,.35],[-1,37.6,.2],[9,36.4,.3],[5.5,37.3,.25],[-11,26.5,.1]].map((q,i)=>M4(V(q[0],1.7+.1*i,q[1]),new THREE.Euler(.45+q[2],i,.1),1))));
 const dg=dillGeo(9);const gm=mat({surf:`alb=mix(vec3(.05,.17,.03),vec3(.2,.36,.07),vO.y);trans=.6;wrap=.4;rough=.5;`});g.add(inst(dg,gm,[0,1,2,3,4,5].map(i=>M4(V(-9+i*3.6,1.6,28+((i*7)%3)*3.2),new THREE.Euler(1.35,i*1.9,.4),6))));
 // candles
 const wax=mat({surf:`alb=vec3(.9,.82,.66);float k=smoothstep(-5.,0.,vO.y);emi=vec3(1.,.42,.10)*k*k*.9;rough=.4;trans=.6;wrap=.5;`});const brass=mat({surf:`alb=vec3(.85,.55,.22);metal=1.;rough=.28;`});
 const fl=mat({raw:true,transparent:true,depthWrite:false,add:true,noShadow:true,vert:`p.x+=.12*p.y*p.y*.15*sin(uTime*7.+modelMatrix[3].x*40.);`,surf:`float k=pow(nv,1.3);emi=mix(vec3(1.6,.5,.08),vec3(3.2,2.1,.9),k)*1.3;emi=mix(emi,vec3(.2,.4,1.4),smoothstep(-.5,-1.1,vO.y)*.7);alpha=k;`});
 const halo=mat({raw:true,transparent:true,depthWrite:false,add:true,noShadow:true,surf:`float r=length(vU-.5)*2.;emi=vec3(1.,.45,.12)*pow(max(1.-r,0.),3.)*.32*(1.+.08*sin(uTime*9.));alpha=1.;`});
 g.halos=[];for(const [x,z,h] of[[-13,14.5,11],[14,16,8.5]]){const c=mesh(lathe([[.01,-.25],[.7,-.2],[1.05,0],[1.1,-.3],[1.1,-h]],28),wax);c.position.set(x,h+1.4,z);const b=mesh(lathe([[1.15,2],[1.3,1.6],[1.2,1],[3,.7],[3.2,.35],[3,0]],36),brass);b.position.set(x,0,z);const fg=lathe([[.01,-1.2],[.38,-.8],[.47,-.3],[.33,.5],[.12,1.2],[.01,1.6]],16);const q=mesh(fg,fl);q.position.set(x,h+3.0,z);q.renderOrder=8;const hl=mesh(new THREE.PlaneGeometry(1,1),halo);hl.scale.setScalar(17);hl.position.set(x,h+3,z);hl.renderOrder=9;g.halos.push(hl);g.add(c,b,q,hl);}
 // glasses
 const gl=mat({raw:true,transparent:true,depthWrite:false,noShadow:true,surf:`float fr=pow(1.-nv,2.2);vec3 r=reflect(-V,N);vec3 L=normalize(uKey.xyz-vW);emi=uTop*.6*fr+uMid*fr+uKeyCol*.0+vec3(1.,.75,.45)*(fr*.35+pow(max(dot(r,L),0.),90.)*2.5+.03);alpha=.10+fr*.6;`});
 const wat=mat({raw:true,transparent:true,depthWrite:false,noShadow:true,surf:`float fr=pow(1.-nv,2.);emi=vec3(.55,.08,.05)*(.35+fr*.8)+vec3(1.,.4,.2)*pow(nv,8.)*.15;alpha=.72;`});
 for(const [x,z] of[[-13.5,46],[14.5,47],[16.5,3]]){const a=mesh(lathe([[.01,.4],[2.7,.45],[3.1,2],[3.4,10.5],[3.55,10.5],[3.25,2],[2.9,0],[.01,0]],48),gl);a.position.set(x,0,z);a.renderOrder=6;const w=mesh(lathe([[.01,.5],[2.65,.55],[3.0,2],[3.2,6.6],[.01,6.6]],40),wat);w.position.set(x,0,z);w.renderOrder=5;g.add(w,a);}
 // bread
 const loaf=nets((x,y,z)=>{let d=sdE(x,y,z,[0,2.6,0],[9,4.2,4.6]);for(let i=-2;i<=2;i++)d=Math.max(d,-(sdC(x,y,z,[i*3-1,7.1,-3],[i*3+1,7.1,3],.75)));return Math.max(d,-y);},[-10,-.5,-6],[10,8,6],60);
 const lf=mesh(loaf,mat({bump:true,surf:`float f=fbm3(vO*vec3(.7,1.2,.7));float c=smoothstep(5.8,6.7,vO.y);alb=mix(vec3(.62,.30,.09),vec3(.36,.13,.03),smoothstep(.3,.7,f));alb=mix(alb,vec3(.92,.76,.5),smoothstep(.52,.72,n3(vO*2.2))*.45+c*.0);h=f*.3+n3(vO*5.)*.06;rough=.7;`}));lf.position.set(-21,.8,53);lf.rotation.y=.5;
 const board=mesh(xf(new THREE.CylinderGeometry(9,9,.9,60),[0,.45,0],[0,0,0],[1.35,1,.85]),wood);board.position.set(-21,0,53);board.rotation.y=.5;g.add(lf,board);
 // spoons for others, napkin
 // people
 const P1=person({arms:[[[17,21,-1],[23,2,8],[12.5,1.6,20]]],cloth:[.52,.13,.07],cloth2:[.82,.62,.4],stripe:1,skin:[.50,.25,.135],hair:[.022,.013,.01],hy:43,lean:3,long:9,eye:1,mouth:0,fringe:.4});P1.position.set(0,0,-26);g.add(P1);
 const P2=person({arms:[[[17,21,-1],[23,3,8],[12,1.6,20]],[[-17,21,-1],[-23,3,8],[-12,1.6,20]]],cloth:[.10,.20,.22],skin:[.44,.215,.115],hair:[.55,.53,.50],hy:44,lean:4,long:4,beard:1,eye:1.2,part:.4,zmax:26});P2.position.set(-42,0,13);P2.rotation.y=1.05;g.add(P2);
 const P3=person({s:.86,arms:[[[14.5,16,-1],[19,2,8],[10,1.6,18]],[[-14.5,16,-1],[-19,2,8],[-10,1.6,18]]],cloth:[.80,.47,.09],skin:[.54,.28,.155],hair:[.03,.016,.01],hy:35,lean:4,long:3,bun:1,eye:1.15,fringe:-1.4,part:1.1,zmax:26});P3.position.set(41,0,14);P3.rotation.y=-1.05;g.add(P3);
 // hero right arm (screen left: x<0 is viewer left; person faces +z so its right hand is x<0)
 const arm=new THREE.Group();const sl=mesh(new THREE.BufferGeometry(),P1.knit);arm.add(sl);g.add(arm);const hs=handSpoon(P1.skinM);g.add(hs);
 const Sh=V(-16.5,20.5,-26);g.poseArm=(sp,rx,ry)=>{hs.position.copy(sp);hs.rotation.set(rx,ry,0,'YXZ');hs.updateMatrix();const w=V(1.4,6.2,-22).applyMatrix4(hs.matrix);const d=w.clone().sub(Sh);const L=d.length(),a=20,b=20;const h=Math.sqrt(Math.max(4,a*a-L*L/4));const n=V(-1,-1.1,.1).normalize();n.addScaledVector(d,-n.dot(d)/L/L).normalize();const el=Sh.clone().addScaledVector(d,.5).addScaledVector(n,h);
  const g2=tube([Sh.clone().add(V(5,1,-1)),Sh,Sh.clone().lerp(el,.5),el,el.clone().lerp(w,.5),w],k=>lerp(6.3,3.1,Math.pow(k,.8))+.25*Math.sin(k*60),46,22);// knit pattern uses object pos relative to body
  g2.translate(0,0,26);sl.position.z=-26;sl.geometry.dispose();sl.geometry=g2;};g.hs=hs;
 // lamp
 const LP=V(0,78,22);const lm=mat({surf:`alb=vec3(.42,.30,.18);rough=.35;f0=.06;float k=smoothstep(14.,0.,vO.y);emi=vU.x>.5?vec3(1.,.62,.28)*1.9:vec3(1.,.40,.12)*(.16+.75*k*k)*(.85+.15*sin(atan(vO.z,vO.x)*60.));`,noCast:true});
 const sh=mesh(lathe([[1.6,14],[4,13.2],[11,9],[17,2],[17.6,0],[17.2,0],[16.6,2],[10.6,8.6],[4,12.6],[.01,13.2]],80),lm);sh.position.copy(LP);g.add(sh);
 const bulb=mesh(sphere(24,16),mat({raw:true,noCast:true,surf:`emi=vec3(1.,.72,.38)*(3.+5.*pow(nv,2.));`}));bulb.scale.setScalar(3.6);bulb.position.set(LP.x,LP.y+3.4,LP.z);g.add(bulb);
 const cord=mesh(tube([V(0,LP.y+13,LP.z),V(0,LP.y+130,LP.z)],()=>.35,4,8),mat({noCast:true,surf:'alb=vec3(.03);'}));g.add(cord);
 const lh=mesh(new THREE.PlaneGeometry(1,1),mat({raw:true,transparent:true,depthWrite:false,add:true,noShadow:true,surf:`float r=length(vU-.5)*2.;emi=vec3(1.,.55,.22)*pow(max(1.-r,0.),2.6)*.38;alpha=1.;`}));lh.scale.setScalar(95);lh.position.set(LP.x,LP.y+1,LP.z);lh.renderOrder=9;g.halos.push(lh);g.add(lh);g.lamp=LP;
 // room
 const wall=mesh(new THREE.PlaneGeometry(620,420),mat({noCast:true,surf:`vec2 q=vO.xy;float f=fbm2(q*.03);alb=mix(vec3(.20,.105,.055),vec3(.27,.15,.08),f);float wains=step(q.y,-52.);alb=mix(alb,vec3(.10,.055,.035)*(.8+.4*step(.04,fract(q.x/18.))),wains);rough=.85;`}));wall.position.set(0,60,-120);g.add(wall);
 const win=mesh(new THREE.PlaneGeometry(150,120),mat({raw:true,noCast:true,surf:`vec2 q=vU;vec3 c=mix(vec3(.10,.16,.30),vec3(.015,.035,.10),smoothstep(.1,1.,q.y));c+=vec3(.40,.16,.07)*smoothstep(.42,.12,q.y)*.55;for(int i=0;i<3;i++){float k=float(i);float hh=.34-.09*k+.16*(fbm2(vec2(q.x*(3.+k*2.)+k*4.,k))-.45);c=mix(c,vec3(.05,.075,.13)*(1.-k*.3),smoothstep(.006,-.006,q.y-hh));}
  float mo=length((q-vec2(.74,.76))*vec2(1.25,1.));c+=vec3(1.,.93,.78)*(smoothstep(.052,.046,mo)*1.1+exp(-mo*13.)*.22);vec2 s=q*vec2(60.,48.);float st=step(.985,h21(floor(s)))*smoothstep(.35,.0,length(fract(s)-.5));c+=st*.8*smoothstep(.45,.7,q.y);
  vec2 f=abs(q-.5);float fr=max(step(.475,f.x),step(.47,f.y));fr=max(fr,step(abs(q.x-.5),.012));fr=max(fr,step(abs(q.y-.58),.010));emi=mix(c,vec3(.085,.045,.022),fr);`}));win.position.set(8,70,-118);g.add(win);
 const cur=[];for(const s of[1,-1])cur.push(grid(70,2,(a,b)=>[8+s*(72+a*34),138-b*175,-114+3.5*Math.sin(a*38)]));g.add(mesh(merge(cur),mat({noCast:true,surf:`alb=mix(vec3(.42,.12,.06),vec3(.5,.2,.1),n2(vO.xy*.5));rough=.9;trans=.3;wrap=.3;`})));
 // shelf with pots, frames
 const fr=[];for(const [x,y,w,h] of[[-112,72,26,34],[-112,30,30,22],[116,60,28,36]])fr.push(tag(xf(new THREE.BoxGeometry(w,h,2),[x,y,-118]),w,h,R()));g.add(mesh(merge(fr),mat({noCast:true,col:true,surf:`vec2 q=abs(vU-.5);alb=max(q.x,q.y)>.42?vec3(.35,.2,.08):mix(vec3(.6,.55,.42),vec3(.2,.3,.3),fbm2(vU*4.+vC.b*9.));rough=.6;`})));
 const floor=mesh(new THREE.PlaneGeometry(700,700).rotateX(-Math.PI/2),mat({noCast:true,surf:`vec2 q=vO.xz;float pl=floor(q.x/16.);alb=mix(vec3(.10,.05,.025),vec3(.17,.09,.04),fbm2(vec2(q.x*.4,q.y*.03+pl*4.)))*(.8+.3*h11(pl+9.));rough=.5;`}));floor.position.y=-74;g.add(floor);
 const chair=[];for(const [x,z,ry] of[[0,-38,0],[-56,8,1.05],[55,9,-1.05]]){const c=[];for(let i=-2;i<=2;i++)c.push(xf(new THREE.BoxGeometry(3,58,1.6),[i*8,-6,0]));c.push(xf(new THREE.BoxGeometry(40,6,2.6),[0,25,0]));const m=merge(c);xf(m,[x,0,z],[0,ry,0]);chair.push(m);}g.add(mesh(merge(chair),mat({surf:`alb=mix(vec3(.13,.06,.025),vec3(.25,.12,.05),fbm2(vO.xy*vec2(.6,.08)));rough=.4;`})));
 // steam columns
 const st=[];for(const [i,s] of seats.entries())for(let k=0;k<(i?3:5);k++)st.push({p:V(s[0]+(R()-.5)*5,6+(i?13:15),s[1]+(R()-.5)*4),w:i?9:10.5,h:i?13:16,s:R(),a:i?.42:.46});for(let k=0;k<4;k++)st.push({p:V(-9+6*k,13,31),w:8,h:11,s:R(),a:.3});
 g.steam=puffs(st,{steam:1,order:7});g.add(g.steam);return g;}
