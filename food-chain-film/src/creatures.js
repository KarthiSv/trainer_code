import * as THREE from 'three';
import {mat} from './engine.js';
import {V,clamp,lerp,ss,rng,curve,grid,tube,merge,tag,xf,sphere,smin,sdE,sdC,nets,sampleSurface,inst,M4,mesh} from './geo.js';
const u=x=>({value:x});
/* ---------- 1. living cell: a round diatom ---------- */
export function diatom(){
 const g=new THREE.Group(),R=rng(5);
 // glass valves
 const prof=(r)=>.23*Math.sqrt(Math.max(0,1-Math.pow(r,5)))+.03*Math.cos(r*9);
 const shell=s=>grid(40,128,(a,b)=>{const r=a,t=b*Math.PI*2;return[r*Math.cos(t),r*Math.sin(t),s*prof(r)];},true);
 const glass=mat({transparent:true,depthWrite:false,noShadow:true,surf:`
  vec2 q=vO.xy;float r=length(q),a=atan(q.y,q.x);float n=36.;float sp=abs(fract(a/6.2832*n)-.5)*2.;float ribs=smoothstep(.12,.0,abs(sp-.0)*r)*smoothstep(.25,.4,r);
  float ring=floor(r*15.);float na=floor(ring*5.);vec2 c=vec2(fract(r*15.)-.5,(fract(a/6.2832*na)-.5));float pore=smoothstep(.36,.26,length(c))*step(.22,r)*step(r,.95);
  float edge=smoothstep(.9,.97,r)*smoothstep(1.01,.985,r);float teeth=edge*(.5+.5*sin(a*144.));
  float fr=pow(1.-nv,2.);vec3 ir=.5+.5*cos(6.28*(vec3(0.,.33,.6)+r*1.7+nv*.8));
  emi=mix(vec3(.45,.95,.85),ir*vec3(1.,1.1,.9),.45)*(ribs*.45+pore*.13+edge*.8+teeth*.5+fr*.75);
  vec3 H2=reflect(-V,N);emi+=vec3(1.,.95,.8)*pow(max(dot(H2,normalize(uKey.xyz)),0.),60.)*1.6;
  alpha=clamp(dot(emi,vec3(.4))+.05,0.,.9);`,raw:true});
 g.add(mesh(shell(-1),glass));
 // cytoplasm: chloroplasts
 const chl=mat({noShadow:true,surf:`float f=fbm3(vO*6.+vP*2.);float gr=smoothstep(.35,.7,n3(vO*vec3(9.,9.,16.)+vP*3.));
  alb=mix(vec3(.16,.42,.05),vec3(.75,.62,.08),f*f*1.6);alb=mix(alb,vec3(.05,.24,.05),gr*.6);h=gr*.05;rough=.3;f0=.05;trans=.9;tcol=vec3(1.,1.1,.4);wrap=.6;
  emi=alb*(.25+.8*pow(1.-nv,1.5))+vec3(.25,.4,.05)*pow(nv,4.)*.25;`,bump:true});
 const base=sphere(28,18);{const p=base.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=1+.13*Math.sin(x*4+y*3)+.08*Math.sin(z*6);p.setXYZ(i,x*w*1.25,y*w*.8,z*w*.5);}base.computeVertexNormals();}
 const items=[];let tries=0;while(items.length<46&&tries++<4000){const a=R()*6.283,r=.27+Math.sqrt(R())*.6,s=.062+.045*R();const p=V(r*Math.cos(a),r*Math.sin(a),(R()-.5)*.2);if(items.every(q=>q.p.distanceTo(p)>(q.s+s)*1.05))items.push({p,s,e:new THREE.Euler(R()*.5,R()*.5,a+1.2+R()),k:R()});}
 const chm=inst(base,chl,items.map(i=>M4(i.p,i.e,i.s)));g.add(chm);
 // nucleus + strands
 const nuc=mat({noShadow:true,surf:`float f=fbm3(vO*4.+1.);float g1=fbm3(vO*9.+f*3.);float ve=smoothstep(.10,.0,abs(g1-.48));alb=mix(vec3(.42,.12,.03),vec3(.95,.55,.16),smoothstep(.3,.7,f));trans=.5;wrap=.3;rough=.3;h=g1*.10+ve*.03;emi=vec3(1.,.42,.08)*(.16+.12*sin(uTime*2.2))*f+vec3(1.,.75,.3)*ve*.22+vec3(1.,.6,.25)*pow(1.-nv,2.5)*.6;`,bump:true});
 const nu=mesh(sphere(40,28),nuc);nu.scale.setScalar(.135);g.add(nu);
 const str=mat({transparent:true,noShadow:true,depthWrite:false,raw:true,surf:`float s=.5+.5*sin(vU.x*50.-uTime*7.);emi=vec3(.6,.9,.45)*(.18+pow(1.-nv,2.)*.7+s*s*.14);alpha=.42;`});
 const st=[];for(let i=0;i<17;i++){const a=i/17*6.283+R()*.3,b=a+(R()-.5)*.7,z=(R()-.5)*.2;st.push(tube([V(.1*Math.cos(a),.1*Math.sin(a),0),V(.35*Math.cos(a),.35*Math.sin(a),z),V(.6*Math.cos(b),.6*Math.sin(b),-z),V(.95*Math.cos(b),.95*Math.sin(b),0)],x=>.011*(1.5-Math.sin(x*3.1)),30,7));}
 g.add(mesh(merge(st),str));
 // granules / oil drops
 const drop=mat({transparent:true,noShadow:true,depthWrite:false,raw:true,surf:`emi=mix(vec3(1.,.75,.25),vec3(.8,1.,.7),vC.r)*(pow(1.-nv,2.)*1.5+pow(nv,14.)*1.1+.06);alpha=.7;`});
 const dm=[];for(let i=0;i<120;i++){const a=R()*6.283,r=.15+Math.sqrt(R())*.76;dm.push(M4(V(r*Math.cos(a),r*Math.sin(a),(R()-.5)*.34),new THREE.Euler(),.008+.022*R()*R()));}
 const drops=inst(sphere(14,10),drop,dm);g.add(drops);
 const front=mesh(shell(1),glass);front.renderOrder=5;g.add(front);
 const im=items.map(i=>i.p.clone());
 g.update=t=>{items.forEach((it,i)=>{const r=Math.hypot(im[i].x,im[i].y),a=Math.atan2(im[i].y,im[i].x)+t*.05,w=.012;const p=V(r*Math.cos(a)+w*Math.sin(t*1.3+i),r*Math.sin(a)+w*Math.cos(t*1.1+i*2),im[i].z);chm.setMatrixAt(i,M4(p,new THREE.Euler(it.e.x+.2*Math.sin(t+i),it.e.y,it.e.z+t*.05+.1*Math.sin(t*.8+i)),it.s*(1+.03*Math.sin(t*2+i))));});chm.instanceMatrix.needsUpdate=true;nu.rotation.set(t*.2,t*.3,0);};
 return g;
}
/* other plankton drifting around the cell */
export function plankton(){
 const g=new THREE.Group(),R=rng(11);
 const m=mat({transparent:true,noShadow:true,depthWrite:false,raw:true,col:true,surf:`float fr=pow(1.-nv,1.8);float b=smoothstep(.35,.65,n3(vO*vec3(7.)+vC.b*9.));emi=(vC.r>.5?vec3(.35,.9,.25):vec3(.75,.8,.3))*(b*.5+.06)+vec3(.5,1.,.85)*fr*1.1;emi*=.75;alpha=clamp(fr+b*.6+.1,0.,.9);
  float L=length(vW-uCam);alpha*=exp(-L*.3)*smoothstep(.15,.5,L);`});
 const P=[];
 const add=(geo,p,r,s,c)=>P.push(tag(xf(geo,p,r,s),c,0,R()));
 const place=()=>{const a=R()*6.283,b=(R()-.5)*2.4,r=5+Math.pow(R(),.8)*44;return[r*Math.cos(a)*.8,r*Math.sin(a),b*r*.45-2-r*.15];};
 for(let i=0;i<26;i++)add(new THREE.CapsuleGeometry(.16,1.5,6,14).scale(1,1,.6),place(),[R()*6,R()*6,R()*6],.7+R()*1.2,R());
 for(let k=0;k<9;k++){const p=place(),r=[R()*6,R()*6,R()*6],s=.6+R();const ch=[];for(let j=0;j<11;j++)ch.push(xf(new THREE.CylinderGeometry(.42,.42,.62,16,1),[Math.sin(j*.35)*.9,j*.7-3.5,0],[0,0,-.3*Math.cos(j*.35)]));add(merge(ch.map(q=>q.index?q:q)),p,r,s,1);}
 for(let k=0;k<6;k++){const h=[];for(let j=0;j<60;j++)h.push(V(Math.cos(j*.6)*.7,j*.13-4,Math.sin(j*.6)*.7));add(tube(h,()=>.13,240,7),place(),[R()*6,R()*6,R()*6],.8+R()*.6,1);}
 for(let k=0;k<7;k++){const c=[],s=1+R()*1.4;const p=place();for(let j=0;j<70;j++){const y=1-2*(j+.5)/70,a=j*2.39996,r=Math.sqrt(1-y*y);c.push(xf(new THREE.IcosahedronGeometry(.075,1),[r*Math.cos(a),y,r*Math.sin(a)]));}c.push(sphere(28,18));c.push(xf(sphere(12,8),[.3,.2,.1],[0,0,0],.24),xf(sphere(12,8),[-.3,-.3,.1],[0,0,0],.2));add(merge(c),p,[R(),R(),R()],s,1);}
 for(let k=0;k<14;k++){const c=[];for(let j=0;j<8;j++)c.push(xf(new THREE.ConeGeometry(.05,1.4,6),[Math.cos(j*.785)*.7,Math.sin(j*.785)*.7,0],[0,0,j*.785-1.57]));c.push(xf(sphere(12,8),[0,0,0],[0,0,0],.18));add(merge(c),place(),[R()*6,R()*6,R()*6],.6+R()*.7,0);}
 g.add(mesh(merge(P),m));g.update=t=>{g.rotation.z=t*.006;};return g;
}
/* ---------- 2. water flea (Daphnia). local: length ~1, head +y, belly +x, mouth at (.2,.1) ---------- */
export function daphnia(){
 const g=new THREE.Group();
 const xs=[0,.05,.13,.24,.36,.5,.65,.8,.92,1];// t from top of head to tail base
 const fr=curve(xs,[.02,.10,.15,.155,.19,.24,.25,.2,.10,.015]),bk=curve(xs,[-.02,-.10,-.15,-.17,-.22,-.27,-.28,-.22,-.11,-.015]),wd=curve(xs,[.02,.08,.115,.13,.17,.21,.21,.16,.08,.01]);
 const cx=curve([0,.12,.3,.6,1],[.1,.07,.0,-.02,-.10]);
 const body=(s,k=1)=>grid(60,56,(a,b)=>{const an=b*6.2832,c=Math.cos(an),q=c>0?fr(a):-bk(a);return[cx(a)+c*q*k,.5-a,Math.sin(an)*wd(a)*k*s];},true);
 const shell=mat({transparent:true,noShadow:true,depthWrite:false,raw:true,surf:`vec2 q=vec2(vO.x+vO.y,vO.x-vO.y)*34.;vec2 v=vor(q);float net=smoothstep(.12,.0,v.y-v.x);float fr=pow(1.-nv,2.6),fr2=pow(1.-nv,9.);
  vec3 ir=.5+.5*cos(6.28*(vec3(.0,.3,.55)+nv*1.3+vO.y*.7));emi=vec3(.55,.95,1.)*(fr*.85+fr2*1.3)+ir*fr*.35+net*vec3(.5,.9,.8)*(.07+fr*.35);
  float dots=smoothstep(.2,.0,v.x);emi+=vec3(1.,.8,.4)*dots*.04;emi+=vec3(1.)*pow(max(dot(reflect(-V,N),normalize(uKey.xyz)),0.),50.)*1.2;emi+=vec3(.12,.3,.28)*.25;alpha=clamp(fr*.8+net*.12+.10,0.,.92);`});
 const back=mesh(body(1),shell);back.renderOrder=1;g.add(back);
 const spine=mesh(tube([V(-.1,-.49,0),V(-.14,-.62,0),V(-.2,-.86,0)],x=>.014*(1-x)+.002,16,8),shell);g.add(spine);
 // insides
 const org=mat({noShadow:true,col:true,surf:`float f=fbm3(vO*22.);int k=int(vC.r+.5);
  if(k==0){alb=mix(vec3(.12,.34,.04),vec3(.55,.62,.10),f);float band=.5+.5*sin(vU.x*70.-uTime*5.);alb*=.7+.5*band;emi=alb*.55;}
  else if(k==1){alb=vec3(.9,.12,.06);emi=alb*.5;}
  else if(k==2){alb=mix(vec3(.85,.34,.10),vec3(1.,.75,.35),f);emi=alb*.35+pow(1.-nv,2.)*vec3(1.,.7,.3)*.6;}
  else {alb=mix(vec3(.22,.26,.16),vec3(.42,.32,.15),f);emi=alb*.12+pow(1.-nv,2.)*vec3(.6,.9,.8)*.5;}
  trans=.8;wrap=.6;rough=.35;h=f*.012;`,bump:true});
 const parts=[tag(tube([V(.17,.25,0),V(.08,.31,0),V(-.02,.2,0),V(-.06,.0,0),V(-.05,-.2,0),V(.0,-.34,0),V(.1,-.38,0)],x=>.036*(.7+.5*Math.sin(x*3.1))+.004*Math.sin(x*40),70,12),0)];
 parts.push(tag(xf(sphere(18,12),[.02,.36,0],[0,0,0],[.05,.035,.05]),3),tag(xf(sphere(18,12),[.09,.12,.05],[0,0,0],[.05,.08,.03]),3),tag(xf(sphere(18,12),[.09,.12,-.05],[0,0,0],[.05,.08,.03]),3));
 const R=rng(3);for(let i=0;i<9;i++)parts.push(tag(xf(sphere(18,12),[-.17+.05*(i%3)-.01*R(),-.02-.075*Math.floor(i/3),(i%2?.05:-.05)+.03*(R()-.5)],[0,0,0],.041),2));
 g.add(mesh(merge(parts),org));
 const heart=mesh(tag(sphere(20,14),1),org);heart.position.set(-.13,.13,0);g.add(heart);
 // eye
 const eyeG=[xf(sphere(30,20),[0,0,0],[0,0,0],.052)];for(let i=0;i<26;i++){const y=1-2*(i+.5)/26,a=i*2.4,r=Math.sqrt(1-y*y);eyeG.push(tag(xf(sphere(12,8),[r*Math.cos(a)*.05,y*.05,r*Math.sin(a)*.05],[0,0,0],.0155),1));}eyeG[0]=tag(eyeG[0],0);
 const eye=mesh(merge(eyeG),mat({noShadow:true,col:true,surf:`alb=vec3(.012,.01,.016);rough=.08;f0=.08;emi=vC.r>.5?(vec3(.3,.75,.9)*pow(1.-nv,2.)*.9+vec3(1.,.9,.7)*pow(nv,24.)*.8):vec3(.3,.05,.02)*pow(1.-nv,3.);`}));eye.position.set(.115,.375,0);g.add(eye);
 // limbs: feathery
 const lm=mat({transparent:true,noShadow:true,depthWrite:false,raw:true,surf:`float fr=pow(1.-nv,1.5);emi=vec3(.7,.95,.85)*(.25+fr*.8);alpha=.75*smoothstep(.35,.85,length(vW-uCam));`});
 const hair=(pts,r,n,len,side)=>{const c=new THREE.CatmullRomCurve3(pts),o=[tube(c,x=>r*(1-.75*x),24,8)];for(let i=1;i<=n;i++){const t=i/n,p=c.getPoint(t),d=c.getTangent(t);for(const s of side){const q=p.clone().add(V(-d.y*s,d.x*s,.25*Math.sin(i*2)).multiplyScalar(len*(.6+.4*Math.sin(t*3))).addScaledVector(d,len*.9));o.push(tube([p,p.clone().lerp(q,.5).addScaledVector(d,len*.12),q],x=>r*.17*(1-.8*x),5,4));}}return merge(o);};
 const ant=()=>merge([hair([V(0,0,0),V(.1,.06,0),V(.19,.1,0)],.022,1,.01,[1]),hair([V(.19,.1,0),V(.3,.2,0),V(.4,.36,0),V(.45,.5,0)],.013,13,.12,[1,-1]),hair([V(.19,.1,0),V(.33,.12,0),V(.47,.2,0),V(.57,.32,0)],.013,13,.12,[1,-1])]);
 const A=[1,-1].map(s=>{const h=new THREE.Group();h.position.set(.06,.29,.1*s);const m=mesh(ant(),lm);h.add(m);h.s=s;g.add(h);return h;});
 const legs=[];for(let i=0;i<5;i++)for(const s of[1,-1]){const m=mesh(hair([V(0,0,0),V(.05,-.02,0),V(.1,-.07,0),V(.12,-.13,0)],.011,9,.05,[1]),lm);m.position.set(.03+.01*i,.08-.075*i,.05*s);m.i=i;g.add(m);legs.push(m);}
 const front=mesh(body(1.02),shell);front.renderOrder=6;g.add(front);
 g.update=t=>{const b=Math.pow(.5+.5*Math.sin(t*7),1.5);A.forEach(h=>{h.rotation.set(.25*h.s*(1-b),-h.s*(.55+.4*b),.55-1.35*b);});legs.forEach(l=>{l.rotation.z=.35*Math.sin(t*13-l.i*.9);});
  const hb=.045*(1+.18*Math.sin(t*16));heart.scale.set(hb,hb*1.25,hb);eye.rotation.set(.3*Math.sin(t*5),.3*Math.sin(t*3.3),t*.2);};
 return g;
}
/* ---------- 3/4. fish. local: head +x, mouth (0,0,0), tail x=-1 ---------- */
const FS={minnow:{f:[0,.05,.12,.25,.4,.6,.8,.93,1],t:[.006,.036,.058,.08,.087,.068,.036,.026,.03],b:[-.006,-.036,-.062,-.085,-.09,-.066,-.033,-.024,-.03],w:[.016,.03,.043,.052,.052,.038,.018,.008,.003],eye:[.112,.020,.0205],hinge:.072},
 trout:{f:[0,.05,.12,.25,.4,.6,.8,.93,1],t:[.008,.04,.07,.1,.112,.092,.054,.04,.046],b:[-.008,-.045,-.072,-.1,-.112,-.088,-.05,-.038,-.046],w:[.028,.042,.054,.066,.066,.048,.025,.013,.004],eye:[.125,.032,.0145],hinge:.088}};
