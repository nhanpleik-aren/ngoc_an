// Dựng ảnh fanpage từ cùng logo, màu và hình đá của web: node tools/fanpage.mjs [thư mục ra]
import { createRequire } from 'module'; import fs from 'fs'; import { spawn } from 'child_process';
import { HIEU, MENH } from '../src/menh.js'; import { TAMY } from '../data.mjs'; import { dongNuoc } from '../src/nuoc.mjs';
const { chromium } = createRequire(process.env.PW || '/opt/node22/lib/node_modules/')('playwright'), OUT = process.argv[2] || 'fanpage';
const L = JSON.parse(fs.readFileSync('src/logo.json')), I = n => `/static/img/${n}.webp`;
const dau = (w, x = '') => `<svg width="${w}" viewBox="0 0 395 388" style="${x}"><path fill="#fdf6ec" fill-rule="evenodd" d="${L.xanh}"/><path fill="#d0ab68" d="${L.vang}"/></svg>`;
const chu = (w, m = '#fdf6ec') => `<svg width="${w}" viewBox="4 4 862 158"><path fill="${m}" fill-rule="evenodd" d="${L.chu}"/></svg>`;
const ky = m => `<footer>${chu(230, m)}<span>Ngọc đẹp - tâm an</span></footer>`;
const css = fs.readFileSync('src/site.css', 'utf8').split('\n').filter(l => l.startsWith('@font-face')).join('').replaceAll('url(fonts/', 'url(/static/fonts/');
const nen = `${css}*{box-sizing:border-box;margin:0}body{width:var(--w);height:var(--h);overflow:hidden;position:relative;background:${HIEU};color:#fff;font:400 34px/1.5 BV}h1{font:430 104px/1.14 ND;letter-spacing:-.01em}img{display:block}.nuoc{position:absolute;inset:0;width:100%;height:100%}.nuoc path{fill:none;stroke:#f0dfb8;stroke-width:2;opacity:.28}.kem{background:#f3ebdd;color:#10241d}.kem .nuoc path{stroke:#c5a56a;opacity:.55}.b{position:absolute;inset:88px 84px 72px;display:flex;flex-direction:column}footer{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font:450 34px/1 ND;color:#f0dfb8}.kem footer,.kem h1{color:${HIEU}}`;
const W = 1080, H = 1350, bai = (n, html, kem) => [n, W, H, html, kem];
const J = [
  ['anh-dai-dien', 1080, 1080, `<div style="position:absolute;inset:0;display:grid;place-items:center">${dau(620)}</div>`],
  // Chữ và viên ngọc nằm trong 1280 x 607 ở giữa, phần Facebook không cắt trên máy tính lẫn điện thoại
  ['anh-bia', 1640, 720, `<style>.nuoc{mask-image:linear-gradient(90deg,#000 38%,#0000 62%)}</style>${dongNuoc({ w: 1640, h: 720, x: 480, y: 290, r: 150, n: 14, img: I('ngoc-lon') })}<div style="position:absolute;left:740px;top:140px;width:700px">${chu(250)}<h1 style="font-size:88px;margin-top:40px">Duyên gặp ngọc,<br>tâm gặp an</h1><p style="font:450 38px/1.4 ND;color:#f0dfb8;margin-top:20px">Ngọc đẹp - tâm an</p></div>`],
  bai('01-duyen-gap-ngoc', `<style>.nuoc{mask-image:linear-gradient(#0000 24%,#000 42%)}</style>${dongNuoc({ w: W, h: H, x: 540, y: 830, r: 270, n: 20, img: I('ngoc-lon') })}<div class="b"><h1>Duyên gặp ngọc,<br>tâm gặp an</h1>${ky()}</div>`),
  bai('02-hop-mau-da-nao', `<div class="b"><h1 style="font-size:92px">Năm sinh của bạn hợp màu đá nào?</h1><div style="margin-top:52px;display:grid">${Object.values(MENH).map(m => `<div style="display:grid;grid-template-columns:118px 270px 1fr;align-items:center;gap:24px;padding:24px 24px;background:${m.mau}"><img src="${I('da-' + m.da[0])}" width="104"><b style="font:430 48px/1.2 ND">Mệnh ${m.ten}</b><span style="font-size:30px;line-height:1.35">${m.hop[0].toUpperCase() + m.hop.slice(1)}</span></div>`).join('')}</div>${ky()}</div>`),
  bai('03-goi-dung-ten', `<div class="b"><h1 style="font-size:96px">Gọi đúng tên<br>từng viên đá</h1><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin:64px 0 0">${['thachanhtrang', 'manaodo', 'lapis'].map(d => `<img src="${I('da-' + d)}" style="width:100%">`).join('')}</div><div style="margin-top:52px;font-size:36px;line-height:1.5">${['Tên đá và khoáng vật', 'Đã xử lý màu hay chưa', 'Xuất xứ', 'Giấy kiểm định, nếu có'].map(t => `<p style="border-top:2px solid #c5a56a88;padding:24px 0">${t}</p>`).join('')}</div>${ky(HIEU)}</div>`, 1),
  bai('04-don-ngoc', `<div class="b"><h1>Đón ngọc<br>về bên mình</h1><div style="margin-top:54px">${[['Ngắm ngọc', 'Nhìn kỹ màu sắc, đường vân và nét riêng của viên đá.'], ['Tĩnh tâm', 'Cầm ngọc trong tay, thở chậm vài nhịp.'], ['Gửi tâm', 'Chọn một lời nguyện hoặc điều bạn muốn ghi nhớ.'], ['Đồng hành', 'Đeo ngọc lần đầu và gìn giữ ngọc trong sinh hoạt hằng ngày.']].map(([a, b], i) => `<div style="display:grid;grid-template-columns:104px 1fr;padding:26px 0;border-top:2px solid #f0dfb855"><b style="font:430 50px/1.2 ND;color:#f0dfb8">0${i + 1}.</b><div><b style="font:430 50px/1.2 ND">${a}</b><p style="font-size:32px;line-height:1.4;margin-top:6px">${b}</p></div></div>`).join('')}</div>${ky()}</div>`),
  bai('05-tam-y-gui-ngoc', `<div class="b"><h1>Tâm ý<br>gửi ngọc</h1><img src="${I('ngoc-kem')}" width="300" style="position:absolute;right:0;top:-6px"><div style="margin-top:66px">${TAMY.map(([a, b]) => `<div style="display:grid;grid-template-columns:310px 1fr;align-items:baseline;padding:29px 0;border-top:2px solid #c5a56a88"><b style="font:450 68px/1.25 ND;color:${HIEU}">${a}</b><span>${b}</span></div>`).join('')}</div>${ky(HIEU)}</div>`, 1),
  bai('06-tu-xau-vong', `<div class="b"><h1>Tự xâu chiếc vòng của mình</h1><p style="margin-top:30px;max-width:800px">Chọn đá, cỡ hạt, cỡ tay và xem chiếc vòng hiện ra bằng hình 3D.</p><img src="${I('hero')}" style="width:1060px;margin:0 0 0 -74px;position:absolute;top:330px">${ky()}</div>`)
];
// Bài giới thiệu sản phẩm: hình trên web, tên và đặc điểm nhận biết, không ghi giá
const mon = (n, ten, y, x = '') => bai(n, `<img src="${I(n.slice(3))}" width="1000" style="position:absolute;left:40px;top:0;${x}"><div class="b"><div style="margin-top:auto"><h1 style="font-size:88px">${ten}</h1><p style="margin:22px 0 60px;font-size:36px;max-width:880px">${y}</p></div><footer style="margin-top:0">${chu(230, HIEU)}<span>Hình dựng 3D</span></footer></div>`, 1);
J.push(
  mon('07-vong-ngoc-bich', 'Ngọc bích', 'Xanh lá sâu, điểm những chấm sẫm của nephrite.'),
  mon('08-vong-mat-ho-dong-tien', 'Mắt hổ', 'Nâu vàng, có dải sáng chạy theo cổ tay.'),
  mon('09-vong-thach-anh-hong-ho-lo', 'Thạch anh hồng', 'Màu hồng tự nhiên thường nhạt và hơi đục.'),
  mon('10-vong-lapis-lazuli', 'Lapis lazuli', 'Xanh thẫm, điểm khoáng vàng như trời sao.'),
  mon('11-vong-thach-anh-toc-vang', 'Thạch anh tóc vàng', 'Mỗi viên có một kiểu sợi vàng riêng.'),
  mon('12-mat-day-binh-an-khau', 'Bình an khấu', 'Miếng ngọc tròn, lời chúc trọn vẹn và yên ổn.')
);
// Album "Sản phẩm Ngọc An": ảnh vuông, mười món mẫu. Có hàng thật thì thay ảnh và bỏ chữ "Món mẫu"
const o = (n, ten, y, w = 900) => [`album/${n}`, 1080, 1080, `<img src="${I(n.slice(3))}" width="${w}" style="position:absolute;left:${540 - w / 2}px;top:-10px"><div class="b" style="inset:0 72px 60px"><div style="margin-top:auto"><h1 style="font-size:72px">${ten}</h1><p style="margin:12px 0 40px">${y}</p></div><footer style="margin-top:0">${chu(210, HIEU)}<span>Món mẫu · Hình dựng 3D</span></footer></div>`, 1];
J.push(
  o('01-vong-ngoc-bich', 'Vòng ngọc bích', 'Nephrite xanh lá sâu, hạt 10 mm'),
  o('02-vong-mat-ho-dong-tien', 'Vòng mắt hổ đồng tiền', 'Mắt hổ nâu vàng, hạt 10 mm'),
  o('03-vong-thach-anh-tim', 'Vòng thạch anh tím', 'Sắc tím đậm nhạt, hạt 10 mm'),
  o('04-vong-thach-anh-hong-ho-lo', 'Vòng thạch anh hồng', 'Kèm hồ lô cùng loại đá, hạt 8 mm'),
  o('05-vong-lapis-lazuli', 'Vòng lapis lazuli', 'Xanh thẫm điểm khoáng vàng, hạt 10 mm'),
  o('06-vong-thach-anh-toc-vang', 'Vòng thạch anh tóc vàng', 'Sợi vàng trong nền đá trong, hạt 10 mm'),
  o('07-vong-ma-nao-trang', 'Vòng mã não trắng', 'Trắng ngà, vân mờ như mây, hạt 10 mm'),
  o('08-vong-ngu-sac', 'Vòng ngũ sắc', 'Năm màu đá theo năm hành, hạt 10 mm'),
  o('09-mat-day-binh-an-khau', 'Mặt dây bình an khấu', 'Ngọc bích nephrite, dáng tròn có lỗ giữa', 830),
  o('10-mat-day-ho-lo-ma-nao', 'Mặt dây hồ lô', 'Mã não đỏ, cao khoảng 3 cm', 830)
);
fs.mkdirSync(OUT + '/album', { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '8131'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
const b = await chromium.launch(); await Promise.all(J.map(async ([n, w, h, html, kem]) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto('http://localhost:8131/package.json'); await p.setContent(`<style>${nen}</style><body class="${kem ? 'kem' : ''}" style="--w:${w}px;--h:${h}px">${html}`); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${OUT}/${n}.png` }); await p.close(); }));
await b.close(); srv.kill();
