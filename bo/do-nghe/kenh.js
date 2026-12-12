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
  const A = window.DN_AM, tg = window.DN_TG; if (!A || tg == null) return 0; const f = Math.floor(tg * 30); return ((A[f - 2] || 0) + 2 * (A[f - 1] || 0) + 3 * (A[f] || 0) + 2 * (A[f + 1] || 0) + (A[f + 2] || 0)) / 9;   // làm mượt 5 khung: miệng mở khép êm theo độ to giọng (không bật tắt)
}
function dnMiengNhanh(t) {   // như dnMieng nhưng chỉ mượt 3 khung — dùng để KHÉP miệng nhanh ở chỗ ngắt giữa các chữ (người thật khép môi rất nhanh)
  const A = window.DN_AM, tg = window.DN_TG; if (!A || tg == null) return 0; const f = Math.floor(tg * 30); return ((A[f - 1] || 0) + 2 * (A[f] || 0) + (A[f + 1] || 0)) / 4;
}
function dnNhan(t) {   // 0..1: giọng vừa to lên (chữ được nhấn) — để đầu gật / hất đúng chữ nhấn, không gật đều như máy
  const A = window.DN_AM, tg = window.DN_TG; if (!A || tg == null) return 0; const f = Math.floor(tg * 30), v = (k) => A[k] || 0;
  return Math.max(0, Math.min(1, 2.2 * ((v(f) + v(f - 1)) / 2 - (v(f - 4) + v(f - 5) + v(f - 6)) / 3)));
}

// ---- CỬ ĐỘNG TRONG CẢNH (dùng trong canh.js) ----
// Đi vào / đi ra / đi ngang: const d = dnDi(t, x0, x1, t0, t1, { s }); nguoi(t, d.x, y, s, vai(MA, { dang: d.dang, phase: d.phase, diK: d.diK, flip: d.flip, goc: d.goc }))
//   trước t0 đứng ở x0, sau t1 đứng ở x1. MƯỢT: tăng tốc / hãm dần (o.tang giây), bước to dần rồi nhỏ dần (diK),
//   nhịp bước tính theo quãng đường nên chân không trượt; xoay người từ góc đứng sang nghiêng trước khi đi và quay lại sau khi dừng (o.quay giây).
//   o.s = cỡ người truyền cho nguoi() (để khớp sải bước) · o.tuoi nếu là trẻ con / người già · y1 (tuỳ chọn) = đi xa / lại gần máy (đổi cả y, và nhân cỡ người o.k).
function dnDi(t, x0, x1, t0, t1, o = {}) {
  const D = Math.max(0.1, t1 - t0), ta = Math.min(o.tang ?? 0.45, D / 2);       // thời gian tăng tốc = hãm
  const vf = 1 / (D - ta);                                                       // tốc phẳng (phần quãng / giây) để đi hết đúng lúc t1
  const tt = Math.max(0, Math.min(D, t - t0));
  const pos = (u) => u < ta ? vf * u * u / (2 * ta) : u > D - ta ? 1 - vf * (D - u) * (D - u) / (2 * ta) : vf * (u - ta / 2);
  const e = pos(tt), vk = tt < ta ? tt / ta : tt > D - ta ? (D - tt) / ta : 1, diK = Math.max(0, Math.min(1, vk)) ** 0.8;
  const x = x0 + (x1 - x0) * e, di = t > t0 && t < t1;
  const y = o.y0 != null ? o.y0 + ((o.y1 ?? o.y0) - o.y0) * e : undefined, s = o.s0 != null ? o.s0 + ((o.s1 ?? o.s0) - o.s0) * e : undefined;
  // nhịp bước theo quãng đường: một chu kỳ (2 bước) đi được 2S/st đơn vị người × cỡ người (ở góc nghiêng). Biên độ nhỏ thì bước ngắn -> nhịp giữ đều.
  const B = typeof NV2_BUOC !== 'undefined' ? NV2_BUOC : { S: 30, st: 0.6 }, h = (typeof NV2_TUOI !== 'undefined' && NV2_TUOI[o.tuoi || 'tre'] || { h: 1 }).h;
  const chuKyPx = 2 * B.S / B.st * (o.s ?? s ?? 1) * h * Math.abs(Math.sin(o.gocDi ?? Math.PI / 2)) || 1;
  const vMax = Math.abs(x1 - x0) * vf, w = 2 * Math.PI * vMax / chuKyPx;        // rad / giây khi đi đều
  let tich = 0; const nb = 48; for (let k = 0; k < nb; k++) { const u = (k + 0.5) / nb * tt, v = u < ta ? u / ta : u > D - ta ? (D - u) / ta : 1, a = Math.max(0.05, v) ** 0.8; tich += v / a * tt / nb; }   // bước ngắn lại theo biên độ -> nhịp = tốc / (sải × biên độ)
  const phase = (o.phase0 ?? 0) + w * tich;
  const G = { thang: 0, '3q': 0.66, nghieng: Math.PI / 2, lung: Math.PI }, gd = o.gocDung ?? o.goc ?? '3q', gD = typeof gd === 'number' ? gd : G[gd], gi = o.goc ?? 'nghieng', gI = typeof gi === 'number' ? gi : G[gi];
  const q = o.quay ?? 0.45, sm = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (6 * k - 15) + 10); };
  const kq = t <= t0 ? sm(1 - (t0 - t) / q) : t >= t1 ? sm(1 - (t - t1) / q) : 1;    // xoay sang nghiêng trong q giây trước khi bước, quay lại sau khi dừng
  const goc = kq <= 0 ? gd : kq >= 1 && di ? gi : gD + (gI - gD) * kq;
  return { x, y, s, k: e, dang: di ? 'di' : 'dung', phase, diK: di ? diK : 0, flip: x1 < x0, goc };
}
// Đổi tay mượt: Object.assign(o, dnTay(t, 1.2, 'buong', 'chi'))  → từ giây 1,2 tay buông giơ lên chỉ trong 0,6 giây
function dnTay(t, t0, tu, den, dai = 0.6) { const k = Math.max(0, Math.min(1, (t - t0) / dai)); return k >= 1 ? { tay: den } : { tay: den, tayTu: tu, tayK: k }; }
// VÁI (thắp hương / chắp tay vái): Object.assign(o, dnVai(t, 3.0, { lan: 3, kieu: 'huong' }))  → từ giây 3: nâng tay lên trán, vái 3 lần, hạ tay
//   kieu 'huong' (cầm nén hương, nhớ truyền vat: VAT.nhang) | 'chap' (chắp tay). Dùng được khi đứng hoặc quỳ (dang: 'quy'). nhip = giây mỗi lần vái.
function dnVai(t, t0, o = {}) {
  const n = o.lan ?? 3, nhip = o.nhip ?? 1.7, len = o.len ?? 0.8, goc = o.kieu === 'huong' ? 'huong' : 'chapTay', tren = o.kieu === 'huong' ? 'huongTran' : 'chapTran', sau = (o.sau ?? 0.8);
  const u = t - t0, T1 = len + n * nhip, e5 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (6 * k - 15) + 10); };
  if (u <= 0) return { tay: goc }; if (u >= T1 + sau) return { tay: goc };
  if (u < len) return { tay: tren, tayTu: goc, tayK: u / len };
  if (u > T1) return { tay: goc, tayTu: tren, tayK: (u - T1) / sau };
  const k = ((u - len) / nhip) % 1, c = k < 0.45 ? e5(k / 0.45) : k < 0.6 ? 1 : 1 - e5((k - 0.6) / 0.4);   // cúi xuống êm — dừng một nhịp — ngẩng lên êm
  return { tay: tren, khom: (o.sau0 ?? 0) + (o.sau1 ?? 0.5) * c, cuiDau: 0.08 * c, lui: 14 * c };
}
// LẠY (quỳ, theo mẫu quyKhan/quyLay đã duyệt): Object.assign(o, dnLay(t, 4.0, { lan: 3 })) → từ giây 4 lạy 3 lạy (chắp tay → cúi trán sát sàn → ngẩng về chắp)
//   trước đó cho quỳ xuống: dnChuoi(t, [[0, 'dung'], [1, 'quyKhan', 1.4]])
function dnLay(t, t0, o = {}) { const n = o.lan ?? 3, nhip = o.nhip ?? 2.6, u = t - t0; if (u <= 0 || u >= n * nhip) return { dang: 'quyKhan' };
  const k = (u / nhip) % 1, e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  return { dang: 'quyLay', lay: k < 0.42 ? e5(k / 0.42) : k < 0.58 ? 1 : 1 - e5((k - 0.58) / 0.42) }; }
