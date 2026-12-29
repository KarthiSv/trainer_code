export const NOISE = /*glsl*/`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+h22(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float sat(float x){return clamp(x,0.,1.);}
`;
export const GLOBALS = /*glsl*/`
uniform float uTime,uD,uFogW,uFogA,uWaterY,uCaus,uBroth,uRim,uShOn,uShBias,uMicro;
uniform vec3 uT,uCam,uKeyCol,uTop,uMid,uBot,uWTop,uWBot,uAir,uSkyT,uSkyH;
uniform float uFlip,uReflOn; uniform sampler2D uRefl; uniform vec2 uRes; uniform vec4 uKey; uniform mat4 uShM; uniform sampler2D uSh; uniform vec4 uJit;
`;
export const LIGHT = /*glsl*/`
vec3 waterCol(vec3 d){return mix(uWBot,uWTop,smoothstep(-.7,.9,d.y))+uKeyCol*.05*pow(max(dot(d,normalize(uKey.xyz)),0.),6.);}
vec3 envC(vec3 d,float r){vec3 c=mix(uMid,uTop,smoothstep(0.,.8,d.y));c=mix(c,uBot,smoothstep(.05,-.5,d.y));
 vec3 k=normalize(uKey.xyz);float e=mix(180.,3.,sqrt(r));c+=uKeyCol*pow(max(dot(d,k),0.),e)*mix(2.2,.25,sqrt(r))*(1.-uKey.w);return c;}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-uCam;float L=length(v);vec3 d=v/L;float a=uCam.y-uWaterY,b=w.y-uWaterY;
 float f=(a<0.&&b<0.)?1.:(a>=0.&&b>=0.)?0.:(a<0.?a/(a-b):b/(b-a));
 float du=L*f,da=L-du;float kw=1.-exp(-du*uFogW),ka=1.-exp(-da*uFogA);
 vec3 air=uAir+uKeyCol*.35*pow(max(dot(d,normalize(uKey.xyz)),0.),5.)*(1.-uKey.w);
 vec3 wc=waterCol(d);
 if(a<0.){c=mix(c,air,ka);c=mix(c,wc,kw);}else{c=mix(c,wc*.8,kw);c=mix(c,air,ka);}return c;}
float shadowAt(vec3 w,vec3 n){if(uShOn<.5)return 1.;vec4 s=uShM*vec4(w+n*uShBias*1.5,1.);vec3 q=s.xyz/s.w*.5+.5;
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float o=0.;float r=1.6/1536.;
 for(int i=0;i<4;i++){float an=uJit.x*6.283+float(i)*1.5708;vec2 of=vec2(cos(an),sin(an))*r;o+=step(q.z-uShBias*.35,texture2D(uSh,q.xy+of).r);}return o*.25;}
float caustic(vec3 P){vec2 p=(P.xz+P.y*vec2(.4,.25))/420.;vec2 w=vec2(n2(p*1.3+uTime*.5),n2(p*1.3+7.-uTime*.4))*1.1;
 vec2 v=vor(p+w);float e=1.-smoothstep(0.,.42,v.y-v.x);return e*e*2.4;}
`;
