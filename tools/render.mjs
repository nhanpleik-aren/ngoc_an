// Dựng ảnh sản phẩm nền trong từ mô hình 3D: node tools/render.mjs
import { createRequire } from 'module'; import { execSync, spawn } from 'child_process'; import fs from 'fs';
import { SP } from '../data.mjs'; import { MENH, DA } from '../src/menh.js';
const require = createRequire(process.env.PW || '/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
execSync('npx esbuild tools/shot-entry.js --bundle --minify --outfile=tools/shot.js', { stdio: 'pipe' });
const srv = spawn('python3', ['-m', 'http.server', '8123'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 1200 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8123/tools/shot.html'); fs.mkdirSync('/tmp/png', { recursive: true });
const jobs = SP.map(s => [s.id, s.r, MENH[s.nen].mau, 900, 900, {}]);
for (const d of Object.keys(DA)) jobs.push(['da-' + d, { type: 'bead', stone: d }, '#5a5450', 160, 160, {}]);
jobs.push(['hero', SP[0].r, MENH.hoa.mau, 1300, 1100, { fit: .94 }], ['og', SP[0].r, MENH.hoa.mau, 1200, 630, { fit: .9, shift: [.22, 0] }], ['doi', SP.find(s => s.id === 'cap-vong-doi').r, MENH.hoa.mau, 1500, 900, {}]);
const only = process.argv[2];
for (const [n, r, g, w, h, f] of jobs) { if (only && !n.match(only)) continue;
  const u = await p.evaluate(([r, g, w, h, f]) => { document.querySelector('canvas').remove(); const c = document.createElement('canvas'); c.style.cssText = `width:${w}px;height:${h}px`; document.body.append(c); const j = createJewel(c, { recipe: r, ground: g, frame: { still: 1, dpr: 1, ...f } }); j.draw(); const u = c.toDataURL('image/png'); c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); return u; }, [r, g, w, h, f]);
  fs.writeFileSync(`/tmp/png/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close(); srv.kill();
execSync(`python3 tools/webp.py '${MENH.hoa.mau}'`, { stdio: 'inherit' });
