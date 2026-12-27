import { HIEU, MENH, DA, tra, soHat } from './menh.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const C = JSON.parse($('#cfg').textContent), root = C.root, link = p => root + p + (C.ix && (p === '' || p.endsWith('/')) ? 'index.html' : '');
const tien = n => n.toLocaleString('vi-VN') + ' đ';
const el = (t, x = {}, ...k) => { const e = document.createElement(t); Object.assign(e, x); e.append(...k); return e; };

$('.mo')?.addEventListener('click', e => { const o = $('.dau nav').classList.toggle('hien'); e.target.setAttribute('aria-expanded', o); });

let tb; function bao(t) { tb?.remove(); tb = el('div', { className: 'bao', textContent: t }); tb.setAttribute('role', 'status'); document.body.append(tb); const x = tb; setTimeout(() => x.remove(), 6000); }
// Zalo không cho điền sẵn tin nhắn, nên chép nội dung vào bộ nhớ tạm rồi mở khung chat
async function zalo(msg) {
  let ok = false; try { await navigator.clipboard.writeText(msg); ok = true; } catch { }
  if (C.zalo) { bao(ok ? 'Đã chép nội dung. Mở Zalo rồi dán vào khung chat.' : 'Đang mở Zalo.'); location.href = 'https://zalo.me/' + C.zalo; }
  else bao((ok ? 'Đã chép nội dung đặt hàng. ' : '') + 'Bản dựng thử chưa gắn số Zalo của shop.');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-zalo]'); if (b) { e.preventDefault(); zalo(b.dataset.zalo + (b.dataset.zalo.includes('http') ? '' : '\n' + location.href.split('#')[0])); } });

const napJewel = () => import('./jewel.js');
const coGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
async function dung3d(san, recipe, ground, frame) {
  if (!coGL()) { $('.goi', san)?.remove(); return null; }
  const { createJewel } = await napJewel(), cv = $('canvas', san), j = createJewel(cv, { recipe, ground, frame });
  requestAnimationFrame(() => requestAnimationFrame(() => san.classList.add('xong'))); return j;
}
const ranh = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1800 }) : setTimeout(f, 400);
const rep = (a, n) => Array.from({ length: n }, (_, i) => a[i % a.length]);
const vongMenh = id => { const [a, b, c] = MENH[id].da; return { type: 'bracelet', d: 10, beads: rep([a, a, a, 'vang', b, b, b, 'vang', c, c, c, 'vang'], 24) }; };

// Tra mệnh, dùng chung cho trang chủ và trang xâu vòng
function gan(form, cb) {
  if (!form) return; const y = $('select', form), t = $('.truoc', form), ck = $('input', t);
  const chay = () => {
    const n = +y.value; if (!n) return; const tet = C.tet[n]; t.hidden = false;
    $('span', t).textContent = `Sinh trước Tết ${n}, tức trước ngày ${tet[0]}/${tet[1]}`; cb(tra(ck.checked ? n - 1 : n));
  };
  y.addEventListener('change', () => { ck.checked = false; chay(); }); ck.addEventListener('change', chay); form.addEventListener('submit', e => { e.preventDefault(); chay(); });
}

const hero = $('.hero');
if (hero) {
  const san = $('.san', hero); let j, cho;
  const bat = async () => { j ||= await dung3d(san, JSON.parse(san.dataset.r), san.dataset.g, { fit: .94 }); if (cho) { doi(cho); cho = null; } };
  const doi = m => { if (!j) { cho = m; return; } j.setGround(MENH[m].mau); j.setRecipe(vongMenh(m)); };
  ranh(bat);
  gan($('.tra-form', hero), r => {
    const M = MENH[r.id]; doi(r.id); hero.style.background = M.mau; $('.dau').style.setProperty('--dau', M.mau);
    const k = $('.kq', hero); k.hidden = false; k.replaceChildren(el('b', { textContent: `${r.canchi}, mệnh ${M.ten}` }), el('p', { textContent: `${r.am}. Hợp ${M.hop}. Nên tiết chế ${M.tranh}. Gợi ý: ${M.da.slice(0, 3).map(d => DA[d].toLowerCase()).join(', ')}.` }), el('a', { href: link(`menh-${r.id}/`), textContent: `Xem đồ hợp mệnh ${M.ten}` }), el('a', { href: link('xau-vong/') + '?menh=' + r.id, textContent: 'Tự xâu chiếc vòng này' }));
  });
}

