import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// monotone cubic through (xs,ys)
export function curve(xs,ys){const n=xs.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);
 return x=>{x=clamp(x,xs[0],xs[n-1]);let i=0;while(i<n-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,a=t*t,b=a*t;return(2*b-3*a+1)*ys[i]+(b-2*a+t)*h*m[i]+(-2*b+3*a)*ys[i+1]+(b-a)*h*m[i+1];};}
// grid surface f(u,v)->[x,y,z]
export function grid(nu,nv,fn,closeV=false){const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=fn(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(i/nu,j/nv);}
 const s=nv+1;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*s+j;ix.push(a,a+1,a+s,a+1,a+s+1,a+s);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 if(closeV){const n=g.attributes.normal;for(let i=0;i<=nu;i++){const a=i*s,b=a+nv;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}}return g;}
export function tube(pts,rad,nu=24,nv=10){const c=pts.getPoint?pts:new THREE.CatmullRomCurve3(pts);const fr=frames(c,nu);
 return grid(nu,nv,(u,v)=>{const i=Math.round(u*nu),a=v*Math.PI*2,r=rad(u),f=fr[i];return[0,1,2].map(k=>{const e=['x','y','z'][k];return f.p[e]+(f.n[e]*Math.cos(a)+f.b[e]*Math.sin(a))*r;});},true);}
function frames(c,n){const o=[];let N=null;for(let i=0;i<=n;i++){const p=c.getPoint(i/n),t=c.getTangent(i/n);if(!N){N=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0);}N=N.clone().addScaledVector(t,-N.dot(t)).normalize();o.push({p,n:N,b:t.clone().cross(N)});}return o;}
export function lathe(pr,n=96){return grid(pr.length-1,n,(u,v)=>{const q=pr[Math.round(u*(pr.length-1))],a=v*Math.PI*2;return[q[0]*Math.cos(a),q[1],q[0]*Math.sin(a)];},true);}
export function merge(gs){let nv=0,ni=0;gs.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*4).fill(1),I=new Uint32Array(ni);let a=0,b=0,hasC=false;
 for(const g of gs){const n=g.attributes.position.count;P.set(g.attributes.position.array.subarray(0,n*3),a*3);N.set(g.attributes.normal.array.subarray(0,n*3),a*3);if(g.attributes.uv)U.set(g.attributes.uv.array.subarray(0,n*2),a*2);if(g.attributes.aC){C.set(g.attributes.aC.array,a*4);hasC=true;}
  if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.array[i]+a;else for(let i=0;i<n;i++)I[b++]=i+a;a+=n;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(hasC)g.setAttribute('aC',new THREE.BufferAttribute(C,4));g.setIndex(new THREE.BufferAttribute(I,1));return g;}
export function tag(g,x,y=0,z=0,w=1){const n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=x;a[i*4+1]=y;a[i*4+2]=z;a[i*4+3]=w;}g.setAttribute('aC',new THREE.BufferAttribute(a,4));return g;}
export function xf(g,p,r=[0,0,0],s=1){const m=new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?V(...s):V(s,s,s));g.applyMatrix4(m);return g;}
export const sphere=(a=32,b=20)=>new THREE.SphereGeometry(1,a,b);
// --- signed distance helpers + surface nets
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const sdE=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=a/r[0],f=b/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1;};
export const sdC=(x,y,z,a,b,r,r2=r)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2];const h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));const dx=px-bx*h,dy=py-by*h,dz=pz-bz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-lerp(r,r2,h);};
export function nets(f,mn,mx,res){const L=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]),s=L/res,nx=Math.ceil((mx[0]-mn[0])/s)+1,ny=Math.ceil((mx[1]-mn[1])/s)+1,nz=Math.ceil((mx[2]-mn[2])/s)+1;
 const D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[id(i,j,k)]=f(mn[0]+i*s,mn[1]+j*s,mn[2]+k*s);
 const M=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;const g=(a,b,d)=>D[id(i+a,j+b,k+d)];
  const E=(a,b)=>{const u=g(...a),v=g(...b);if((u<0)!==(v<0)){const t=u/(u-v);x+=lerp(a[0],b[0],t);y+=lerp(a[1],b[1],t);z+=lerp(a[2],b[2],t);c++;}};
  const u0=g(0,0,0)<0;if(u0===(g(1,0,0)<0)&&u0===(g(0,1,0)<0)&&u0===(g(1,1,0)<0)&&u0===(g(0,0,1)<0)&&u0===(g(1,0,1)<0)&&u0===(g(0,1,1)<0)&&u0===(g(1,1,1)<0))continue;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){E([0,a,b],[1,a,b]);E([a,0,b],[a,1,b]);E([a,b,0],[a,b,1]);}
  M[id(i,j,k)]=P.length/3;P.push(mn[0]+(i+x/c)*s,mn[1]+(j+y/c)*s,mn[2]+(k+z/c)*s);}
 const Q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[id(i,j,k)]<0;
  if(a!==(D[id(i+1,j,k)]<0))Q(M[id(i,j-1,k-1)],M[id(i,j,k-1)],M[id(i,j,k)],M[id(i,j-1,k)],a);
  if(a!==(D[id(i,j+1,k)]<0))Q(M[id(i-1,j,k-1)],M[id(i-1,j,k)],M[id(i,j,k)],M[id(i,j,k-1)],a);
  if(a!==(D[id(i,j,k+1)]<0))Q(M[id(i-1,j-1,k)],M[id(i,j-1,k)],M[id(i,j,k)],M[id(i-1,j,k)],a);}
 const n=[],e=s*.5;for(let q=0;q<P.length;q+=3){const x=P[q],y=P[q+1],z=P[q+2];const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;n.push(a/l,b/l,c/l);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g;}
export function sampleSurface(g,n,R){const p=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,ar=[];let t=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];t+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);ar.push(t);}
 const o=[];for(let k=0;k<n;k++){const r=R()*t;let lo=0,hi=ar.length-1;while(lo<hi){const m=lo+hi>>1;ar[m]<r?lo=m+1:hi=m;}let u=R(),v=R();if(u+v>1){u=1-u;v=1-v;}const w=1-u-v,a=I[lo*3]*3,b=I[lo*3+1]*3,c=I[lo*3+2]*3;const m=(A,j)=>A[a+j]*w+A[b+j]*u+A[c+j]*v;o.push([m(p,0),m(p,1),m(p,2),m(N,0),m(N,1),m(N,2)]);}return o;}
export function inst(geo,mat,mats){const m=new THREE.InstancedMesh(geo,mat,mats.length);mats.forEach((x,i)=>m.setMatrixAt(i,x));m.frustumCulled=false;return m;}
export const M4=(p,q,s)=>new THREE.Matrix4().compose(p,q.isEuler?new THREE.Quaternion().setFromEuler(q):q,typeof s==='number'?V(s,s,s):s);
export function mesh(g,m){const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
