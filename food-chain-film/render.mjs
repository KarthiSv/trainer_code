// node render.mjs --sheet=0,3,5.5 [--w=360] [--n=2] [--out=out/sheet.jpg]    contact sheet
// node render.mjs --from=0 --to=100 [--w=1080] [--n=8] [--dir=out/f]          frames (24 fps), skips existing ones
import {createRequire} from 'module';import fs from 'fs';import {execFileSync} from 'child_process';import path from 'path';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const a=Object.fromEntries(process.argv.slice(2).map(s=>{const[k,v]=s.replace(/^--/,'').split('=');return[k,v??true]}));
const W=+(a.w||(a.sheet?360:1080)),H=Math.round(W*16/9/2)*2,N=+(a.n||(a.sheet?2:8));
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']});
const p=await b.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(600000);let bad=0;p.on('console',m=>{const s=m.text();if(/error|warn|illegal/i.test(s)&&!/GPU stall|swiftshader|software WebGL/i.test(s)&&bad++<12)console.log('PAGE',s.slice(0,1500))});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.goto('file://'+path.resolve('index.html'));let t0=Date.now();await p.evaluate(([w,h,n])=>{FILM.init(w,h,n)},[W,H,N]);if(a.lamp)await p.evaluate(v=>{globalThis.LAMP=v},+a.lamp);console.log('init',Date.now()-t0,'ms');
const shot=async(t,f,q=.96)=>{const s=await p.evaluate(([t,q])=>{FILM.frame(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);fs.writeFileSync(f,Buffer.from(s.split(',')[1],'base64'));};
if(a.sheet){const ts=String(a.sheet).split(',').map(Number),out=a.out||'out/sheet.jpg',d='out/_s'+process.pid;fs.mkdirSync(d,{recursive:true});let i=0;for(const t of ts){t0=Date.now();await shot(t,`${d}/${String(i++).padStart(3,'0')}.jpg`);console.log(t,Date.now()-t0,'ms');}
 const c=+(a.cols||Math.min(ts.length,6));execFileSync('ffmpeg',['-v','error','-y','-framerate','1','-i',`${d}/%03d.jpg`,'-vf',`tile=${c}x${Math.ceil(ts.length/c)}:padding=6`,'-frames:v','1','-q:v','2',out]);fs.rmSync(d,{recursive:true});}
else{const d=a.dir||'out/f';fs.mkdirSync(d,{recursive:true});const st=+(a.step||1);t0=Date.now();let c=0;for(let i=+a.from;i<+a.to;i+=st){const f=`${d}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f)&&!a.force)continue;await shot(i/24,f+'.tmp',.97);fs.renameSync(f+'.tmp',f);if(++c%10==0)console.log(i,((Date.now()-t0)/c/1000).toFixed(2)+' s/frame');}}
await b.close();
