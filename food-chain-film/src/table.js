import * as THREE from 'three';
import {mat} from './engine.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {V,clamp,lerp,ss,rng,curve,grid,tube,lathe,merge,tag,xf,sphere,smin,sdE,sdC,nets,inst,M4,mesh} from './geo.js';
import {fish} from './creatures.js';
const u=x=>({value:x});
/* bowl: units where water radius =1 at y=0; painted mountains inside */
export const bowlMat=()=>mat({bump:true,surf:`float a=atan(vO.z,vO.x);float r=length(vO.xz);float y=vO.y;alb=vec3(.86,.85,.80);
 float inside=step(vU.x,.36);vec3 blue=vec3(.05,.13,.36);
 float hill=0.;float yy=y;for(int i=0;i<4;i++){float k=float(i);float hh=.40-.095*k+.13*(fbm2(vec2(a*(2.2+k*1.3)+k*9.,1.+k))-.45)*2.+.035*(n2(vec2(a*22.,k))-.5);float m=smoothstep(.006,-.006,yy-hh);hill=max(hill,m*inside);alb=mix(alb,mix(vec3(.62,.70,.80),blue,(k+.6)/4.)*(1.-.35*smoothstep(hh-.16,hh-.02,yy)*0.)+vec3(.25)*smoothstep(hh,hh-.14,yy)*(1.-k/4.),m*inside);}
 if(uBroth<.995&&hill<.5&&fract(h21(gl_FragCoord.xy)+uJit.x)>uBroth)discard;
 float band=smoothstep(.004,-.004,abs(y-.505)-.010)+smoothstep(.003,-.003,abs(y-.475)-.003);alb=mix(alb,blue,min(band,1.));
 float out1=1.-inside;float vine=smoothstep(.012,.004,abs(y-.1-.06*sin(a*9.)));float leaf=smoothstep(.05,.04,length(vec2(fract(a*9./3.1416)-.5,(y-.1)*3.-.12*sin(a*18.))));alb=mix(alb,blue,max(vine,leaf*.8)*out1*step(-.3,y));
 rough=.12;f0=.05;h=fbm2(vec2(a*14.,y*10.))*.004;`});
export function bowlGeo(){const p=[];const add=(...q)=>p.push(q);// inner bottom -> rim -> outside -> foot
 for(let i=0;i<=14;i++){const k=i/14;add(1.24*Math.sin(k*1.45)*1.0,-.62+1.2*Math.pow(1-Math.cos(k*1.5),.9)*1.03);}
 const R=p[p.length-1][0],Y=p[p.length-1][1];for(let i=1;i<=8;i++){const a=i/8*Math.PI;add(R+.03-.03*Math.cos(a),Y+.03*Math.sin(a));}
 for(let i=1;i<=14;i++){const k=1-i/14;add(.45+(R+.06-.45)*Math.sin(k*1.45)/Math.sin(1.45),-.70+(Y+.70)*Math.pow(1-Math.cos(k*1.5),.9)/Math.pow(1-Math.cos(1.5),.9));}
 add(.45,-.72);add(.44,-.80);add(.38,-.80);add(.37,-.72);add(0.01,-.72);return lathe(p,160);}
/* broccoli = forest */
export function broccoliGeo(seed,det=1){const R=rng(seed),o=[],b=[];o.push(tag(tube([V(0,-.25,0),V(.01,.1,0),V(0,.42,0)],k=>lerp(.13,.10,k)*(1+.25*Math.pow(k,4)),12,14),0));
 const N=15;for(let i=0;i<N;i++){const y=1-i/N*.95,a=i*2.39996,r=Math.sqrt(1-y*y);const c=V(r*Math.cos(a)*.36,.62+y*.26,r*Math.sin(a)*.36);o.push(tag(tube([V(c.x*.15,.3,c.z*.15),V(c.x*.6,.48,c.z*.6),c],k=>.05,8,8),0));const s=.17+.05*R();
  for(let j=0;j<42;j++){const yy=1-j/42*1.35,aa=j*2.39996+R(),rr=Math.sqrt(Math.max(0,1-yy*yy));const d=V(rr*Math.cos(aa),yy,rr*Math.sin(aa)).multiplyScalar(s*(.92+.16*R())).add(c);let q=new THREE.IcosahedronGeometry(det?1:1.12,det);q.deleteAttribute('uv');q.deleteAttribute('normal');q=mergeVertices(q);q.setAttribute('normal',q.attributes.position.clone());b.push(tag(xf(q,d.toArray(),[0,0,0],.036+.014*R()),1,R(),clamp((d.y-.45)/.5)));}}
 return merge([...o,...b]);}
