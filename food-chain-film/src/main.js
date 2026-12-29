import * as THREE from 'three';
import {Engine,G,mat} from './engine.js';
import {V,clamp,lerp,ss,curve,rng,mesh,sphere,M4,inst} from './geo.js';
import {diatom,plankton,daphnia,fish,heron,bear} from './creatures.js';
import * as W from './world.js';
export const DUR=46;
/* ---- places (unit = radius of the cell) ---- */
const LD=26,LM=400,LT=3600,LH=9000,LB=12000,RAD=80000,CM=RAD/7.6;
const eul=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const qFrom=(dir,up=V(0,1,0))=>{const x=dir.clone().normalize(),z=x.clone().cross(up).normalize(),y=z.clone().cross(x);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));};
const O=V(0,0,0);
const qD=eul(.15,-.35,-.28),c1=O.clone().sub(V(.2,.1,0).multiplyScalar(LD).applyQuaternion(qD));
const h2=V(.60,.74,.26).normalize(),qM=qFrom(h2),c2=c1.clone().addScaledVector(h2,-.42*LM);
const h3=V(-.76,.56,.24).normalize(),qT=qFrom(h3),c3=c2.clone().addScaledVector(h3,-.40*LT);
const YS=c3.y+1750;const F=V(c3.x-.38*LH,YS-1400,c3.z);
const qT2=qFrom(V(-.42,.74,.52));
const bd=V(-.50,0,.86).normalize(),bEnd=V(F.x+6500,0,F.z-6500).addScaledVector(bd,-1.1*LB);bEnd.y=YS-2300;
const C=V(F.x+4000,YS,F.z-16000);
export const EV={cell:5.2,flea:11.2,minnow:17.0,strike:21.25,breach:22.57,roar:28.6,wipe:34.2,scoop:41.4,sip:44.2};
/* ---- camera: t, D, target, yaw, pitch, roll, fov, focus, aperture ---- */
const mid=(a,b,k)=>a.clone().lerp(b,k);
const TB=(x,y,z)=>V(C.x+x*CM,YS-(.8*RAD+.25*CM)+y*CM,C.z+z*CM);
const K=[
 [0,.62,V(.12,.06,0),-34,16,24,40,1,.030],
 [1.8,1.15,V(.08,.04,0),-24,12,16,40,1,.030],
 [3.6,4.0,V(0,0,0),-14,6,6,40,1,.022],
 [5.2,13,mid(O,c1,.2),-6,2,0,40,1,.018],
 [7.6,49,c1.clone().add(V(1,-1,0)),10,-4,-5,40,1,.016],
 [9.6,68,c1.clone().add(V(1,-3,0)),20,-2,-3,40,1,.016],
 [11.2,190,mid(c1,c2,.25),16,3,3,41,1,.018],
 [13.4,740,c2,4,8,6,42,1,.014],
 [15.2,980,c2.clone().add(V(40,-20,0)),-8,2,2,42,1,.014],
 [17.0,2050,mid(c2,c3,.24),-15,-5,-4,43,1,.016],
 [19.4,7000,c3.clone().add(V(0,150,0)),-10,-10,-2,45,1,.012],
 [21.25,8800,c3.clone().add(V(-250,650,0)),2,-12,0,47,1,.010],
 [22.9,17000,V(c3.x+150,YS+2000,c3.z),10,-3,2,48,1,.009],
 [25.2,21000,V(F.x+2300,YS+3000,F.z),14,-1,0,46,1,.011],
 [28.6,31000,V(F.x+4300,YS+5200,F.z-3000),6,-5,-3,48,1.08,.007],
 [31.2,44000,V(F.x+4600,YS+7600,F.z-7000),-4,3,-1,48,1.1,.006],
 [34.2,150000,V(C.x,YS+6000,C.z+3000),-16,30,0,46,1,.006],
 [36.6,330000,V(C.x,YS+2000,C.z),-24,46,5,43,1,.009],
 [39.4,640000,TB(-1,7,5),-12,44,2,41,1,.010],
 [42.2,1980000,TB(0,20,10),-3,24,0,42,1.10,.0065],
 [46,2560000,TB(0,25,8),2,17,0,42,1.12,.0065]];