const ct = $('.ct .san'); if (ct) ranh(() => dung3d(ct, JSON.parse(ct.dataset.r), ct.dataset.g, {}));

// Lọc sản phẩm
const loc = $('.loc'); if (loc) loc.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', loc).forEach(c => c.setAttribute('aria-pressed', c === b)); const v = b.dataset.v; let n = 0; $$('.luoi>li').forEach(l => { l.hidden = v && !l.dataset.t.split(' ').includes(v); n += !l.hidden; }); $('.dem').textContent = `${n} sản phẩm`; });

/* ---------- Thẻ tâm ý: chỉ xử lý trên máy khách, không gửi, không lưu ---------- */
const ft = $('#ftamy');
if (ft) {
  const the = $('#the-tamy'), o = k => $(`[data-o=${k}]`, the), rong = o('ngay').innerHTML, macDinh = o('chu').textContent; let da = false;
  const ve = () => {
    const c = $('[data-chu][aria-pressed=true]', ft), d = ft.ngay.value.split('-');
    o('chu').textContent = c ? c.dataset.chu : macDinh; o('chu').classList.toggle('mot', !!c); o('y').textContent = c ? c.dataset.y : '';
    o('gui').textContent = ft.gui.value.trim(); o('giu').textContent = ft.giu.value.trim();
    if (d.length === 3) o('ngay').textContent = `${d[2]} / ${d[1]} / ${d[0]}`; else o('ngay').innerHTML = rong;
  };
  $('.nam-chu', ft).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const bat = b.getAttribute('aria-pressed') !== 'true'; $$('[data-chu]', ft).forEach(x => x.setAttribute('aria-pressed', bat && x === b)); if (da) ve(); });
  ft.addEventListener('input', () => da && ve());
  ft.addEventListener('submit', e => { e.preventDefault(); da = true; ve(); the.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-in]'); if (!b) return; if (b.dataset.in === 'the-tamy') { da = true; ve(); } inThe($('#' + b.dataset.in)); });
}
// Đặt hai mặt cạnh nhau trên giấy A4 ngang, gập đôi thành thẻ A6
function inThe(cap) {
  donIn(); const b = cap.cloneNode(true); b.id = 'ban-in'; b.removeAttribute('aria-live'); b.className = '';
  document.body.append(b, el('style', { id: 'kho-in', textContent: '@page{size:A4 landscape;margin:0}' })); document.documentElement.dataset.in = '1'; print();
}
function donIn() { $('#ban-in')?.remove(); $('#kho-in')?.remove(); delete document.documentElement.dataset.in; }
addEventListener('afterprint', donIn);

