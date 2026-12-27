import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
import {execSync,spawn} from 'child_process';import fs from 'fs';
execSync('npx esbuild tools/shot-entry.js --bundle --minify --outfile=tools/shot.js',{stdio:'pipe'});
const srv=spawn('python3',['-m','http.server','8123'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:750}});p.on('console',m=>console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/tools/shot.html');
const rs=JSON.parse(fs.readFileSync(process.argv[2]));fs.mkdirSync('/tmp/s',{recursive:true});
for(const [n,r,g] of rs){const t=Date.now();const u=await p.evaluate(([r,g])=>{document.querySelector('#c').remove();const c=document.createElement('canvas');c.id='c';document.body.append(c);document.body.style.background=g;const j=createJewel(c,{recipe:r,ground:g,frame:{still:1,dpr:1}});j.draw();return c.toDataURL('image/png')},[r,g||'#4a0a10']);await p.screenshot({path:`/tmp/s/${n}.png`});console.log(n,Date.now()-t)}
await b.close();srv.kill();
