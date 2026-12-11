// TỦ CẢNH (tu-canh.js) — cảnh trong nhà vẽ kỹ: phối cảnh một điểm tụ, đồ là khối có vân gỗ + bóng, một đèn dầu thật, người khớp sáng.
// Quy trình + 10 kỹ thuật: luat/CANH.md (THIET-KE-CANH). Anh duyệt mẫu gian thờ bản 10 (2026-12-12), cho đưa vào bộ.
// AN TOÀN: mọi hàm nằm trong closure, chỉ lộ window.TC; không đè hcn / poly / hàm nào của bộ; không đặt núm màu lúc nạp.
// GỌI trong ve(t, u) của cảnh:
//   TC.gianThoBac(t, { nguoi: [ { vai: vai('ONG_GIA', { goc: '3q', dang: 'ngoiGhe', mat: 'buon', tay: 'buong' }), x: 605, y: 985, s: 2.2, ngoi: true },
//                                { vai: vai('THANH_NIEN_NAM', { goc: '3q', flip: true, mat: 'nghi', tay: 'buong' }), x: 1300, y: 1010, s: 2.25 } ] });
//   Cảnh này là Bắc bộ đồng bằng (luật vùng miền): chỉ dùng cho truyện vùng đó. Vùng khác → làm cảnh mới theo cùng 10 kỹ thuật, dùng lại hàm lẻ.
// Hàm lẻ (TC.<tên>): khoi, tuTho, banTra, sanGach, vachHau, vachBen, cot, cuaBuong, dep, chau, phich, chong, nonTreo, chum, tranhGa, hoanhPhi, denDau, nguoiKhop, bongSan, bongNguoiVach.
//   Hàm lẻ dùng hệ phối cảnh của gian thờ (V = [960, 430], vách hậu x 330–1590, y 190–720) và window.DEN (đặt trước khi gọi).
window.TC = (function () {
// ĐỒ THÊM CHO NHÀ (bản thử 3): mái ngói dốc nhìn từ trong + vì kèo, bóng đổ lên vách, hạt phim, tranh dân gian, cây cảnh, câu đối đỏ
function m2Mai(x0, x1, y0, V) {   // gầm mái ngói: mè ngang + hàng ngói (mặt dưới), rui to, vì kèo tam giác ở giữa độ sâu, đòn nóc
  const Q = (x, y, k) => [V[0] + (x - V[0]) * k, V[1] + (y - V[1]) * k];
  ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(...Q(x1, y0, 6)); ctx.lineTo(...Q(x0, y0, 6)); ctx.closePath(); ctx.fill();
  // hàng ngói: mỗi hàng là dải ngang (gần máy dày hơn), xen màu đất nung ám khói
  for (let i = 0; i < 26; i++) { const k = 1 + i * 0.12, k2 = k + 0.12, [a, ya] = Q(x0, y0, k), [b] = Q(x1, y0, k), [, yb] = Q(x0, y0, k2); if (ya < -40) break;
    ctx.fillStyle = i % 2 ? '#3a2618' : '#432c1c'; ctx.fillRect(a - 400, yb, b - a + 800, ya - yb);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(a - 400, ya - (ya - yb) * 0.25, b - a + 800, (ya - yb) * 0.25);
    ctx.strokeStyle = 'rgba(15,8,4,0.6)'; ctx.lineWidth = 1.5; const n = 30; for (let j = 0; j <= n; j++) { const xx = a - 400 + j * (b - a + 800) / n; ctx.beginPath(); ctx.moveTo(xx, yb); ctx.lineTo(xx, ya); ctx.stroke(); } }   // mép viên ngói
  for (let i = 0; i <= 8; i++) { const x = x0 + i * (x1 - x0) / 8; const [ex, ey] = Q(x, y0, 6); const g = ctx.createLinearGradient(x - 10, 0, x + 10, 0); ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = 'rgba(110,80,50,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 4, y0); ctx.lineTo(ex - 12, ey); ctx.stroke(); }   // rui gỗ to
  // vì kèo ở độ sâu k: quá giang ngang, hai kèo chéo lên nóc, trụ trốn giữa
  const k = 1.32, [ax, ay] = Q(x0, y0, k), [bx] = Q(x1, y0, k), cx = (ax + bx) / 2, w = 26 * k;
  const go = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = '#3a2816'; ctx.fill(); ctx.strokeStyle = '#120a04'; ctx.lineWidth = 4; ctx.stroke(); };
  go([[ax - 60, ay - w], [bx + 60, ay - w], [bx + 60, ay + w * 0.6], [ax - 60, ay + w * 0.6]]);   // quá giang
  ctx.fillStyle = 'rgba(120,90,56,0.35)'; ctx.fillRect(ax - 60, ay - w, bx - ax + 120, 6);
  go([[ax - 40, ay - w], [ax + 10, ay - w], [cx + 14, -200], [cx - 36, -200]]); go([[bx + 40, ay - w], [bx - 10, ay - w], [cx - 14, -200], [cx + 36, -200]]);   // hai kèo chéo
  go([[cx - 18, ay - w], [cx + 18, ay - w], [cx + 18, -200], [cx - 18, -200]]);   // trụ trốn
  for (const s of [-1, 1]) { const px = cx + s * (bx - ax) * 0.27, py = ay - w - (bx - ax) * 0.27 * ((ay - w + 200) / ((bx - ax) / 2)); go([[px - 12, ay - w], [px + 12, ay - w], [px + 12, py], [px - 12, py]]); }   // cột chống phụ
}
function m2BongNguoi(t, veNguoi, xChan, yChan, den, o = {}) {   // bóng người in lên vách hậu, ngược phía đèn (vẽ SAU vách, TRƯỚC đồ đạc)
  const dx = (xChan - den[0]) * (o.k ?? 0.55);
  ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(...o.clip); ctx.clip(); }
  kdBongTuong(t, veNguoi, { x: xChan, y: yChan, k: o.to ?? 1.18, dx, a: o.a ?? 0.38, lech: dx > 0 ? -0.1 : 0.1, mau: '#0b0705' }); ctx.restore();
}
function m2BongVat(pts, den, xDay, o = {}) {   // bóng đồ vật đổ lên vách: đa giác của vật dời ngang theo hướng xa đèn, phóng nhẹ
  const s = o.s ?? 1.12, dx = (xDay - den[0]) * (o.k ?? 0.35); ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(...o.clip); ctx.clip(); }
  ctx.fillStyle = `rgba(8,5,3,${o.a ?? 0.35})`; ctx.beginPath(); pts.forEach(([x, y], i) => { const X = xDay + (x - xDay) * s + dx, Y = (o.yDay ?? 720) + (y - (o.yDay ?? 720)) * s; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); ctx.restore();
}
function m2Hat(t, a = 0.06) {   // hạt phim nhẹ (giấy cũ) — không rung đều
  if (!window._m2hat) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); window._m2hat = c; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; const p = ctx.createPattern(window._m2hat, 'repeat'); ctx.translate((t * 97) % 256, (t * 61) % 256); ctx.fillStyle = p; ctx.fillRect(-256, -256, 2200, 1400); ctx.restore();
}
function m2TranhGa(x, y, w = 150, h = 110) {   // tranh dân gian dán vách (gà mái + đàn con) — giấy dó ngả vàng, màu rút
  ctx.fillStyle = '#8f8366'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#140c06'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(60,40,20,0.25)'; ctx.fillRect(x, y + h - 18, w, 18);
  const cx = x + w * 0.45, cy = y + h * 0.55; ctx.fillStyle = '#7a4a34'; ctx.beginPath(); ctx.ellipse(cx, cy, 34, 24, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 34, cy - 20, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8A3A32'; ctx.beginPath(); ctx.moveTo(cx + 30, cy - 32); ctx.lineTo(cx + 38, cy - 40); ctx.lineTo(cx + 42, cy - 30); ctx.fill();
  ctx.fillStyle = '#3e5440'; ctx.beginPath(); ctx.moveTo(cx - 30, cy - 6); ctx.quadraticCurveTo(cx - 60, cy - 30, cx - 50, cy + 6); ctx.fill();
  ctx.fillStyle = '#AD925B'; for (const [a, b] of [[-40, 30], [-14, 34], [14, 32], [40, 28]]) { ctx.beginPath(); ctx.arc(cx + a, cy + b, 7, 0, 7); ctx.fill(); }
}
function m2CayCanh(x, y, k = 1) {   // chậu vạn niên thanh: lá to dài xanh thẫm (trong nhà, đêm → ngả tối)
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const la = (a, l) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = '#2f4634'; ctx.strokeStyle = '#0e140c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, -l * 0.5, 0, -l); ctx.quadraticCurveTo(-22, -l * 0.5, 0, 0); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(120,150,110,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -l + 10); ctx.stroke(); ctx.restore(); };
  for (const [a, l] of [[-0.9, 120], [-0.45, 160], [0, 180], [0.4, 150], [0.85, 115], [-0.2, 140], [0.2, 130]]) la(a, l);
  ctx.fillStyle = '#5a4434'; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(38, 80); ctx.lineTo(-38, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(160,140,110,0.3)'; ctx.fillRect(-50, 0, 100, 10); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 80 * k + 3, 52 * k, 8, 0, 0, 7); ctx.fill();
}
function m2ChumSanh(cx, yDay, r, hh) {   // chum sành: men nâu bóng, vai, miệng, vệt men chảy, điểm phản quang
  const g = ctx.createRadialGradient(cx - r * 0.4, yDay - hh * 0.72, r * 0.1, cx, yDay - hh * 0.5, r * 1.5); g.addColorStop(0, '#7a5232'); g.addColorStop(0.5, '#4a2e18'); g.addColorStop(1, '#1a0e06');
  ctx.fillStyle = g; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - r * 0.55, yDay - hh); ctx.bezierCurveTo(cx - r * 1.45, yDay - hh * 0.78, cx - r * 1.1, yDay, cx - r * 0.5, yDay); ctx.lineTo(cx + r * 0.5, yDay); ctx.bezierCurveTo(cx + r * 1.1, yDay, cx + r * 1.45, yDay - hh * 0.78, cx + r * 0.55, yDay - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(30,18,8,0.5)'; ctx.fillRect(cx - r * 2, yDay - hh * 0.35, r * 4, hh * 0.35);   // chân mộc không men
  ctx.strokeStyle = 'rgba(120,80,40,0.45)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * r * 0.3, yDay - hh * 0.62); ctx.quadraticCurveTo(cx + i * r * 0.32 + 4, yDay - hh * 0.48, cx + i * r * 0.3, yDay - hh * 0.36); ctx.stroke(); } ctx.restore();   // men chảy
  ctx.fillStyle = 'rgba(255,220,170,0.28)'; ctx.beginPath(); ctx.ellipse(cx - r * 0.45, yDay - hh * 0.7, r * 0.12, hh * 0.12, -0.3, 0, 7); ctx.fill();   // phản quang
  ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.ellipse(cx, yDay - hh, r * 0.62, r * 0.13, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0c0604'; ctx.beginPath(); ctx.ellipse(cx, yDay - hh, r * 0.48, r * 0.09, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(cx, yDay + 3, r * 0.95, 9, 0, 0, 7); ctx.fill();
}

// BẢN THỬ — gian thờ chính nhà ông lái đò (nhà quê ven sông, Bắc bộ, nghèo, cũ) · scratchpad
// Phối cảnh 1 điểm tụ V. Ba tầng: GẦN (cột hiên + cánh cửa bức bàn sát máy, chõng góc) · GIỮA (bộ bàn ghế, đèn dầu = nguồn sáng duy nhất) · XA (tủ thờ giữa gian, hoành phi, câu đối, buồng tối bên phải).
const V = [960, 430], vien = '#140c06';
const R = (a) => { let s = a; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const P = (x, y, k) => [V[0] + (x - V[0]) * k, V[1] + (y - V[1]) * k];   // co điểm về phía V (k < 1 = xa hơn)
function poly(pts, f, lw = 4, st = vien) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); } if (lw) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } }
function hcn(x, y, w, h, f, lw = 4) { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); if (lw) { ctx.strokeStyle = vien; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); } }
const BX0 = 330, BX1 = 1590, BY0 = 190, BY1 = 720;   // vách hậu (xa)

function tranMai() {   // gầm mái ngói dốc + vì kèo (them.js)
  ctx.fillStyle = '#1c140c'; ctx.fillRect(-300, -300, 2600, 1700);
  m2Mai(BX0, BX1, BY0, V);
  hcn(BX0 - 30, BY0 - 24, BX1 - BX0 + 60, 30, '#4a3420', 4);
}