/* ---------- Tự xâu vòng ---------- */
const xau = $('.xau');
if (xau) {
  const ids = Object.keys(DA), CH = 'abcdefghijkl', q = new URLSearchParams(location.search), san = $('.san', xau);
  const S = { d: +q.get('d') || 10, tay: +q.get('w') || 16, charm: ['holo', 'dongtien'].includes(q.get('c')) ? q.get('c') : '', mau: [], beads: [], menh: q.get('menh') in MENH ? q.get('menh') : null, chon: -1 };
  if (![8, 10, 12].includes(S.d)) S.d = 10; S.tay = Math.min(21, Math.max(13, S.tay));
  let j, cu = [];
  const n = () => soHat(S.tay, S.d);
  const lap = m => { S.mau = m; S.beads = []; vua(); };
  // Hạt vàng nhỏ bằng nửa hạt đá, nên cộng dồn chiều dài thay vì đếm hạt
  function vua() { const can = n(); const a = S.beads.slice(); const dai = b => b.reduce((s, x) => s + (x === 'vang' ? .5 : 1), 0); while (dai(a) > can + .25) a.pop(); let i = a.length; while (dai(a) < can - .25 && a.length < 60) a.push(S.mau[i++ % S.mau.length]); S.beads = a; if (S.chon >= a.length) S.chon = -1; }
  const b0 = q.get('b'); if (b0 && /^[a-lv]{8,60}$/.test(b0)) { S.beads = [...b0].map(c => c === 'v' ? 'vang' : ids[CH.indexOf(c)]); S.mau = S.beads.slice(); vua(); } else lap(S.menh ? vongMenh(S.menh).beads.slice(0, 12) : ['ngocbich', 'ngocbich', 'ngocbich', 'vang', 'manaotrang', 'vang']);
  if (q.get('da') in DA) lap([q.get('da')]);
  const ma = () => S.beads.map(b => b === 'vang' ? 'v' : CH[ids.indexOf(b)]).join('');
  const duong = () => { const u = new URL(location.href); u.hash = ''; u.search = `?d=${S.d}&w=${S.tay}&c=${S.charm}&b=${ma()}`; return u.href; };
  const dem = () => { const m = {}; S.beads.forEach(b => m[b] = (m[b] || 0) + 1); return m; };
  const gia = () => Math.round((S.beads.reduce((s, b) => s + C.bead[b] * (b === 'vang' ? 1 : S.d / 10), 0) + C.charm[S.charm] + C.cong) / 1e4) * 1e4;
  const rc = () => ({ type: 'bracelet', d: S.d, beads: S.beads, charm: S.charm || null });
  const nhom = $('#dahat');
  for (const id of [...ids, 'vang']) { const b = el('button', { type: 'button' }); b.dataset.d = id; b.append(id === 'vang' ? el('span', { className: 'vanghat' }, el('i')) : el('img', { src: root + `img/da-${id}.webp`, alt: '', width: 52, height: 52, loading: 'lazy' }), el('span', { textContent: DA[id] || 'Hạt mạ vàng' }), el('small')); nhom.append(b); }
  const luu = () => { cu.push({ b: S.beads.slice(), m: S.mau, c: S.charm }); if (cu.length > 40) cu.shift(); };
  function ve(moi = true) {
    if (moi) j?.setRecipe(rc()); j?.mark(S.chon);
    $$('button', nhom).forEach(b => { const d = b.dataset.d, s = $('small', b), M = MENH[S.menh]; b.setAttribute('aria-pressed', S.chon >= 0 ? S.beads[S.chon] === d : S.beads.includes(d)); s.className = ''; s.textContent = ''; if (M?.da.includes(d)) s.textContent = 'Hợp mệnh'; if (M?.ky.includes(d)) { s.textContent = 'Nên tiết chế'; s.className = 'ky'; } });
    $('#chedo').textContent = S.chon >= 0 ? `Đang chọn hạt số ${S.chon + 1}. Bấm một loại đá để thay riêng hạt này.` : 'Bấm một loại đá để xâu cả vòng. Muốn thay riêng hạt nào, chạm vào hạt đó trên hình.';
    $('#bochon').hidden = S.chon < 0; $('#lui').disabled = !cu.length;
    $('#taytxt').textContent = String(S.tay).replace('.', ',') + ' cm'; $('#tay').value = S.tay;
    $$('[data-size]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.size === S.d)); $$('[data-charm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.charm === S.charm));
    $('#gia').textContent = 'Khoảng ' + tien(gia()); const m = dem(); $('#gom').textContent = Object.entries(m).map(([k, v]) => `${v} ${k === 'vang' ? 'hạt mạ vàng' : DA[k].toLowerCase()}`).join(', ') + (S.charm ? S.charm === 'holo' ? ', thêm hồ lô' : ', thêm đồng tiền' : '') + '.';
  }
  const nen = () => { if (!S.menh) return; san.style.background = MENH[S.menh].mau; $('.dau').style.setProperty('--dau', MENH[S.menh].mau); j?.setGround(MENH[S.menh].mau); };
  nhom.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; luu(); const d = b.dataset.d; if (S.chon >= 0) { S.beads[S.chon] = d; S.mau = S.beads.slice(); vua(); } else if (d === 'vang') { const da = S.beads.filter(x => x !== 'vang'); const m = []; da.forEach((x, i) => { m.push(x); if (i % 4 === 3) m.push('vang'); }); lap(m); } else lap([d]); ve(); });
  $('#kieu').addEventListener('click', e => { const k = e.target.dataset.k; if (!k) return; luu(); S.chon = -1; const da = MENH[S.menh || 'moc'].da, [a, b, c] = da; if (k === 'menh') lap([a, a, a, 'vang', b, b, b, 'vang', c, c, c, 'vang']); if (k === 'xen') lap([a, b]); if (k === 'ngu') lap(['manaodo', 'ngocbich', 'lapis', 'thachanhtrang', 'matho'].flatMap(x => S.d === 8 ? [x, x, x, x, 'vang'] : [x, x, x, 'vang'])); if (k === 'ngau') { const p = S.menh ? da : ids, r = () => p[Math.random() * p.length | 0], x = r(), y = r(), z = r(); lap([[x, x, y, 'vang'], [x, x, x, x, y], [x, y, z, y], [x, x, 'vang', y, y, 'vang', z, z, 'vang']][Math.random() * 4 | 0]); } ve(); });
  $('#tay').addEventListener('input', e => { S.tay = +e.target.value; vua(); ve(); });
  xau.addEventListener('click', e => { const s = e.target.closest('[data-size]'), c = e.target.closest('[data-charm]'); if (s) { S.d = +s.dataset.size; vua(); ve(); } if (c) { luu(); S.charm = c.dataset.charm; ve(); } });
  $('#bochon').addEventListener('click', () => { S.chon = -1; ve(false); });
  $('#lui').addEventListener('click', () => { const p = cu.pop(); if (p) { S.beads = p.b; S.mau = p.m; S.charm = p.c; vua(); ve(); } });
  $('#gui').addEventListener('click', () => zalo(`Tôi muốn đặt chiếc vòng tự xâu:\nCổ tay ${S.tay} cm, hạt ${S.d} mm\n${$('#gom').textContent}\nGiá tạm tính: ${tien(gia())}\n${duong()}`));
  $('#chep').addEventListener('click', async () => { try { await navigator.clipboard.writeText(duong()); bao('Đã chép đường dẫn. Ai mở cũng thấy đúng chiếc vòng này.'); } catch { bao(duong()); } });
  $('#anh').addEventListener('click', () => { if (!j) return; const i = new Image(); i.onload = () => { const c = el('canvas', { width: i.width, height: i.height }), g = c.getContext('2d'); g.fillStyle = getComputedStyle(san).backgroundColor; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0); el('a', { href: c.toDataURL('image/jpeg', .92), download: 'vong-cua-toi.jpg' }).click(); }; i.src = j.snapshot(); });
  gan($('.tra-form', xau), r => { luu(); S.menh = r.id; S.chon = -1; $('#menhtxt').textContent = `${r.canchi}, ${r.am}. Hợp ${MENH[r.id].hop}.`; nen(); lap(vongMenh(r.id).beads.slice(0, 12)); ve(); });
  ve(false); if (S.menh) $('#menhtxt').textContent = `Mệnh ${MENH[S.menh].ten}. Hợp ${MENH[S.menh].hop}.`;
  (async () => { if (!coGL()) { $('.goi', san).textContent = 'Trình duyệt này chưa hỗ trợ hình 3D. Bạn vẫn chọn và gửi mẫu được.'; return; } const { createJewel } = await napJewel(); j = createJewel($('canvas', san), { recipe: rc(), ground: S.menh ? MENH[S.menh].mau : HIEU, onPick: i => { S.chon = S.chon === i ? -1 : i; ve(false); } }); nen(); ve(false); san.classList.add('xong'); window.__j = j; })();
}