// GIẬT MÌNH (thấy ma): const g = dnGiatMinh(t, 2.0, { s }) → x + g.dx; Object.assign(o, g)
//   giật nảy người ra sau rất nhanh (0,15 s), tay vụt lên che miệng, mắt trợn; rồi còn run, mặt sợ. Muốn lùi xa thì nối dnDi sau đó. o.huong: -1 lùi sang trái, 1 lùi sang phải (mặc định -1)
function dnGiatMinh(t, t0, o = {}) { const u = t - t0, s = o.s ?? 1, h = o.huong ?? -1, e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  if (u <= 0) return { dx: 0 };
  const giat = u < 0.15 ? Math.sin(Math.PI / 2 * u / 0.15) : Math.max(0, 1 - e5((u - 0.15) / 0.9)), lui = e5((u - 0.1) / 0.9), run = u > 0.3 ? Math.max(0.35, 1 - (u - 0.3) / 3) : 0;
  return Object.assign({ dx: h * s * (8 * lui + 7 * giat),   /* nảy người ra sau tại chỗ, không trượt chân */ khom: -0.22 * giat + 0.08 * lui + 0.01 * run * Math.sin(t * 47), cuiDau: -0.12 * giat, lui: 0, mat: u < 1.2 ? 'kinhHai' : 'so', noi: u < 0.4 ? 0.7 : 0 }, dnTay(t, t0 + 0.02, 'buong', 'cheMieng', 0.16)); }
// RUN SỢ: Object.assign(o, dnRun(t)) → khom co người, hai tay ôm lấy mình, run bần bật nhẹ, đầu rụt, mắt sợ. muc 0..1 = mức run
function dnRun(t, o = {}) { const m = o.muc ?? 0.7, j = (a) => Math.sin(t * 53 + a) * 0.5 + Math.sin(t * 31 + a * 2) * 0.5;
  return { dx: 1.4 * m * j(0), khom: 0.14 + 0.025 * m * j(1), cuiDau: 0.12 + 0.03 * m * j(2), tay: 'omMinh', mat: 'so', noi: 0.08 * Math.max(0, j(3)) }; }