export const broccoliMat=()=>mat({col:true,bump:true,surf:`float f=n3(vO*90.);if(vC.r<.5){alb=mix(vec3(.42,.58,.22),vec3(.62,.72,.38),vU.x);rough=.4;}else{alb=mix(vec3(.05,.17,.03),vec3(.19,.36,.07),vC.b*.8+.3*vC.g)*(.6+.7*f);h=f*.012;rough=.5;ao=.35+.65*vC.b;}trans=.25;wrap=.25;`});
export function dillGeo(seed){const R=rng(seed),o=[];const seg=(a,b,w)=>o.push(tube([a,a.clone().lerp(b,.5),b],k=>w*(1-.6*k),3,4));seg(V(0,-.1,0),V(0,1,0),.016);
 for(let i=0;i<20;i++){const y=.12+i*.044,L=.36*(1-y)+.05;for(let s=0;s<3;s++){const a=i*1.1+s*2.09;const p=V(0,y,0),q=V(Math.cos(a)*L,y+L*.12,Math.sin(a)*L);seg(p,q,.008);for(let j=1;j<6;j++){const m=p.clone().lerp(q,j/6);for(const d of[1,-1])seg(m,m.clone().add(V(Math.cos(a+d*.9)*L*.28,.03+.02*R(),Math.sin(a+d*.9)*L*.28)),.0055);}}}
 return merge(o);}