const fishPre=`uniform float uOpen,uPh,uAmp,uBend,uHin,uKind,uCook;
vec3 fdef(vec3 p,inout vec3 n){float f=-p.x;float sd=smoothstep(-.0055,.0055,p.y)*2.-1.;float a=uOpen*(sd>0.?.30*sd:.78*sd)*smoothstep(uHin+.036,uHin-.026,f);
 float c=cos(a),s=sin(a);vec2 q=vec2(p.x+uHin,p.y);q=mat2(c,s,-s,c)*q;p.x=q.x-uHin;p.y=q.y;n.xy=mat2(c,s,-s,c)*n.xy;
 float e=max(f,0.);float zz=uAmp*sin(uPh-e*5.)*(.12+e*e)+uBend*e*e;float dz=uAmp*(-5.*cos(uPh-e*5.)*(.12+e*e)+2.*e*sin(uPh-e*5.))+2.*uBend*e;p.z+=zz;float an=atan(dz);n.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*n.xz;return p;}`;
export function fishGeo(kind){const S=FS[kind],T=curve(S.f,S.t),B=curve(S.f,S.b),W=curve(S.f,S.w),o=[];
 const nv=64;const sec=(f,k,x)=>v=>{const a=v*6.2832,c=Math.cos(a),s=Math.sin(a);const e=.92;return[x,(s>0?T(f):-B(f))*k*Math.sign(s)*Math.pow(Math.abs(s),e),W(f)*k*Math.sign(c)*Math.pow(Math.abs(c),e)];};
 o.push(tag(grid(110,nv,(a,b)=>{const f=Math.pow(a,1.25);return sec(f,1,-f)(b);},true),0));
 o.push(tag(grid(16,nv,(a,b)=>{const f=a*.2;const k=a<.97?lerp(.97,.7,Math.min(1,a*2.5)):0.02;return sec(Math.max(f,.0),k,-f+(a<.06?.0025*Math.sin(a/.06*3.14):0))(b);},true),1));
 // lips
 // fins
 const fin=(bf,tf,nu=26,nn=10,pt=2)=>o.push(tag(grid(nu,nn,(a,b)=>{const p=bf(a),q=tf(a);return[lerp(p[0],q[0],b),lerp(p[1],q[1],b),lerp(p[2],q[2],b)+.004*Math.sin(a*40)*b];}),pt));
 const L=kind==='trout';
 fin(a=>[-1+.03,lerp(.036,-.036,a)*(L?1.15:.8),0],a=>{const y=lerp(1,-1,a);return[-1.13-.09*Math.pow(Math.abs(y),1.5),y*(L?.135:.105),0];},40,14);
 const dA=L?.42:.46,dB=L?.58:.56;fin(a=>[-lerp(dA,dB,a),T(lerp(dA,dB,a))-.008,0],a=>[-lerp(dA+.06,dB+.05,a),T(.5)+(L?.075:.1)*Math.pow(1-a,.5)*Math.min(1,a*7+.3),0]);
 if(L)fin(a=>[-lerp(.79,.825,a),T(.8)-.006,0],a=>[-lerp(.82,.87,a),T(.8)+.034*(1-a*.4),0],8,6);
 fin(a=>[-lerp(.7,.79,a),B(lerp(.7,.79,a))+.006,0],a=>[-lerp(.75,.82,a),B(.7)-.075*Math.pow(1-a,.6)*Math.min(1,a*7+.3),0]);
 for(const s of[1,-1]){fin(a=>[-lerp(.225,.25,a),-.055-.02*a,s*W(.23)*.86],a=>[-lerp(.33,.40,a*a),-.075-.075*a,s*(W(.23)+.075-.03*a)],18,8,3);fin(a=>[-lerp(.5,.53,a),B(.5)+.02,s*.02],a=>[-lerp(.58,.62,a),B(.5)-.05-.01*a,s*(.045-.02*a)],14,7,3);}
 const e=S.eye;for(const s of[1,-1]){const g=xf(sphere(28,20),[-e[0],e[1],s*(W(e[0])*.80)],[0,0,0],[e[2],e[2],e[2]*.62]);const p=g.attributes.position,a=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){a[i*4]=4;a[i*4+1]=(p.getX(i)+e[0])/e[2];a[i*4+2]=(p.getY(i)-e[1])/e[2];a[i*4+3]=1;}g.setAttribute('aC',new THREE.BufferAttribute(a,4));o.push(g);}
 return merge(o);}