/* ---------- Trợ lý trả lời theo kịch bản, chạy ngay trên máy khách ---------- */
const chat = $('.chat'), log = $('.log'), nutHoi = $('.hoi');
const bo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const sp = id => C.sp.find(s => s.id === id), the = s => el('a', { href: link(`san-pham/${s.id}/`), textContent: `${s.ten}, ${tien(s.gia)}` });
function noi(parts, ai = true) { const d = el('div', { className: ai ? '' : 'toi2' }); [].concat(parts).forEach(p => d.append(p)); log.append(d); log.scrollTop = 1e6; return d; }
function goiy(a) { const d = el('div', { className: 'goiy' }); a.forEach(t => { const b = el('button', { type: 'button', textContent: t }); b.onclick = () => { d.remove(); hoi(t); }; d.append(b); }); log.append(d); log.scrollTop = 1e6; }
const lk = (p, t) => el('a', { href: link(p), textContent: t });
const dsp = a => a.flatMap(s => ['\n', the(s)]);
function dap(t) {
  const s = bo(t), nam = s.match(/\b(19[3-9]\d|20[0-3]\d)\b/), menh = s.match(/menh (kim|moc|thuy|hoa|tho)\b/) || s.match(/^(kim|moc|thuy|hoa|tho)$/);
  if (nam || menh) {
    let id = menh?.[1], dau = ''; if (nam) { const r = tra(+nam[1]), x = C.tet[nam[1]]; id = r.id; dau = `Năm ${nam[1]} là ${r.canchi}, nạp âm ${r.am}, mệnh ${MENH[id].ten}. Nếu sinh trước Tết (${x[0]}/${x[1]}) thì tính theo năm ${nam[1] - 1}, mệnh ${MENH[tra(nam[1] - 1).id].ten}.\n`; }
    const M = MENH[id]; return [[dau + `Mệnh ${M.ten} hợp ${M.hop}, nên tiết chế ${M.tranh}. Vài món để xem:`, ...dsp(C.sp.filter(p => p.menh.includes(id)).slice(0, 3)), '\n', lk(`menh-${id}/`, `Xem tất cả đồ hợp mệnh ${M.ten}`)], ['Cách đo cổ tay', 'Tự xâu vòng', 'Gặp người tư vấn']];
  }
  const tay = s.match(/(1[2-9]|2[0-2])([.,]5)?\s*(cm|phan)/) || (/(tay|size|co)\b/.test(s) && s.match(/\b(1[2-9]|2[0-2])([.,]5)?\b/));
  if (tay) { const w = +tay[1] + (tay[2] ? .5 : 0); return [`Cổ tay ${String(w).replace('.', ',')} cm, đeo thoải mái thì cần khoảng ${soHat(w, 8)} hạt 8 mm, ${soHat(w, 10)} hạt 10 mm hoặc ${soHat(w, 12)} hạt 12 mm.`, ['Tự xâu vòng', 'Hỏi theo năm sinh']]; }
  const da = Object.entries(DA).find(([, v]) => s.includes(bo(v)));
  if (/\b(chua benh|suc khoe|tri benh|linh nghiem|co that su|hieu nghiem)\b/.test(s)) return ['Chưa có bằng chứng khoa học nào cho thấy đá chữa bệnh hay đổi vận. Ý nghĩa của đá là nét văn hóa để tham khảo và gửi gắm lời chúc. Nếu có vấn đề sức khỏe, bạn nên đi khám.', ['Quà tặng', 'Hỏi theo năm sinh']];
  if (/\b(don ngoc|nghi thuc|tam y|the cam on|khai quang|lam le|le vat)\b/.test(s)) return [['Khi món ngọc tới tay, bạn thong thả ngắm ngọc, thở chậm, gửi vào đó một điều muốn ghi nhớ rồi đeo lần đầu. Việc này tùy tâm, không cần chọn giờ hay chuẩn bị lễ vật. ', lk('don-ngoc/', 'Đón ngọc về bên mình, có thẻ tâm ý để in')], ['Bảo quản đá', 'Gặp người tư vấn']];
  if (/\b(that|gia mao|hang gia|kiem dinh|tu nhien|nhuom|xuat xu|trung quoc|nguon goc|o dau ra)\b/.test(s)) return [['Mỗi sản phẩm có bảng lý lịch viên đá: tên khoáng vật, tình trạng xử lý, xuất xứ, giấy kiểm định nếu có. Điểm nào chưa xác nhận thì ghi rõ là chưa xác nhận. ', lk('cam-nang/phan-biet-da-tu-nhien/', 'Cách phân biệt đá tự nhiên và thủy tinh')], ['Chính sách đổi trả', 'Gặp người tư vấn']];
  if (da) { const [id, v] = da, d = C.da[id]; return [[`${v}: ${d.goc}. ${d.y} ${d.hoi}`, ...dsp(C.sp.filter(p => p.da.includes(id)).slice(0, 2))], ['Bảo quản đá', 'Tự xâu vòng']]; }
  const tr = s.match(/(\d+(?:[.,]\d+)?)\s*(tr|trieu|cu\b)/), ng = s.match(/(\d{3})\s*(k|nghin|ngan)\b/);
  if (tr || ng) { const m = tr ? parseFloat(tr[1].replace(',', '.')) * 1e6 : ng[1] * 1e3, a = C.sp.filter(p => p.gia <= m * 1.05).sort((x, y) => y.gia - x.gia).slice(0, 4); return [a.length ? [`Trong khoảng ${tien(m)} có:`, ...dsp(a)] : `Hiện chưa có món nào dưới ${tien(m)}. Bạn thử tự xâu vòng với đá đông linh hoặc mã não để có giá nhẹ hơn.`, ['Hỏi theo năm sinh', 'Tự xâu vòng']]; }
  if (/\b(do co tay|cach do|size|kich thuoc|co tay|may hat)\b/.test(s)) return [['Quấn dải giấy quanh cổ tay, đánh dấu rồi đo bằng thước. Bạn nhắn số đo, ví dụ "cổ tay 16 cm", mình tính số hạt giúp. ', lk('cam-nang/cach-do-size-vong-tay/', 'Xem hướng dẫn và bảng quy đổi')], ['Cổ tay 15 cm', 'Cổ tay 17 cm']];
  if (/\b(ship|giao hang|van chuyen|bao lau|cod|phi)\b/.test(s)) return [['Quy định giao hàng nằm ở trang ', lk('chinh-sach/', 'Chính sách'), '. Phí và ngày giao sẽ được xác nhận khi chốt đơn.'], ['Chính sách đổi trả', 'Gặp người tư vấn']];
  if (/\b(doi tra|hoan tien|bao hanh|tra hang|dut day|chinh sach)\b/.test(s)) return [['Bạn xem điều kiện đổi trả, bảo hành dây tại trang ', lk('chinh-sach/', 'Chính sách'), '.'], ['Giao hàng', 'Gặp người tư vấn']];
  if (/\b(xau|thiet ke|tu lam|phoi|3d)\b/.test(s)) return [['Bạn chọn đá, cỡ hạt, cỡ tay và thấy chiếc vòng hiện ra ngay. ', lk('xau-vong/', 'Mở bàn xâu vòng')], ['Cách đo cổ tay', 'Hỏi theo năm sinh']];
  if (/\b(qua|tang|sep|me|bo|vo|chong|khai truong|tan gia|sinh nhat|cuoi|tet|doanh nghiep)\b/.test(s) && !/\bvong\b/.test(s)) return [['Biết năm sinh người nhận thì bạn nhắn năm sinh, mình gợi ý theo mệnh. Nếu chưa biết, vòng ngũ sắc hoặc vật phẩm để bàn là lựa chọn an toàn.', ...dsp(['vong-ngu-sac', 'qua-cau-thach-anh-trang'].map(sp)), '\n', lk('qua-tang/', 'Xem quà theo dịp')], ['Quà khoảng 1 triệu', 'Quà khoảng 3 triệu']];
  if (C.diachi && /\b(dia chi|o dau|gio lam viec|may gio|mo cua|email)\b/.test(s)) return [`Địa chỉ: ${C.diachi}. Giờ làm việc: ${C.gio}. Điện thoại: ${C.phone}. Email: ${C.email}`, ['Gặp người tư vấn', 'Hỏi theo năm sinh']];
  if (/\b(bao quan|ve sinh|lau|giu)\b/.test(s)) return [['Đeo sau khi xịt nước hoa, tháo khi tắm và tập thể thao, lau bằng khăn mềm. ', lk('cam-nang/bao-quan-vong-da/', 'Lưu ý riêng cho từng loại đá')], ['Hỏi theo năm sinh']];
  if (/\b(nam sinh|tuoi|menh|hop)\b/.test(s)) return ['Bạn nhắn năm sinh, ví dụ 1990, mình tra mệnh và gợi ý đá.', ['1985', '1990', '1996']];
  if (/\b(nguoi|tu van|zalo|so dien thoai|lien he|goi|nhan vien|dia chi|dat hang|mua)\b/.test(s)) { const b = el('button', { type: 'button', className: 'nut', textContent: 'Nhắn Zalo cho shop' }); b.onclick = () => zalo('Tôi cần tư vấn chọn trang sức phong thủy.'); return [[C.zalo || C.phone ? 'Người của shop sẽ trả lời trên Zalo. ' + (C.phone ? 'Điện thoại: ' + C.phone + '\n' : '') : 'Người của shop sẽ trả lời trên Zalo. ', b], ['Hỏi theo năm sinh']]; }
  if (/\b(gia|bao nhieu|re|dat)\b/.test(s)) { const g = C.sp.map(p => p.gia); return [`Giá từ ${tien(Math.min(...g))} đến ${tien(Math.max(...g))}. Bạn nhắn khoảng ngân sách, ví dụ "1 triệu", mình lọc giúp.`, ['Khoảng 500k', 'Khoảng 1 triệu']]; }
  if (/\b(chao|hello|hi|alo)\b/.test(s)) return ['Chào bạn. Bạn đang chọn cho mình hay làm quà tặng?', ['Hỏi theo năm sinh', 'Quà tặng']];
  return ['Câu này mình chưa trả lời được. Bạn thử hỏi theo năm sinh, ngân sách, cỡ tay, hoặc nhắn người của shop.', ['Hỏi theo năm sinh', 'Quà tặng', 'Gặp người tư vấn']];
}
function hoi(t) { noi(t, false); const [a, g] = dap(t); setTimeout(() => { noi(a); goiy(g); }, 250); }
nutHoi.addEventListener('click', () => { chat.hidden = false; nutHoi.hidden = true; if (!log.children.length) { noi('Chào bạn, mình là trợ lý tự động. Bạn nhắn năm sinh, ngân sách hoặc cỡ tay, mình gợi ý ngay. Cần người thật thì bấm "Gặp người tư vấn".'); goiy(['Hỏi theo năm sinh', 'Quà tặng', 'Cách đo cổ tay', 'Đá có thật không?', 'Gặp người tư vấn']); } $('input', chat).focus(); });
const dong = () => { chat.hidden = true; nutHoi.hidden = false; nutHoi.focus(); };
$('.chat header button').addEventListener('click', dong); chat.addEventListener('keydown', e => e.key === 'Escape' && dong());
$('form', chat).addEventListener('submit', e => { e.preventDefault(); const i = $('input', chat), t = i.value.trim(); if (t) { i.value = ''; $('.goiy', log)?.remove(); hoi(t); } });