const kt=K.map(k=>k[0]);const c=(i,f=x=>x)=>curve(kt,K.map(k=>f(k[i])));
// smooth cubic (non monotone clamp-safe) for angles via monotone curve
const cD=c(1,Math.log),cy=c(3),cp=c(4),cr=c(5),cf=c(6),cF=c(7),cA=c(8);
function target(t){let i=0;while(i<K.length-2&&t>kt[i+1])i++;const a=K[i],b=K[i+1],D=Math.exp(cD(t)),s=clamp((t-a[0])/(b[0]-a[0]));const r=b[1]/a[1];const w=r>1.25?clamp((D-a[1])/(b[1]-a[1])):s*s*(3-2*s);return a[2].clone().lerp(b[2],w);}
/* ---- light and colour script ---- */
const L=[ // t, key[x,y,z], keyCol, top, mid, bot, wTop, wBot, fogW, air, fogA, skyT, skyH, caus, rim, micro, exp, sat, tintS, tintH, bloom, vig, ao
 {t:0,k:[.45,.6,-.55],kc:[2.3,2.2,1.5],top:[.22,.42,.34],mid:[.07,.15,.12],bot:[.03,.05,.03],wt:[.012,.05,.045],wb:[.004,.012,.014],fw:.10,ai:[.4,.3,.2],fa:.03,st:[.2,.3,.4],sh:[.8,.5,.3],ca:0,ri:.8,mi:1,ex:1.15,sa:1.12,ts:[.9,1.03,1.02],th:[1.03,1,.93],bl:.2,vi:.75,ao:.2},
 {t:6,kc:[2.4,2.4,1.9],top:[.22,.46,.46],mid:[.08,.18,.18],bot:[.02,.05,.05],wt:[.02,.10,.105],wb:[.004,.018,.028],fw:.12,mi:.8},
 {t:10,wt:[.045,.19,.15],wb:[.006,.035,.035],fw:.20,mi:.35,ri:.8,vi:.6},
 {t:13,k:[.42,.8,.18],kc:[3.0,2.9,2.1],top:[.26,.46,.36],mid:[.12,.24,.17],bot:[.05,.08,.045],wt:[.10,.30,.17],wb:[.012,.055,.04],fw:.30,mi:0,ca:.5,ri:.7,ao:.7},
 {t:18,k:[.42,.8,.30],kc:[3.9,3.6,2.6],top:[.24,.46,.42],mid:[.15,.31,.27],bot:[.07,.12,.08],wt:[.10,.36,.30],wb:[.010,.06,.07],fw:.34,ca:.8,ri:.6},
 {t:21.6,k:[.42,.72,.12],kc:[4.0,3.3,2.1],wt:[.13,.36,.27],fw:.36,ca:.8,st:[.16,.27,.42],sh:[.95,.55,.26],ex:1.1},
 {t:23.6,k:[.42,.36,-.72],kc:[4.6,2.6,1.05],top:[.30,.38,.52],mid:[.36,.26,.20],bot:[.10,.08,.06],wt:[.09,.20,.15],wb:[.01,.05,.04],fw:.5,ai:[.50,.31,.22],fa:.05,st:[.08,.20,.50],sh:[.95,.46,.20],ca:.3,ri:1.1,ex:1.0,sa:1.1,ts:[.93,.98,1.07],th:[1.05,1,.92],bl:.17,vi:.55,ao:.9},
 {t:28,k:[.36,.27,-.82],kc:[5.4,2.7,.95],top:[.26,.33,.48],mid:[.38,.24,.17],ai:[.58,.33,.20],fa:.07,ri:1.2},
 {t:32,k:[.30,.36,-.8],kc:[5.0,2.7,1.1],ai:[.60,.38,.24],fa:.10,st:[.11,.19,.38],sh:[.90,.47,.22]},
 {t:34.6,k:[.12,.8,-.35],kc:[3.6,2.35,1.25],top:[.34,.30,.28],mid:[.30,.20,.14],bot:[.12,.07,.04],ai:[.60,.41,.28],fa:.08,st:[.10,.09,.10],sh:[.30,.18,.11],ri:.7},
 {t:36.4,k:[0,.956,.293],kc:[2.9,1.85,.95],top:[.24,.17,.12],mid:[.17,.105,.065],bot:[.10,.055,.03],ai:[.10,.06,.035],fa:.015,st:[.03,.02,.018],sh:[.06,.035,.02],ri:.35,ca:0,ex:1.08,sa:1.08,ts:[.97,.98,1.05],th:[1.04,1,.94],bl:.15,vi:.6,ao:1},
 {t:46,kc:[3.1,1.95,1.0],top:[.17,.125,.10],mid:[.13,.085,.06],bot:[.085,.05,.032],ri:.3,vi:.62}];
{let p={};for(const l of L){for(const k in p)if(!(k in l))l[k]=p[k];p=l;}}
function look(t){let i=0;while(i<L.length-2&&t>L[i+1].t)i++;const a=L[i],b=L[i+1],s=ss(a.t,b.t,t),o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((x,j)=>lerp(x,b[k][j],s)):lerp(a[k],b[k],s);return o;}
/* ---- build ---- */
export function build(root){const w={};const add=(n,o)=>{w[n]=o;root.add(o);return o;};
 w.sky=W.sky();root.parent.add(w.sky);w.sky.updateMatrixWorld(true);add('dust',W.dust());
 add('cell',diatom());add('plk',plankton());add('flea',daphnia());
 add('minnow',fish('minnow'));add('trout',fish('trout'));
 const R=rng(6);w.school=[];for(let i=0;i<9;i++){const f=fish('minnow');f.p=V(c2.x-1500+R()*3000,c2.y-300+R()*1900,c2.z-900-R()*2600);f.s=LM*(.75+R()*.5);f.o=R()*9;w.school.push(f);root.add(f);}
 add('heron',heron());add('bear',bear());add('water',W.water(C,RAD));add('bed',W.lakebed(C,RAD,4500,F));add('rays',W.rays(YS,c3.x+500,c3.z));
 add('bA',W.burst(26,1,1));add('bB',W.burst(60,2,1));add('bC',W.burst(130,3,1));add('dA',W.burst(150,4,0));add('dB',W.burst(210,5,0));add('dC',W.burst(210,6,0));
 const M=[],q=rng(12);for(let i=0;i<54;i++){const a=q()*6.283,r=Math.sqrt(q())*.9*RAD;const p=V(C.x+Math.cos(a)*r,0,C.z+Math.sin(a)*r);if(Math.hypot(p.x-F.x-2000,p.z-F.z)<15000&&p.z>F.z-9000)continue;const s=12000+q()*20000;M.push({p:V(p.x,YS+s*.13+q()*3500,p.z),w:s,h:s*.32,s:q(),a:.55});}
 add('mist',W.puffs(M,{order:7}));
 const S=[];for(let i=0;i<16;i++){const a=q()*6.283,r=q()*.55*RAD;S.push({p:V(C.x+Math.cos(a)*r,YS+(.45+q()*.55)*RAD,C.z+Math.sin(a)*r),w:RAD*(.45+q()*.5),h:RAD*(.4+q()*.35),s:q(),a:.8});}
 add('veil',W.puffs(S,{order:8,face:1,n0:.06,n1:.4}));
 // foam at bear's feet
 const fo=[];for(let i=0;i<26;i++){fo.push({p:V((q()-.35)*17000,q()*2600,(q()-.5)*7000),w:2400+q()*2600,h:1500+q()*2300,s:q(),a:.7});}add('foam',W.puffs(fo,{order:6}));
 add('soup',W.soup(C,RAD,F));add('table',W.dining());w.table.scale.setScalar(CM);w.table.position.copy(TB(0,0,0));
 return w;}