function vachHau() {   // vách đất trát vôi cũ (bong, ám khói), chân vách ẩm
  const g = ctx.createLinearGradient(0, BY0, 0, BY1); g.addColorStop(0, '#4a4236'); g.addColorStop(1, '#5a5040'); ctx.fillStyle = g; ctx.fillRect(BX0, BY0, BX1 - BX0, BY1 - BY0);
  const r = R(9); for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '30,24,16' : '110,100,82'},${0.08 + r() * 0.1})`; ctx.beginPath(); ctx.ellipse(BX0 + r() * (BX1 - BX0), BY0 + 40 + r() * 460, 20 + r() * 70, 10 + r() * 30, r(), 0, 7); ctx.fill(); }   // vết bong / mốc
  const gk = ctx.createLinearGradient(0, BY0, 0, BY0 + 180); gk.addColorStop(0, 'rgba(15,10,6,0.65)'); gk.addColorStop(1, 'rgba(15,10,6,0)'); ctx.fillStyle = gk; ctx.fillRect(BX0, BY0, BX1 - BX0, 180);   // ám khói dưới mái
  ctx.fillStyle = 'rgba(30,26,18,0.35)'; ctx.fillRect(BX0, BY1 - 60, BX1 - BX0, 60);   // chân vách ẩm
  ctx.strokeStyle = vien; ctx.lineWidth = 4; ctx.strokeRect(BX0, BY0, BX1 - BX0, BY1 - BY0);
}

function vachBen(trai) {   // vách hai bên chạy về phía máy: ván gỗ dọc
  const x0 = trai ? BX0 : BX1, xs = trai ? -400 : 2320;
  poly([[x0, BY0], P(x0, BY0, 5), P(x0, BY1, 5), [x0, BY1]], trai ? '#3e2e1e' : '#36281a', 4);
  const r = R(trai ? 2 : 4); ctx.lineWidth = 3;
  for (let i = 1; i < 14; i++) { const f = i / 14, k = 1 / (1 - f * 0.92); const x = V[0] + (x0 - V[0]) * k; if ((trai && x < -400) || (!trai && x > 2320)) break; const yt = V[1] + (BY0 - V[1]) * k, yb = V[1] + (BY1 - V[1]) * k; ctx.strokeStyle = `rgba(15,10,5,${0.5 + r() * 0.3})`; ctx.beginPath(); ctx.moveTo(x, yt); ctx.lineTo(x, yb); ctx.stroke(); }
}

function sanGach() {   // nền gạch bát cũ (đỏ đã rút màu, mòn), mạch về V
  poly([[BX0, BY1], [BX1, BY1], P(BX1, BY1, 5), P(BX0, BY1, 5)], '#4f3a2c', 0);
  const r = R(13); ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 3;
  for (let i = -14; i <= 14; i++) { const x = V[0] + i * 90; ctx.beginPath(); ctx.moveTo(x, BY1); const [ex, ey] = P(x, BY1, 3.2); ctx.lineTo(ex, ey); ctx.stroke(); }
  for (const k of [1.08, 1.18, 1.31, 1.48, 1.7, 1.98, 2.36, 2.9]) { const y = V[1] + (BY1 - V[1]) * k; ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(2120, y); ctx.stroke(); }
  { const ks = [1, 1.08, 1.18, 1.31, 1.48, 1.7, 1.98, 2.36, 2.9, 3.6]; for (let j = 0; j < ks.length - 1; j++) for (let i = -14; i < 14; i++) { const x = V[0] + i * 90, a = P(x, BY1, ks[j]), b = P(x + 90, BY1, ks[j]), c = P(x + 90, BY1, ks[j + 1]), d = P(x, BY1, ks[j + 1]); const v = r();
    if (v < 0.45) continue; ctx.fillStyle = v < 0.7 ? 'rgba(25,15,8,0.22)' : v < 0.9 ? 'rgba(110,80,60,0.16)' : 'rgba(60,70,50,0.18)'; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill(); } }   // gạch loang từng viên: mòn, ẩm, rêu
  for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(${r() < 0.6 ? '30,20,12' : '100,74,56'},${0.08 + r() * 0.1})`; ctx.beginPath(); ctx.ellipse(r() * 1920, 740 + r() * 340, 40 + r() * 120, 8 + r() * 20, 0, 0, 7); ctx.fill(); }
}

function cot(x, yTren, yDuoi, w) {   // cột gỗ tròn + chân tảng đá
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#24180c'); g.addColorStop(0.4, '#56402a'); g.addColorStop(1, '#1e140a');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, yTren, w, yDuoi - yTren); ctx.strokeStyle = vien; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, yTren, w, yDuoi - yTren);
  poly([[x - w * 0.85, yDuoi], [x + w * 0.85, yDuoi], [x + w * 0.7, yDuoi - w * 0.35], [x - w * 0.7, yDuoi - w * 0.35]], '#5a564c', 3);
}

function cauDoi(x, y, h) {   // câu đối gỗ sơn then (đen nâu), chữ vàng mã mờ — chỉ nét gợi, không chữ thật
  hcn(x - 26, y, 52, h, '#8A4A44', 4); ctx.strokeStyle = 'rgba(173,146,91,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(x - 20, y + 6, 40, h - 12);
  ctx.strokeStyle = 'rgba(173,146,91,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let yy = y + 20; yy < y + h - 20; yy += 4) { const xx = x + Math.sin((yy - y) / 16) * 8; yy === y + 20 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke();
}

function tuTho(cx, yDay, t) {   // tủ thờ gỗ cao giữa gian + hoành phi + đồ thờ (kính trọng: sạch, ngay ngắn)
  // hoành phi
  hcn(cx - 250, 206, 500, 84, '#2a1e14', 5); ctx.strokeStyle = 'rgba(173,146,91,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(cx - 238, 214, 476, 60);
  ctx.strokeStyle = 'rgba(173,146,91,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = cx - 220; x <= cx + 220; x += 4) { const yy = 244 + Math.sin((x - cx) / 22) * 12; x === cx - 220 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
  ctx.fillStyle = 'rgba(173,146,91,0.7)'; ctx.beginPath(); ctx.arc(cx, 244, 14, 0, 7); ctx.fill();
  // tủ thờ: thân + hai cánh + ngăn kéo + chân quỳ
  const w = 520, h = 200, x0 = cx - w / 2, yT = yDay - h;
  hcn(x0 - 20, yT - 22, w + 40, 24, '#4a3220', 5);   // mặt tủ nhô
  hcn(x0, yT, w, h - 30, '#3e2a18', 5);
  hcn(x0 + 20, yT + 14, w - 40, 40, '#4a3220', 3); for (const kx of [cx - 120, cx + 120]) { ctx.fillStyle = '#AD925B'; ctx.beginPath(); ctx.arc(kx, yT + 34, 6, 0, 7); ctx.fill(); }   // ngăn kéo
  for (const [a, b] of [[x0 + 20, cx - 6], [cx + 6, x0 + w - 20]]) { hcn(a, yT + 66, b - a, h - 116, '#45301c', 3); ctx.strokeStyle = 'rgba(173,146,91,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(a + 16, yT + 82, b - a - 32, h - 148); }   // hai cánh chạm
  for (const lx of [x0 + 6, x0 + w - 36]) hcn(lx, yDay - 30, 30, 30, '#3a2614', 4);
  // trên tủ: khay chén nước, bát hương giữa, hai đèn dầu thờ (tắt), lọ hoa cúc, mâm bồng quả, ống hương, ảnh thờ (khung kính, không vẽ mặt)
  const y = yT - 22;
  hcn(cx - 70, y - 210, 140, 170, '#3a2614', 5); ctx.fillStyle = '#252a2e'; ctx.fillRect(cx - 56, y - 196, 112, 142);
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(cx - 54, y - 194); ctx.lineTo(cx - 14, y - 194); ctx.lineTo(cx - 54, y - 140); ctx.fill();
  hcn(cx - 70, y - 40, 140, 8, '#6B3F39', 2);   // khăn đỏ phủ trước ảnh
  poly([[cx - 56, y - 30], [cx + 56, y - 30], [cx + 44, y], [cx - 44, y]], '#8f8878', 3);   // bát hương
  ctx.strokeStyle = '#8A3A32'; ctx.lineWidth = 3; for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.moveTo(cx - 36 + i * 6, y - 30); ctx.lineTo(cx - 40 + i * 6.6, y - 70 - (i % 4) * 5); ctx.stroke(); }   // chân hương cũ
  for (const dx of [cx - 200, cx + 200]) { poly([[dx - 16, y], [dx + 16, y], [dx + 8, y - 14], [dx - 8, y - 14]], '#5a5040', 2); ctx.fillStyle = 'rgba(150,160,155,0.5)'; ctx.beginPath(); ctx.ellipse(dx, y - 34, 16, 20, 0, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.stroke(); hcn(dx - 7, y - 80, 14, 26, 'rgba(170,180,175,0.3)', 2); }   // đèn thờ (tắt)
  hcn(cx - 140, y - 56, 26, 56, '#566060', 3); ctx.strokeStyle = '#3a4a2a'; ctx.lineWidth = 3; for (const a of [-0.45, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(cx - 127, y - 56); ctx.lineTo(cx - 127 + Math.sin(a) * 44, y - 104); ctx.stroke(); }
  ctx.fillStyle = '#A88A3A'; for (const [a, b] of [[-16, -110], [14, -106], [0, -122], [-30, -94]]) { ctx.beginPath(); ctx.arc(cx - 127 + a, y + b, 10, 0, 7); ctx.fill(); }   // lọ cúc
  poly([[cx + 100, y], [cx + 160, y], [cx + 150, y - 18], [cx + 110, y - 18]], '#6a6050', 2); ctx.fillStyle = '#7a6a3a'; for (const [a, b] of [[-16, -28], [8, -30], [-4, -46], [18, -22]]) { ctx.beginPath(); ctx.arc(cx + 130 + a, y + b, 13, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.stroke(); }   // mâm bồng quả
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#c4bcaa'; poly([[cx - 100 + i * 24, y - 12], [cx - 86 + i * 24, y - 12], [cx - 88 + i * 24, y], [cx - 98 + i * 24, y]], '#c4bcaa', 1.5); }   // chén nước
  hcn(cx + 210, y - 70, 18, 70, '#6B3F39', 2); ctx.strokeStyle = '#8A3A32'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx + 213 + i * 4, y - 70); ctx.lineTo(cx + 213 + i * 4, y - 100); ctx.stroke(); }   // ống hương
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(cx, yDay + 4, w * 0.55, 12, 0, 0, 7); ctx.fill();
}

function cuaBuong(x0, x1) {   // cửa buồng trong: khung gỗ, rèm vải cũ vén một nửa, trong TỐI ĐEN (chỗ ma nấp)
  hcn(x0, 300, x1 - x0, BY1 - 300, '#060403', 0);
  ctx.fillStyle = '#4a4a44'; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, 300); ctx.lineTo(x0 + (x1 - x0) * 0.55, 300); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, 470, x0 + 26, BY1); ctx.lineTo(x0, BY1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 22, 302); ctx.quadraticCurveTo(x0 + i * 8, 500, x0 + 6 + i * 3, BY1); ctx.stroke(); }
  hcn(x0 - 22, 280, x1 - x0 + 44, 22, '#4a3420', 4); hcn(x0 - 22, 300, 22, BY1 - 300, '#4a3420', 4); hcn(x1, 300, 22, BY1 - 300, '#4a3420', 4);
}

function gocNghe(x, yDay) {   // góc đồ nghề ông lái đò: mái chèo dựng, lưới vó phơi, đèn bão treo, áo tơi lá, chum nước
  ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, yDay - 10); ctx.lineTo(x + 70, 250); ctx.stroke(); poly([[x - 16, yDay - 10], [x + 16, yDay - 10], [x + 26, yDay - 150], [x - 4, yDay - 160]], '#4a3420', 3);   // mái chèo
  ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yDay - 10); ctx.lineTo(x + 70, 250); ctx.stroke();
  ctx.fillStyle = 'rgba(70,66,56,0.75)'; ctx.beginPath(); ctx.moveTo(x + 110, 300); ctx.quadraticCurveTo(x + 200, 360, x + 280, 300); ctx.lineTo(x + 270, 560); ctx.quadraticCurveTo(x + 200, 600, x + 120, 560); ctx.closePath(); ctx.fill();   // lưới phơi trên sào
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(20,18,14,0.6)'; ctx.lineWidth = 1.5; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo(x + 100 + i * 8, 290); ctx.lineTo(x + 100 + i * 8 - 40, 600); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 100, 300 + i * 10); ctx.lineTo(x + 300, 290 + i * 10 - 20); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 80, 298); ctx.lineTo(x + 310, 298); ctx.stroke();
  // đèn bão treo đinh (tắt)
  ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 128, 350, 14, Math.PI, 0); ctx.stroke(); hcn(x + 106, 362, 44, 10, '#4a4a40', 2); ctx.fillStyle = 'rgba(150,160,150,0.4)'; ctx.beginPath(); ctx.ellipse(x + 128, 398, 20, 26, 0, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.stroke(); hcn(x + 104, 422, 48, 22, '#4a4a40', 2);
  m2ChumSanh(x + 170, yDay, 80, 170); m2ChumSanh(x + 300, yDay, 52, 110);   // chum + lu sành
}