const geoC={};
export function fish(kind){geoC[kind]??=fishGeo(kind);const S=FS[kind];const U={uOpen:u(0),uPh:u(0),uAmp:u(.06),uBend:u(0),uHin:u(S.hinge),uKind:u(kind==='trout'?1:0),uCook:u(0)};
 const m=mesh(geoC[kind],mat({uniforms:U,col:true,pre:fishPre,vert:`p=fdef(p,n);`,bump:true,surf:`
 int k=int(vC.r+.5);float f=-vO.x,y=vO.y;float side=sign(vO.z);
 if(k==0){
  float T=uKind>.5?.112:.087;float yy=y/T;
  float ns=uKind>.5?150.:78.;vec2 q=vec2(f*ns,y*ns*1.25);q.x+=.5*mod(floor(q.y),2.);vec2 c=fract(q)-vec2(.35,.5);float sc=smoothstep(.75,.25,length(c*vec2(1.,.95)));float body=smoothstep(.17,.24,f)*smoothstep(1.02,.9,f);
  float r1=h21(floor(q));h=sc*.0016*body*(uKind>.5?.6:1.)+fbm2(vO.xy*60.)*.0006;
  float gill=abs(f-(.205+.03*cos(y*24.)-.35*y*y*8.));float gl=smoothstep(.006,.0,gill)*step(-.07,y)*step(y,.055);h-=gl*.004;
  float op=smoothstep(.004,.0,abs(f-(.155+.4*y*y*10.)))*step(y,.02)*.5;h-=op*.0016;
  vec3 back,sidec,belly;
  if(uKind>.5){back=vec3(.10,.12,.035);sidec=vec3(.52,.42,.17);belly=vec3(.86,.78,.58);}else{back=vec3(.07,.13,.09);sidec=vec3(.62,.68,.66);belly=vec3(.92,.92,.86);}
  alb=mix(belly,sidec,smoothstep(-.85,-.3,yy));alb=mix(alb,back,smoothstep(.05,.75,yy+.12*fbm2(vO.xy*30.)));
  if(uKind>.5){alb=mix(alb,vec3(.85,.22,.16),exp(-yy*yy*22.)*.55*smoothstep(.1,.3,f));
   for(int j=0;j<2;j++){vec2 g=vO.xy*(j==0?26.:17.)+float(j)*5.3+side*3.;vec2 i=floor(g),l=fract(g)-.5;vec2 o=(h22(i)-.5)*.55;float d=length(l-o),rr=.13+.12*h21(i+9.);float on=step(j==0?.45:.62,h21(i+4.))*smoothstep(.13,.2,f);
    if(j==0)alb=mix(alb,vec3(.03,.025,.015),smoothstep(rr,rr*.6,d)*on*smoothstep(-.35,.15,yy));
    else{alb=mix(alb,vec3(.75,.78,.72),smoothstep(rr*1.5,rr*1.2,d)*on*.6*smoothstep(.7,.3,abs(yy)));alb=mix(alb,vec3(.85,.09,.03),smoothstep(rr*.95,rr*.7,d)*on*smoothstep(.7,.3,abs(yy)));}}
   metal=.25*body*smoothstep(.6,-.2,yy);rough=.3;}
  else{alb=mix(alb,vec3(.05,.08,.09),exp(-pow((yy-.12)*5.,2.))*.8*smoothstep(.06,.2,f));alb=mix(alb,vec3(.95,.55,.18),exp(-pow((yy+.32)*6.,2.))*.35);metal=.5*smoothstep(.75,.0,yy);rough=.24;}
  alb*=.82+.3*r1*body+.1;alb+=body*(1.-sc)*-.12*alb;alb*=1.-gl*.6;
  vec3 ir=.5+.5*cos(6.28*(vec3(0.,.33,.67)+nv*1.5+f*2.));alb+=ir*pow(1.-nv,2.)*.14;
  alb=mix(alb,mix(vec3(.45,.17,.10),alb,.4),smoothstep(.02,.0,f)*.8);
  {float mb=smoothstep(.0058,.0030,abs(vO.y))*smoothstep(uHin+.012,uHin-.012,f)*smoothstep(.12,.5,uOpen);alb=mix(alb,mix(vec3(.55,.16,.13),vec3(.07,.012,.012),smoothstep(.0,uHin,f)),mb);rough=mix(rough,.5,mb);rim*=1.-mb;metal*=1.-mb;ao*=1.-.6*mb;}
  if(uCook>.5){float ch=fbm2(vO.xy*vec2(26.,40.));alb=mix(vec3(.72,.38,.12),vec3(.16,.06,.02),smoothstep(.35,.75,ch+.25*yy));alb=mix(alb,vec3(.9,.6,.28),smoothstep(-.2,-.9,yy)*.6);
    float cut=abs(fract((f+y*.7)*7.)-.5)*step(.27,f)*step(f,.72);float cc=smoothstep(.44,.49,cut);alb=mix(alb,vec3(.95,.78,.6),cc);h-=cc*.006;metal=0.;rough=.28;f0=.06;}
 }else if(k==1){alb=mix(vec3(.75,.32,.26),vec3(.10,.015,.012),smoothstep(.0,.09,f));rough=.25;ao=1.-smoothstep(.01,.12,f)*.9;rim=.2;trans=.25;h=.002*sin(f*260.);if(uCook>.5)alb*=.4;}
 else if(k==4){float r=length(vC.gb);float a=atan(vC.b,vC.g);vec3 ir=uKind>.5?mix(vec3(.95,.62,.16),vec3(.35,.2,.05),n2(vec2(a*9.,r*4.))):mix(vec3(.95,.93,.8),vec3(.6,.55,.35),n2(vec2(a*9.,r*4.)));alb=mix(vec3(.006),ir,smoothstep(.44,.5,r));alb=mix(alb,vec3(.04),smoothstep(.86,.96,r));rough=.06;f0=.06;metal=smoothstep(.44,.5,r)*.3;emi=ir*.12*smoothstep(.44,.5,r)*(1.-smoothstep(.86,.96,r));emi+=vec3(1.)*smoothstep(.17,.1,length(vC.gb-vec2(.22,.34)));if(uCook>.5){alb=vec3(.85,.82,.74);emi=vec3(0);}}
 else{float ray=abs(fract(vU.x*(k==2?22.:14.))-.5)*2.;alb=uKind>.5?mix(vec3(.55,.33,.12),vec3(.75,.3,.12),vU.y):mix(vec3(.75,.62,.35),vec3(.95,.42,.1),vU.y*.8);alb*=.55+.6*ray;
  if(uKind>.5&&k==2)alb=mix(alb,vec3(.09,.06,.03),smoothstep(.34,.2,length(fract(vO.xy*30.+.2*n2(vO.xy*40.))-.5))*.5*smoothstep(1.,.3,vU.y));trans=1.1;wrap=.4;rough=.35;h=ray*.0015;float ed=vU.y+.09*n2(vec2(vU.x*22.,3.));alpha=ed>1.02?0.:1.;if(uCook>.5){alb=vec3(.12,.05,.02);}}
 `}));m.U=U;m.kind=kind;return m;}