// NGÃ NGỒI vì sợ rồi lết lùi: const n = dnNgaLui(t, 2.0, { s }) → x + n.dx; Object.assign(o, n)  (sợ quá khuỵu xuống ngồi bệt, chống tay lết ra sau)
function dnNgaLui(t, t0, o = {}) { const u = t - t0, s = o.s ?? 1, h = o.huong ?? -1, e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  if (u <= 0) return { dx: 0 }; const nga = dnDoiDang(t, t0, 'dung', 'ngoiBet', 0.45), k = Math.max(0, u - 0.6), buoc = Math.min(o.lan ?? 3, k / 0.55), f = buoc % 1;
  const lui = (Math.floor(buoc) + e5(f / 0.6)) * 22 * s;   // mỗi lần chống tay lết: nhích nhanh rồi dừng
  return Object.assign(nga, { dx: h * (8 * s * e5(u / 0.45) + lui), mat: 'kinhHai', khom: u > 0.6 ? 0.05 * Math.sin(Math.PI * Math.min(1, f / 0.6)) : 0 }); }
// CÚI NHẶT ĐỒ: Object.assign(o, dnNhat(t, 2.0)) → ngồi xổm xuống, tay với xuống đất, cầm lên, đứng dậy (từ giây t0, ~2,4 s). Sau khi nhặt: o.vat là đồ cầm tay.
function dnNhat(t, t0, o = {}) { const u = t - t0; if (u <= 0) return { dang: 'dung' };
  const d = dnChuoi(t, [[t0, 'dung'], [t0, 'ngoiXom', 0.9], [t0 + 1.5, 'dung', 0.9]]); if (u < 0.5) return Object.assign(d, { tay: 'buong' });
  if (u < 1.5) return Object.assign(d, dnTay(t, t0 + 0.5, 'buong', 'nhat', 0.5)); return Object.assign(d, dnTay(t, t0 + 1.5, 'nhat', 'xach', 0.7), { coVat: true }); }
// NIỆM PHẬT: Object.assign(o, dnNiem(t)) → chắp tay trước ngực, đầu hơi cúi, mắt rũ, môi lẩm nhẩm, gật rất nhẹ theo nhịp niệm
function dnNiem(t, o = {}) { const nh = o.nhip ?? 1.4, k = (t / nh) % 1; return { tay: 'chapTay', cuiDau: 0.16 + 0.05 * Math.sin(2 * Math.PI * t / nh), noi: 0.04 + 0.09 * Math.max(0, Math.sin(2 * Math.PI * k * 2)) * (k < 0.7 ? 1 : 0), mat: o.mat ?? 'nham' }; }
// Đổi tư thế mượt: Object.assign(o, dnDoiDang(t, 2.0, 'dung', 'ngoiGhe'))  → từ giây 2 ngồi xuống ghế trong 1,1 giây (hông hạ dần, chúi người lấy đà, tay về đùi)
//   chuỗi: dnChuoi(t, [[0, 'dung'], [2, 'ngoiXom', 0.8], [2.8, 'ngoiBet', 0.9], [4, 'namNgua', 1.3]]) → đứng, ngồi xổm, ngồi bệt, ngả lưng nằm ngửa
//   (đứng <-> ngồi bệt / nằm: luôn đi qua ngoiXom như người thật; số thứ 3 = thời gian đổi)
function dnDoiDang(t, t0, tu, den, dai = 1.1) { const k = Math.max(0, Math.min(1, (t - t0) / dai)); return k >= 1 ? { dang: den } : k <= 0 ? { dang: tu } : { dang: den, dangTu: tu, dangK: k }; }
function dnChuoi(t, ds, dai = 1.1) { let r = { dang: ds[0][1] }; for (let j = 1; j < ds.length; j++) if (t >= ds[j][0]) r = dnDoiDang(t, ds[j][0], ds[j - 1][1], ds[j][1], ds[j][2] ?? dai); return r; }
// Quay đầu / quay người dần: goc: dnQuay(t, t0, 'lung', 'thang')  → số radian, bộ vẽ xoay dần
function dnQuay(t, t0, tu, den, dai = 0.8) { const G = { thang: 0, '3q': 0.66, nghieng: Math.PI / 2, lung: Math.PI }, a = typeof tu === 'number' ? tu : G[tu], b = typeof den === 'number' ? den : G[den];
  const k = Math.max(0, Math.min(1, (t - t0) / dai)), e = k * k * k * (k * (6 * k - 15) + 10); return a + (b - a) * e; }