function treoVach() {   // vách hậu bên trái tủ: lịch bloc, đồng hồ treo, bằng khen cũ
  hcn(500, 400, 86, 118, '#a39678', 3); hcn(500, 400, 86, 26, '#8A4A44', 3); ctx.fillStyle = '#3a3026'; ctx.font = 'bold 40px serif'; ctx.textAlign = 'center'; ctx.fillText('23', 543, 480);
  ctx.fillStyle = '#3a2614'; ctx.strokeStyle = vien; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(1365, 340, 70, 150, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b6ad98'; ctx.beginPath(); ctx.arc(1400, 378, 26, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1400, 378); ctx.lineTo(1400, 360); ctx.moveTo(1400, 378); ctx.lineTo(1413, 384); ctx.stroke(); ctx.strokeStyle = '#AD925B'; ctx.beginPath(); ctx.moveTo(1400, 410); ctx.lineTo(1400, 460); ctx.stroke(); ctx.fillStyle = '#AD925B'; ctx.beginPath(); ctx.arc(1400, 465, 9, 0, 7); ctx.fill();
}

function mangNhen(x, y, r, goc) { ctx.save(); ctx.translate(x, y); ctx.rotate(goc); ctx.strokeStyle = 'rgba(170,170,160,0.22)'; ctx.lineWidth = 1.2; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } for (let k = 1; k < 5; k++) { ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2, rr = r * k / 5; ctx[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [Math.cos(a - 0.15) * rr * 0.85, Math.sin(a - 0.15) * rr * 0.85, Math.cos(a) * rr, Math.sin(a) * rr] : [rr, 0])); } ctx.stroke(); } ctx.restore(); }

function boBanGhe(cx, yDay, t) {   // bàn gỗ vuông + 2 ghế dựa, khay ấm chén, điếu cày dựng chân bàn, đèn dầu (NGUỒN SÁNG)
  const ghe = (x, flip) => { ctx.save(); ctx.translate(x, yDay); if (flip) ctx.scale(-1, 1); hcn(-60, -190, 120, 18, '#4a3220', 4); hcn(-56, -172, 14, 172, '#3a2614', 3); hcn(42, -172, 14, 172, '#3a2614', 3); hcn(-56, -420, 14, 230, '#3a2614', 3); hcn(-56, -400, 14, 0, '#3a2614', 0);
    for (let i = 0; i < 4; i++) hcn(-46, -400 + i * 50, 40, 10, '#4a3220', 2); ctx.restore(); };
  ghe(cx - 330, false); ghe(cx + 330, true);
  hcn(cx - 240, yDay - 260, 480, 30, '#4f3822', 5); hcn(cx - 220, yDay - 230, 440, 22, '#3e2a18', 3);
  for (const lx of [cx - 220, cx + 190]) hcn(lx, yDay - 230, 30, 230, '#3a2614', 4);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(cx, yDay + 6, 330, 16, 0, 0, 7); ctx.fill();
  // khay gỗ + ấm tích trong giỏ + 4 chén
  const y = yDay - 260; poly([[cx - 200, y], [cx - 20, y], [cx - 30, y - 12], [cx - 190, y - 12]], '#3a2614', 3);
  ctx.fillStyle = '#6a5636'; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx - 140, y - 40, 40, 30, 0, 0, 7); ctx.fill(); ctx.stroke();   // giỏ ủ ấm
  ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx - 140 + i * 11, y - 68); ctx.lineTo(cx - 140 + i * 11, y - 12); ctx.stroke(); }
  ctx.fillStyle = '#7a8282'; ctx.beginPath(); ctx.arc(cx - 140, y - 74, 16, Math.PI, 0); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 108, y - 56); ctx.lineTo(cx - 86, y - 74); ctx.stroke();
  for (let i = 0; i < 4; i++) poly([[cx - 84 + i * 18, y - 24], [cx - 70 + i * 18, y - 24], [cx - 72 + i * 18, y - 12], [cx - 82 + i * 18, y - 12]], '#c0b8a6', 1.5);
  // đèn dầu trên bàn: kdSang('denDau') tự vẽ ở src.den (không vẽ thêm đèn thứ hai — 2 đèn chồng nhau làm quầng loá trắng)
}

// VẼ CÓ KHỐI (bản thử 4) — nạp SAU CÙNG: khai lại hcn() và poly() (khai sau thắng) để mọi đồ gỗ / khối tự có:
// sáng tối theo hướng đèn (window.DEN), vân gỗ, viền sáng mép trên, bóng tiếp đất dưới chân, nét viền mảnh + màu nâu đậm thay vì đen đều.
function _m4rgb(c) { if (typeof c !== 'string') return null; if (c[0] === '#') { const n = c.length === 4 ? c.slice(1).split('').map(h => h + h).join('') : c.slice(1, 7); return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), 1]; }
  const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
function _m4(c, k) { return `rgba(${Math.max(0, Math.min(255, c[0] * k)) | 0},${Math.max(0, Math.min(255, c[1] * k)) | 0},${Math.max(0, Math.min(255, c[2] * k)) | 0},${c[3]})`; }
function _m4den() { return window.DEN || [960, 600]; }
function hcn(x, y, w, h, f, lw = 4) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
  const c = _m4rgb(f); if (!c || w * h < 40) { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); if (lw) { ctx.strokeStyle = 'rgba(20,12,6,0.85)'; ctx.lineWidth = Math.max(1.5, lw * 0.6); ctx.strokeRect(x, y, w, h); } return; }
  const [dx] = _m4den(), cx = x + w / 2, phai = dx > cx;   // mặt nào quay về đèn
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const gv = ctx.createLinearGradient(0, y, 0, y + h); gv.addColorStop(0, _m4(c, 1.18)); gv.addColorStop(0.5, _m4(c, 1)); gv.addColorStop(1, _m4(c, 0.72)); ctx.fillStyle = gv; ctx.fillRect(x, y, w, h);
  const gh = ctx.createLinearGradient(x, 0, x + w, 0); gh.addColorStop(phai ? 0 : 1, 'rgba(0,0,0,0.28)'); gh.addColorStop(0.55, 'rgba(0,0,0,0)'); gh.addColorStop(phai ? 1 : 0, 'rgba(255,200,140,0.10)'); ctx.fillStyle = gh; ctx.fillRect(x, y, w, h);
  const go = c[0] > c[2] + 8 && c[0] < 140;   // nâu → có vân gỗ
  if (go && w * h > 600) { let s = (x * 7 + y * 13) | 0; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const doc = h > w;
    for (let i = 0; i < Math.max(3, (doc ? w : h) / 7); i++) { const o = r() * (doc ? w : h), a = 0.08 + r() * 0.14; ctx.strokeStyle = r() < 0.6 ? `rgba(20,10,4,${a})` : `rgba(160,120,80,${a * 0.7})`; ctx.lineWidth = 0.8 + r() * 1.6; ctx.beginPath();
      if (doc) { ctx.moveTo(x + o, y); ctx.bezierCurveTo(x + o + (r() - 0.5) * 10, y + h * 0.33, x + o + (r() - 0.5) * 10, y + h * 0.66, x + o + (r() - 0.5) * 6, y + h); } else { ctx.moveTo(x, y + o); ctx.bezierCurveTo(x + w * 0.33, y + o + (r() - 0.5) * 8, x + w * 0.66, y + o + (r() - 0.5) * 8, x + w, y + o + (r() - 0.5) * 5); } ctx.stroke(); }
    if (w * h > 6000 && r() < 0.7) { const mx = x + w * (0.2 + r() * 0.6), my = y + h * (0.2 + r() * 0.6); ctx.strokeStyle = 'rgba(20,10,4,0.3)'; ctx.lineWidth = 1.2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(mx, my, k * 4 * (h > w ? 0.6 : 1.6), k * 4 * (h > w ? 1.6 : 0.6), 0, 0, 7); ctx.stroke(); } } }   // mắt gỗ
  ctx.fillStyle = 'rgba(255,214,160,0.22)'; ctx.fillRect(x, y, w, Math.min(3, h * 0.2));   // viền sáng mép trên
  ctx.fillStyle = phai ? 'rgba(255,200,140,0.12)' : 'rgba(0,0,0,0)'; ctx.fillRect(x + w - Math.min(3, w * 0.2), y, Math.min(3, w * 0.2), h);
  ctx.restore();
  if (lw) { ctx.strokeStyle = 'rgba(22,13,6,0.9)'; ctx.lineWidth = Math.max(1.5, lw * 0.6); ctx.strokeRect(x, y, w, h); }
}
function poly(pts, f, lw = 4, st) {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  const c = _m4rgb(f);
  if (f) { if (c && c[3] > 0.6) { const ys = pts.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, _m4(c, 1.15)); g.addColorStop(1, _m4(c, 0.78)); ctx.fillStyle = g; } else ctx.fillStyle = f; ctx.fill(); }
  if (lw) { ctx.strokeStyle = st || 'rgba(22,13,6,0.9)'; ctx.lineWidth = Math.max(1.2, lw * 0.6); ctx.stroke(); }
}
function m4ChanDat(x0, x1, y, a = 0.45) {   // bóng tiếp đất (ambient occlusion) dưới chân đồ
  const g = ctx.createLinearGradient(0, y - 6, 0, y + 14); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y + 2, (x1 - x0) / 2 + 14, 12, 0, 0, 7); ctx.fill();
}
function m4GocToi(x0, x1, y0, y1) {   // tối dồn ở góc vách giao nhau + chân vách (căn phòng có độ sâu)
  for (const [x, s] of [[x0, 1], [x1, -1]]) { const g = ctx.createLinearGradient(x, 0, x + s * 140, 0); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(s > 0 ? x : x - 140, y0, 140, y1 - y0); }
  const g = ctx.createLinearGradient(0, y1 - 70, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); ctx.fillStyle = g; ctx.fillRect(x0, y1 - 70, x1 - x0, 70);
}

// BẢN 5 — VẼ KỸ TỪNG MÓN: khối 3 mặt theo phối cảnh (mặt trên / mặt bên / mặt trước), gờ nổi chìm, chạm hoa văn.
// Nạp SAU ve-dep.js (khai lại tuTho, boBanGhe — khai sau thắng).
function _k5(c, k) { const r = _m4rgb(c); return r ? _m4(r, k) : c; }
function m5Khoi(x0, y0, x1, y1, kb, col, o = {}) {   // hộp: mặt trước [x0,y0,x1,y1], mặt sau co về V theo kb (<1)
  const Q = (x, y) => [V[0] + (x - V[0]) * kb, V[1] + (y - V[1]) * kb], lw = o.lw ?? 3;
  if (y0 > V[1] + 2) poly([[x0, y0], [x1, y0], Q(x1, y0), Q(x0, y0)], _k5(col, 1.3), lw);   // mặt trên (thấy khi thấp hơn tầm mắt)
  if (y1 < V[1] - 2) poly([[x0, y1], [x1, y1], Q(x1, y1), Q(x0, y1)], _k5(col, 0.5), lw);   // mặt dưới (khi cao hơn tầm mắt)
  if (x1 < V[0] - 2) poly([[x1, y0], Q(x1, y0), Q(x1, y1), [x1, y1]], _k5(col, 0.62), lw);    // mặt bên phải
  if (x0 > V[0] + 2) poly([[x0, y0], Q(x0, y0), Q(x0, y1), [x0, y1]], _k5(col, 0.62), lw);    // mặt bên trái
  if (!o.khongTruoc) hcn(x0, y0, x1 - x0, y1 - y0, col, lw);
}
function m5Gờ(x, y, w, h, col, sau = 5) {   // ô pa-nô nổi: mép trên-trái sáng, dưới-phải tối, lòng hơi lõm
  hcn(x, y, w, h, _k5(col, 0.9), 2);
  ctx.fillStyle = 'rgba(255,215,160,0.16)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sau, y + sau); ctx.lineTo(x + sau, y + sau); ctx.lineTo(x + sau, y + h - sau); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x + sau, y + h - sau); ctx.lineTo(x + w - sau, y + h - sau); ctx.lineTo(x + w - sau, y + sau); ctx.closePath(); ctx.fill();
}
function m5Cham(cx, cy, s, a = 0.55) {   // hoa văn chạm: cuốn thư / mây cuộn đối xứng (nét nổi sáng + bóng tối lệch)
  for (const [dx, dy, c] of [[1.5, 1.5, `rgba(0,0,0,${a})`], [0, 0, `rgba(190,150,95,${a * 0.8})`]]) {
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.09); ctx.lineCap = 'round';
    for (const f of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy + dy); ctx.bezierCurveTo(cx + dx + f * s * 0.5, cy + dy - s * 0.5, cx + dx + f * s * 1.1, cy + dy - s * 0.1, cx + dx + f * s * 0.9, cy + dy + s * 0.25);
      ctx.arc(cx + dx + f * s * 0.72, cy + dy + s * 0.2, s * 0.18, 0, f > 0 ? Math.PI * 1.6 : -Math.PI * 1.6, f < 0); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx + dx, cy + dy - s * 0.05, s * 0.12, 0, 7); ctx.stroke();
  }
}
function m5ChanQuy(x, yT, yD, f, col) {   // chân quỳ (cong ra ngoài, móng chân cuộn)
  ctx.fillStyle = _k5(col, 0.85); ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(x, yT); ctx.lineTo(x + f * 22, yT); ctx.bezierCurveTo(x + f * 20, yT + (yD - yT) * 0.5, x + f * 12, yD - 10, x + f * 18, yD - 4); ctx.lineTo(x + f * 20, yD); ctx.lineTo(x - f * 2, yD); ctx.bezierCurveTo(x - f * 6, yD - 20, x + f * 2, yT + (yD - yT) * 0.5, x, yT); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,150,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + f * 6, yT + 4); ctx.bezierCurveTo(x + f * 6, yT + (yD - yT) * 0.5, x + f * 4, yD - 16, x + f * 20, yD - 8); ctx.stroke();
}

