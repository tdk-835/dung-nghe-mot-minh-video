// PHẦN RIÊNG KÊNH "ĐỪNG NGHE MỘT MÌNH" — nạp sau kinh-di.js. Cách gọi: do-nghe/API.md mục "Phần riêng kênh".
// dnMa · dnLop · dnMay · dnMoDau · dnKet · nv

// nv('TOI', { mat: 'so' }) → nhân vật khai trong kenh/nhan-vat.js + thêm tuỳ chọn của cảnh (không sửa bảng gốc)
function nv(ma, them) {
  const bang = (typeof NV !== 'undefined') ? NV : {};
  if (!bang[ma]) throw new Error(`chưa có nhân vật ${ma} trong kenh/nhan-vat.js`);
  const o = Object.assign({}, bang[ma], them || {}); delete o.ten; delete o.ghiChu; return o;
}

// máy đẩy chậm (dùng thay cho hàm may tự khai): đặt ngay sau ctx.save()
function dnMay(u, fx = 960, fy = 540, k = 0.06) { const z = 1 + k * u; ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); }

// LỚP CHIỀU SÂU 2.5D: vật gần trôi/phóng nhanh hơn vật xa khi máy chạy → có chiều sâu thật.
// sau: 0 = xa (trời, núi) · 0.3 = tường sau · 0.6 = đồ vật giữa · 1 = người/vật sát máy · 1.4 = tiền cảnh lướt qua
// o.lia: px trôi ngang cả cảnh (mặc định 70, âm = trôi ngược) · o.day: phóng thêm (0.05) · o.fx, o.fy: tâm phóng
function dnLop(u, sau, fn, o = {}) {
  const lia = o.lia ?? 70, day = o.day ?? 0.05, fx = o.fx ?? 960, fy = o.fy ?? 540, z = 1 + day * u * sau;
  ctx.save(); ctx.translate(fx + (0.5 - u) * lia * sau, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); fn(); ctx.restore();
}