/* ---------- 5. heron. local: feet y=0, facing +x, height ~1 ---------- */
function featherGeo(){return grid(14,4,(a,b)=>{const w=Math.pow(Math.sin(Math.min(1,a*1.02+.05)*3.0),.45)*.5*(1-.25*a);const s=(b-.5)*2;return[a,s*w*(s>0?.8:1),-.10*a*a+.10*(1-s*s)*w];});}
const fMat=()=>mat({col:false,attr:'attribute vec3 iC;varying vec3 vI;',pre:'',vert:`vI=iC;`,bump:true,surf:'' });
export function heron(){
 const g=new THREE.Group();const fg=featherGeo();
 const mk=(list)=>{const G2=fg.clone();const m=mat({attr:'attribute vec3 iC;',pre:'varying vec3 vI;',vert:'vI=iC;',bump:true,surf:`float s=(vU.y-.5)*2.;float shaft=smoothstep(.07,.0,abs(s));float barb=sin((vU.x*110.-abs(s)*14.));alb=vI*(.80+.3*vU.x)*(.97+.03*barb);alb=mix(alb,vI*1.5+.08,shaft*.6);alb*=1.-.45*smoothstep(.75,1.,abs(s))*step(s,0.);h=barb*.0004*vU.x+shaft*.006;trans=.35;tcol=vec3(1.2,.95,.7);rough=.55;wrap=.15;float sp=sin(vU.x*37.+vI.r*90.);if(abs(s)>.82+.16*sp)alpha=0.;`});
  G2.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>l.c)),3));return inst(G2,m,list.map(l=>l.m));};
 const wing=(s)=>{const L=[],R=rng(s>0?1:2);// wing plane: x'=outward, y'=trailing(-)
  const arm=new THREE.CatmullRomCurve3([V(0,0,0),V(.12,.05,0),V(.25,.13,0),V(.33,.11,0),V(.38,.08,0)]);
  const put=(p,ang,len,w,c,z,tw=0)=>{const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2+tw,0,ang,'ZXY'));L.push({m:M4(V(p.x,p.y,z),q,V(len,len*.55,w)),c});};
  for(let i=0;i<10;i++){const k=i/9;put(arm.getPoint(.82+.18*k),lerp(-1.35,.12,Math.pow(k,1.1)),lerp(.29,.36,Math.sin(k*2.4)),.075,[.05+.02*R(),.06,.085],-.004*i,.25);}
  for(let i=0;i<17;i++){const k=i/16;put(arm.getPoint(.03+.8*k),lerp(-1.85,-1.38,k),lerp(.2,.27,k),.072,[.10+.03*R(),.115,.145],.010-.0006*i,.12);}
  for(let i=0;i<20;i++){const k=i/19;put(arm.getPoint(.02+.95*k),lerp(-1.8,-.75,k*k),lerp(.14,.155,k),.055,[.27+.04*R(),.31,.37],.02,.1);}
  for(let i=0;i<24;i++){const k=i/23;put(arm.getPoint(.01+.97*k),lerp(-1.75,-.6,k*k),.085,.042,[.42+.06*R(),.47,.53],.03,.1);}
  for(let i=0;i<30;i++){const k=i/29;const p=arm.getPoint(.01+.98*k);p.y+=.018;put(p,lerp(-1.6,-.4,k*k),.05,.03,[.55,.6,.65],.038,.1);}
  const h=new THREE.Group(),w=new THREE.Group();w.add(mk(L));const am=mesh(tube(arm,x=>.0135*(1-x*.6),20,10),mat({surf:'alb=vec3(.5,.55,.6);rough=.7;'}));am.position.z=.012;w.add(am);h.add(w);h.w=w;return h;};
 const wl=wing(1),wr=wing(-1);
 const bodyPts=curve([0,.12,.3,.55,.78,.92,1],[.01,.05,.085,.115,.1,.062,.04]);
 const bc=new THREE.CatmullRomCurve3([V(-.27,.47,0),V(-.15,.53,0),V(0,.585,0),V(.11,.63,0),V(.155,.67,0)]);
 const pm=mat({bump:true,col:true,surf:`float part=vC.r;vec2 q=vec2(vU.x*(part<.5?17.:40.),vU.y*(part<.5?18.:16.));q.y+=.5*mod(floor(q.x),2.);vec2 c=fract(q)-vec2(.2,.5);float sc=smoothstep(.75,.2,length(c));h=n2(vU*vec2(part<.5?26.:60.,part<.5?260.:150.))*.0011;
  float bel=sin(vU.y*6.2832-1.5708);if(part<.5){alb=mix(vec3(.24,.29,.37),vec3(.78,.79,.80),smoothstep(.25,.85,vC.g));alb*=.9+.2*n2(vU*vec2(26.,260.));}
  else{alb=vec3(.82,.82,.80);float st=smoothstep(.62,.9,vC.g)*step(.42,fract(vU.x*13.+n2(vU*40.)*.3));alb=mix(alb,vec3(.03,.035,.05),st);alb*=.93+.10*n2(vU*vec2(60.,150.));}rough=.75;wrap=.25;trans=.12;`});
 const cg=(g,part,front)=>{const n=g.attributes.normal,a=new Float32Array(n.count*4);for(let i=0;i<n.count;i++){a[i*4]=part;a[i*4+1]=clamp(front(n.getX(i),n.getY(i)));}g.setAttribute('aC',new THREE.BufferAttribute(a,4));return g;};
 const body=mesh(cg(tube(bc,bodyPts,46,40),0,(x,y)=>.5*x-.75*y+.1),pm);g.add(body);
 // back feather cape and tail
 const cap=[],R=rng(9);for(let i=0;i<150;i++){const k=R(),a=(R()-.5)*2.5,p=bc.getPoint(.1+.75*k),r=bodyPts(.1+.75*k)*1.0;cap.push({m:M4(V(p.x+.03,p.y+r*Math.cos(a)*.98,r*Math.sin(a)*1.02),new THREE.Quaternion().setFromEuler(new THREE.Euler(a,0,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI+.42))),V(.10+.05*R(),-.05,.05)),c:[.33+.08*R(),.38,.45]});}
 for(let i=0;i<9;i++){const a=(i-4)*.09;cap.push({m:M4(V(-.2,.5,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI+.3))),V(.19,-.19,.06)),c:[.2,.23,.29]});}
 g.add(mk(cap));
 wl.position.set(.045,.625,.075);wr.position.set(.045,.625,-.075);g.add(wl,wr);
 // legs
 const lm=mat({bump:true,surf:`float s=sin(vU.x*120.);h=s*.00025;alb=mix(vec3(.42,.36,.2),vec3(.6,.45,.2),n2(vU*20.))*(.96+.04*s);alb=mix(alb,vec3(.34,.38,.45)*(.8+.4*n2(vU*vec2(30.,90.))),smoothstep(.40,.425,vO.y));rough=.45;`});
 const leg=(x,z,kx)=>{const o=[tube([V(x*.5,.5,z),V(x*.5-.015,.43,z)],k=>lerp(.045,.018,k),8,12),tube([V(x*.5-.015,.44,z),V(kx,.235,z),],k=>.0115,10,10),xf(sphere(14,10),[kx,.235,z],[0,0,0],.0165),tube([V(kx,.235,z),V(x,.015,z)],k=>.0095,12,10)];for(let i=0;i<4;i++){const a=[.0,.5,-.5,3.14][i];o.push(tube([V(x,.018,z),V(x+.05*Math.cos(a),.016,z+.05*Math.sin(a)),V(x+.095*Math.cos(a),.003,z+.095*Math.sin(a))],k=>.0065*(1-.6*k),8,7));}return merge(o);};
 g.add(mesh(merge([leg(.02,.04,-.04),leg(-.09,-.04,-.12)]),lm));
 // neck (rebuilt per frame) and head
 const neck=mesh(cg(tube([V(0,0,0),V(0,1,0)],()=>.03,40,20),1,()=>0),pm);g.add(neck);
 const head=new THREE.Group();g.add(head);// local: beak tip at origin, beak along -x -> head at x=-.2
 const hm=mat({bump:true,surf:`float f=-vO.x-.17;alb=vec3(.86,.86,.84);float st=smoothstep(.006,-.004,abs(vO.y-.012-.12*(f-.03))-.011*smoothstep(-.0,.06,f+.01));alb=mix(alb,vec3(.02,.025,.04),st);h=n2(vO.xy*vec2(90.,400.))*.0008;rough=.6;wrap=.2;`});
 head.add(mesh(xf(sphere(36,24),[-.208,.004,0],[0,0,-.06],[.052,.031,.027]),hm));
 const bm=mat({bump:true,surf:`alb=mix(vec3(.9,.5,.1),vec3(.45,.24,.07),smoothstep(-.12,.0,vO.x)*.7+n2(vO.xy*vec2(30.,200.))*.3);rough=.3;f0=.05;h=n2(vO.xy*vec2(20.,500.))*.0007;trans=.3;`});
 const bk=s=>grid(24,20,(a,b)=>{const r=.0175*Math.pow(1-a,.75)+.0012,an=b*6.283;const y=Math.sin(an),z=Math.cos(an);return[-.178*(1-a),s>0?Math.max(y,0)*r:Math.min(y,0)*r*.85,z*r*.72];},true);
 const up=mesh(bk(1),bm),lo=new THREE.Group();const lom=mesh(bk(-1),bm);lom.position.x=.175;lo.position.x=-.175;lo.add(lom);head.add(up,lo);
 for(const s of[1,-1]){const e=mesh(xf(sphere(24,16),[0,0,0],[0,0,0],[.0092,.0092,.005]),mat({surf:`float r=length(vO.xy)/.0092;alb=mix(vec3(.005),vec3(1.,.72,.05),smoothstep(.45,.52,r));alb=mix(alb,vec3(.02),smoothstep(.88,.96,r));emi=alb*.35+vec3(1.)*smoothstep(.2,.12,length(vO.xy/.0092-vec2(.2,.35)));rough=.05;`}));e.position.set(-.188,.012,s*.0235);head.add(e);}
 const plume=mesh(merge([0,1,2].map(i=>tube([V(-.25,.016,.006*(i-1)),V(-.30,.02,.012*(i-1)),V(-.40,-.01-.02*i,.02*(i-1))],k=>.0042*(1-k*.8),14,6))),mat({surf:'alb=vec3(.02,.025,.04);rough=.4;'}));head.add(plume);
 const ng0=neck.geometry;
 // tip: local beak tip; dir: beak direction angle (rad)
 g.pose=(tip,ang,open,flap,spread)=>{head.position.copy(tip);head.rotation.z=ang;lo.rotation.z=-open;const d=V(Math.cos(ang),Math.sin(ang),0);const H=tip.clone().addScaledVector(d,-.245);const B=V(.145,.655,0);
  const dist=H.distanceTo(B),sl=(1-ss(.26,.47,dist))*ss(B.y-.10,B.y+.07,H.y);
  const p1=B.clone().lerp(H,.33).lerp(V(B.x+.085,B.y+.035,0),sl),p2=B.clone().lerp(H,.66).add(V(.02*(1-sl),.03*(1-sl),0)).lerp(V(lerp(B.x,H.x,.12),lerp(B.y,H.y,.5)+.115,0),sl),p3=H.clone().addScaledVector(d,-.05).add(V(-.01,.035,0));
  const c=new THREE.CatmullRomCurve3([B.clone().add(V(-.07,-.05,0)),B,p1,p2,p3,H,H.clone().addScaledVector(d,.035)],false,'centripetal');
  const n=cg(tube(c,k=>lerp(.074,.0225,Math.pow(k,.42)),90,26),1,(x,y)=>x*.75-y*.65);neck.geometry.dispose();neck.geometry=n;
  for(const [w,s] of[[wl,1],[wr,-1]]){const e=flap,X=V(-.35-.25*(1-spread),Math.sin(e),s*Math.cos(e)).normalize(),Y=V(1,-.12,0).addScaledVector(X,-V(1,-.12,0).dot(X)).normalize(),Z=X.clone().cross(Y).multiplyScalar(s);
   w.matrixAutoUpdate=false;w.matrix.makeBasis(X.multiplyScalar(spread),Y,Z).setPosition(.045,.63,.07*s);}
 };
 return g;}