function tuTho(cx, yDay, t) {   // tủ thờ (bản 5): khối 3 mặt, mặt tủ dày nhô, ngăn kéo + 2 cánh pa-nô nổi chạm cuốn thư, chân quỳ, diềm yếm chạm
  // hoành phi: tấm gỗ dày có cạnh dưới (cao hơn tầm mắt → thấy mặt dưới), viền nổi, chữ-gợi vàng mã
  m5Khoi(cx - 250, 206, cx + 250, 290, 0.94, '#2e2016', { lw: 4 });
  m5Gờ(cx - 238, 214, 476, 66, '#2e2016', 6);
  ctx.strokeStyle = 'rgba(173,146,91,0.65)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = cx - 210; x <= cx + 210; x += 4) { const yy = 247 + Math.sin((x - cx) / 22) * 11; x === cx - 210 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
  ctx.fillStyle = 'rgba(173,146,91,0.7)'; ctx.beginPath(); ctx.arc(cx, 247, 13, 0, 7); ctx.fill();
  const w = 520, h = 200, x0 = cx - w / 2, yT = yDay - h, G = '#3e2a18';
  m4ChanDat(x0 - 10, x0 + w + 10, yDay, 0.55);
  // thân tủ: khối (mặt bên phải/trái tuỳ phía V — tủ giữa gian nên chỉ thấy mặt trên mặt tủ)
  m5Khoi(x0, yT, x0 + w, yDay - 34, 0.93, G, { lw: 4 });
  // mặt tủ dày nhô ra hai bên, có mép gờ
  m5Khoi(x0 - 22, yT - 24, x0 + w + 22, yT, 0.9, '#4a3220', { lw: 4 });
  ctx.fillStyle = 'rgba(255,215,160,0.18)'; ctx.fillRect(x0 - 22, yT - 24, w + 44, 4);
  // ngăn kéo: 2 ô gờ + núm đồng
  for (const [a, b] of [[x0 + 18, cx - 5], [cx + 5, x0 + w - 18]]) { m5Gờ(a, yT + 12, b - a, 40, '#4a3220', 4); const kx = (a + b) / 2; ctx.fillStyle = '#7d6a44'; ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(kx, yT + 32, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,230,180,0.5)'; ctx.beginPath(); ctx.arc(kx - 2, yT + 30, 2.5, 0, 7); ctx.fill(); }
  // hai cánh: khung + pa-nô nổi + chạm cuốn thư giữa + bản lề / khoá đồng
  for (const [a, b] of [[x0 + 18, cx - 5], [cx + 5, x0 + w - 18]]) {
    hcn(a, yT + 62, b - a, h - 104, '#45301c', 3); m5Gờ(a + 14, yT + 76, b - a - 28, h - 132, '#45301c', 6); for (const ex of [a + 34, b - 34]) m5Cham(ex, yT + 90, 11, 0.45);   // chạm góc trên (giữa cánh để trống: bàn trước che, tránh chồng lên ấm/đèn)
  }
  for (const kx of [cx - 14, cx + 6]) { hcn(kx, yT + 100, 8, 26, '#6e5c3c', 2); }   // khoá cài đồng
  // diềm yếm dưới thân: lượn cong + chạm
  ctx.fillStyle = _k5(G, 0.85); ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 30, yDay - 34); ctx.lineTo(x0 + w - 30, yDay - 34); ctx.lineTo(x0 + w - 40, yDay - 22);
  for (let i = 6; i >= 0; i--) { const xx = x0 + 40 + (w - 80) * i / 6; ctx.quadraticCurveTo(xx + (w - 80) / 12, yDay - 8, xx, yDay - 22); } ctx.closePath(); ctx.fill(); ctx.stroke();
  m5Cham(cx, yDay - 26, 12, 0.45);
  m5ChanQuy(x0 + 6, yDay - 34, yDay, -1, G); m5ChanQuy(x0 + w - 6, yDay - 34, yDay, 1, G);
  // ===== đồ thờ trên mặt tủ (kính trọng: sạch, ngay ngắn) =====
  const y = yT - 24;
  // ảnh thờ: khung gỗ có gờ, kính phản sáng chéo, KHÔNG vẽ mặt
  m5Khoi(cx - 70, y - 212, cx + 70, y - 40, 0.97, '#3a2614', { lw: 4 }); m5Gờ(cx - 62, y - 204, 124, 156, '#3a2614', 5);
  ctx.fillStyle = '#20262a'; ctx.fillRect(cx - 54, y - 196, 108, 140);
  const gk = ctx.createLinearGradient(cx - 54, y - 196, cx + 54, y - 56); gk.addColorStop(0, 'rgba(200,210,215,0.13)'); gk.addColorStop(0.35, 'rgba(200,210,215,0.02)'); gk.addColorStop(0.5, 'rgba(200,210,215,0.07)'); gk.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gk; ctx.fillRect(cx - 54, y - 196, 108, 140);
  hcn(cx - 72, y - 42, 144, 10, '#6B3F39', 2); for (let i = 0; i < 9; i++) { ctx.fillStyle = '#6B3F39'; ctx.beginPath(); ctx.moveTo(cx - 72 + i * 16, y - 32); ctx.lineTo(cx - 64 + i * 16, y - 24); ctx.lineTo(cx - 56 + i * 16, y - 32); ctx.fill(); }   // khăn đỏ có tua
  // bát hương sứ: thân tròn, miệng elip, men rạn, vân lam mờ
  { const by = y - 2; ctx.fillStyle = '#8f8878'; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 54, by - 36); ctx.bezierCurveTo(cx - 60, by - 6, cx - 34, by, cx - 26, by); ctx.lineTo(cx + 26, by); ctx.bezierCurveTo(cx + 34, by, cx + 60, by - 6, cx + 54, by - 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    const gb = ctx.createLinearGradient(cx - 56, 0, cx + 56, 0); gb.addColorStop(0, 'rgba(0,0,0,0.3)'); gb.addColorStop(0.6, 'rgba(255,240,210,0.12)'); gb.addColorStop(1, 'rgba(0,0,0,0.15)'); ctx.fillStyle = gb; ctx.fill();
    ctx.strokeStyle = 'rgba(70,90,110,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = cx - 44; x <= cx + 44; x += 3) { const yy = by - 20 + Math.sin(x / 7) * 4; x === cx - 44 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
    ctx.fillStyle = '#6e6656'; ctx.beginPath(); ctx.ellipse(cx, by - 36, 54, 9, 0, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#8a8170'; ctx.beginPath(); ctx.ellipse(cx, by - 37, 44, 6, 0, 0, 7); ctx.fill();   // tro
    ctx.strokeStyle = '#8A3A32'; ctx.lineWidth = 2.6; for (let i = 0; i < 15; i++) { const sx = cx - 38 + i * 5.4; ctx.beginPath(); ctx.moveTo(sx, by - 38); ctx.lineTo(sx + (i - 7) * 0.8, by - 74 - (i * 7 % 5) * 4); ctx.stroke(); } }
  // đèn thờ (tắt): chân đồng tiện + bầu thuỷ tinh + bóng
  for (const dx of [cx - 200, cx + 200]) { poly([[dx - 18, y], [dx + 18, y], [dx + 10, y - 10], [dx - 10, y - 10]], '#6e5c3c', 2); hcn(dx - 4, y - 26, 8, 16, '#6e5c3c', 2); ctx.fillStyle = 'rgba(150,160,155,0.45)'; ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(dx, y - 42, 17, 19, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.beginPath(); ctx.ellipse(dx - 6, y - 48, 4, 7, -0.4, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(170,180,175,0.28)'; ctx.beginPath(); ctx.moveTo(dx - 8, y - 58); ctx.lineTo(dx + 8, y - 58); ctx.lineTo(dx + 6, y - 90); ctx.lineTo(dx - 6, y - 90); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // lọ hoa sứ + cúc vàng (lá có gân)
  { const lx = cx - 127; ctx.fillStyle = '#5c6664'; ctx.strokeStyle = vien; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(lx - 8, y - 56); ctx.lineTo(lx + 8, y - 56); ctx.bezierCurveTo(lx + 8, y - 44, lx + 18, y - 36, lx + 16, y - 12); ctx.lineTo(lx + 12, y); ctx.lineTo(lx - 12, y); ctx.lineTo(lx - 16, y - 12); ctx.bezierCurveTo(lx - 18, y - 36, lx - 8, y - 44, lx - 8, y - 56); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,210,0.14)'; ctx.fillRect(lx - 10, y - 40, 4, 30);
    ctx.strokeStyle = '#3a4a2a'; ctx.lineWidth = 2.5; for (const a of [-0.45, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(lx, y - 56); ctx.lineTo(lx + Math.sin(a) * 44, y - 104); ctx.stroke(); }
    for (const [a, b, r] of [[-24, -84, 0.6], [22, -80, -0.6]]) { ctx.fillStyle = '#3e5030'; ctx.beginPath(); ctx.ellipse(lx + a, y + b, 12, 5, r, 0, 7); ctx.fill(); }
    for (const [a, b] of [[-16, -110], [14, -106], [0, -122], [-30, -94]]) { ctx.fillStyle = '#A88A3A'; ctx.beginPath(); ctx.arc(lx + a, y + b, 10, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(80,60,20,0.7)'; ctx.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const g = k / 8 * 6.28; ctx.beginPath(); ctx.moveTo(lx + a, y + b); ctx.lineTo(lx + a + Math.cos(g) * 9, y + b + Math.sin(g) * 9); ctx.stroke(); } ctx.fillStyle = '#7a5a20'; ctx.beginPath(); ctx.arc(lx + a, y + b, 3, 0, 7); ctx.fill(); } }
  // mâm bồng (chân cao) + quả: bưởi, chuối, cam có bóng sáng
  { const mx = cx + 130; poly([[mx - 14, y], [mx + 14, y], [mx + 6, y - 20], [mx - 6, y - 20]], '#6e5c3c', 2); ctx.fillStyle = '#6e5c3c'; ctx.beginPath(); ctx.ellipse(mx, y - 22, 34, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.stroke();
    for (const [a, b, r, c] of [[-14, -40, 15, '#7a6a3a'], [12, -38, 14, '#8a6a32'], [-2, -56, 13, '#6a7a3a'], [20, -54, 10, '#8a6a32']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(mx + a, y + b, r, 0, 7); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,235,190,0.22)'; ctx.beginPath(); ctx.arc(mx + a - r * 0.35, y + b - r * 0.35, r * 0.3, 0, 7); ctx.fill(); } }
  for (let i = 0; i < 3; i++) { const sx = cx - 96 + i * 22; ctx.fillStyle = '#c4bcaa'; ctx.strokeStyle = vien; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx - 8, y - 12); ctx.lineTo(sx + 8, y - 12); ctx.lineTo(sx + 5, y); ctx.lineTo(sx - 5, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9a9282'; ctx.beginPath(); ctx.ellipse(sx, y - 12, 8, 2.5, 0, 0, 7); ctx.fill(); }   // chén nước
  hcn(cx + 210, y - 70, 18, 70, '#6B3F39', 2); ctx.strokeStyle = '#8A3A32'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx + 213 + i * 4, y - 70); ctx.lineTo(cx + 213 + i * 4, y - 100); ctx.stroke(); }   // ống hương
}

function boBanGhe5(cx, yDay, t) {   // bàn vuông + 2 ghế dựa (bản 5): mặt bàn là khối thấy mặt trên, chân vuông có giằng, ghế có tựa song
  const G = '#4f3822';
  const ghe = (x, f) => {   // ghế: chân sau cao làm tựa, mặt ngồi khối, giằng chân
    const s0 = x - 60, s1 = x + 60, yS = yDay - 190;
    m4ChanDat(s0, s1, yDay, 0.45);
    const tx = f ? s1 - 14 : s0;   // cột tựa phía ngoài
    m5Khoi(tx, yDay - 430, tx + 14, yDay, 0.985, '#3a2614', { lw: 3 });
    for (let i = 0; i < 4; i++) { const yy = yDay - 410 + i * 52; m5Khoi(f ? s1 - 58 : s0 + 14, yy, f ? s1 - 14 : s0 + 58, yy + 10, 0.985, '#4a3220', { lw: 2 }); }   // song tựa
    for (const lx of [s0 + 4, s1 - 18]) m5Khoi(lx, yS + 16, lx + 14, yDay, 0.985, '#3a2614', { lw: 3 });
    hcn(s0 + 10, yDay - 60, s1 - s0 - 20, 8, '#3a2614', 2);   // giằng
    m5Khoi(s0, yS, s1, yS + 18, 0.95, '#4a3220', { lw: 3 });
  };
  // ghế dựa bỏ cả hai: ông ngồi ghế đẩu, Nhân đứng —: ông ngồi ghế đẩu gheGo
  m4ChanDat(cx - 240, cx + 240, yDay, 0.55);
  for (const lx of [cx - 220, cx + 190]) m5Khoi(lx, yDay - 232, lx + 30, yDay, 0.97, '#3a2614', { lw: 4 });   // chân
  hcn(cx - 200, yDay - 70, 400, 12, '#3a2614', 3);   // giằng chân
  m5Khoi(cx - 220, yDay - 232, cx + 220, yDay - 210, 0.97, '#3e2a18', { lw: 3 });   // yếm bàn
  m5Khoi(cx - 240, yDay - 262, cx + 240, yDay - 232, 0.9, G, { lw: 4 });   // mặt bàn dày (thấy mặt trên)
  ctx.fillStyle = 'rgba(255,215,160,0.2)'; ctx.fillRect(cx - 240, yDay - 262, 480, 3);
  // khay gỗ + giỏ ủ ấm (đan nan có nhịp) + ấm + 4 chén
  const y = yDay - 262; m5Khoi(cx - 200, y - 12, cx - 20, y, 0.97, '#3a2614', { lw: 3 });
  { const gx = cx - 140, gy = y - 40; ctx.fillStyle = '#6a5636'; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(gx, gy, 40, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); for (let r = 0; r < 10; r++) { const yy = gy - 30 + r * 6.5; ctx.strokeStyle = 'rgba(25,15,6,0.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(gx, yy - 4, 42, 6, 0, 0, Math.PI); ctx.stroke(); for (let c = 0; c < 9; c++) { const xx = gx - 40 + c * 10 + (r % 2) * 5; ctx.strokeStyle = 'rgba(25,15,6,0.4)'; ctx.beginPath(); ctx.moveTo(xx, yy - 1); ctx.lineTo(xx, yy + 4); ctx.stroke(); } }
    const gg = ctx.createLinearGradient(gx - 40, 0, gx + 40, 0); gg.addColorStop(0, 'rgba(0,0,0,0.35)'); gg.addColorStop(0.65, 'rgba(255,220,170,0.12)'); gg.addColorStop(1, 'rgba(0,0,0,0.2)'); ctx.fillStyle = gg; ctx.fillRect(gx - 40, gy - 30, 80, 60); ctx.restore();
    ctx.fillStyle = '#7a8282'; ctx.beginPath(); ctx.arc(gx, gy - 34, 16, Math.PI, 0); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,220,0.3)'; ctx.beginPath(); ctx.arc(gx - 6, gy - 42, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6a7070'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx + 32, gy - 16); ctx.quadraticCurveTo(gx + 46, gy - 22, gx + 54, gy - 36); ctx.stroke(); ctx.strokeStyle = vien; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy - 46, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const sx = cx - 77 + i * 18; ctx.fillStyle = '#c0b8a6'; ctx.strokeStyle = vien; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx - 7, y - 24); ctx.lineTo(sx + 7, y - 24); ctx.quadraticCurveTo(sx + 6, y - 12, sx + 3, y - 12); ctx.lineTo(sx - 3, y - 12); ctx.quadraticCurveTo(sx - 6, y - 12, sx - 7, y - 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a6a42'; ctx.beginPath(); ctx.ellipse(sx, y - 23, 6, 2, 0, 0, 7); ctx.fill(); }   // chén có nước chè
}

// BẢN 6 — CHI TIẾT CHẤT LIỆU: vách vôi bong lộ gạch, nền gạch bát từng viên, cột/ván vân gỗ, đồ đời sống. Nạp SAU ve-khoi.js.
function c6Gach(x, y, w, h, r, k = 1) {   // một viên gạch đỏ cũ: màu lệch từng viên, mép sứt, mặt rỗ
  const c = [[96, 52, 38], [110, 62, 44], [84, 48, 36], [104, 70, 50], [90, 58, 46]][(r() * 5) | 0];
  ctx.fillStyle = `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`; ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,200,150,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(30,14,8,0.35)'; ctx.fillRect(x + r() * w, y + r() * h, 2, 2); }
  if (r() < 0.35) { ctx.fillStyle = 'rgba(40,24,16,0.7)'; ctx.beginPath(); const cx = x + (r() < 0.5 ? 0 : w), cy = y + (r() < 0.5 ? 0 : h); ctx.moveTo(cx, cy); ctx.lineTo(cx + (cx > x ? -8 : 8), cy); ctx.lineTo(cx, cy + (cy > y ? -6 : 6)); ctx.fill(); }   // sứt góc
}
function vachHau() {   // vách gạch trát vôi cũ: vôi ngả vàng xám, bong từng mảng lộ gạch, vệt nước mưa từ mái, nứt chân chim, ám khói
  const x0 = BX0, x1 = BX1, y0 = BY0, y1 = BY1, r = R(31);
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#4c4538'); g.addColorStop(0.6, '#585042'); g.addColorStop(1, '#4e4536'); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '35,30,22' : '120,110,90'},${0.05 + r() * 0.07})`; ctx.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 2 + r() * 5, 1 + r() * 3); }   // mặt vữa sần
  // mảng vôi bong lộ gạch (mép vôi dày có cạnh sáng + bóng)
  for (const [mx, my, mw, mh] of [[470, 650, 140, 84], [790, 340, 96, 58]]) {
    const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, rr = 0.75 + r() * 0.35; pts.push([mx + Math.cos(a) * mw / 2 * rr, my + Math.sin(a) * mh / 2 * rr]); }
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#c8bca0'; ctx.fillRect(mx - mw, my - mh, mw * 2, mh * 2); ctx.fillStyle = 'rgba(70,58,44,1)'; ctx.fillRect(mx - mw, my - mh, mw * 2, mh * 2);   // mạch vữa
    const rg = R(mx | 0); for (let row = 0, yy = my - mh; yy < my + mh; row++, yy += 22) for (let xx = mx - mw - (row % 2) * 30; xx < mx + mw; xx += 60) c6Gach(xx + 2, yy + 2, 56, 18, rg, 0.9);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(mx - mw, my - mh, mw * 2, mh * 2); ctx.restore();
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.strokeStyle = 'rgba(150,140,115,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(2, 3); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  // vệt nước mưa chảy từ mép mái (sọc dọc mờ, đậm ở trên)
  for (let i = 0; i < 16; i++) { const x = x0 + 30 + r() * (x1 - x0 - 60), len = 80 + r() * 260, w = 6 + r() * 22; const gg = ctx.createLinearGradient(0, y0, 0, y0 + len); gg.addColorStop(0, `rgba(28,24,16,${0.18 + r() * 0.15})`); gg.addColorStop(1, 'rgba(28,24,16,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 0.6 + (r() - 0.5) * 10, y0 + len); ctx.lineTo(x + w * 0.3, y0 + len); ctx.closePath(); ctx.fill(); }
  // vết ố loang có viền đậm
  for (let i = 0; i < 7; i++) { const ex = x0 + r() * (x1 - x0), ey = y0 + 120 + r() * 380, rx = 30 + r() * 60, ry = 18 + r() * 34; ctx.fillStyle = 'rgba(60,50,30,0.10)'; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, r(), 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(50,40,24,0.18)'; ctx.lineWidth = 2; ctx.stroke(); }
  // nứt chân chim
  ctx.strokeStyle = 'rgba(20,16,10,0.55)'; ctx.lineWidth = 1.6; for (const [sx, sy] of [[700, 300], [1240, 420], [450, 300]]) { let x = sx, y = sy; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 26; y += 10 + r() * 16; ctx.lineTo(x, y); if (r() < 0.3) { ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 40, y + 14); ctx.moveTo(x, y); } } ctx.stroke(); }
  // ám khói dưới mái + chân vách ẩm rêu + gờ chân tường
  const gk = ctx.createLinearGradient(0, y0, 0, y0 + 200); gk.addColorStop(0, 'rgba(12,8,4,0.7)'); gk.addColorStop(1, 'rgba(12,8,4,0)'); ctx.fillStyle = gk; ctx.fillRect(x0, y0, x1 - x0, 200);
  const gm = ctx.createLinearGradient(0, y1 - 90, 0, y1); gm.addColorStop(0, 'rgba(40,46,30,0)'); gm.addColorStop(1, 'rgba(40,46,30,0.45)'); ctx.fillStyle = gm; ctx.fillRect(x0, y1 - 90, x1 - x0, 90);
  hcn(x0, y1 - 22, x1 - x0, 22, '#3e3a30', 2);
  ctx.strokeStyle = vien; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
}
function sanGach() {   // nền gạch bát 30×30 cũ: từng viên một màu, mạch vữa sáng, mép sứt, viên vỡ, mòn bóng lối đi, gần đèn ấm hơn
  ctx.fillStyle = '#3c2c20'; ctx.beginPath(); ctx.moveTo(BX0, BY1); ctx.lineTo(BX1, BY1); ctx.lineTo(...P(BX1, BY1, 5)); ctx.lineTo(...P(BX0, BY1, 5)); ctx.closePath(); ctx.fill();
  const r = R(77), ks = [1, 1.05, 1.11, 1.18, 1.26, 1.35, 1.46, 1.59, 1.75, 1.95, 2.2, 2.52, 2.95, 3.55, 4.4];
  for (let j = 0; j < ks.length - 1; j++) for (let i = -22; i < 22; i++) {
    const x = V[0] + i * 60, a = P(x, BY1, ks[j]), b = P(x + 60, BY1, ks[j]), c = P(x + 60, BY1, ks[j + 1]), d = P(x, BY1, ks[j + 1]);
    if (Math.max(a[0], d[0]) < -80 || Math.min(b[0], c[0]) > 2000) continue;
    const v = r(), base = [[92, 62, 46], [104, 70, 52], [84, 58, 44], [98, 72, 56], [78, 56, 44]][(v * 5) | 0].map(c => c * 0.84);
    const inset = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], m = 0.04;   // chừa mạch vữa
    const A = inset(a, c, m), B = inset(b, d, m), C = inset(c, a, m), D = inset(d, b, m);
    ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.lineTo(...D); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(A[0], A[1], C[0], C[1]); g.addColorStop(0, 'rgba(255,210,160,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.18)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,180,0.10)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke();   // mép trên viên bắt sáng
    if (r() < 0.12) { ctx.strokeStyle = 'rgba(25,15,8,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...inset(A, B, 0.2 + r() * 0.5)); ctx.lineTo(...inset(D, C, 0.2 + r() * 0.6)); ctx.stroke(); }   // viên nứt
    if (r() < 0.25) { const p = [A, B, C, D][(r() * 4) | 0], q = inset(p, [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], 0.25); ctx.fillStyle = 'rgba(50,34,24,0.8)'; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(q[0], p[1]); ctx.lineTo(p[0], q[1]); ctx.closePath(); ctx.fill(); }   // sứt góc
    if (r() < 0.15) { ctx.fillStyle = 'rgba(50,60,40,0.25)'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.lineTo(...D); ctx.closePath(); ctx.fill(); }   // ẩm rêu
  }
  const gl = ctx.createRadialGradient(960, 960, 40, 960, 960, 520); gl.addColorStop(0, 'rgba(255,220,180,0.10)'); gl.addColorStop(1, 'rgba(255,220,180,0)'); ctx.fillStyle = gl; ctx.fillRect(300, 720, 1400, 400);   // mòn bóng lối đi
}
function vachBen(trai) {   // vách ván dọc hai bên: từng tấm có vân, khe hở tối, đinh, tấm lệch màu
  const x0 = trai ? BX0 : BX1;
  poly([[x0, BY0], P(x0, BY0, 5), P(x0, BY1, 5), [x0, BY1]], trai ? '#3e2e1e' : '#36281a', 4);
  const r = R(trai ? 2 : 4); let kTr = 1;
  for (let i = 1; i < 16; i++) { const f = i / 16, k = 1 / (1 - f * 0.92); const x = V[0] + (x0 - V[0]) * k; if ((trai && x < -400) || (!trai && x > 2320)) break;
    const xa = V[0] + (x0 - V[0]) * kTr, ta = V[1] + (BY0 - V[1]) * kTr, ba = V[1] + (BY1 - V[1]) * kTr, yt = V[1] + (BY0 - V[1]) * k, yb = V[1] + (BY1 - V[1]) * k;
    const sh = 0.8 + r() * 0.35; ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '120,90,60'},${Math.abs(1 - sh) * 0.5})`; ctx.beginPath(); ctx.moveTo(xa, ta); ctx.lineTo(x, yt); ctx.lineTo(x, yb); ctx.lineTo(xa, ba); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.lineWidth = 1.2; for (let v = 0; v < 6; v++) { const tt = 0.1 + r() * 0.8, xx = xa + (x - xa) * tt; ctx.strokeStyle = `rgba(20,10,4,${0.15 + r() * 0.15})`; ctx.beginPath(); ctx.moveTo(xx, ta + (yt - ta) * tt); ctx.bezierCurveTo(xx + (r() - 0.5) * 8, 400, xx + (r() - 0.5) * 8, 600, xx, ba + (yb - ba) * tt); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(8,5,2,0.85)'; ctx.lineWidth = 2 + k * 1.5; ctx.beginPath(); ctx.moveTo(x, yt); ctx.lineTo(x, yb); ctx.stroke();   // khe ván
    for (const yy of [0.15, 0.85]) { ctx.fillStyle = 'rgba(150,140,120,0.5)'; ctx.beginPath(); ctx.arc(x - (trai ? -6 : 6) * k, yt + (yb - yt) * yy, 1.5 * k, 0, 7); ctx.fill(); }   // đinh
    kTr = k; }
}
function cot(x, yTren, yDuoi, w) {   // cột gỗ tròn lim: tròn khối (sáng lệch phía đèn), vân dọc, vết nứt, chân tảng đá có khối
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#1e140a'); g.addColorStop(0.3, '#3e2c1a'); g.addColorStop(0.55, '#5e462c'); g.addColorStop(0.7, '#4a3420'); g.addColorStop(1, '#1a1008');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, yTren, w, yDuoi - yTren);
  const r = R(x | 0); ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const xx = x - w / 2 + 4 + r() * (w - 8); ctx.strokeStyle = `rgba(15,8,2,${0.25 + r() * 0.2})`; ctx.beginPath(); ctx.moveTo(xx, yTren); ctx.bezierCurveTo(xx + (r() - 0.5) * 6, yTren + 200, xx + (r() - 0.5) * 6, yDuoi - 200, xx, yDuoi); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(5,2,0,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, yTren + 120); ctx.lineTo(x - 1, yTren + 260); ctx.lineTo(x - 4, yTren + 330); ctx.stroke();   // nứt dọc
  ctx.strokeStyle = vien; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, yTren, w, yDuoi - yTren);
  m5Khoi(x - w * 0.85, yDuoi - w * 0.4, x + w * 0.85, yDuoi + 4, 0.96, '#5a564c', { lw: 3 });   // tảng kê
  ctx.fillStyle = 'rgba(40,50,30,0.35)'; ctx.fillRect(x - w * 0.85, yDuoi - 6, w * 1.7, 10);
}
function c6Phich(x, yDay, s = 1) {   // phích nước vỏ nhôm hoa văn chìm, nắp nhựa đỏ sẫm, quai xách
  const h = 110 * s, w = 34 * s, y = yDay - h;
  m4ChanDat(x - w / 2, x + w / 2, yDay, 0.5);
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#3e4a4c'); g.addColorStop(0.35, '#7c8a88'); g.addColorStop(0.5, '#a0aaa4'); g.addColorStop(1, '#2e3638'); ctx.fillStyle = g; ctx.strokeStyle = vien; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y + 18 * s, w, h - 18 * s, 5 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,36,36,0.45)'; ctx.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const yy = y + 34 * s + i * 14 * s; ctx.beginPath(); ctx.moveTo(x - w / 2 + 3, yy); ctx.bezierCurveTo(x - 6, yy - 5, x + 6, yy + 5, x + w / 2 - 3, yy); ctx.stroke(); }   // hoa văn dập chìm
  hcn(x - w / 2 - 2, yDay - 10 * s, w + 4, 10 * s, '#4a5050', 2);
  ctx.fillStyle = '#6B3F39'; ctx.beginPath(); ctx.roundRect(x - w * 0.32, y, w * 0.64, 20 * s, 4); ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#2a2e2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2, y + 30 * s); ctx.quadraticCurveTo(x + w / 2 + 14 * s, y + 50 * s, x + w / 2, y + 72 * s); ctx.stroke();
}
function c6NenY(x) {   // y của mặt nền tại hoành độ x, sát vách hậu (ngoài BX0..BX1 thì nền chạy chéo về máy theo phối cảnh)
  if (x >= BX0 && x <= BX1) return BY1; const xb = x < BX0 ? BX0 : BX1, k = (x - V[0]) / (xb - V[0]); return V[1] + (BY1 - V[1]) * k;
}
function c6Dep(x, y, s = 1) {   // đôi dép nhựa (dép lê quai ngang) nhìn chéo từ trên: vẽ phẳng hình bàn chân rồi ép dọc theo góc nhìn
  const mot = (dx, dy, goc, trai) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.scale(1, 0.42); ctx.rotate(goc); ctx.scale(s * (trai ? -1 : 1), s);
    const de = () => { ctx.beginPath(); ctx.moveTo(0, -38); ctx.bezierCurveTo(13, -38, 15, -22, 13, -10); ctx.bezierCurveTo(11, 2, 9, 10, 10, 22); ctx.bezierCurveTo(11, 34, 6, 40, 0, 40); ctx.bezierCurveTo(-7, 40, -11, 34, -10, 22); ctx.bezierCurveTo(-9, 10, -12, 2, -13, -12); ctx.bezierCurveTo(-14, -26, -11, -38, 0, -38); ctx.closePath(); };
    ctx.save(); ctx.translate(3, 7); de(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill(); ctx.restore();   // bóng
    de(); ctx.fillStyle = '#1e262c'; ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.stroke();   // đế (độ dày)
    ctx.save(); ctx.translate(0, -5); de(); ctx.fillStyle = '#34424a'; ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = 2.5; ctx.stroke();   // mặt đế
    de(); ctx.clip(); ctx.fillStyle = 'rgba(20,30,36,0.35)'; ctx.beginPath(); ctx.ellipse(0, 26, 8, 10, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(1, -24, 9, 10, 0, 0, 7); ctx.fill(); ctx.restore();   // vết gót + ngón mòn
    ctx.fillStyle = '#3e5260'; ctx.strokeStyle = vien; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-16, -22); ctx.bezierCurveTo(-8, -34, 8, -34, 16, -22); ctx.lineTo(15, -8); ctx.bezierCurveTo(6, -16, -6, -16, -15, -8); ctx.closePath(); ctx.fill(); ctx.stroke();   // quai ngang cong phồng
    ctx.strokeStyle = 'rgba(210,225,230,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -26); ctx.bezierCurveTo(-4, -31, 4, -31, 10, -26); ctx.stroke();   // ánh trên quai
    ctx.restore(); };
  mot(0, 0, 1.25, false); mot(40 * s, 16 * s, 1.5, true);   // mũi chĩa sang phải, chiếc sau lệch
}
function c6Chau(x, yDay, k = 1) {   // chậu sành vạn niên thanh đặt sát nền: miệng gờ, thân thắt, đế, men loang, đất + rêu
  ctx.save(); ctx.translate(x, yDay); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(4, -2, 58, 10, 0, 0, 7); ctx.fill();   // bóng tiếp đất
  const la = (a, l, w) => { ctx.save(); ctx.translate(0, -78); ctx.rotate(a); ctx.fillStyle = '#2f4634'; ctx.strokeStyle = '#0e140c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w, -l * 0.5, 0, -l); ctx.quadraticCurveTo(-w, -l * 0.5, 0, 0); ctx.fill(); ctx.stroke(); const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(160,190,140,0.12)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(140,170,120,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(w * 0.15, -l * 0.5, 0, -l + 8); ctx.stroke(); ctx.restore(); };
  for (const [a, l, w] of [[-0.95, 120, 18], [0.9, 112, 18], [-0.5, 165, 22], [0.45, 150, 21], [-0.18, 182, 24], [0.15, 160, 22], [0.7, 128, 18], [-0.72, 138, 19]]) la(a, l, w);
  ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(0, -78, 44, 8, 0, 0, 7); ctx.fill();   // đất
  ctx.fillStyle = '#4a3a2c'; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, -72); ctx.bezierCurveTo(-44, -40, -30, -20, -32, -10); ctx.lineTo(32, -10); ctx.bezierCurveTo(30, -20, 44, -40, 46, -72); ctx.closePath(); ctx.fill(); ctx.stroke();   // thân
  const g = ctx.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.62, 'rgba(255,220,170,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -50); ctx.bezierCurveTo(-14, -44, 14, -56, 40, -50); ctx.stroke();   // đường men
  ctx.fillStyle = 'rgba(70,80,50,0.35)'; ctx.beginPath(); ctx.ellipse(-24, -22, 10, 6, 0.3, 0, 7); ctx.fill();   // rêu chân chậu
  m5Khoi(-50, -84, 50, -72, 0.985, '#56442f', { lw: 3 });   // miệng gờ
  m5Khoi(-34, -10, 34, 0, 0.99, '#3a2c20', { lw: 3 });   // đế
  ctx.restore();
}
function m2CayCanh(x, y, k = 1) { const xx = x + 20; c6Chau(xx, c6NenY(xx + 40 * k) + 2, k); }   // thay bản cũ (bản cũ đặt chậu cao hơn nền ~45px = lơ lửng)

function c6Choi(x, yDay, h = 170) {   // chổi rơm dựng vách: cán tre, bó rơm buộc lạt, sợi xòe
  ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 22, yDay - h); ctx.lineTo(x + 4, yDay - h * 0.45); ctx.stroke(); ctx.strokeStyle = vien; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#8a7444'; ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 2, yDay - h * 0.48); ctx.lineTo(x + 12, yDay - h * 0.46); ctx.lineTo(x + 26, yDay); ctx.lineTo(x - 30, yDay); ctx.closePath(); ctx.fill(); ctx.stroke();
  const r = R(x | 0); ctx.lineWidth = 1; for (let i = 0; i < 22; i++) { ctx.strokeStyle = `rgba(${r() < 0.5 ? '40,30,12' : '180,150,90'},0.5)`; const t = r(); ctx.beginPath(); ctx.moveTo(x + 4, yDay - h * 0.46); ctx.lineTo(x - 30 + t * 56, yDay); ctx.stroke(); }
  hcn(x - 4, yDay - h * 0.4, 18, 6, '#4a3a20', 1.5);
}
function c6AnhDen(D, r0, r1, a) {   // ánh đèn có chiều sâu: càng xa đèn càng tối (chỉ phủ nền + đồ đã vẽ, người vẽ sau nên không bị tối theo)
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(D[0], D[1], r0, D[0], D[1], r1);
  g.addColorStop(0, 'rgba(255,236,210,1)'); g.addColorStop(0.45, `rgba(${255 - a * 120 | 0},${255 - a * 135 | 0},${255 - a * 140 | 0},1)`); g.addColorStop(1, `rgba(${255 - a * 200 | 0},${255 - a * 205 | 0},${255 - a * 200 | 0},1)`);
  ctx.fillStyle = g; ctx.fillRect(-50, -50, 2020, 1180); ctx.restore();
}
function c6GamBan(cx, yDay) {   // đèn đặt TRÊN bàn → mặt bàn chắn sáng: nền dưới gầm bàn tối, bóng hắt ra phía trước
  ctx.save(); ctx.fillStyle = 'rgba(8,5,2,0.5)'; ctx.beginPath(); ctx.moveTo(cx - 232, yDay - 228); ctx.lineTo(cx + 232, yDay - 228); ctx.lineTo(cx + 262, yDay + 26); ctx.lineTo(cx - 262, yDay + 26); ctx.closePath(); ctx.filter = 'blur(10px)'; ctx.fill(); ctx.restore();
}
function boBanGhe(cx, yDay, t) { c6AnhDen(window.DEN, 180, 1250, 0.6); c9NonTreo(); c9Chong(); boBanGhe5(cx, yDay, t); c6Phich(cx + 90, yDay - 6, 1); c6Dep(cx - 500, yDay + 16, 1.25); }

// hậu kỳ (chạy SAU kdSang): gầm bàn khuất đèn — vẽ sau vì quầng sáng của kdSang phủ lên mọi thứ vẽ trước nó

// BẢN 8 — NGƯỜI KHỚP CẢNH + dồn sáng + chỗ cho ma + mái/hoành phi. Nạp SAU chi-tiet.js. Không sửa bộ vẽ người: chỉ vẽ người vào tấm đệm rồi phủ sáng tối theo đèn.
var _m7B = null;   // var: cảnh chạy trước dòng này (khai sau trong cùng script)
function m7Nguoi(t, x, y, s, o, D) {   // người trong ánh đèn dầu: phía quay về đèn ấm sáng, phía khuất tối dần, chân tối hơn đầu
  const c = ctx, W = c.canvas.width, H = c.canvas.height;
  if (!_m7B || _m7B.width !== W) { _m7B = document.createElement('canvas'); _m7B.width = W; _m7B.height = H; }
  const b = _m7B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, W, H); b.setTransform(c.getTransform());
  ctx = b; try { nguoi(t, x, y, s, o); } finally { ctx = c; }
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-atop';
  const phai = D[0] > x, w = 95 * s, gx = ctx.createLinearGradient(x - w, 0, x + w, 0);
  gx.addColorStop(phai ? 0 : 1, 'rgba(12,7,3,0.3)'); gx.addColorStop(0.5, 'rgba(12,7,3,0.12)'); gx.addColorStop(phai ? 1 : 0, 'rgba(12,7,3,0)'); b.fillStyle = gx; b.fillRect(0, 0, W, H);   // nửa khuất đèn tối
  const gy = b.createLinearGradient(0, y - 300 * s, 0, y); gy.addColorStop(0, 'rgba(12,7,3,0)'); gy.addColorStop(0.55, 'rgba(12,7,3,0)'); gy.addColorStop(1, 'rgba(12,7,3,0.35)'); b.fillStyle = gy; b.fillRect(0, 0, W, H);   // dưới thấp xa đèn
  
  // ấm theo đèn: nhân (multiply) một lớp cam nhạt đậm dần về phía đèn, rồi cắt lại đúng dáng người (destination-in) → da / áo ngả ấm, không bạc
  if (!window._m7M || _m7M.width !== W) { window._m7M = document.createElement('canvas'); _m7M.width = W; _m7M.height = H; }
  const m = _m7M.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'copy'; m.drawImage(_m7B, 0, 0);
  b.globalCompositeOperation = 'multiply'; const gw = b.createRadialGradient(D[0], D[1], 30, D[0], D[1], 700); gw.addColorStop(0, 'rgb(255,206,156)'); gw.addColorStop(0.6, 'rgb(255,222,188)'); gw.addColorStop(1, 'rgb(255,240,225)'); b.fillStyle = gw; b.fillRect(0, 0, W, Math.max(0, y - 14 * s));   // chừa vùng chân: bóng tiếp đất của người (bán trong suốt) nhân vào sẽ bạc thành vòng sáng
  b.globalCompositeOperation = 'destination-in'; b.drawImage(_m7M, 0, 0);
  b.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(_m7B, 0, 0); c.restore();
}
function m7BongSan(x, y, s, D) {   // bóng người trên nền: vệt tối đổ ngược phía đèn + bóng tiếp đất đậm dưới chân
  const dx = x - D[0], dir = dx > 0 ? 1 : -1;
  ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(6,4,2,0.45)'; ctx.beginPath(); ctx.moveTo(x - 30 * s, y); ctx.lineTo(x + 30 * s, y); ctx.lineTo(x + dir * 200 * s + 10 * s, y + 26 * s); ctx.lineTo(x + dir * 200 * s - 30 * s, y + 30 * s); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = 'rgba(4,2,1,0.6)'; ctx.beginPath(); ctx.ellipse(x + dir * 6, y + 2, 46 * s, 8 * s, 0, 0, 7); ctx.fill(); ctx.restore();
}
// --- mái: ban đêm gầm mái gần như chìm tối, chỉ xà gần đèn còn ánh → hết dáng "giàn sắt kẻ ô"
function tranMai() { ctx.fillStyle = '#1c140c'; ctx.fillRect(-300, -300, 2600, 1700); m2Mai(BX0, BX1, BY0, V);
  const g = ctx.createLinearGradient(0, -20, 0, BY0); g.addColorStop(0, 'rgba(6,4,2,0.82)'); g.addColorStop(1, 'rgba(6,4,2,0.45)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 2600, BY0 + 300);
  hcn(BX0 - 30, BY0 - 24, BX1 - BX0 + 60, 30, '#4a3420', 4); }
// --- hoành phi: nét bút lông gợi chữ (không chữ thật), sơn son thếp vàng đã xỉn
function m7HoanhPhi(cx, chu) { chu = chu || 'Đức Lưu Quang';   // hoành phi chữ Quốc ngữ thư pháp "Đức Lưu Quang" (câu quen của hoành phi nhà thờ tổ), vàng xỉn trên nền then
  ctx.save(); ctx.fillStyle = '#2a1a12'; ctx.fillRect(cx - 226, 220, 452, 54);
  ctx.font = 'italic bold 40px "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(chu, cx + 2, 249); ctx.fillStyle = '#A88D56'; ctx.fillText(chu, cx, 247);
  ctx.restore();
}
// --- cửa buồng (chỗ ma): to hơn, rèm vén lộ khe đen sâu, hơi lạnh hắt ra mép khe
function cuaBuong(x0, x1) {
  hcn(x0, 290, x1 - x0, BY1 - 290, '#040302', 0);
  const gl = ctx.createLinearGradient(x0, 0, x1, 0); gl.addColorStop(0.3, 'rgba(90,110,130,0)'); gl.addColorStop(0.62, 'rgba(90,110,130,0.10)'); gl.addColorStop(0.8, 'rgba(90,110,130,0)'); ctx.fillStyle = gl; ctx.fillRect(x0, 300, x1 - x0, BY1 - 300);   // hơi lạnh trong buồng
  ctx.fillStyle = '#3e3c36'; ctx.strokeStyle = vien; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x0, 300); ctx.lineTo(x0 + (x1 - x0) * 0.5, 300); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.42, 420, x0 + (x1 - x0) * 0.2, 560, x0 + 30, BY1); ctx.lineTo(x0, BY1); ctx.closePath(); ctx.fill(); ctx.stroke();   // rèm trái vén
  ctx.beginPath(); ctx.moveTo(x1, 300); ctx.lineTo(x0 + (x1 - x0) * 0.78, 300); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.8, 450, x0 + (x1 - x0) * 0.86, 600, x1 - 8, BY1); ctx.lineTo(x1, BY1); ctx.closePath(); ctx.fill(); ctx.stroke();   // rèm phải buông
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 13, 302); ctx.quadraticCurveTo(x0 + i * 7, 500, x0 + 4 + i * 4, BY1); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(150,150,140,0.18)'; ctx.lineWidth = 1.5; for (let y = 330; y < BY1; y += 34) { ctx.beginPath(); ctx.moveTo(x1 - 6, y); ctx.lineTo(x0 + (x1 - x0) * 0.82, y + 4); ctx.stroke(); }   // kẻ sọc vải
  hcn(x0 - 22, 270, x1 - x0 + 44, 22, '#4a3420', 4); hcn(x0 - 22, 290, 22, BY1 - 290, '#4a3420', 4); hcn(x1, 290, 22, BY1 - 290, '#4a3420', 4);
}

// --- đèn dầu thật trên bàn (vẽ SAU kdSang/kdToi để không bị phủ loá): bầu dầu thuỷ tinh, cổ đồng + núm vặn bấc, thông phong thắt eo, ngọn lửa nhỏ
function m8DenDau(x, y, t, k = 1) {
  const f = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23) * 0.03;   // lửa rung nhẹ
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const q = ctx.createRadialGradient(x, y - 92 * k, 4, x, y - 92 * k, 190 * k); q.addColorStop(0, 'rgba(255,170,90,0.10)'); q.addColorStop(0.3, 'rgba(255,150,70,0.04)'); q.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = q; ctx.fillRect(x - 200 * k, y - 290 * k, 400 * k, 400 * k); ctx.restore();   // quầng dịu, không lõi trắng
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(4, 2, 40, 7, 0, 0, 7); ctx.fill();   // bóng chân đèn
  // đế + bầu dầu thuỷ tinh (thấy mực dầu bên trong)
  ctx.fillStyle = '#6a5a3c'; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, -4, 30, 6, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(-28, -8, 56, 4);
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.bezierCurveTo(-40, -14, -40, -52, -12, -58); ctx.lineTo(12, -58); ctx.bezierCurveTo(40, -52, 40, -14, 10, -8); ctx.closePath();
  ctx.fillStyle = 'rgba(70,84,74,0.85)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(150,110,40,0.55)'; ctx.fillRect(-40, -30, 80, 24); ctx.fillStyle = 'rgba(255,215,150,0.35)'; ctx.fillRect(-40, -31, 80, 2); ctx.restore(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,190,0.45)'; ctx.beginPath(); ctx.ellipse(-16, -40, 4, 10, -0.3, 0, 7); ctx.fill();   // ánh trên thuỷ tinh
  // cổ đồng + núm vặn bấc
  ctx.fillStyle = '#8a7444'; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 2; ctx.fillRect(-14, -70, 28, 12); ctx.strokeRect(-14, -70, 28, 12); ctx.fillRect(-18, -76, 36, 6); ctx.strokeRect(-18, -76, 36, 6);
  ctx.beginPath(); ctx.arc(20, -64, 4, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(14, -65, 6, 2);
  // ngọn lửa: nhỏ, hình giọt, lõi vàng nhạt (không trắng), chân xanh mờ
  ctx.save(); ctx.translate(0, -80); ctx.scale(1, f);
  ctx.fillStyle = 'rgba(170,58,16,0.95)'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(12, -22, 12, -2, 0, 1); ctx.bezierCurveTo(-12, -2, -12, -22, 0, -40); ctx.fill(); ctx.fillStyle = 'rgba(215,104,34,1)'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(9, -19, 9, -2, 0, 0); ctx.bezierCurveTo(-9, -2, -9, -19, 0, -34); ctx.fill();
  ctx.fillStyle = 'rgba(236,160,78,1)'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(5, -12, 5, -3, 0, -2); ctx.bezierCurveTo(-5, -3, -5, -12, 0, -20); ctx.fill();
  ctx.fillStyle = 'rgba(110,140,200,0.5)'; ctx.beginPath(); ctx.ellipse(0, -2, 4, 2.5, 0, 0, 7); ctx.fill(); ctx.restore();
  // bóng thông phong: thuỷ tinh trong, phình ở lửa, thắt eo, miệng loe — chỉ vẽ viền + ánh, ám khói ở miệng
  ctx.beginPath(); ctx.moveTo(-14, -76); ctx.bezierCurveTo(-26, -86, -26, -112, -10, -122); ctx.lineTo(-11, -150); ctx.lineTo(-14, -156); ctx.lineTo(14, -156); ctx.lineTo(11, -150); ctx.lineTo(10, -122); ctx.bezierCurveTo(26, -112, 26, -86, 14, -76); ctx.closePath();
  ctx.fillStyle = 'rgba(60,40,20,0.10)'; ctx.fill(); ctx.strokeStyle = 'rgba(60,44,28,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,232,200,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-17, -86); ctx.bezierCurveTo(-21, -98, -19, -110, -9, -118); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-7, -126); ctx.lineTo(-8, -148); ctx.stroke();   // ánh dọc thuỷ tinh
  ctx.fillStyle = 'rgba(30,22,14,0.45)'; ctx.fillRect(-13, -156, 26, 8);   // muội đen miệng bóng
  ctx.restore();
}
// --- nửa phải căn phòng: chõng tre kê dọc vách phải (chiếu cói cuộn + gối) và nón lá treo vách
function c9P(x, y, k) { return [V[0] + (x - V[0]) * k, V[1] + (y - V[1]) * k]; }
function c9Chong() {
  const X0 = 1470, X1 = 1590, K0 = 1.28, K1 = 1.72, H = 110, tre = '#4e4228';
  const T = (x, k) => c9P(x, BY1 - H, k), D = (x, k) => c9P(x, BY1, k);
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.moveTo(...D(X0, K0)); ctx.lineTo(...D(X1, K0)); ctx.lineTo(...D(X1, K1)); ctx.lineTo(...D(X0 - 10, K1 + 0.04)); ctx.closePath(); ctx.fill(); ctx.restore();   // bóng gầm
  const chan = (x, k) => { const a = T(x, k), b = D(x, k), w = 9 * k; ctx.fillStyle = '#4e4228'; ctx.fillRect(a[0] - w / 2, a[1], w, b[1] - a[1]); ctx.strokeStyle = vien; ctx.lineWidth = 2; ctx.strokeRect(a[0] - w / 2, a[1], w, b[1] - a[1]); };
  chan(X1, K0); chan(X0, K0); chan(X1, K1);
  // mặt chõng: nan tre chạy dọc theo chiều sâu, khe tối giữa nan
  ctx.beginPath(); ctx.moveTo(...T(X0, K0)); ctx.lineTo(...T(X1, K0)); ctx.lineTo(...T(X1, K1)); ctx.lineTo(...T(X0, K1)); ctx.closePath(); ctx.fillStyle = '#2a2214'; ctx.fill();
  for (let i = 0; i < 14; i++) { const x = X0 + (X1 - X0) * (i + 0.12) / 14, x2 = X0 + (X1 - X0) * (i + 0.88) / 14;
    ctx.beginPath(); ctx.moveTo(...T(x, K0)); ctx.lineTo(...T(x2, K0)); ctx.lineTo(...T(x2, K1)); ctx.lineTo(...T(x, K1)); ctx.closePath();
    const a = T(x, K0), b = T(x, K1), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, '#3a3020'); g.addColorStop(1, '#52442a'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,170,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(...T(x, K0)); ctx.lineTo(...T(x, K1)); ctx.stroke(); }
  for (const k of [K0 + 0.12, K0 + 0.27]) { ctx.strokeStyle = 'rgba(30,22,10,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...T(X0, k)); ctx.lineTo(...T(X1, k)); ctx.stroke(); }   // mắt tre / thanh đỡ
  // khung tre tròn quanh mép (mép trước sáng hơn)
  const thanh = (p, q, w, c) => { ctx.strokeStyle = vien; ctx.lineWidth = w + 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,230,170,0.25)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(p[0], p[1] - w * 0.25); ctx.lineTo(q[0], q[1] - w * 0.25); ctx.stroke(); };
  thanh(T(X0, K0), T(X1, K0), 9, tre); thanh(T(X0, K0), T(X0, K1), 12, tre); thanh(T(X1, K0), T(X1, K1), 11, '#3a3020'); thanh(T(X0, K1), T(X1, K1), 13, tre);
  chan(X0, K1);
  // chiếu cói cuộn ở đầu trong + gối mây
  const c0 = T(X0 + 20, K0 + 0.02), c1 = T(X1 - 15, K0 + 0.02); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = vien; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(c0[0], c0[1] - 14); ctx.lineTo(c1[0], c1[1] - 14); ctx.stroke(); ctx.strokeStyle = '#5e5236'; ctx.lineWidth = 29; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,48,24,0.55)'; ctx.lineWidth = 1.5; for (let i = 1; i < 9; i++) { const p = c0[0] + (c1[0] - c0[0]) * i / 9, q = c0[1] + (c1[1] - c0[1]) * i / 9; ctx.beginPath(); ctx.moveTo(p, q - 28); ctx.lineTo(p + 2, q); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = '#343c44'; ctx.strokeStyle = vien; ctx.lineWidth = 2.5; const gp = T(X0 + 55, K0 + 0.16); ctx.beginPath(); ctx.ellipse(gp[0], gp[1] - 10, 44, 14, -0.12, 0, 7); ctx.fill(); ctx.stroke();   // gối
}
function c9NonTreo() {   // nón lá treo đinh trên vách phải (mặt vách chạy về máy) + quai
  const [x, y] = c9P(BX1, 400, 1.28), r = 62;
  ctx.strokeStyle = 'rgba(160,140,110,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x - 22, y + 34); ctx.moveTo(x, y - 30); ctx.lineTo(x + 24, y + 30); ctx.stroke();
  ctx.save(); ctx.translate(x, y + 16); ctx.scale(0.55, 1);   // nón nhìn xiên trên vách
  const g = ctx.createRadialGradient(-10, -10, 4, 0, 0, r); g.addColorStop(0, '#7e6e48'); g.addColorStop(1, '#4a3e26'); ctx.fillStyle = g; ctx.strokeStyle = vien; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,56,30,0.5)'; ctx.lineWidth = 1.5; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.arc(0, 0, r * k / 7, 0, 7); ctx.stroke(); }
  for (let a = 0; a < 16; a++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a / 16 * 6.28) * r, Math.sin(a / 16 * 6.28) * r); ctx.strokeStyle = 'rgba(70,56,30,0.25)'; ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(10, 10, r * 0.9, -0.3, 2.2); ctx.lineTo(0, 0); ctx.fill(); ctx.restore();
}

// ===== CẢNH MẪU: gian thờ nhà quê Bắc bộ (nghèo, cũ), đêm, một đèn dầu trên bàn trà — góc toàn =====
// o.nguoi: [{ vai, x, y, s, ngoi }] — vẽ đúng thứ tự: bóng đổ lên vách → đồ đạc → (ghế) → người khớp sáng → (ghế trước).
//   Chỗ đặt đã thử: ông ngồi ghế đẩu bên trái bàn x 605 y 985 s 2.2; người đứng bên phải bàn x 1300 y 1010 s 2.25.
// o.truocNguoi(t) / o.sauNguoi(t): hàm vẽ thêm (ma ở cửa buồng, vật manh mối…) trước / sau người, vẫn trong ánh đèn.
// Chỗ ma đã chừa: khung cửa buồng tối x 1450–1590, y 280–720.
function gianThoBac(t, o = {}) {
  const cu = [window.DEN, window.DN_VIEN_TRANG], D = [1100, 686];
  window.DEN = D; window.DN_VIEN_TRANG = 0.35;
  const ds = (o.nguoi || []).map(n => Object.assign({ s: 2.2 }, n));
  try {
    kdSang('dem', () => {
      tranMai(); vachBen(true); vachBen(false); vachHau(); m4GocToi(BX0, BX1, BY0, BY1); sanGach();
      cot(BX0 + 8, BY0 - 24, BY1, 34); cot(BX1 - 8, BY0 - 24, BY1, 34);
      cauDoi(620, 320, 360); cauDoi(1300, 320, 360);
      { const W = [BX0, BY0, BX1 - BX0, BY1 - BY0];
        m2BongVat([[700, 720], [700, 470], [1220, 470], [1220, 720]], D, 960, { clip: W, a: 0.3, s: 1.18 });
        for (const n of ds) m2BongNguoi(t, (tt) => nguoi(tt, n.x, n.y, n.s, n.vai), n.x, n.y, D, { clip: W, a: 0.5 }); }
      m2TranhGa(395, 205, 130, 92);
      tuTho(960, BY1, t); m7HoanhPhi(960, o.hoanhPhi); treoVach(); cuaBuong(1450, 1590);
      m2CayCanh(1610, 630, 0.8); gocNghe(210, 860);
      m4ChanDat(700, 1220, 720, 0.5); m4ChanDat(740, 1220, 990, 0.55);
      boBanGhe(980, 990, t);
      if (o.truocNguoi) o.truocNguoi(t);
      for (const n of ds) { m7BongSan(n.x, n.y, n.s, D);
        const h = n.ngoi ? (NV2_TUOI[n.vai.tuoi] || NV2_TUOI.tre).h : 0;
        if (n.ngoi) gheGo(n.x, n.y, n.s, '3q', undefined, h);
        m7Nguoi(t, n.x, n.y, n.s, n.vai, D);
        if (n.ngoi) gheGo(n.x, n.y, n.s, '3q', undefined, h, 'truoc'); }
      if (o.sauNguoi) o.sauNguoi(t);
    }, { den: [[1100, 668, 600]], t, tong: o.tong || 'reu', xam: 0.4 });
    c6GamBan(980, 990);
    mangNhen(BX0 + 4, BY0 + 6, 90, 0);
    { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(1100, 680, 0, 1100, 680, 300); g.addColorStop(0, 'rgba(235,170,100,1)'); g.addColorStop(0.35, 'rgba(250,200,140,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(800, 400, 600, 600); ctx.restore(); }
    // GẦN (sát máy, tối): cột hiên tròn + cánh cửa bức bàn gỗ mở vào trong (khung, 3 ô pa-nô, then cài), mép trong bắt ánh đèn
    { const Q = (u, v) => { const xt = 90 + 140 * u, yt = -20 + 80 * u; return [xt, yt + (1100 - yt) * v]; };   // u: ngang cánh (0 ngoài → 1 trong), v: dọc
      const tu = (pts, f) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); };
      tu([Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], '#1c130a');
      const g = ctx.createLinearGradient(90, 0, 230, 0); g.addColorStop(0, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(120,80,40,0.18)'); tu([Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], g);
      for (const [v0, v1] of [[0.06, 0.34], [0.4, 0.62], [0.68, 0.94]]) {   // 3 ô pa-nô: viền sáng mép dưới-trong, tối mép trên-ngoài
        tu([Q(0.18, v0), Q(0.82, v0), Q(0.82, v1), Q(0.18, v1)], '#24180c');
        ctx.strokeStyle = 'rgba(150,105,60,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...Q(0.82, v0)); ctx.lineTo(...Q(0.82, v1)); ctx.lineTo(...Q(0.18, v1)); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.moveTo(...Q(0.18, v1)); ctx.lineTo(...Q(0.18, v0)); ctx.lineTo(...Q(0.82, v0)); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(20,12,5,0.5)'; ctx.lineWidth = 1.2; for (let k = 0; k < 7; k++) { const u = 0.05 + k * 0.14; ctx.beginPath(); ctx.moveTo(...Q(u, 0)); ctx.lineTo(...Q(u + 0.01, 1)); ctx.stroke(); }   // vân dọc
      ctx.fillStyle = '#3a3226'; const b0 = Q(0.86, 0.5); ctx.fillRect(b0[0] - 4, b0[1] - 6, 22, 12); ctx.strokeStyle = '#0d0905'; ctx.lineWidth = 2; ctx.strokeRect(b0[0] - 4, b0[1] - 6, 22, 12);   // then cài
      ctx.strokeStyle = 'rgba(255,190,120,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...Q(1, 0.05)); ctx.lineTo(...Q(1, 1)); ctx.stroke();   // mép trong bắt ánh đèn
      const gc = ctx.createLinearGradient(-20, 0, 90, 0); gc.addColorStop(0, '#060402'); gc.addColorStop(0.7, '#1a120a'); gc.addColorStop(0.9, '#2e2014'); gc.addColorStop(1, '#0d0905'); ctx.fillStyle = gc; ctx.fillRect(-20, -20, 110, 1120); }   // cột hiên tròn
    m8DenDau(1100, 728, typeof t === 'number' ? t : 0, 0.7);
    m2Hat(t, 0.07); kdToi(0.32);
  } finally { window.DEN = cu[0]; window.DN_VIEN_TRANG = cu[1]; }
}

return { gianThoBac, khoi: m5Khoi, tuTho, banTra: boBanGhe5, sanGach, vachHau, vachBen, cot, cuaBuong, dep: c6Dep, chau: c6Chau, phich: c6Phich,
  chong: c9Chong, nonTreo: c9NonTreo, chum: m2ChumSanh, tranhGa: m2TranhGa, hoanhPhi: m7HoanhPhi, denDau: m8DenDau,
  nguoiKhop: m7Nguoi, bongSan: m7BongSan, bongNguoiVach: m2BongNguoi, P, V, BX0, BX1, BY0, BY1 };
})();