const vis=(o,b)=>{o.visible=b;return b;};
const bounce=(a,b,x)=>{const k=clamp((x-a)/(b-a));return 1-Math.pow(1-k,3);};
export function makeUpdate(w,root){return t=>{
 const D=Math.exp(cD(t)),T=target(t),l=look(t);
 root.scale.setScalar(1/D);root.position.copy(T).multiplyScalar(-1/D);
 const hand=(a,b)=>Math.sin(t*a)*.6+Math.sin(t*b+1.7)*.4;
 const yaw=(cy(t)+hand(.9,1.7)*.5)*Math.PI/180,pit=(cp(t)+hand(.7,1.5)*.4)*Math.PI/180,roll=(cr(t)+hand(.6,1.3)*.5)*Math.PI/180;
 let shake=0;for(const [e,a] of[[EV.minnow,.012],[EV.strike,.012],[EV.roar,.016],[EV.flea,.008]]){const x=t-e;if(x>0&&x<1.2)shake+=a*Math.exp(-x*5)*Math.sin(x*38);}
 const cam=V(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
 const lookAt=V(shake*.6,shake,0);const up=V(Math.sin(roll)*Math.cos(yaw),Math.cos(roll),-Math.sin(roll)*Math.sin(yaw));
 const g=(k,v)=>Array.isArray(v)?G[k].value.fromArray(v):G[k].value=v;
 G.uTime.value=t;G.uD.value=D;G.uT.value.copy(T);g('uTop',l.top);g('uMid',l.mid);g('uBot',l.bot);g('uWTop',l.wt);g('uWBot',l.wb);g('uAir',l.ai);g('uSkyT',l.st);g('uSkyH',l.sh);g('uFogW',l.fw);g('uFogA',l.fa);g('uCaus',D>90?l.ca:0);g('uRim',l.ri);g('uMicro',l.mi);
 G.uWaterY.value=t>35.5?-1e6:(YS-T.y)/D;G.uBroth.value=ss(33.3,34.5,t);
 G.uCam.value.copy(cam);
 const lamp=t>(globalThis.LAMP??36.4);let kd=V(...l.k),kc=l.kc.slice();
 if(lamp){const p=w.table.position.clone().add(w.table.lamp.clone().add(V(0,2,0)).multiplyScalar(CM)).sub(T).multiplyScalar(1/D);kd=p;const h=(78*CM)/D;kc=kc.map(x=>x*h*h);}
 g('uKeyCol',kc);
 /* creatures */
 if(vis(w.cell,t<7.6)){w.cell.update(t);const a=ss(EV.cell-.1,EV.cell+1.6,t);const p=O.clone().lerp(V(.02,-.02,0).multiplyScalar(LD).applyQuaternion(qD).add(c1),a);w.cell.position.copy(p);w.cell.rotation.set(.12*Math.sin(t*.5),-.15+.1*t*.5+a*2,a*3);w.cell.scale.setScalar(1-.75*a);}
 if(vis(w.plk,t>1.2&&t<13))w.plk.update(t);
 const fl=bounce(3.6,EV.cell,t);
 if(vis(w.flea,t>3.4&&t<EV.flea+.10)){w.flea.update(t);const fr=ss(10.3,11.1,t);w.flea.position.copy(c1).add(V(-26*(1-fl)-1,20*(1-fl)*(1-fl),-6*(1-fl))).add(V(.5*Math.sin(t*1.3),.7*Math.sin(t*3.5)+fr*4,0));w.flea.quaternion.copy(qD).multiply(eul(.12*Math.sin(t*.8),.28*Math.sin(t*.55)+fr*.5,.08*Math.sin(t*1.1)));w.flea.scale.setScalar(LD);}
 // minnow
 if(vis(w.minnow,t>9.4&&t<EV.minnow+.16)){const m=w.minnow,U=m.U;const a=t<EV.flea?-(1-ss(9.6,EV.flea+.05,t))*1.15*LM:0;const dr=ss(EV.flea,14.5,t);const p=c1.clone().addScaledVector(h2,a+LM*(.03+.0*dr));
  const flee=ss(16.2,17,t);p.add(V(6*Math.sin(t*1.4),9*Math.sin(t*1.1),0));p.addScaledVector(h2,LM*.02*dr);const sw=ss(EV.minnow-.03,EV.minnow+.13,t);p.lerp(c2.clone().addScaledVector(h3,-.03*LT),sw);
  m.position.copy(p);m.quaternion.copy(qM).multiply(eul(.1*Math.sin(t*.9),.12*Math.sin(t*.7)+flee*.5,0));m.scale.setScalar(LM*(1-.45*sw));
  U.uOpen.value=.06+.03*Math.sin(t*5)+1.0*ss(10.25,11.05,t)*(1-ss(EV.flea-.02,EV.flea+.12,t))+flee*.3;U.uPh.value=t*(9)+6*Math.max(0,t-16.2);U.uAmp.value=.05+.05*ss(9.8,10.4,t)*(1-ss(11.2,12,t))+.06*flee;U.uBend.value=.10*Math.sin(t*1.3)+.22*flee;}
 for(const f of w.school)if(vis(f,t>9.5&&t<20.5)){const sc=ss(16.6,17.5,t);f.position.copy(f.p).add(V(-900+t*70+f.o*20+sc*1800*Math.sign(f.p.x-c2.x),sc*500+25*Math.sin(t+f.o),-sc*500));f.quaternion.copy(qFrom(V(f.p.x>c2.x||sc<.02?1:-1,.12,.1)));f.scale.setScalar(f.s);f.U.uPh.value=t*(8+sc*14)+f.o;f.U.uAmp.value=.06;f.U.uOpen.value=.05;}
 // trout + heron
 const H=w.heron;const st=EV.strike,lift=ss(st+.25,st+2.5,t);const tl=V(.38,(c3.y+190-F.y)/LH,0),t0=V(.30,1.02,0),t1=V(.60,.80,0),pre=ss(st-.42,st,t);
 let tip=t0.clone().lerp(tl,pre*pre),ang=lerp(-.85,-1.10,pre);if(t>st){tip=tl.clone().lerp(t1,lift);tip.x+=.13*Math.sin(lift*3.14);ang=lerp(-1.10,-.10,lift);}
 tip.y+=.008*Math.sin(t*2)*lift;ang+=.03*Math.sin(t*1.7)*lift;const alarm=ss(27.2,28.8,t);
 if(vis(H,t>17.8&&t<35)){H.position.copy(F);H.scale.setScalar(LH);const flap=lerp(.75,1.05,ss(st-.6,st,t))+.13*Math.sin(t*5.2)*ss(st,st+.6,t)*(1-ss(25,26,t)*.6)+alarm*(-.05+.30*Math.sin(t*9));H.pose(tip,ang,.10*(1-ss(st-.08,st+.05,t)*.35),flap,lerp(.72,1,Math.max(ss(st-.6,st,t)*.9,alarm)));}
 if(vis(w.trout,t>14.8&&t<35)){const m=w.trout,U=m.U;const a=-(1-ss(15.3,EV.minnow+.05,t))*1.05*LT;const p=c2.clone().addScaledVector(h3,a+.02*LT);let q=qT.clone();const dr=ss(17,20.5,t);p.add(V(0,30*Math.sin(t*1.2),0));
  if(t>st-.02){const k=ss(st-.02,st+.12,t);const hold=lift;q=qT.clone().slerp(qT2,hold);const tp=H.localToWorld?tip.clone().multiplyScalar(LH).add(F):p;const off=V(-.40,.045,0).lerp(V(-.25,.03,0),hold).multiplyScalar(LT).applyQuaternion(q);p.lerp(tp.clone().sub(off),k);}
  const pan=ss(st,st+.2,t);m.position.copy(p);m.quaternion.copy(q).multiply(eul(.08*Math.sin(t*.8)+pan*.25*Math.sin(t*11),0,pan*.10*Math.sin(t*13)));m.scale.setScalar(LT);
  U.uOpen.value=.05+.04*Math.sin(t*4)+1.0*ss(15.9,16.85,t)*(1-ss(EV.minnow-.02,EV.minnow+.14,t))+pan*(.3+.15*Math.sin(t*6));U.uPh.value=t*7+pan*(t-st)*9;U.uAmp.value=.045+.05*ss(15.4,16.4,t)*(1-ss(17,18,t))+pan*.11*(1-ss(25,30,t)*.6);U.uBend.value=.08*Math.sin(t*.9)-.10*pan;}
 vis(w.bed,t>13&&t<34);vis(w.rays,t>13.5&&t<23.4);vis(w.water,t>16.6);w.water.renderOrder=cam.y<G.uWaterY.value?2:5;
 w.dust.U.uAmt.value=1-ss(22,23,t);vis(w.dust,t<23.2);
 w.bA.sim(t,EV.flea,c1,55,2.2);w.bB.sim(t,EV.minnow,c2,520,2.6);w.bC.sim(t,st-.12,V(c3.x-300,YS-500,c3.z),1500,1.9,{spread:2});
 w.dA.sim(t,st+.55,V(c3.x+500,YS,c3.z),2600,2.6,{spread:3,g:1.7,floor:YS});
 const RG=W.RING.uR.value;RG[0].set(c3.x-300,c3.z,st-.05,.6);RG[1].set(c3.x+700,c3.z,st+.9,1);RG[2].set(bEnd.x+bd.x*9000,bEnd.z+bd.z*9000,28.2,1.7);RG[3].set(F.x,F.z,26.5,.8);
 // bear
 if(vis(w.bear,t>24&&t<35.2)){const k=ss(24.4,29.6,t);const kk=1-(1-k)*(1-k)*.6-(1-k)*.4;const gp=t*5.2,ga=1-ss(28.8,30,t)*.85;const p=bEnd.clone().addScaledVector(bd,-34000*(1-kk));p.y+=ga*1000*Math.abs(Math.sin(gp));w.bear.position.copy(p);const yawB=Math.atan2(-bd.z,bd.x);w.bear.quaternion.copy(eul(0,yawB,ga*.07*Math.sin(gp*2+.8)));w.bear.scale.setScalar(LB);
  const ro=ss(27.6,28.6,t)*(1-ss(31.6,32.8,t));w.bear.pose(.06*Math.sin(gp*2)*ga+ro*(.10+.05*Math.sin(t*3)),.12+ro*(.55+.05*Math.sin(t*21)));
  w.foam.position.set(p.x+bd.x*3000,YS,p.z+bd.z*3000);w.foam.rotation.y=yawB;w.foam.U.uAmt.value=ss(24.6,26,t)*(1-ss(31,33,t))*.75;}
 vis(w.foam,w.bear.visible&&t<33);
 const bf=bEnd.clone().addScaledVector(bd,9500);w.dB.sim(t,27.2,V(bf.x-6000,YS,bf.z-9000),6200,2.6,{spread:3,g:1.6,floor:YS});w.dC.sim(t,28.35,V(bf.x,YS,bf.z),6800,2.8,{spread:2.2,g:1.6,floor:YS});
 vis(w.mist,t>21.5&&t<38);w.mist.U.uAmt.value=ss(22,24,t)*(1-.45*ss(31.5,34,t))*(1-ss(35.4,37.6,t));
 vis(w.veil,t>31&&t<40.5);w.veil.U.uAmt.value=ss(31.4,33.7,t)*(1-ss(34.3,36.0,t));
 vis(w.soup,t>21);const nc=t<33.6;if(w.soup.nc!==nc){w.soup.nc=nc;w.soup.traverse(o=>{if(o.isMesh)o.userData.noCast=nc;});}w.soup.garn.visible=w.soup.rings.visible=t>34.12;
 w.soup.late.visible=w.soup.near.visible=t>34.12;w.soup.far.visible=t<=34.12;if(t>34.12)for(const o of[w.heron,w.bear,w.trout])o.visible=false;
 if(vis(w.table,t>35.2)){const tb=w.table;tb.halos.forEach(h=>{h.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(cam,O,V(0,1,0)));});tb.steam.U.uAmt.value=ss(36,38.5,t);
  // spoon path (cm): waits, dips, lifts to mouth
  const y0=.8*7.6+.25;const A=V(-9,20,-11),B=V(-1.5,y0-1.0,-1.0),E=V(-1.2,y0+8,-3),Mo=V(-.4,38.4,-11.9);const a=ss(39.6,EV.scoop,t),b=ss(EV.scoop+.1,42.3,t),d=ss(42.2,EV.sip+.2,t);const s=A.clone().lerp(B,a).lerp(E,b).lerp(Mo,d);s.x-=5*Math.sin(d*3.14)*.4;tb.poseArm(s,lerp(lerp(.25,-.15,a),lerp(.18,-.15,d),b),lerp(lerp(.5,.3,a),lerp(.2,.85,d),b));tb.hs.soup.visible=t>EV.scoop+.05;}
 const under=cam.y<G.uWaterY.value;
 const wb=t-EV.breach;const wet=wb>-.05&&wb<2.6?ss(-.05,.12,wb)*Math.pow(1-ss(.1,2.6,wb),1.6):0;
 const ext=t<36?(t>23.5?.95:1.05):1;
 return{fov:cf(t),near:lamp?.05:.03,far:900,camPos:cam,up,look:lookAt,focus:cF(t),ap:cA(t),keyDir:kd,lamp,soft:lamp?.045:.05,shadow:D>90,shExt:ext,shC:V(0,0,0),shNear:(78-62)*CM/D*.5,shFar:170*CM/D,
  exp:l.ex,wet,steam:t>33&&t<35.6?ss(33.3,34.08,t)*(1-ss(34.18,35.3,t))*.95:0,bloom:l.bl,sat:l.sa,tintS:l.ts,tintH:l.th,vig:l.vi,ao:l.ao,mirror:t<35.6&&w.water.visible&&cam.y>G.uWaterY.value,mirrorHide:[w.bear.fur,w.water,w.bed,w.dust,w.rays,w.foam,w.veil],under,D};
};}
/* ---- page glue ---- */
window.FILM={DUR,EV,init(W_,H_,N){const cv=document.getElementById('c');cv.width=W_;cv.height=H_;const e=new Engine(cv,W_,H_,N);const w=build(e.root);const up=makeUpdate(w,e.root);window.FILM.e=e;window.FILM.w=w;
 window.FILM.frame=t=>{e.frame(t,up);};window.FILM.setN=n=>{e.N=n;};return true;}};