/* ---------- 6. bear. local: shoulder height ~1, facing +x ---------- */
export function bear(nFur=85000){
 const g=new THREE.Group();const R=rng(21);
 const F=(x,y,z)=>{const az=Math.abs(z);
  let d=sdE(x,y,z,[-.05,.72,0],[.62,.34,.32]);d=smin(d,sdE(x,y,z,[.42,.84,0],[.34,.34,.29]),.25);d=smin(d,sdE(x,y,z,[-.55,.7,0],[.36,.36,.31]),.25);
  d=smin(d,sdC(x,y,z,[.5,.82,0],[.88,.80,0],.27,.2),.2);// neck
  d=smin(d,sdE(x,y,z,[.98,.82,0],[.2,.185,.185]),.1);// skull
  d=smin(d,sdE(x,y,az,[.96,.76,.1],[.12,.11,.09]),.08);
  d=smin(d,sdC(x,y,z,[1.08,.79,0],[1.30,.755,0],.092,.066),.07);// upper muzzle
  d=smin(d,sdE(x,y,az,[.93,.985,.135],[.035,.065,.055]),.035);// ears
  // legs: charging
  d=smin(d,sdC(x,y,z,[.42,.7,.2],[.62,.36,.23],.17,.115),.14);d=smin(d,sdC(x,y,z,[.62,.36,.23],[.80,.12,.23],.11,.095),.08);d=smin(d,sdE(x,y,z,[.88,.09,.23],[.15,.075,.1]),.06);
  d=smin(d,sdC(x,y,z,[.36,.66,-.2],[.30,.34,-.22],.17,.12),.14);d=smin(d,sdC(x,y,z,[.30,.34,-.22],[.26,.07,-.22],.11,.1),.08);d=smin(d,sdE(x,y,z,[.33,.05,-.22],[.15,.07,.1]),.06);
  for(const [s,o] of[[1,-.12],[-1,.14]]){d=smin(d,sdC(x,y,z,[-.55,.62,.19*s],[-.5+o,.36,.22*s],.21,.13),.14);d=smin(d,sdC(x,y,z,[-.5+o,.36,.22*s],[-.62+o,.1,.22*s],.12,.09),.08);d=smin(d,sdE(x,y,z,[-.54+o,.05,.22*s],[.16,.07,.1]),.06);}
  return d;};
 const bg=nets(F,[-1,-.05,-.45],[1.42,1.25,.45],96);
 const pre=`uniform float uBob,uOpen;vec3 bdef(vec3 p){float w=smoothstep(.45,.95,p.x)*smoothstep(.35,.6,p.y);float a=uBob*w;vec2 c=vec2(.6,.8);float s=sin(a),k=cos(a);p.xy=c+mat2(k,s,-s,k)*(p.xy-c);return p;}
 vec3 furC(vec3 o,float r){vec3 c=mix(vec3(.17,.075,.028),vec3(.36,.19,.08),fbm3(o*3.)+.25*(r-.5));c=mix(c,vec3(.62,.42,.23),smoothstep(1.02,1.24,o.x)*smoothstep(.6,.7,o.y)*.75);c=mix(c,vec3(.06,.03,.014),smoothstep(.45,.1,o.y)*.75);return c;}`;
 const U={uBob:u(0),uOpen:u(0)};
 const skin=mesh(bg,mat({uniforms:U,pre,vert:'p=bdef(p);',surf:`alb=furC(vO,.3)*.55;rough=.9;rim=.4;`}));g.add(skin);
 // fur strands
 const S=sampleSurface(bg,nFur,R);const sg=new THREE.InstancedBufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-.8,.4,0,.8,.4,0,-.45,.75,0,.45,.75,0,0,1,0],3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(21).fill(0),3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(14).fill(0),2));sg.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);
 const iP=new Float32Array(nFur*3),iN=new Float32Array(nFur*3),iD=new Float32Array(nFur*4);let n=0;
 for(const s of S){const [x,y,z,a,b,c]=s;const face=ss(.9,1.2,x);if(x>1.27&&y>.7)continue;if(x>1.05&&b<-.35&&Math.abs(z)<.085)continue;// lips/palate
  if(Math.hypot(x-1.125,y-.865,Math.abs(z)-.105)<.03)continue;
  let L=lerp(.10,.018,face)*(.6+.6*R());if(y<.2)L*=.5;const cl=.02*Math.sin(x*31+y*17)+.02*Math.sin(z*37-y*23);let d=V(a*.55-.75+R()*.35,b*.55-.45+(R()-.5)*.35,c*.75+(R()-.5)*.35+cl*6);if(face>.5)d=V(a*.6-.8,b*.6+.05+(R()-.5)*.3,c*.7+(R()-.5)*.3);d.normalize();
  iP.set([x-a*.006,y-b*.006,z-c*.006],n*3);iN.set([a,b,c],n*3);iD.set([d.x*L,d.y*L,d.z*L,R()],n*4);n++;}
 sg.instanceCount=n;sg.setAttribute('iP',new THREE.InstancedBufferAttribute(iP,3));sg.setAttribute('iN',new THREE.InstancedBufferAttribute(iN,3));sg.setAttribute('iD',new THREE.InstancedBufferAttribute(iD,4));
 const fur=mesh(sg,mat({uniforms:U,attr:'attribute vec3 iP,iN;attribute vec4 iD;',pre,noCast:true,vert:`float t=position.y;vec3 q=iP+iD.xyz*t+iN*length(iD.xyz)*.35*t*(1.-t);q.y-=t*t*length(iD.xyz)*.25;q.x+=t*t*.012*sin(uTime*9.+iP.y*20.+iP.x*8.);q=bdef(q);vec3 q0=bdef(iP);vO=iP;vU=vec2(t,iD.w);n=normalize(iN+iD.xyz/length(iD.xyz)*.5);
  vec4 wq=M*vec4(q,1.);vec3 sd=normalize(cross(mat3(M)*(iD.xyz),wq.xyz-uCam));float wi=mix(.0056,.0021,smoothstep(.9,1.2,iP.x))*length(M[0].xyz);wq.xyz+=sd*position.x*wi*1.25;w=wq;done=true;`,
  surf:`N=normalize(vN);alb=furC(vO,vU.y)*(.4+.8*vU.x)*(.75+.5*vU.y);rough=.62;f0=.025;trans=.35*vU.x*vU.x;wrap=.25;ao=.35+.6*vU.x;rim=.35;`}));g.add(fur);
 // face
 const face=new THREE.Group();g.add(face);
 const wet=c=>mat({surf:`alb=${c};rough=.18;f0=.05;h=n3(vO*60.)*.004;rim=.6;`,bump:true});
 face.add(mesh(nets((x,y,z)=>{let d=sdE(x,y,z,[1.352,.795,0],[.045,.04,.056]);d=Math.max(d,-sdE(x,y,Math.abs(z),[1.392,.79,.026],[.02,.014,.013]));return d;},[1.28,.73,-.08],[1.42,.86,.08],30),wet('vec3(.012,.01,.012)')));
 for(const s of[1,-1]){const e=mesh(sphere(20,14),mat({surf:`alb=vec3(.03,.012,.005);rough=.04;f0=.06;emi=vec3(1.,.8,.5)*pow(max(dot(N,normalize(V+vec3(-.2,.7,0.))),0.),50.)*1.6;`}));e.scale.setScalar(.0235);e.position.set(1.125,.868,.102*s);face.add(e);}
 // mouth: palate, lower jaw, tongue, teeth
 const gum=wet('mix(vec3(.45,.08,.07),vec3(.12,.02,.02),n3(vO*14.))');
 face.add(mesh(xf(sphere(28,16),[1.15,.705,0],[0,0,-.1],[.17,.035,.058]),gum));
 const ivory=mat({surf:`alb=mix(vec3(.85,.76,.55),vec3(.95,.92,.82),smoothstep(0.,.05,abs(vO.y)));rough=.25;f0=.05;trans=.3;`});
 const cone=(x,y,z,h,r,d)=>xf(new THREE.ConeGeometry(r,h,10),[x,y+d*h/2,z],[d<0?Math.PI:0,0,0]);
 const ut=[];for(const s of[1,-1]){ut.push(cone(1.285,.70,.045*s,.085,.0155,-1));for(let i=0;i<4;i++)ut.push(cone(1.22-.045*i,.69,.056*s,.03,.014,-1));for(let i=0;i<3;i++)ut.push(cone(1.322,.70,(.008+.0125*i)*s,.028,.008,-1));}face.add(mesh(merge(ut),ivory));
 const jaw=new THREE.Group();jaw.position.set(1.0,.70,0);face.add(jaw);
 const jg=nets((x,y,z)=>{let d=sdC(x,y,z,[0,-.02,0],[.27,-.045,0],.085,.05);d=smin(d,sdC(x,y,z,[-.04,0,0],[.1,-.03,0],.11,.08),.05);return Math.max(d,-sdE(x,y,z,[.15,.03,0],[.19,.055,.05]));},[-.2,-.18,-.14],[.36,.12,.14],44);
 jaw.add(mesh(jg,mat({pre,uniforms:U,surf:`float in1=smoothstep(-.02,.0,vO.y)*step(abs(vO.z),.058);alb=mix(vec3(.24,.13,.06)*(.6+.7*n3(vO*vec3(20.,90.,90.))),vec3(.35,.06,.06),in1);rough=mix(.85,.2,in1);`})));
 jaw.add(mesh(xf(sphere(24,16),[.13,-.018,0],[0,0,.08],[.135,.02,.036]),wet('vec3(.75,.24,.24)')));
 const lt=[];for(const s of[1,-1]){lt.push(cone(.262,-.02,.036*s,.075,.0145,1));for(let i=0;i<4;i++)lt.push(cone(.2-.045*i,-.02,.05*s,.026,.013,1));for(let i=0;i<3;i++)lt.push(cone(.295,-.015,(.006+.011*i)*s,.024,.007,1));}jaw.add(mesh(merge(lt),ivory));
 g.pose=(bob,open)=>{U.uBob.value=bob;const c=V(.6,.8,0),s=Math.sin(bob),k=Math.cos(bob);face.rotation.z=bob;face.position.set(c.x-(k*c.x-s*c.y),c.y-(s*c.x+k*c.y),0);jaw.rotation.z=-open;};
 g.fur=fur;return g;}
