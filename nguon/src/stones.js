// Danh mục đá: vân đá được vẽ bằng thuật toán, không dùng ảnh của bên nào.
const P = new Uint8Array(512); { let s = 7; const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const f = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const h = (i, j, k) => P[P[P[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] / 255;
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (x, y, z, o = 4) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); n += a; a *= .5; x = x * 2.03 + 9; y = y * 2.03 + 4; z = z * 2.03 + 7; } return s / n; };
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [L(a[0], b[0], t), L(a[1], b[1], t), L(a[2], b[2], t)];
const ramp = (cs, t) => { t = Math.min(.9999, Math.max(0, t)) * (cs.length - 1); const i = Math.floor(t); return mix(cs[i], cs[i + 1], t - i); };
const vein = (x, y, z, k, w) => 1 - ss(0, w, Math.abs(fbm(x * k, y * k, z * k, 4) - .5));

// clear: độ trong, r: độ nhám, chat: ánh mắt mèo
export const STONES = {
  matho: { clear: 0, r: .14, chat: .8, tint: '#c98d42', px(x, y, z) { const w = fbm(x * 1.1, y * 1.1, z * 1.1) - .5; const s = .5 + .5 * Math.sin((y + w * .9) * 15 + fbm(x * .8, y * 7, z * .8) * 5); const g = fbm(x * 1.5, (y + w * .9) * 34, z * 1.5, 3); return ramp(['#170a05', '#3d1e0c', '#7a4a1b', '#b98336', '#d9ab58'].map(hex), s * .62 + g * .55 - .1); } },
  tocvang: { clear: .8, r: .05, tint: '#ffe2a0', px(x, y, z) { return ramp(['#ffe9bb', '#f6d592', '#fff4da'].map(hex), fbm(x * 2, y * 2, z * 2)); },
    ve(g, W, H) { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 95; i++) { const x = r() * W, y = H * (.1 + r() * .8), a = -.5 + (r() - .5) * (i % 4 ? .5 : 2.6), l = W * (.06 + r() * .22), k = (r() - .5) * l * .12; g.strokeStyle = ['#a8660a', '#c98a1e', '#8a4d08', '#dba63a'][i & 3]; g.lineWidth = .7 + r() * 1.7; for (const o of [0, -W]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + Math.cos(a) * l / 2 + k, y + Math.sin(a) * l / 2 - k, x + o + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } } } },
  thachanhtrang: { clear: .93, r: .03, tint: '#ffffff', px(x, y, z) { const n = ss(.55, .8, fbm(x * 2.2, y * 2.2, z * 2.2)); return mix(hex('#f7f9fb'), hex('#d5dbe0'), n); } },
  manaotrang: { clear: .3, r: .16, tint: '#f4e9d8', px(x, y, z) { const n = ss(.2, .8, fbm(x * 1.4, y * 5 + fbm(x * 2, y * 2, z * 2), z * 1.4)); return ramp(['#a89c8a', '#cfc6b8', '#e2dbcf', '#b9ad9b'].map(hex), n); } },
  thachanhhong: { clear: .55, r: .1, tint: '#ffc0c8', px(x, y, z) { const n = fbm(x * 2, y * 2, z * 2), v = vein(x, y, z, 1.7, .02) * .35; return mix(ramp(['#e58f9f', '#f3b3bd', '#fbd3d6'].map(hex), n), hex('#fff1f0'), v); } },
  thachanhtim: { clear: .72, r: .05, tint: '#a56be0', px(x, y, z) { const n = fbm(x * 1.6 + 3, y * 1.6, z * 1.6); return ramp(['#3d1470', '#6a2fae', '#9d68d6', '#d9c1f2'].map(hex), ss(.25, .78, n)); } },
  manaodo: { clear: .28, r: .08, tint: '#ff5a2c', px(x, y, z) { const n = fbm(x * 1.3, y * 2.2, z * 1.3), b = .5 + .5 * Math.sin((y + n * 1.4) * 14); return ramp(['#4a0605', '#7d0e0a', '#a82413', '#c9502a'].map(hex), ss(.2, .85, n) * .75 + b * .22); } },
  ngocbich: { clear: .2, r: .17, tint: '#4fae6c', px(x, y, z) { const n = fbm(x * 1.8, y * 1.8, z * 1.8, 5), d = ss(.68, .78, fbm(x * 6, y * 6, z * 6 + 4)); return mix(ramp(['#0f4a2c', '#1f6b3f', '#3d8a55', '#79b283'].map(hex), ss(.2, .85, n)), hex('#0b2417'), d * .7); } },
  dongling: { clear: .32, r: .14, tint: '#8fd6ac', px(x, y, z) { const n = fbm(x * 2.4, y * 2.4, z * 2.4), s = ss(.72, .8, noise(x * 24, y * 24, z * 24)); return mix(ramp(['#4d9b78', '#7cbf9a', '#b2dcc0'].map(hex), n), hex('#e3f5e6'), s * .5); } },
  lapis: { clear: 0, r: .14, tint: '#2747c8', px(x, y, z) { const n = fbm(x * 2, y * 2, z * 2, 5), g = ss(.74, .79, fbm(x * 9, y * 9, z * 9, 2)), w = ss(.66, .78, fbm(x * 1.7 + 8, y * 1.7, z * 1.7)); let c = ramp(['#0a1550', '#14288a', '#2342b4'].map(hex), n); c = mix(c, hex('#8d9bc9'), w * .55); return mix(c, hex('#e0b04a'), g); } },
  aquamarine: { clear: .7, r: .05, tint: '#9fe0ee', px(x, y, z) { const n = fbm(x * 1.8, y * 1.8, z * 1.8); return ramp(['#62b4cc', '#97d3e0', '#d3eff2'].map(hex), n); } },
  obsidian: { clear: 0, r: .05, chat: .22, tint: '#8a8f98', px(x, y, z) { const n = fbm(x * 2, y * 5, z * 2); return ramp(['#050506', '#0c0c0f', '#191a1f'].map(hex), n); } },
};
export function paint(id, W = 512) {
  const H = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H), px = STONES[id].px;
  for (let j = 0; j < H; j++) { const th = (j + .5) / H * Math.PI, y = Math.cos(th), s = Math.sin(th); for (let i = 0; i < W; i++) { const a = i / W * 2 * Math.PI, r = px(s * Math.cos(a) + 3, y + 3, s * Math.sin(a) + 3), k = (j * W + i) * 4; im.data[k] = r[0]; im.data[k + 1] = r[1]; im.data[k + 2] = r[2]; im.data[k + 3] = 255; } }
  g.putImageData(im, 0, 0); STONES[id].ve?.(g, W, H); return c;
}
