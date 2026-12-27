// Nước chảy quanh viên ngọc: đường dòng quanh một hình tròn, tính theo dòng thế
export function dongNuoc({ w, h, x, y, r, n, cls = '', img = '', fit = 'xMaxYMid' }) {
  const Y = (dx, c) => { let a = 0, b = c + r; for (let i = 0; i < 26; i++) { const m = (a + b) / 2, d = dx * dx + m * m; (d <= r * r || m * (1 - r * r / d) < c) ? a = m : b = m; } return b; };
  const R = r * 1.16, gap = h / n, net = []; r = R;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const c = (i + .5) * gap; if (s < 0 ? y - c < -r : y + c > h + r) continue;
    const X = []; for (let k = 0; k <= 32; k++) X.push(-20 + (w + 40) * k / 32); for (const k of [-1.2, -.8, -.4, 0, .4, .8, 1.2]) X.push(x + k * r); X.sort((a, b) => a - b);
    const P = X.map(px => [px, y + s * Y(px - x, c)]); let d = `M${P[0].map(Math.round)}`;
    for (let k = 0; k < P.length - 1; k++) { const p = P[Math.max(0, k - 1)], q = P[k], t = P[k + 1], u = P[Math.min(P.length - 1, k + 2)], g = (t[0] - q[0]) / 3, m1 = (t[1] - p[1]) / (t[0] - p[0]), m2 = (u[1] - q[1]) / (u[0] - q[0]); d += `C${[q[0] + g, q[1] + g * m1, t[0] - g, t[1] - g * m2, t[0], t[1]].map(v => +v.toFixed(1))}`; }
    net.push(`<path d="${d}"${i % 3 === 1 ? ' class="troi" pathLength="100"' : ''}/>`);
  }
  const b = R / 1.16; return `<svg class="nuoc ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit} slice" aria-hidden="true" focusable="false"><g>${net.join('')}</g>${img ? `<image href="${img}" x="${x - b * 1.06}" y="${y - b * 1.06}" width="${b * 2.12}" height="${b * 2.12}"/>` : ''}</svg>`;
}