// ---- ĐỘ SÁNG KÊNH: rợn mà KHÔNG u ám — nền sáng, người sáng (anh chốt lại 10/12/2026) ----
// Nền đêm / đèn dầu sáng lên, bớt xám, viền tối nhẹ. Một cảnh muốn tối hẳn (cảnh lặng trước cú hù) thì truyền { toi: 0.4 } vào kdSang hoặc sp.sang < 1.
(function () {
  const nang = { dem: ['#aebcd6', 0.8], denDau: ['#c4aa90', 0.78], denPin: ['#98a0bc', 0.68], denXe: ['#90a0c8', 0.64], nau: ['#c0a688', 0.58] };   // anh (2026-12-10): nền sáng hơn, bớt u ám
  for (const k in nang) if (KD_KHOA[k] && !KD_KHOA[k]._dn) { KD_KHOA[k].amb = mix(KD_KHOA[k].amb, nang[k][0], nang[k][1]); KD_KHOA[k]._dn = 1; }
  const TONG = { reu: '#2c3a30', oliu: '#3c3a1e', do: '#3e1a1a', xam: '#2a2c2e', lam: '#1e2a34' }, SANG = '#b4c2dc';
  const goc = kdSang; kdSang = function (khoa, ve, src = {}) {   // tông màu cảnh (tong) giữ sắc nhưng sáng lên như nền kênh; độ tối thêm (toi) giảm nửa; bớt xám
    const S = Object.assign({}, src, { xam: -0.22 }), G = KD_KHOA[khoa] || KD_KHOA.dem; if (S.toi) S.toi *= 0.5;   // xam âm = bật tông: màu đậm hơn bình thường
    if (!S.tong || !TONG[S.tong] || !G) return goc(khoa, ve, S);
    const a0 = G.amb; G.amb = mix(TONG[S.tong], SANG, 0.78); delete S.tong; try { return goc(khoa, ve, S); } finally { G.amb = a0; } };
  // NHÂN VẬT SÁNG TRONG NỀN TỐI (anh chốt 2026-12-10): nền u ám giữ nguyên, mỗi người có một quầng đèn phụ dịu bám theo → mặt, áo đọc rõ.
  // Tắt cho một cảnh: { nguoiSang: false } · chỉnh độ sáng: { nguoiSang: 0..1 } (mặc định 0.55).
  const goc2 = kdSang; kdSang = function (khoa, ve, src = {}) {
    const k = src.nguoiSang === false ? 0 : (typeof src.nguoiSang === 'number' ? src.nguoiSang : 0.3), G = KD_KHOA[khoa] || KD_KHOA.dem;   // 0.3: nhân vật giữ vẻ u ám, chỉ đủ đọc rõ mặt
    if (!k || !G || !G.lm) return goc2(khoa, ve, src);
    const ds = [], ve2 = () => { const g = nguoi; nguoi = function (t, x, y, s) { const m = ctx.getTransform(), p = m.transformPoint(new DOMPoint(x, y)); ds.push([p.x, p.y, s * Math.hypot(m.a, m.b)]); return g.apply(this, arguments); }; try { ve(); } finally { nguoi = g; } };
    const lm0 = G.lm; G.lm = function (S) { lm0(S); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y, sk] of ds) { pool(x, y - 170 * sk, 230 * sk, '#cdd4e2', k); pool(x, y - 260 * sk, 120 * sk, '#e4e8f0', k * 0.5); } ctx.restore(); };
    try { return goc2(khoa, ve2, src); } finally { G.lm = lm0; } };
  const toi = kdToi; kdToi = function (a = 0.7, col) { return toi(Math.min(a, 0.4) * 0.6, col); };
})();


// ---- làm mờ NHANH: ctx.filter blur() trên cả khung 1920×1080 tốn ~2 giây / khung khi dựng ngầm.
// Thay bằng thu nhỏ → phóng to (mờ gần như cũ, nhanh hàng chục lần). Chỉ áp cho lkBlit có blur (kdGoi 'mo', 'sauSong').
const _mnA = document.createElement('canvas'), _mnB = document.createElement('canvas');
lkBlit = function (b, o = {}) {
  const loc = ctx.filter && ctx.filter !== 'none' ? ctx.filter : '';   // bộ lọc màu đang dính trên ctx → áp lên ảnh NHỎ, không áp lên cả khung
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.a ?? 1; if (o.op) ctx.globalCompositeOperation = o.op;
  const r = Math.max(o.blur || 0, loc ? 2 : 0);
  if (r < 1.5) { ctx.drawImage(b, 0, 0); ctx.restore(); return; }
  const k = Math.max(1 / 24, Math.min(0.5, 1.6 / r)), W = Math.max(8, Math.round(b.width * k)), H = Math.max(8, Math.round(b.height * k));
  const W2 = Math.round((b.width + W) / 2 * 0.5) || W, H2 = Math.round((b.height + H) / 2 * 0.5) || H;   // thu 2 bước cho mịn
  if (_mnA.width !== W2 || _mnA.height !== H2) { _mnA.width = W2; _mnA.height = H2; }
  if (_mnB.width !== W || _mnB.height !== H) { _mnB.width = W; _mnB.height = H; }
  const a = _mnA.getContext('2d'), c = _mnB.getContext('2d');
  a.clearRect(0, 0, W2, H2); a.imageSmoothingQuality = 'low'; a.filter = loc || 'none'; a.drawImage(b, 0, 0, W2, H2); a.filter = 'none';
  c.clearRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; c.drawImage(_mnA, 0, 0, W, H);
  ctx.filter = 'none'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(_mnB, 0, 0, b.width, b.height); ctx.restore();
};