// MA CỦA KÊNH (giống avatar): tóc đen dài trùm như áo choàng, mặt trắng góc cạnh, hốc mắt đen chấm trắng, chảy máu mắt, miệng há.
// (x, y) = mép dưới tóc/chân. s như kdNguoi (1 xa · 2 vừa · 4–6 cận). Vẽ SAU kdSang (ma tự phát sáng nhẹ).
// o.a 0..1 độ hiện · o.troi px lơ lửng · o.chop chập chờn · o.nghieng rad (đầu nghiêng, rợn) · o.mat 'trang' | 'den' (không đồng tử)
// o.mieng 'ha' | 'kin' | 'cuoi' · o.mau false = không chảy máu · o.tay 'buong' | 'vuon' (2 tay xám vươn ra) · o.quang 0..1 quầng đỏ
function dnMa(t, x, y, s, o = {}) {
  const a = (o.a ?? 1) * (o.chop ? (Math.sin(t * 31) > -0.2 ? 1 : 0.25) * (0.85 + 0.15 * Math.sin(t * 7.3)) : 1);
  if (a <= 0.01) return;
  const k = s, hx = x, hy = y - 250 * k - (o.troi || 0), u = 0.62 * k, vien = '#09080c';
  ctx.save(); ctx.globalAlpha = Math.min(1, a);
  // quầng đỏ sau lưng
  const q = o.quang ?? 1; if (q > 0) { const g = ctx.createRadialGradient(hx, hy, 10 * k, hx, hy, 190 * k);
    g.addColorStop(0, `rgba(190,18,30,${0.42 * q})`); g.addColorStop(1, 'rgba(190,18,30,0)'); ctx.fillStyle = g; ctx.fillRect(hx - 200 * k, hy - 200 * k, 400 * k, 400 * k); }
  // tóc trùm (áo choàng tóc), mép dưới tua rách, khẽ lay
  const lay = Math.sin(t * 1.3) * 4 * k, day = y - (o.troi || 0);
  ctx.beginPath(); ctx.moveTo(hx - 68 * k, hy + 20 * k); ctx.arc(hx, hy + 20 * k, 68 * k, Math.PI, 0);
  ctx.bezierCurveTo(hx + 74 * k, hy + 120 * k, hx + 88 * k + lay, day - 80 * k, hx + 92 * k + lay, day);
  for (let i = 0; i <= 8; i++) { const px = hx + 92 * k - i * 23 * k + lay * (1 - i / 8); ctx.lineTo(px, day + (i % 2 ? -26 * k : 0)); }
  ctx.bezierCurveTo(hx - 88 * k, day - 80 * k, hx - 74 * k, hy + 120 * k, hx - 68 * k, hy + 20 * k); ctx.closePath();
  ctx.fillStyle = '#16141a'; ctx.fill(); ctx.lineWidth = 4 * k; ctx.strokeStyle = vien; ctx.stroke();
  ctx.strokeStyle = 'rgba(190,190,205,0.22)'; ctx.lineWidth = 1.6 * k;
  for (const dx of [-60, -42, -18, 22, 44, 62]) { ctx.beginPath(); ctx.moveTo(hx + dx * k, hy + 90 * k); ctx.lineTo(hx + dx * 1.12 * k + lay * 0.5, day - 30 * k); ctx.stroke(); }
  // tay xám vươn ra
  if (o.tay === 'vuon') for (const sx of [-1, 1]) {
    const bx = hx + sx * 70 * k, by = hy + 150 * k; ctx.fillStyle = '#8d9197'; ctx.strokeStyle = vien; ctx.lineWidth = 3 * k;
    ctx.beginPath(); ctx.ellipse(bx + sx * 26 * k, by - 6 * k, 20 * k, 16 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round';
    for (let f = 0; f < 4; f++) { const ang = -0.9 + f * 0.32; ctx.lineWidth = 10 * k; ctx.strokeStyle = vien;
      const x2 = bx + sx * (26 + 44 * Math.cos(ang)) * k, y2 = by - 6 * k + 44 * Math.sin(ang) * k;
      ctx.beginPath(); ctx.moveTo(bx + sx * 30 * k, by - 6 * k); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.lineWidth = 6.5 * k; ctx.strokeStyle = '#8d9197'; ctx.beginPath(); ctx.moveTo(bx + sx * 30 * k, by - 6 * k); ctx.lineTo(x2, y2); ctx.stroke(); }
  }
  // mặt (xoay quanh tâm đầu nếu nghiêng)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.nghieng || 0); ctx.translate(-hx, -hy);
  const P = (dx, dy) => [hx + dx * u, hy + dy * u];
  const mat = [P(-10, -64), P(10, -64), P(40, -20), P(38, 52), P(12, 76), P(-12, 76), P(-38, 52), P(-40, -20)];
  ctx.beginPath(); mat.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath();
  ctx.fillStyle = '#cfd3dc'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = '#a9afbc'; ctx.beginPath(); const p1 = P(14, -66), p2 = P(60, -20), p3 = P(60, 80), p4 = P(14, 80);
  ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.lineTo(...p3); ctx.lineTo(...p4); ctx.fill(); ctx.restore();
  ctx.beginPath(); mat.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.lineWidth = 3 * u; ctx.strokeStyle = vien; ctx.stroke();
  for (const sx of [-1, 1]) {   // hốc mắt
    const [ex, ey] = P(sx * 19, 0);
    ctx.fillStyle = '#6b5d69'; ctx.beginPath(); ctx.ellipse(ex, ey, 14 * u, 12 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#060507'; ctx.beginPath(); ctx.ellipse(ex, ey, 11 * u, 10 * u, 0, 0, Math.PI * 2); ctx.fill();
    if (o.mat !== 'den') { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 3 * u, 0, Math.PI * 2); ctx.fill(); }
    if (o.mau !== false) { const dai = (sx < 0 ? 48 : 26) * u * Math.min(1, 0.6 + 0.4 * ((t * 0.3) % 1.4));
      ctx.strokeStyle = '#b5121f'; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - sx * 4 * u, ey + 10 * u); ctx.lineTo(ex - sx * 5 * u, ey + 10 * u + dai); ctx.stroke();
      ctx.fillStyle = '#b5121f'; ctx.beginPath(); ctx.arc(ex - sx * 5 * u, ey + 12 * u + dai, 4.2 * u, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.strokeStyle = vien; ctx.lineWidth = 3 * u; ctx.lineCap = 'round';   // mũi chữ L
  ctx.beginPath(); ctx.moveTo(...P(-2, 14)); ctx.lineTo(...P(-6, 30)); ctx.lineTo(...P(2, 30)); ctx.stroke();
  const mi = o.mieng || 'ha';
  if (mi === 'kin') { ctx.beginPath(); ctx.moveTo(...P(-9, 50)); ctx.lineTo(...P(9, 50)); ctx.stroke(); }
  else if (mi === 'cuoi') { ctx.fillStyle = '#2a0508'; ctx.beginPath(); ctx.moveTo(...P(-26, 42)); ctx.quadraticCurveTo(...P(0, 74), ...P(26, 42)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#dcd8cc'; ctx.lineWidth = 2 * u; for (let i = -20; i <= 20; i += 8) { ctx.beginPath(); ctx.moveTo(...P(i, 46)); ctx.lineTo(...P(i, 54)); ctx.stroke(); } }
  else { const [mx, my] = P(0, 51); ctx.fillStyle = '#360609'; ctx.beginPath(); ctx.ellipse(mx, my, 13 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a0e16'; ctx.beginPath(); ctx.ellipse(mx, my + 7 * u, 8 * u, 7 * u, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = vien; ctx.lineWidth = 2.6 * u;   // lọn tóc rủ qua mặt
  for (const [d0, d1] of [[-14, -18], [22, 27]]) { ctx.beginPath(); ctx.moveTo(...P(d0, -64)); ctx.quadraticCurveTo(...P(d0 - 4, 10), ...P(d1, 78)); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}

// CẢNH MỞ ĐẦU THƯƠNG HIỆU (2,5–3,5 s): đặt làm cảnh 1 của chương 1, lời câu 1 để trống hoặc "[lặng 2]".
function dnMoDau(t, u) {
  const g = ctx.createRadialGradient(1120, 560, 60, 1120, 560, 1200); g.addColorStop(0, '#24222c'); g.addColorStop(1, '#08080b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  dnMa(t, 1530, 1120, 2.4, { a: Math.min(1, t / 1.2), troi: 10 + 6 * Math.sin(t * 2), chop: t < 0.9 });
  const hien = Math.min(1, t / 0.8); ctx.save(); ctx.globalAlpha = hien; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 24; ctx.font = '700 150px Oswald, sans-serif';
  ctx.fillStyle = '#e9e7df'; ctx.fillText('ĐỪNG NGHE', 720, 500); ctx.fillStyle = '#c8121e'; ctx.fillText('MỘT MÌNH', 720, 680);
  ctx.shadowBlur = 0; ctx.fillStyle = '#b5121f';
  for (const [dx, dai] of [[-190, 60], [10, 95], [190, 45]]) { const d = dai * Math.min(1, Math.max(0, (t - 0.6) / 1.6));
    ctx.fillRect(720 + dx - 4, 690, 8, d); ctx.beginPath(); ctx.arc(720 + dx, 692 + d, 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.font = '700 40px BeVietnam, sans-serif'; ctx.fillStyle = 'rgba(200,200,210,0.85)'; ctx.fillText('Truyện ma Việt  •  đêm khuya đừng nghe một mình', 720, 800);
  ctx.restore(); kdToi(0.7);
}

// CẢNH KẾT (lời mời theo dõi để trong lời đọc, hình chỉ có ma + tên kênh mờ dần)
function dnKet(t, u) {
  ctx.fillStyle = '#070709'; ctx.fillRect(0, 0, 1920, 1080);
  dnMa(t, 960, 1180, 2.8, { a: Math.max(0, 1 - u * 0.9), troi: 8 * Math.sin(t * 2), mieng: 'kin', nghieng: 0.12 });
  ctx.save(); ctx.globalAlpha = 0.85; ctx.textAlign = 'center'; ctx.font = '700 64px Oswald, sans-serif'; ctx.fillStyle = '#e9e7df';
  ctx.fillText('ĐỪNG NGHE MỘT MÌNH', 960, 150); ctx.restore(); kdToi(0.75);
}

// nhép môi theo giọng (bộ dựng nạp DN_AM, DN_TG): nguoi(t, …, vai(MA, { noi: dnMieng(t) }))
function dnMieng(t) {   // độ mở miệng 0..1 theo giọng đọc ở thời điểm hiện tại (bộ dựng nạp DN_AM, DN_TG)
  const A = window.DN_AM, tg = window.DN_TG; if (!A || tg == null) return 0; const v = A[Math.floor(tg * 30)] || 0; return v;
}