/* people: units cm, seated at origin facing +z, table top at y=0 */
export function person(o){const g=new THREE.Group();const s=o.s||1;const hy=o.hy||44;
 const lean=o.lean||0;const H=[0,hy,lean];
 const cloth=(x,y,z)=>{const ax=Math.abs(x);let d=sdE(x,y,z,[0,8,-3],[16*s,24*s,10.5*s]);d=smin(d,sdC(ax,y,z,[6*s,hy-19*s,lean*.5-1],[16*s,hy-22.5*s,lean*.5-1],6.2*s,5.6*s),7);d=smin(d,sdC(x,y,z,[0,hy-20*s,lean*.4],[0,hy-13*s,lean*.8],6*s,5.4*s),3);
  for(const a of o.arms)d=smin(d,smin(sdC(x,y,z,a[0],a[1],5*s,4.1*s),sdC(x,y,z,a[1],a[2],4.1*s,3.1*s),2.5),2.5);return d;};
 const knit=mat({bump:true,uniforms:{uA:{value:new THREE.Color(...o.cloth)},uB:{value:new THREE.Color(...(o.cloth2||o.cloth))}},pre:'uniform vec3 uA,uB;',surf:`vec2 q=vec2(atan(vO.x,vO.z+3.)*22.,vO.y*1.5);float c=abs(fract(q.x)-.5);float k=sin(q.y*6.28+c*7.);h=k*.12+(.5-c)*.22;float st=smoothstep(.3,.36,abs(fract(vO.y*.085+.2)-.5));alb=mix(uA,uB,${o.stripe?'st':'0.'})*(.75+.25*k*.5+.12);rough=.95;f0=.02;wrap=.25;rim=.8;`});
 g.add(mesh(nets(cloth,[-26,-16,-16],[26,hy-6*s,o.zmax||30],74),knit));
 const skinM=mat({bump:true,uniforms:{uA:{value:new THREE.Color(...o.skin)},uH:{value:V(...H)}},pre:'uniform vec3 uA,uH;',surf:`vec3 q=vO-uH;alb=uA*(.94+.12*n3(vO*1.3));float ck=smoothstep(3.4,.8,length(vec2(abs(q.x)-${(4.6*s).toFixed(2)},q.y+${(2.6*s).toFixed(2)})))*step(0.,q.z);alb=mix(alb,uA*vec3(1.15,.62,.55),ck*.55);float ns=smoothstep(2.2,.6,length(q-vec3(0.,${(-1.2*s).toFixed(2)},${(9.6*s).toFixed(2)})));alb=mix(alb,uA*vec3(1.1,.75,.68),ns*.4);rough=.48;f0=.035;wrap=.35;tcol=vec3(1.3,.5,.35);trans=.35;h=n3(vO*7.)*.015;`});
 const head=(x,y,z)=>{x-=H[0];y-=H[1];z-=H[2];const ax=Math.abs(x);let d=sdE(x,y,z,[0,1.5*s,0],[8*s,9.6*s,8.6*s]);d=smin(d,sdE(x,y,z,[0,-4*s,1.2*s],[6.2*s,6*s,6.4*s]),4*s);d=smin(d,sdE(ax,y,z,[4.1*s,-2.8*s,4.4*s],[2.9*s,2.6*s,2.6*s]),2.2*s);d=smin(d,sdE(x,y,z,[0,-1.2*s,8.7*s],[1.5*s,1.55*s,1.8*s]),1.3*s);d=smin(d,sdE(x,y,z,[0,-7.6*s,5.4*s],[2.6*s,1.9*s,2*s]),2*s);d=smin(d,sdE(ax,y,z,[8.1*s,-.6*s,-.4*s],[1.2*s,2.5*s,1.8*s]),.7*s);d=smin(d,sdC(x,y,z,[0,-7*s,-1.5*s],[0,-16*s,-2*s],4.1*s),2*s);
  d=smin(d,sdE(ax,y,z,[3.4*s,2.6*s,7.2*s],[2.6*s,.9*s,1.1*s]),1.4*s);return d;};
 g.add(mesh(nets(head,[-11*s,hy-18*s,lean-10*s],[11*s,hy+12.5*s,lean+12.5*s],84),skinM));
 // hands
 const hg=(a)=>{const h=a[2],dz=V(a[2][0]-a[1][0],a[2][1]-a[1][1],a[2][2]-a[1][2]).normalize();return(x,y,z)=>{const c=V(...h).addScaledVector(dz,4.6*s);let d=sdE(x,y,z,c.toArray(),[3.1*s,2*s,3.9*s]);const sx=Math.sign(h[0])||1;const side=V(-dz.z,0,dz.x).normalize();for(let i=0;i<4;i++){const b=c.clone().addScaledVector(side,(i-1.5)*1.5*s).addScaledVector(dz,2.6*s);const t=b.clone().addScaledVector(dz,(3.6-.35*Math.abs(i-1.3))*s);t.y-=1.4*s;d=smin(d,sdC(x,y,z,b.toArray(),t.toArray(),.85*s,.72*s),.35*s);}const t0=c.clone().addScaledVector(side,sx*-1*2.2*s);d=smin(d,sdC(x,y,z,t0.toArray(),t0.clone().addScaledVector(dz,3*s).addScaledVector(side,sx*-1.2*s).toArray(),1*s,.8*s),.8*s);return d;};};
 for(const a of o.arms)if(!a.noHand){const f=hg(a),c=a[2];g.add(mesh(nets(f,[c[0]-9,c[1]-6,c[2]-9],[c[0]+9,c[1]+6,c[2]+12],52),skinM));}
 // face lines
 const ink=mat({surf:`alb=vec3(.05,.025,.018);rough=.5;`}),L=[];const P=(x,y,z)=>V(H[0]+x*s,H[1]+y*s,H[2]+z*s);
 const surfZ=(x,y)=>{let z=14*s;for(let i=0;i<40;i++){const d=head(H[0]+x*s,H[1]+y*s,H[2]+z);if(d<.01)break;z-=d*.8;}return z/s;};
 const line=(pts,r)=>L.push(tube(pts.map(([x,y])=>P(x,y,surfZ(x,y)+.02)),k=>r*s*(.35+Math.sin(k*3.14)*.75),16,7));
 for(const q of[1,-1]){const e=o.eye??1;line([[q*1.7,.55-.1*e],[q*2.5,.55+.5*e],[q*3.4,.6+.62*e],[q*4.3,.5+.4*e],[q*5,.3-.15*e]],.25);line([[q*5,.3],[q*5.5,.55]],.13);}
 if(o.mouth!==0)line([[-2.5,-4.7],[-1.3,-5.35],[0,-5.55],[1.3,-5.35],[2.5,-4.7]],.2);else L.push(xf(sphere(14,10),P(0,-5.1,surfZ(0,-5.1)-.1).toArray(),[0,0,0],[1.0*s,.8*s,.5*s]));
 g.add(mesh(merge(L),ink));
 const hairM=mat({bump:true,uniforms:{uA:{value:new THREE.Color(...o.hair)}},pre:'uniform vec3 uA;',surf:`float a=atan(vO.x,vO.z-${lean.toFixed(1)});float st=n2(vec2(a*26.,vO.y*.25))+.6*n2(vec2(a*70.,vO.y*.4));h=st*.35;alb=uA*(.55+.6*st);rough=.42;f0=.05;wrap=.2;rim=1.2;`});
 const br=[];for(const q of[1,-1])br.push(tube([[q*1.6,3.1],[q*3.2,3.75],[q*5,3.1]].map(([x,y])=>P(x,y,surfZ(x,y)+.05)),k=>.36*s*(.4+.7*Math.sin(k*2.6+.3)),12,7));g.add(mesh(merge(br),hairM));
 const hr=(x,y,z)=>{const X=x-H[0],Y=y-H[1],Z=z-H[2],ax=Math.abs(X);let d=sdE(X,Y,Z,[0,2.6*s,-1.1*s],[9*s,10*s,9.2*s]);// cut face
   const part=5.6*s+(o.fringe||0)*s-.09*ax*ax/s*(o.part||.6);const cut=Math.max(Y<part?1:-1,0);d=Math.max(d,-(Math.max(-(Z-1.4*s),Y-part)));d=Math.max(d,-(Y+ (o.long||3)*s));
   if(o.long>6)d=smin(d,sdE(X,Y,Z,[0,-4*s,-3.6*s],[8.8*s,10.5*s,6*s]),2*s);if(o.bun)d=smin(d,sdE(X,Y,Z,[0,10.6*s,-5.6*s],[4.3*s,4*s,4.3*s]),1.2*s);if(o.beard){let b=sdE(X,Y,Z,[0,-6.6*s,2.8*s],[6.4*s,4.4*s,6*s]);b=Math.max(b,-sdE(X,Y,Z,[0,-3.6*s,7*s],[4.4*s,2.5*s,5*s]));d=Math.min(d,b);}return d;};
 g.add(mesh(nets(hr,[-12*s,hy-18*s,lean-14*s],[12*s,hy+17*s,lean+11*s],80),hairM));
 g.skinM=skinM;g.knit=knit;return g;}