// BẾN ĐÒ CÓ BỜ (thay kdBen của bộ vẽ: bến cũ chỉ là ván + chân cọc cao, trông lơ lửng giữa nước — anh bắt lỗi 2026-12-10).
// (x, y) = giữa mặt ván; w = dài cầu ván (đơn vị trước khi nhân k). Một đầu bám vào BỜ ĐẤT (o.bo: 'phai' mặc định | 'trai'), đầu kia chìa ra sông.
// Cọc chỉ lộ một đoạn ngắn rồi cắm xuống nước (gợn quanh chân + bóng mờ dưới nước). o.sap: ván mục, hụt hai tấm, tấm cuối chúc xuống nước.
kdBen = function (x, y, w = 600, k = 1, o = {}) {
  const d = o.bo === 'trai' ? -1 : 1, sap = o.sap, N = 40;   // N: mặt nước nằm dưới mặt ván 40 đơn vị
  ctx.save(); ctx.translate(x, y); ctx.scale(k * d, k); ctx.lineJoin = 'round';
  // bờ đất: từ đầu cầu phía bờ chạy ra ngoài khung, mặt bờ cao ngang ván, mái đất dốc xuống nước
  const b0 = w / 2 - 20;
  ctx.fillStyle = '#1e1c18'; ctx.strokeStyle = '#0b0a08'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(b0, -6); ctx.quadraticCurveTo(b0 + 80, -50, b0 + 220, -62); ctx.lineTo(b0 + 2400, -70); ctx.lineTo(b0 + 2400, N + 12); ctx.lineTo(b0 - 40, N + 12); ctx.quadraticCurveTo(b0 - 30, N, b0 - 10, 18); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(b0 - 30, N + 6); ctx.quadraticCurveTo(b0 - 26, N - 6, b0 - 10, 18); ctx.lineTo(b0, -6); ctx.quadraticCurveTo(b0 + 80, -50, b0 + 220, -62); ctx.lineTo(b0 + 2400, -70); ctx.stroke();   // chỉ viền mép trên + mái bờ, chân bờ tan vào nước
  ctx.strokeStyle = 'rgba(120,110,90,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(b0 + 10 + i * 40, N + 20); ctx.lineTo(b0 + 60 + i * 70, -20 - i * 8); ctx.stroke(); }   // vệt đất mái bờ
  ctx.fillStyle = '#3a3a2e'; ctx.beginPath(); ctx.moveTo(b0, -6); ctx.quadraticCurveTo(b0 + 80, -50, b0 + 220, -62); ctx.lineTo(b0 + 2400, -70); ctx.lineTo(b0 + 2400, -56); ctx.lineTo(b0 + 210, -50); ctx.quadraticCurveTo(b0 + 80, -40, b0 + 4, 6); ctx.closePath(); ctx.fill();   // mép cỏ trên bờ
  ctx.strokeStyle = '#2f3a2c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const gx = b0 + 30 + i * 34 + (i % 3) * 7, gy = i < 6 ? -10 - i * 9 : -62 - Math.min(8, (i - 6) * 0.4), h = 18 + (i * 37 % 22); ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx - 4, gy - h * 0.6, gx - 8 + (i % 2) * 14, gy - h); ctx.stroke(); }   // cỏ lau
  if (o.tre !== false) { ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const tx = b0 + 300 + i * 26, cao = 420 + (i * 53 % 120), un = (i - 3) * 14;   // khóm tre trên bờ
    ctx.strokeStyle = '#1c2219'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(tx, -64); ctx.quadraticCurveTo(tx + un * 0.3, -64 - cao * 0.6, tx + un, -64 - cao); ctx.stroke();
    ctx.fillStyle = '#222b1f'; for (let j = 0; j < 6; j++) { const lx = tx + un * (0.5 + j * 0.09), ly = -64 - cao * (0.5 + j * 0.09); ctx.beginPath(); ctx.ellipse(lx + (j % 2 ? 22 : -22), ly, 30, 7, j % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill(); } } }
  ctx.strokeStyle = 'rgba(160,180,200,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(b0 - 30, N + 2, 60, 6, 0, Math.PI * 0.1, Math.PI * 0.95); ctx.stroke();   // nước vỗ chân bờ
  // cọc: từng cặp, lộ đoạn ngắn, cắm xuống nước
  const nC = Math.max(3, Math.round(w / 130));
  for (let i = 0; i < nC; i++) { const cx = -w / 2 + 24 + i * (w - 60) / (nC - 1), lech = sap && i === 0 ? 0.12 : 0;
    ctx.save(); ctx.translate(cx, 0); ctx.rotate(lech);
    ctx.fillStyle = 'rgba(10,12,14,0.35)'; ctx.fillRect(-8, N, 16, 46);   // bóng cọc dưới nước
    ctx.fillStyle = '#3a2a1a'; ctx.strokeStyle = '#120c06'; ctx.lineWidth = 3; ctx.fillRect(-9, -10, 18, N + 10); ctx.strokeRect(-9, -10, 18, N + 10);
    ctx.restore();
    ctx.strokeStyle = 'rgba(170,190,210,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, N, 22, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
  // mặt ván: liền một dải từ bờ ra; bến mục thì hụt hai tấm và tấm ngoài cùng chúc xuống nước
  const nV = Math.max(5, Math.round(w / 60)), vw = w / nV;
  for (let i = 0; i < nV; i++) { if (sap && (i === 2 || i === 4)) continue;
    const vx = -w / 2 + i * vw, chuc = sap && i === 0;
    ctx.save(); if (chuc) { ctx.translate(vx + vw, -4); ctx.rotate(-0.32); ctx.translate(-(vx + vw), 4); }
    ctx.fillStyle = i % 2 ? '#4a3622' : '#523c26'; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 3; ctx.fillRect(vx + 1, -24, vw - 3, 20); ctx.strokeRect(vx + 1, -24, vw - 3, 20);
    ctx.restore(); }
  ctx.fillStyle = '#2a1e12'; ctx.fillRect(-w / 2, -4, w, 6);   // xà đỡ dưới ván
  // cọc buộc đò ở đầu ngoài
  ctx.fillStyle = '#33261a'; ctx.strokeStyle = '#120c06'; ctx.lineWidth = 3; ctx.fillRect(-w / 2 + 6, -70, 16, 70 + N); ctx.strokeRect(-w / 2 + 6, -70, 16, 70 + N);
  ctx.strokeStyle = 'rgba(170,190,210,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-w / 2 + 14, N, 26, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
};

// ===== ĐỘNG TÁC MỚI (anh duyệt 2026-12-12): gật, lắc, ho, bóp chân, lau sàn, đút cháo, đóng cửa — bảng tra ở luat/DONG-TAC.md; dáng tay ở nguoi-kenh.js =====
(function () {
  const e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  const kh0 = (o) => o.khom0 ?? (o.gia ? 0.1 : 0);   // độ khom nền: người già bộ vẽ tự khom 0,1 → truyền { gia: true } để động tác không làm thẳng lưng cụ
  // ---- HÀM ĐỘNG TÁC (giống kiểu dnVai / dnLay: trả về các khoá để Object.assign vào o) ----
  // GẬT ĐẦU: Object.assign(o, dnGat(t, t0, { lan: 2 })) — cúi đầu xuống rồi ngẩng, lan lần, mỗi lần nhip giây. Dùng mọi góc, mọi dáng (đứng / ngồi).
  window.dnGat = function (t, t0, o = {}) { const n = o.lan ?? 2, nh = o.nhip ?? 0.7, a = o.sau ?? 0.26, u = t - t0;
    if (u <= 0 || u >= n * nh) return { cuiDau: o.cuiDau0 ?? 0 };
    const k = (u / nh) % 1; return { cuiDau: (o.cuiDau0 ?? 0) + a * (k < 0.4 ? e5(k / 0.4) : 1 - e5((k - 0.4) / 0.6)) }; };
  // LẮC ĐẦU: Object.assign(o, dnLac(t, t0, { lan: 3 })) — quay đầu sang trái phải (không quay thân), mắt theo, vào/ra êm.
  //   Góc dùng được: thẳng, 3/4 (nghiêng / sau lưng bộ vẽ không quay đầu riêng → không dùng).
  window.dnLac = function (t, t0, o = {}) { const n = o.lan ?? 3, nh = o.nhip ?? 0.55, a = o.sau ?? 0.24, u = t - t0, T = n * nh;   // 0,36: ở 3/4 (q 0,42) đầu không quay qua mặt chính diện → không lật gương, mặt không trượt
    if (u <= 0 || u >= T) return {};
    const env = e5(u / 0.18) * e5((T - u) / 0.18), v = Math.sin(2 * Math.PI * u / nh) * env;
    return { _quayDau: a * v, nhin: [0.5 * v, 0.1], cuiDau: (o.cuiDau0 ?? 0.04) + 0.02 * Math.abs(v), mat: o.mat }; };
  // HO (sù sụ): Object.assign(o, dnHo(t, t0, { lan: 4 })) — đứng / ngồi: tay PHẢI bịt miệng (cheMieng đã chốt), người gập theo từng cơn, mắt nhắm;
  //   nằm (dang 'nam' / 'namNgua'): không có tay, đầu và ngực giật theo cơn. Xong cơn tay hạ về buông.
  window.dnHo = function (t, t0, o = {}) { const n = o.lan ?? 4, nh = o.nhip ?? 0.42, len = 0.45, u = t - t0, T = len + n * nh + 0.25, nam = o.nam;
    const HM = 'cheMieng';   // dáng bịt miệng đã chốt (tay PHẢI, bộ vẽ đặt đúng miệng ở mọi góc)
    if (u <= 0 || u >= T + 0.5) return nam ? { khom: o.khom0 ?? 0 } : { tay: 'buong', khom: kh0(o) };
    const k = u < len ? -1 : ((u - len) / nh) % 1, con = u >= len && u < len + n * nh ? (k < 0.18 ? e5(k / 0.18) : 1 - e5((k - 0.18) / 0.55)) : 0;
    const r = { cuiDau: 0.08 + 0.2 * con, khom: kh0(o) + 0.2 * con, noi: 0.15 + 0.7 * con, mat: u < len ? (o.mat ?? 'buon') : 'nham', nghieng: 0.03 * con };
    if (nam) return { khom: o.khom0 ?? 0, cuiDau: -0.05 + 0.16 * con, noi: r.noi, mat: r.mat, nghieng: 0.05 * con };   // nằm: khom 0 (khom già 0,1 làm ngực nhô khỏi giường)
    if (u < len) return Object.assign(r, dnTay(t, t0, 'buong', HM, len));
    if (u > T) return Object.assign(r, dnTay(t, t0 + T, HM, 'buong', 0.5));
    return Object.assign(r, { tay: HM }); };
  // CHỐNG NẠNH: Object.assign(o, dnTay(t, t0, 'buong', 'chongNanh')) — dùng dnTay đã chốt, chỉ thêm dáng tay. Đứng; mọi góc.
  // BÓP CHÂN (ngồi ghế cạnh chân giường, mặt hướng về chân người nằm): Object.assign(o, { dang: 'ngoiGhe' }, dnBop(t, t0))
  window.dnBop = function (t, t0, o = {}) { const nh = o.nhip ?? 0.9, vao = 0.6, u = t - t0, kh = o.khom ?? 0.45, b = kh0(o);
    if (u <= 0) return { dang: 'ngoiGhe', khom: b };
    if (u < vao) return Object.assign({ dang: 'ngoiGhe', khom: b + (kh - b) * e5(u / vao) }, dnTay(t, t0, 'dauGoi', 'bopA', vao));
    const k = ((u - vao) / nh) % 1, c = 0.5 - 0.5 * Math.cos(2 * Math.PI * k);
    if (o.het != null && u > o.het) return Object.assign({ dang: 'ngoiGhe', khom: kh + (b - kh) * e5((u - o.het) / vao) }, dnTay(t, t0 + o.het, 'bopA', 'dauGoi', vao));
    return { dang: 'ngoiGhe', khom: kh + 0.02 * Math.sin(2 * Math.PI * k), tay: 'bopB', tayTu: 'bopA', tayK: c }; };
  // LAU SÀN (quỳ ngồi lên gót, cúi người chà giẻ): Object.assign(o, { vatTrai: VAT.gie }, dnLau(t, t0, { het }))
  //   vào: đứng → quỳ hạ từng gối (quyKhan, đã chốt) → ngồi lên gót (quy) → cúi người, tay giẻ xuống sàn; o.het = giây bắt đầu đứng dậy (tuỳ chọn).
  window.dnLau = function (t, t0, o = {}) { const nh = o.nhip ?? 1.1, u = t - t0, b = kh0(o), K = o.khom ?? 0.78, V = 2.2, CD = o.cuiDau ?? 0.34;
    if (u <= 0) return { dang: 'dung', khom: b };
    const het = o.het, ch = [[t0, 'dung'], [t0, 'quyKhan', 1.6], [t0 + 1.6, 'quy', 0.6]];
    if (het != null && u > het) { ch.push([t0 + het + 0.6, 'quyKhan', 0.6], [t0 + het + 1.2, 'dung', 1.4]); const v = u - het, d = dnChuoi(t, ch);
      return Object.assign(d, { khom: b + (K - b) * (1 - e5(v / 0.6)), cuiDau: CD * (1 - e5(v / 0.6)) }, v < 0.6 ? dnTay(t, t0 + het, 'lauA', 'dauGoi', 0.5) : {}); }
    const d = dnChuoi(t, ch);
    if (u < V) return Object.assign(d, { khom: b + (K - b) * e5((u - 1.6) / 0.6), cuiDau: CD * e5((u - 1.6) / 0.6) }, u > 1.7 ? dnTay(t, t0 + 1.7, 'dauGoi', 'lauA', 0.5) : {});
    const k = ((u - V) / nh) % 1, c = 0.5 - 0.5 * Math.cos(2 * Math.PI * k);
    return Object.assign(d, { khom: K + 0.05 * Math.sin(2 * Math.PI * k), cuiDau: CD, tay: 'lauB', tayTu: 'lauA', tayK: c, nhin: [0.25 * (c - 0.5), 0.6] }); };
  // ĐÚT CHÁO (ngồi ghế đầu giường, mặt hướng về người nằm): Object.assign(o, { dang: 'ngoiGhe', vat: VAT.batChao, vatTrai: VAT.thia }, dnDut(t, t0, { lan: 2 }))
  //   mỗi lần: múc ở bát (0,5 s) → đưa thìa tới miệng (0,8 s) → giữ (0,5 s) → rút về (0,7 s). Người nằm: hé miệng lúc thìa tới (dnDutNhan).
  const DUT = [0.5, 0.8, 0.5, 0.7];
  window.dnDut = function (t, t0, o = {}) { const n = o.lan ?? 2, nh = DUT.reduce((a, b) => a + b), u = t - t0, kh = o.khom ?? 0.22, b0 = Math.max(0.06, kh0(o));
    if (u <= 0 || u >= n * nh) return { tay: 'dutBat', khom: b0 };
    const p = u % nh; let k, c;
    if (p < DUT[0]) { k = 0; c = 0; } else if (p < DUT[0] + DUT[1]) { k = e5((p - DUT[0]) / DUT[1]); c = k; } else if (p < DUT[0] + DUT[1] + DUT[2]) { k = 1; c = 1; } else { k = 1 - e5((p - DUT[0] - DUT[1] - DUT[2]) / DUT[3]); c = k; }
    const muc = p < DUT[0] ? Math.sin(Math.PI * p / DUT[0]) : 0;   // múc: đầu thìa nhúng xuống bát
    return { tay: 'dutMieng', tayTu: 'dutBat', tayK: k, khom: b0 + (kh - b0) * c, cuiDau: 0.1 * muc + 0.04 * c, nhin: [0.4 * c, 0.3 - 0.2 * c] }; };
  window.dnDutNhan = function (t, t0, o = {}) { const n = o.lan ?? 2, nh = DUT.reduce((a, b) => a + b), u = t - t0; if (u <= 0 || u >= n * nh) return { noi: 0 };
    const p = u % nh, a = DUT[0] + DUT[1] * 0.6, b = DUT[0] + DUT[1] + DUT[2] + 0.15, m = p < a ? 0 : p < a + 0.25 ? e5((p - a) / 0.25) : p < b ? 1 : 1 - e5((p - b) / 0.3);
    return { noi: 0.45 * m, cuiDau: -0.04 * m }; };
  // ĐÓNG CỬA — người đứng phía bản lề, mặt hướng vào khung cửa: vươn nắm mép cánh (0,55 s) → đẩy (0,5 s) → buông, cánh tự khép (0,35 s, nảy nhẹ) → tay về.
  //   Gọi gọn: veDongCua(t, t0, x, SAN, s, o, { tay: 'phai' | 'trai', h: 320 * s / 0.95 }) — vẽ khung tối + cánh + người; cửa tự đặt theo bàn tay.
  //   Chỉ lấy dáng: Object.assign(o, dnDongCua(t, t0, { tay })) → thêm giu (tay đang dính mép), tha (0..1 cánh tự khép sau khi buông).
  const CUA = [0.55, 0.5, 0.35, 0.15];
  window.dnDongCua = function (t, t0, o = {}) { const P = o.tay === 'trai' ? 'T' : 'P', u = t - t0, V = 'cuaVuon' + P, D = 'cuaDay' + P, r = CUA[0] + CUA[1];
    if (u <= 0) return { tay: 'buong', giu: false, tha: 0, pha: 0 };
    if (u < CUA[0]) return Object.assign({ giu: u > CUA[0] - 0.08, tha: 0, pha: 0 }, dnTay(t, t0, 'buong', V, CUA[0]));
    if (u < r) return { tay: D, tayTu: V, tayK: e5((u - CUA[0]) / CUA[1]), giu: true, tha: 0, pha: 1, khom: 0.05 * e5((u - CUA[0]) / CUA[1]) };
    const v = u - r, tha = v < CUA[2] ? (v / CUA[2]) ** 2 : 1, nay = v >= CUA[2] && v < CUA[2] + CUA[3] ? Math.sin(Math.PI * (v - CUA[2]) / CUA[3]) : 0;
    return Object.assign({ giu: false, tha, nay, pha: 2, khom: 0.05 * (1 - e5(Math.min(1, v / 0.6))) }, dnTay(t, t0 + r, D, 'buong', 0.6)); };
  window.veDongCua = function (t, t0, x, y, s, o, c = {}) { const d = dnDongCua(t, t0, c), dr = o.flip ? -1 : 1, P = c.tay === 'trai' ? 'trai' : 'phai', V = 'cuaVuon' + (P === 'trai' ? 'T' : 'P'), D = 'cuaDay' + (P === 'trai' ? 'T' : 'P');
    const ho = Object.assign({}, o, d), tay = (k) => dnViTriTay(t, x, y, s, Object.assign({}, o, { tay: k }))[P];
    const hV = tay(V), hD = tay(D), w = c.w ?? 136 * s, h = c.h ?? 320 * s / 0.95, mo = 16 * s, x0 = hV[0] - dr * mo, xd = x0 + dr * w;
    let xm; if (d.pha === 0 && !d.giu) xm = x0 + dr * mo; else if (d.giu) xm = d.pha === 0 ? hV[0] : dnViTriTay(t, x, y, s, ho)[P][0]; else xm = hD[0] + (xd - hD[0]) * d.tha - dr * 4 * s * (d.nay || 0);
    if (c.khung !== false) { ctx.save(); ctx.fillStyle = c.toi || '#121418'; ctx.fillRect(Math.min(x0, xd), y - h, w, h); ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 8 * s; ctx.strokeRect(Math.min(x0, xd), y - h, w, h); ctx.restore(); }
    veCanhCua(x0, y, w, h, xm, { benLe: dr > 0 ? 'trai' : 'phai', mau: c.mau });
    nguoi(t, x, y, s, ho); return d; };
  // VỊ TRÍ BÀN TAY (toạ độ màn hình) của một người ở thời điểm t — vẽ thử vào vùng cắt rỗng để đo, không hiện gì.
  //   const p = dnViTriTay(t, x, y, s, o) → { phai: [x, y], trai: [x, y] } (phải/trái của nhân vật)
  //   Đo bằng chính chỗ bộ vẽ đặt đồ cầm (vatTrai = tay phải, vat = tay trái), không vá hàm nào của bộ vẽ.
  window.dnViTriTay = function (t, x, y, s, o) { const d = {}, ghi = (k) => (px, py) => { const p = ctx.getTransform().transformPoint(new DOMPoint(px, py - 8)); d[k] = [p.x, p.y]; };
    ctx.save(); ctx.beginPath(); ctx.rect(-9, -9, 1, 1); ctx.clip(); try { nguoi(t, x, y, s, Object.assign({}, o, { vatTrai: ghi('phai'), vat: ghi('trai') })); } finally { ctx.restore(); }
    const m = ctx.getTransform().inverse(), f = (p) => { if (!p) return null; const q = m.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
    return { phai: f(d.phai), trai: f(d.trai) }; };
  // CÁNH CỬA gỗ trong khung cửa (khung vẽ ở cảnh). (x0, y0) = góc dưới bên bản lề, w, h; bản lề bên phải (benLe: 'phai') hoặc trái;
  //   xMep = hoành độ mép cánh (theo bàn tay) — cánh mở về phía máy: mép càng gần bản lề, cánh càng ra trước (đáy thấp xuống).
  window.veCanhCua = function (x0, y0, w, h, xMep, o = {}) { const dr = o.benLe === 'trai' ? 1 : -1, xd = x0 + dr * w, k = Math.max(0, Math.min(1, (xMep - x0) / (xd - x0))), ra = (1 - k) * (o.sau ?? 0.16) * h;
    ctx.save(); ctx.lineJoin = 'round'; const mau = o.mau || '#5a4128';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 - h); ctx.lineTo(xMep, y0 - h + ra * 0.35); ctx.lineTo(xMep, y0 + ra); ctx.closePath();
    ctx.fillStyle = mau; ctx.fill(); ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,14,8,0.55)'; ctx.lineWidth = 2; for (const f of [0.33, 0.66]) { const xx = x0 + (xMep - x0) * f; ctx.beginPath(); ctx.moveTo(xx, y0 - h + ra * 0.35 * f); ctx.lineTo(xx, y0 + ra * f); ctx.stroke(); }
    ctx.restore(); };
})();