export function handSpoon(skinM){// spoon bowl centre at origin, handle toward -z/up
 const g=new THREE.Group();const m=mat({bump:true,surf:`alb=vec3(.95,.86,.68);metal=.75;rough=.36;h=n2(vO.xz*8.)*.004;`});
 const sp=grid(20,40,(a,b)=>{const t=b*6.2832,r=a;return[2.1*r*Math.cos(t),.95*(r*r-1)*1.0+.95,3.1*r*Math.sin(t)*(1-.12*Math.sin(t))];},true);g.add(mesh(sp,m));
 g.add(mesh(tube([V(0,.9,-3.0),V(0,1.5,-4.5),V(0,3.8,-9),V(0,7.2,-16),V(0,8.2,-19)],k=>.38+.25*k*k,28,10),m));
 const soup=mesh(xf(new THREE.CircleGeometry(1,32),[0,.7,0],[-Math.PI/2,0,0],[1.8,2.7,1]),mat({surf:`alb=vec3(.62,.27,.05);rough=.05;f0=.05;emi=alb*.1;`}));g.add(soup);g.soup=soup;
 const f=(x,y,z)=>{let d=sdE(x,y,z,[1.2,6.2,-16.2],[2.6,3.3,3.6]);for(let i=0;i<4;i++){const zz=-13.6-1.55*i,yy=6.0+.72*i;d=smin(d,sdC(x,y,z,[2.6,yy+1.4,zz-.3],[-.6,yy+1.9,zz+.1],.85,.8),.4);d=smin(d,sdC(x,y,z,[-.6,yy+1.9,zz+.1],[-1.6,yy+.2,zz+.1],.78,.68),.3);}d=smin(d,sdC(x,y,z,[1.8,7.8,-17.5],[.1,7.3,-11.8],1.05,.85),.5);d=smin(d,sdC(x,y,z,[1.2,6.4,-17.5],[1.4,6.2,-23],2.3,2.5),1.5);return d;};
 g.add(mesh(nets(f,[-4,1,-24],[6,13,-9],64),skinM));return g;}
