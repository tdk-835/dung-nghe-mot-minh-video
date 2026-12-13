"use strict";
// NHÂN VẬT 2D CỦA KÊNH — dáng người thật (không đầu tròn), phẳng, nét mảnh đều, bóng cứng 2 tông, da tái, viền sáng lạnh ở tóc.
// nguoi(t, x, y, s, o) — (x, y) = giữa 2 bàn chân. s = 1 → người lớn cao 330 px · 1,8–2,4 toàn thân vừa khung · cận: s 5–8 (chân tràn khung)
// Dùng qua dàn diễn viên: nguoi(t, x, y, s, vai('THANH_NIEN_NU', { mat: 'so', goc: 'thang' }))  — xem API.md "Dàn diễn viên".
// o.goc 'thang' | '3q' | 'nghieng' | 'lung' (góc mặc định là 3/4; chọn góc theo bảng "Góc nhân vật" trong luat/MAY-QUAY.md) · o.mat binh|so|kinhHai|buon|nghi|gian|cuoi|nham · o.noi 0..1 · o.nhin [-1..1, -1..1]
// o.tay buong|chapTay|om|cheMieng|cheMat|chi|gio|cam|cheo (+o.sao)|tui|lacChuong · o.dang dung|di (+phase)|quy · o.bong trai|phai|tren|duoi · o.flip
// o.vat(x, y) vật ở tay phải màn hình · o.vatTrai(x, y) vật ở tay trái · o.nghieng rad (nghiêng đầu)

const NV2 = { vien: '#1b1519', toi: 'rgba(14,10,24,0.38)', rim: 'rgba(178,202,236,0.85)', quang: 'rgba(80,58,74,0.45)' };
const NV2_DA = { sang: '#D0C6B8', tai: '#C9BDAD', vang: '#C9BDAD', ngam: '#C1B3A2', gia: '#C1B3A2' };   /* 2026-12-12 anh duyệt: da người SỐNG hơi ấm (be xám); xám xanh lạnh (#A9B3B7…) chỉ cho MA qua daMau. Cũ: tai #B2BDC2, ngam #A3B0B6, sang #B7BBBE */
const NV2_DA_CU = { sang: '#B7BBBE', tai: '#B2BDC2', vang: '#B2BDC2', ngam: '#A3B0B6', gia: '#A3B0B6' };   /* da cũ (lạnh) — để làm da MA nếu cần; bảng màu kênh (luat/BANG-MAU.json): da_goc + da_dao_dong; tên cũ giữ để mã cũ không vỡ */
const NV2_TUOI = {   // h: chiều cao · dau: phóng to đầu (trẻ con đầu to) · vai, eo: bề ngang
  be: { h: 0.56, dau: 1.5, vai: 0.8, eo: 0.92 }, thieu: { h: 0.86, dau: 1.18, vai: 0.9, eo: 0.94 },
  tre: { h: 1.0, dau: 1.1, vai: 1, eo: 1 }, trung: { h: 0.99, dau: 1.1, vai: 1.03, eo: 1.14 }, gia: { h: 0.93, dau: 1.08, vai: 0.97, eo: 1.08 },
};
const _L2 = (b) => ({ trai: [-1, -0.3], phai: [1, -0.3], tren: [0.15, -1], duoi: [0.1, 1] })[b] || [0.6, -0.55];
function _toi2(hex, k) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; }
function _liem2(p, L, d) { const n = Math.hypot(L[0], L[1]), q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p, new DOMMatrix().translate(L[0] / n * d, L[1] / n * d)); return q; }
// tô: màu nền + bóng ôm khối phía khuất đèn + (rim) vệt sáng lạnh mảnh + nét viền
function _to2(p, mau, L, o = {}) {
  ctx.fillStyle = mau; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = o.toi || NV2.toi; ctx.fill(_liem2(p, L, o.sau ?? 5), 'evenodd');
  if (o.van) o.van();
  if (o.rim) { ctx.fillStyle = NV2.rim; ctx.fill(_liem2(p, [-L[0], -L[1]], 1.6), 'evenodd'); }
  ctx.restore();
  ctx.lineWidth = o.lw || 1.45; ctx.strokeStyle = NV2.vien; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p);
}
// ống chi (tay áo, ống quần, cẳng tay): qua các điểm P với nửa bề rộng W, 2 đầu tròn
function _chi2(P, W) {
  const n = P.length, A = [], B = [];
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    A.push([P[i][0] + nx * W[i], P[i][1] + ny * W[i]]); B.push([P[i][0] - nx * W[i], P[i][1] - ny * W[i]]); }
  const p = new Path2D(); p.moveTo(...A[0]);
  for (let i = 1; i < n; i++) { if (i < n - 1) p.quadraticCurveTo(A[i][0], A[i][1], (A[i][0] + A[i + 1][0]) / 2, (A[i][1] + A[i + 1][1]) / 2); else p.lineTo(...A[i]); }
  const e = P[n - 1], aE = Math.atan2(A[n - 1][1] - e[1], A[n - 1][0] - e[0]); p.arc(e[0], e[1], W[n - 1], aE, aE + Math.PI, true);
  for (let i = n - 2; i >= 0; i--) { if (i > 0) p.quadraticCurveTo(B[i][0], B[i][1], (B[i][0] + B[i - 1][0]) / 2, (B[i][1] + B[i - 1][1]) / 2); else p.lineTo(...B[0]); }
  const s = P[0], aS = Math.atan2(B[0][1] - s[1], B[0][0] - s[0]); p.arc(s[0], s[1], W[0], aS, aS + Math.PI, true); p.closePath(); return p;
}
function _ik2(sx, sy, tx, ty, L1, L2, ra) {   // khớp khuỷu: ra = hướng khuỷu bẻ ra (dấu x)
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const dm = L1 + L2 - 0.3;
  if (d > dm) { tx = sx + dx / d * dm; ty = sy + dy / d * dm; dx = tx - sx; dy = ty - sy; d = dm; }
  d = Math.max(d, Math.abs(L1 - L2) + 1); const a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const e1 = [sx + L1 * Math.cos(a + b), sy + L1 * Math.sin(a + b)], e2 = [sx + L1 * Math.cos(a - b), sy + L1 * Math.sin(a - b)];
  return [(e1[0] - sx) * ra > (e2[0] - sx) * ra ? e1 : e2, [tx, ty]];
}
function _ik3(S, T, L1, L2, pole) {   // IK 3D: khuỷu nằm trong mặt phẳng (vai, cổ tay, hướng pole) → chiếu ra 2D đúng mọi góc nhìn
  let d = T.map((v, j) => v - S[j]), n = Math.hypot(...d); const dm = L1 + L2 - 0.3, dn = Math.abs(L1 - L2) + 2;
  if (n < 1e-6) { d = [0, 1, 0]; n = 1; }
  const u = d.map(v => v / n), nn = Math.max(dn, Math.min(dm, n)), W = S.map((v, j) => v + u[j] * nn);
  const a = (L1 * L1 - L2 * L2 + nn * nn) / (2 * nn), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2]; let pp = pole.map((v, j) => v - pd * u[j]), pm = Math.hypot(...pp);
  if (pm < 1e-4) { pp = [0, 0, -1]; pm = 1; }
  return [S.map((v, j) => v + u[j] * a + pp[j] / pm * h), W];
}
const _net = (w = 1.2, c = NV2.vien) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; };

// ---------------------------------------------------------------- TƯ THẾ (khung 3D: x ngang người · y đứng, âm = lên · z ra trước mặt)
// mỗi tư thế: hy = độ cao hông · lean = gập thân ra trước (rad) · tay = dáng tay mặc định · chan(i, sx, hx, ph) → { goi, co } (3D)
// CHU KỲ BƯỚC: bàn chân đi theo quỹ đạo (chạm gót → tì cả bàn → nhón gót → nhấc, đung đưa ra trước), gối tính bằng IK 3D (gối luôn hướng trước)
function _buocChan(u, c) {   // u: 0..1, u=0 lúc gót vừa chạm đất phía trước → { z, h (độ nhấc cổ chân), p (mũi chân chúc xuống, rad) }
  const { st, S, nhac } = c, A = c.A ?? 1;
  if (u < st) { const k = u / st, gotNhac = Math.max(0, (k - 0.62) / 0.38);   // trụ: chân lùi đều dưới thân
    return { z: S - 2 * S * k, h: A * 7 * gotNhac * gotNhac, p: A * (k < 0.12 ? -0.28 * (1 - k / 0.12) : 0.75 * gotNhac * gotNhac) }; }
  // đung đưa: đường cong Hermite nối liền vận tốc với pha trụ (không khựng lúc nhấc/đặt chân), độ cao về 0 êm
  const k = (u - st) / (1 - st), m = -2 * S / st * (1 - st), k2 = k * k, k3 = k2 * k;
  const z = (2 * k3 - 3 * k2 + 1) * -S + (k3 - 2 * k2 + k) * m + (-2 * k3 + 3 * k2) * S + (k3 - k2) * m;
  const pEnd = -0.28, p = 0.75 + (pEnd - 0.75) * (0.5 - 0.5 * Math.cos(Math.PI * k));
  return { z, h: A * 7 * (1 - k) * (1 - k) * (1 - k) + nhac * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.8)), 1.3), p: A * p };
}
function _chanBuoc(i, hx, ph, hy, c) {
  const u = (((ph + i * Math.PI) / (2 * Math.PI)) % 1 + 1) % 1, b = _buocChan(u, c);
  const co = [hx * 0.92, -10 - b.h, b.z], ban = [hx * 0.9, Math.min(-5, co[1] + 4 + 17 * Math.sin(b.p)), b.z + 17 * Math.cos(b.p)];
  const [goi] = _ik3([hx, hy, 0], co, 76, 74, [0, -0.15, 1]);
  return { goi, co, ban };
}
const NV2_BUOC = { S: 30, st: 0.6, nhac: 9 };   // nửa sải bước (đơn vị người), phần chu kỳ chân trụ, độ nhấc chân — dnDi dùng để khớp tốc đi với bước (chân không trượt)
const NV2_DANG = {
  dung:      { hy: -160, chan: (i, sx, hx) => ({ goi: [hx * 1.02, -84, 0], co: [hx * 0.9, -10, 0] }) },
  di:        { hy: (ph, A = 1) => -160 + A * (4 + 2.6 * Math.cos(2 * ph)), lean: 0.06, tay: 'diTay', chan: (i, sx, hx, ph, A = 1) => _chanBuoc(i, hx, ph, -160 + A * (4 + 2.6 * Math.cos(2 * ph)), { st: 0.6, S: NV2_BUOC.S * A, nhac: NV2_BUOC.nhac * A, A }) },
  chay:      { hy: (ph) => -150 + 3.5 * Math.cos(2 * ph + 0.6), lean: 0.2, tay: 'chay', chan: (i, sx, hx, ph) => _chanBuoc(i, hx, ph, -150 + 3.5 * Math.cos(2 * ph + 0.6), { st: 0.4, S: 33, nhac: 42 }) },
  ngoiGhe:   { hy: -98, tay: 'dauGoi', chan: (i, sx, hx) => ({ goi: [hx * 1.15, -93, 70], co: [hx * 1.05, -10, 66] }) },   // gối thấp hơn hông một chút, cẳng chân thẳng đứng (anh chê đùi gác ngang như tấm ván)
  ngoiBet:   { hy: -20, tay: 'chongTay', chan: (i, sx, hx) => ({ goi: [hx * 1.35, -28, 66], co: [hx * 1.5, -10, 128] }) },
  ngoiXom:   { hy: -27, lean: 0.3, coCui: 0.3, tay: 'omGoi', chan: (i, sx, hx) => ({ goi: [hx * 0.85, -100, 52], co: [hx * 0.85, -10, 58] }) },
  // QUỲ — đùi dài 76, cẳng 74, gối chạm sàn (y≈-10). Mu bàn chân úp xuống sàn, ngón chĩa ra SAU.
  quy:       { hy: -42, khom: 0.06, tay: 'dauGoi', chan: (i, sx, hx) => ({ goi: [hx * 1.12, -10, 68], co: [hx * 0.9, -11, 0], ban: [hx * 0.7, -6, -17] }) },      // quỳ ngồi lên gót
  quyThang:  { hy: -84, chan: (i, sx, hx) => ({ goi: [hx * 1.05, -10, 8], co: [hx + sx * 15, -11, -60], ban: [hx + sx * 21, -6, -75] }) },   // cẳng chân xoè ra sau: nhìn thẳng thấy bàn chân ló hai bên → ra dáng quỳ                                   // quỳ thẳng lưng
  vaiDung:   { hy: -158, hz: -16, lean: 0.55, coCui: 0.3, tay: 'chapVai', chan: (i, sx, hx) => ({ goi: [hx * 1.02, -84, -8], co: [hx * 0.9, -10, 0] }) },   // hông lùi ra sau giữ thăng bằng   // vái: đứng, chắp tay trước ngực, cúi từ hông
  quyLayCu:  { hy: -56, lean: 1.42, coCui: 0.85, tay: 'lay', chan: (i, sx, hx) => ({ goi: [hx * 1.12, -10, 66], co: [hx * 0.9, -11, -4], ban: [hx * 0.7, -6, -21] }) }, // lạy: trán sát sàn, 2 tay úp sàn
  quyMotGoi: { hy: -80, tay: 'motGoi', chan: (i, sx, hx) => i === 0 ? { goi: [hx, -10, -6], co: [hx, -11, -78], ban: [hx, -6, -95] }                     // gối trái chạm sàn
                                                       : { goi: [hx * 1.1 + 8, -85, 70], co: [hx * 1.1 + 6, -10, 76], ban: [hx * 1.1 + 8, -6, 94] } },               // chân phải đặt bàn ra trước
  namNgua:   { hy: -17, lean: -1.47, tay: 'datBung', chan: (i, sx, hx) => ({ goi: [hx * 1.05, -16, 76], co: [hx * 0.95, -15, 150], ban: [hx * 0.9, -32, 156] }) },   // nằm ngửa trên sàn, lưng xuống đất (vào/ra bằng dnDoiDang từ ngoiBet)
  ngoiThien: { hy: -24, tay: 'thien', chan: (i, sx, hx) => ({ goi: [hx * 2.6, -14, 38], co: [-hx * 0.9, -12, 48 + i * 4], ban: [-hx * 1.9, -12, 44 + i * 4] }) },
};
const NV2_NGOI = ['namNgua', 'ngoiGhe', 'ngoiBet', 'ngoiXom', 'quy', 'quyThang', 'quyLay', 'quyKhan', 'quyMotGoi', 'ngoiThien'];
// dáng tay: điểm cổ tay đích (3D). neo = toạ độ theo nền (không nghiêng theo thân)
const NV2_TAY = {
  buong:     (i, sx, K) => { const b = K.buong || [0, 0, 0]; return [sx * (K.sw + 4 + b[0]), K.yVai + 98 + b[1], 3 + b[2] + (i ? 2 : 0)]; },   // tay buông: K.buong lệch riêng từng vai (tuổi + mặt), 2 tay không đối xứng tuyệt đối
  chapTay:   (i, sx, K) => [sx * 3, K.yNguc + 8, 30],
  chapVai:   (i, sx, K) => [sx * 3, K.yNguc + 24, 50],   // vái: tay chắp thấp hơn để đầu cúi không đè lên tay
  om:        (i, sx, K) => [-sx * (K.sw - 8), K.yNguc + 16 + i * 6, 16],
  cheMieng:  (i, sx, K) => i === 0 ? [-2, K.yMieng + 11, 26] : [sx * (K.sw + 4), K.yVai + 98, 3],
  cheMat:    (i, sx, K) => [sx * 8, K.yMat + 12, 26],
  chi:       (i, sx, K) => i === 1 ? [sx * (K.sw + 26), K.yVai + 16, 72] :   /* khuỷu gập nhẹ, không thẳng đơ như gậy (anh chê tay ông Lực, 2026-12-11) */ [sx * (K.sw + 4), K.yVai + 98, 3],
  gio:       (i, sx, K) => [sx * (K.sw + 14), K.yVai - 44, 28],
  vuon:      (i, sx, K) => [sx * 12, K.yVai + 8, 98],
  cam:       (i, sx, K) => i === (K.camI ?? 1) ? [sx * 10, K.yVai + 80, 36] :   /* cầm 1 tay: khuỷu gập vuông sát sườn, cẳng tay nằm ngang ra trước để luôn thấy cẳng tay, không cụt / rời (anh bắt 2026-12-11) */ [sx * (K.sw + 4), K.yVai + 98, 3],
  cheo:      (i, sx, K) => { const f = K.xa ?? 1; return sx === f ? [f * (K.sw + 6), K.yHong + 4, 36] : [f * K.sw * 0.3, K.yNguc - 18, 62]; },   // chèo đò (đã chốt): tay PHẢI luôn ở trên vắt chéo ngực, tay TRÁI luôn ở dưới ngang hông bị sào che; quay hướng nào cũng không đổi tay   // chèo đò: tay PHẢI ở trên vắt chéo qua ngực, tay TRÁI ở dưới ngang hông, cả hai cùng nắm sào; sào vẽ bằng o.sao(tayTren, tayDuoi)
  tui:       (i, sx, K) => [sx * (K.sw - 4), K.yHong + 6, 4],
  chapSau:   (i, sx, K) => [sx * 4, K.yHong - 10, -17],   // chắp tay sau lưng (các cụ đứng nhìn): 2 cổ tay gặp nhau sau mông, khuỷu bè ra hai bên
  nang:      (i, sx, K) => i === 1 ? [sx * 6, K.yVai + 36, 62] : [sx * (K.sw + 4), K.yVai + 98, 3],   // nâng chén / đưa tay ra giữa VỪA PHẢI (khuỷu còn gập, không vươn thẳng) — cụng chén
  dua:       (i, sx, K) => i === 1 ? [sx * (K.sw + 2), K.yNguc + 38, 56] : [sx * (K.sw + 4), K.yVai + 98, 3],   // đưa đồ cho người đối diện ngang bụng (phong bì, tờ giấy)
  huong:     (i, sx, K) => [sx * 3, K.yNguc + 8, 30],   // cầm hương = đúng chỗ tay chắp đã duyệt (sát ngực, giữa người)
  huongTran: (i, sx, K) => [sx * 3, K.yNguc - 14, 50],   // đưa ra xa mặt: khi cúi vái đầu không chạm tay / hương   // nâng nén hương lên ngang trán để vái
  chapTran:  (i, sx, K) => [sx * 3, K.yNguc - 14, 48],   // chắp tay nâng lên ngang trán để vái (cùng kiểu tay chắp đã chốt)   // hai tay cầm nén hương trước ngực (KHÔNG phải tay chắp: hai nắm tay sát nhau, vật ở tay phải)
  lacChuong: (i, sx, K) => i === 1 ? [sx * (K.sw + 30), K.yVai - 62, 46] : [sx * 4, K.yNguc + 26, 30],
  diTay:     (i, sx, K) => { const f = -Math.cos(K.ph + i * Math.PI - 0.45), a = 0.3 * f, r = 90 - 9 * (0.5 + 0.5 * f);   // tay đung đưa ngược chân cùng bên, thả lỏng
               return [sx * (K.sw + 3), K.yVai + 6 + r * Math.cos(a), r * Math.sin(a) + 3]; },
  chay:      (i, sx, K) => { const f = -Math.cos(K.ph + i * Math.PI - 0.35), a = 0.2 + 0.8 * f, r = 62 + 4 * f;   // khuỷu gập ~90°, vung quanh vai
               return [sx * (K.sw - 1 + 3 * Math.max(0, f)), K.yVai + 6 + r * Math.cos(a), r * Math.sin(a)]; },
  dauGoi:    (i, sx, K) => [sx * (K.hw * 0.5 + 3), K.hy - 13, 40],   // bàn tay đặt nhẹ giữa đùi, khuỷu chùng tự nhiên (không duỗi thẳng tới gối)
  nhat:      (i, sx, K) => i === 0 ? [sx * 12, -6, 80] : [sx * (K.hw * 0.5 + 8), -62, 34],   // ngồi xổm nhặt đồ: tay phải với chạm đất TRƯỚC mũi chân, tay trái thả trên đùi
  omMinh:    (i, sx, K) => [-sx * (K.sw + 1), K.yVai + 34 + i * 10, 10 + i * 5],   // sợ: khoanh tay ôm lấy mình, bàn tay nắm bắp tay bên kia, khuỷu khép trước bụng
  xach:      (i, sx, K) => i === 0 ? [sx * (K.sw + 5), K.yVai + 92, 9] : [sx * (K.sw + 4), K.yVai + 98, 3],   // xách đồ (đèn, giỏ) thả dọc người, hai tay dài đều
  datBung:   (i, sx, K) => [sx * (K.sw + 6), K.yVai + 100, 4],   // nằm ngửa: hai tay duỗi thả lỏng dọc thân, bàn tay úp cạnh đùi
  chongTay:  (i, sx, K) => [sx * (K.sw + 10), -14, -26],
  omGoi:     (i, sx, K) => [-sx * 4, -74, 60],
  thien:     (i, sx, K) => [sx * 6, K.hy - 12, 32],
  lay:       (i, sx, K) => [sx * 24, -9, 128],
  motGoi:    (i, sx, K) => i === 1 ? [sx * 24, -93, 64] : [sx * (K.sw + 8), K.yVai + 94, 8],
};
const NV2_TAY_NEO = ['nhat', 'dauGoi', 'chongTay', 'omGoi', 'thien', 'lay', 'motGoi'];
// mặt khác nhau giữa các người cùng tuổi: net 0..9 → hàm, mũi, mày, mắt, miệng
const NV2_NET = [[0, 0, 0, 0, 0, 0], [1.5, 1, 0.4, -0.3, 0.8, 1], [-1, -1, -0.3, 0.4, -0.6, -0.5], [2, 2, 0.6, -0.5, 0.3, 0.5], [-1.5, 0.5, -0.4, 0.2, 1, -1],
  [0.5, -1.5, 0.8, 0.3, -1, 0.8], [-0.5, 1.5, -0.6, -0.2, 0.5, 0], [1, -0.5, 0.2, 0.5, -0.4, -0.8], [-2, 1, 0.5, -0.4, 0.8, 1.2], [0.8, 0, -0.2, 0.1, -0.8, -0.3]];   // [hàm, mũi, mày, mắt to, mắt xếch, miệng]

// ---- CỬ ĐỘNG SỐNG (mặc định bật cho mọi nhân vật; o.song: false để tắt — vd ma đứng im) ----
// thở + đung đưa nhẹ (đứng / ngồi) · chớp mắt 3–5,5 giây một lần · nhép miệng khi câu THOẠI của đúng vai đang phát (bộ dựng nạp DN_THOAI)
function _khopVaiNV2(o, ai) { const nu = o.gioi === 'nu', lon = o.tuoi === 'gia' || o.tuoi === 'trung';
  if (!ai) return false;
  if (o.tenNhanVat) return String(ai).trim().toLowerCase() === String(o.tenNhanVat).trim().toLowerCase();   // đúng người nói theo tên trong [thoại: Tên] (moc.json ai = tên nhân vật, không phải ông/bà/nam/nữ)
  const a = String(ai).trim().toLowerCase();
  if (/^(ông|cụ|bố|cha|ba)(\s|$)/.test(a)) return !nu && lon;
  if (/^(bà|cụ bà|mẹ|má)(\s|$)/.test(a)) return nu && lon;
  if (/^(cậu|chú|anh|em trai)(\s|$)/.test(a)) return !nu && !lon && o.tuoi !== 'be';
  if (/^(cô|chị|dì|thím|mợ)(\s|$)/.test(a)) return nu && !lon && o.tuoi !== 'be';
  return a === 'ông' ? !nu && lon : a === 'bà' ? nu && lon : a === 'nữ' ? nu && !lon && o.tuoi !== 'be' : a === 'nam' ? !nu && !lon && o.tuoi !== 'be' : a === 'trẻ con' ? o.tuoi === 'be' : false; }
// HÌNH MIỆNG THEO CHỮ (anh duyệt 2026-12-12): câu thoại chia đều theo tiếng; mỗi tiếng lấy nguyên âm chính → [độ rộng, độ cao]
//   tròn (o ô ơ u ư) · rộng (a ă â, oa ua) · bè (i y e ê) · khép (đầu tiếng m / b / p, 1/5 đầu tiếng). Chuyển êm giữa hai tiếng.
const _HINH_M = { tron: [0.46, 1.05], rong: [0.68, 1.05], be: [0.74, 0.5], khep: [0.7, 0] };
function _hinhTieng(w) { const v = (w.replace(/^[^aeiouy]+/, '').match(/^[aeiouy]+/) || [''])[0];
  if (/^(oa|oe|ua|uâ|ue)/.test(v)) return 'rong'; if (/[ou]/.test(v)) return 'tron'; if (/a/.test(v)) return 'rong'; return 'be'; }
function _hinhMieng(th) {
  if (!th || !th.text || !(th.dai > 0) || th.tu == null) return null;
  const tg = th._tg || (th._tg = th.text.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean));
  const n = tg.length; if (!n) return null;
  const p = Math.max(0, Math.min(0.9999, th.tu / th.dai)) * n, k = Math.floor(p), f = p - k, w = tg[k];
  const hinh = (i) => _HINH_M[_hinhTieng(tg[Math.max(0, i)])];
  if (/^[mbp]/.test(w) && !/^ph/.test(w) && f < 0.2) return _HINH_M.khep;
  const a = hinh(k), b = k > 0 ? hinh(k - 1) : a, e = Math.min(1, f / 0.25), ee = e * e * (3 - 2 * e);
  return [b[0] + (a[0] - b[0]) * ee, b[1] + (a[1] - b[1]) * ee]; }
function _songNV2(t, x, o) {
  if (o.song === false || window.DN_SONG === false) { const th0 = window.DN_THOAI;   // ma đứng im không thở/chớp nhưng thoại của đúng vai thì miệng vẫn nhép
    if (th0 && th0.dang && _khopVaiNV2(o, th0.ai) && o.noi === undefined && typeof dnMieng === 'function') { const r0 = Object.assign({}, o); r0.noi = Math.min(dnMieng(t), typeof dnMiengNhanh === 'function' ? dnMiengNhanh(t) * 1.1 : 9) * 0.85; r0._dangNoi = true; r0._hinh = _hinhMieng(th0); if (r0._hinh && r0._hinh[1] === 0) r0.noi = 0; return r0; }
    return o; }
  const r = Object.assign({}, o), dg = o.dang || 'dung', hat = (((x || 0) * 0.0137 + String(o.aoMau || '').length * 0.71 + String(o.tuoi || '').length * 1.3) % 1 + 1) % 1, w = 2 * Math.PI * t;
  if (!['nam', 'namCo', 'chay', 'di', 'quyLay'].includes(dg)) r._tho = [0.009 * Math.sin(w / 3.4 + hat * 6.28), (dg === 'dung' ? 0.007 : 0.003) * Math.sin(w / 5.3 + hat * 9)];
  const chu = 3 + hat * 2.5; if ((t + hat * 7) % chu < 0.13 && dg !== 'nam' && [undefined, 'binh', 'so', 'buon', 'nghi', 'gian'].includes(o.mat)) r.mat = 'nham';
  const nh = (u) => { const k = Math.floor(u), f = u - k, g = (n) => { const v = Math.sin(n * 127.1 + hat * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; return g(k) + (g(k + 1) - g(k)) * f * f * (3 - 2 * f); };   // nhiễu chậm, êm (không lặp đều như sin)
  const th = window.DN_THOAI, dangNoi = th && th.dang && _khopVaiNV2(o, th.ai);
  if (o.noi === undefined && dangNoi && typeof dnMieng === 'function') { const nh2 = typeof dnMiengNhanh === 'function' ? dnMiengNhanh(t) * 1.1 : 9; r.noi = Math.min(dnMieng(t), nh2) * 0.85; r._dangNoi = true; r._hinh = _hinhMieng(th); if (r._hinh && r._hinh[1] === 0) r.noi = 0; if (th.tu != null) r._noiCu = [th.tu, th.con ?? 9, th.so || 0]; }   // mở theo giọng, KHÉP nhanh ở chỗ ngắt; hình theo chữ
  if (o.cuChi != null) r._noiCu = o.cuChi;
  if (r._noiCu) window.DN_NOI_VI = { x: x || 0, t, tu: r._noiCu[0], con: r._noiCu[1] ?? 9 };   // chỗ người đang nói (người nghe nhìn sang)   // canh.js giao tay: o.cuChi = [giây từ lúc bắt đầu nói, giây còn lại, số câu] để có cử chỉ khi nói mà không cần DN_THOAI
  const yen = ['dung', 'ngoiGhe', 'ngoiBet', 'ngoiXom'].includes(dg);
  if (yen) { r._tayLac = [1.4 * Math.sin(w / 4.1 + hat * 5) + 4 * nh(t / 5.5 + 3), 1.2 * Math.sin(w / 3.3 + hat * 7) + 2 * nh(t / 6.5 + 7), 2 * Math.sin(w / 5.7 + hat * 3) + 7 * nh(t / 5 + 11), hat];   // tay đung theo nhịp thở + thỉnh thoảng đổi thế chậm
    if (dg === 'dung') r._trongTam = Math.max(-1, Math.min(1, 1.6 * nh(t / 7 + 5))); }   // đứng lâu: dồn trọng tâm sang 1 chân, chân kia chùng gối (thấy ở chân, không nghiêng cả người)   // đứng lâu: dồn trọng tâm sang chân này / chân kia, chậm
  const ma = o.daMau || o.ma;   // ma không gật gù
  if (yen && !ma && r._noiCu) { const c = r._noiCu, v = (u) => Math.max(0, Math.min(1, u)), e = (u) => u * u * (3 - 2 * u), g = e(v(c[0] / 0.4)) * e(v((c[1] ?? 9) / 0.4));   // ĐANG NÓI: gật nhẹ theo nhịp câu + nghiêng đầu chậm
    const nhan = r._dangNoi && typeof dnNhan === 'function' ? dnNhan(t) : null, hoi = r._dangNoi && /\?\s*$/.test(th.text || '') ? e(v(1 - (c[1] ?? 9) / 1.2)) : 0;   // có giọng: gật đúng chữ nhấn · câu hỏi: cuối câu nghiêng đầu, mày nhướn
    r.cuiDau = (o.cuiDau || 0) + g * ((nhan != null ? 0.075 * nhan : 0.06 * Math.max(0, Math.sin(2 * Math.PI * c[0] / 0.9))) + 0.03 * nh(t / 1.6) - 0.05 * hoi); r.nghieng = (o.nghieng || 0) + g * (0.06 * nh(t / 2.3 + 2) + 0.07 * hoi);
    r._mayNhuong = g * Math.max(hoi, 1.9 * nh(t / 0.8 + hat * 3) - 0.3); }   // nói: lông mày nhướn lên theo ý câu
  else if (yen && !ma && th && th.dang && !dangNoi) { const u = (t + hat * 5) % 3.2, gat = u < 0.6 ? Math.sin(Math.PI * u / 0.6) : 0;   // NGƯỜI NGHE: gật nhẹ chậm (~3 giây một lần), nghiêng đầu chú ý
    r.cuiDau = (o.cuiDau || 0) + 0.045 * gat; r.nghieng = (o.nghieng || 0) + 0.035 * nh(t / 3 + 4); }
  { const v = window.DN_NOI_VI; if (yen && !ma && !r._noiCu && v && Math.abs(v.t - t) < 0.25 && Math.abs(v.x - (x || 0)) > 40 && o.nhin == null) {   // NGƯỜI NGHE NHÌN SANG NGƯỜI NÓI: mắt liếc + đầu hơi nghiêng về phía đó, vào/ra êm
    const e = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, k = e(v.tu / 0.5) * e(v.con / 0.5), d = Math.sign(v.x - (x || 0)) * (o.flip ? -1 : 1);
    r.nhin = [d * 0.55 * k, 0]; r._quayDau = d * 0.38 * k; r.nghieng = (r.nghieng ?? o.nghieng ?? 0) + d * 0.04 * k; } }   // quay CẢ ĐẦU về phía người nói, mắt theo — không liếc xéo   // canh.js giao tay: o.cuChi = [giây từ lúc bắt đầu nói, giây còn lại] để vẫy tay khi nói mà không cần DN_THOAI
  return r;
}
// đổi tay mượt: o.tayTu = dáng tay cũ, o.tayK 0..1 (0 = còn dáng cũ, 1 = đã sang o.tay) — dùng dnTay() trong kenh.js
function _tayNghi(o) {   // dáng tay khi ĐỨNG YÊN không giao tay: cụ chắp sau lưng, còn lại buông (lệch nhẹ từng vai). Đặt o.tay: 'buong' để tắt
  if (o.tay || o.vat || o.vatTrai) return o.tay || 'buong'; if (o.tuoi === 'gia') return 'chapSau';
  return 'buong'; }   // tay đút túi đã thử: bàn tay khuất trông như cụt tay (anh chê) → bỏ
function _tayNV2(kieu, o, i, sx, K) { const f = (kk) => (NV2_TAY[kk] || NV2_TAY.buong)(i, sx, K), a = f(kieu), tu = o.tayTu, k = o.tayK;
  if (!tu || k == null || k >= 1 || tu === kieu || NV2_TAY_NEO.includes(tu) || NV2_TAY_NEO.includes(kieu) || kieu === 'layDong' || kieu === 'chay') return a;
  const b = f(tu), e = Math.max(0, k) * Math.max(0, k) * (3 - 2 * Math.max(0, k)); return b.map((v, j) => v + (a[j] - v) * e); }

function nguoi(t, x, y, s, o = {}) {
  o = _songNV2(t, x, o);
  if ((!o.tay || o.tay === 'cam' || o.tay === 'buong') && !['di', 'chay', 'nam'].includes(o.dang) && typeof VAT !== 'undefined' && o.vat === VAT.nhang) o = Object.assign({}, o, { tay: 'huong' });   // cầm hương luôn chắp 2 tay trước ngực — 'cam' làm 1 tay cụt, 'buong' làm hương thòng xuống (anh bắt 2026-12-11)
  const T = Object.assign({}, NV2_TUOI[o.tuoi || 'tre'], o.than || {}),   /* o.than: dáng riêng từng vai {h, vai, eo, bung, gu} — nhìn bóng đen cũng nhận ra ai */ nu = o.gioi === 'nu', goc0 = o.goc ?? '3q', L0 = _L2(o.bong), may = o.may || 'ngang';
  const dangG = o.dang || 'dung', nam = dangG === 'nam' || dangG === 'namCo', dang = dangG === 'namCo' ? 'ngoiXom' : dangG === 'nam' ? 'dung' : dangG;
  if (dangG === 'nam' && o.cuiDau == null && !o.namThang && o.goc !== 'thang') o = Object.assign({}, o, { cuiDau: 0.3 });   /* 2026-12-12 anh duyệt: nằm thẳng lưng, đầu gối lên gối nên hơi ngóc (cằm về ngực) — người được kê tựa (đút cháo…) thì truyền khom: 0.3 */
  const goc = goc0;   // góc mặc định là 3/4; chọn góc theo bảng "Góc nhân vật" trong luat/MAY-QUAY.md
  let D = NV2_DANG[dang] || NV2_DANG.dung;
  const layDong = dang === 'quyLay' || dang === 'quyKhan';
  if (layDong) {   // LẠY (khể thủ): quỳ ngồi gót → chắp tay ngang trán → cúi, lưng cong tròn, trán chạm sàn trước gối, 2 tay úp sàn 2 bên đầu, ngón hướng trước
    const k0 = dang === 'quyKhan' ? 0 : Math.max(0, Math.min(1, o.lay ?? 1)), k = k0 * k0 * (3 - 2 * k0), m = (a, b) => a + (b - a) * k;
    D = Object.assign({}, NV2_DANG.quy, { hy: m(-42, -45), lean: m(0.04, 1.2), cong: m(0, 0.4), coCui: m(0.05, 0.62), khom: 0, tay: 'layDong', layK: k });
  }
  const dK0 = o.dangTu && o.dangTu !== dang && !['quyLay', 'quyKhan'].includes(o.dangTu) && NV2_DANG[o.dangTu] ? Math.max(0, Math.min(1, o.dangK ?? 1)) : 1;
  if (dK0 < 1) {   // ĐỔI TƯ THẾ MƯỢT (ngồi xuống, đứng dậy, nằm xuống…): hông, thân, chân, tay đi dần; lên/xuống thì chúi người ra trước lấy đà
    const D0 = NV2_DANG[o.dangTu], D1 = D, e = dK0 * dK0 * dK0 * (dK0 * (6 * dK0 - 15) + 10),   /* đường êm bậc 5: tốc độ VÀ gia tốc về 0 ở 2 đầu */ m = (a, b) => a + (b - a) * e, l3 = (a, b) => a.map((v, j) => v + (b[j] - v) * e);
    const hyOf = (DD) => typeof DD.hy === 'function' ? DD.hy(0, 0) : DD.hy, dung = (k) => k === 'dung' || k === 'di';
    const nhun = dung(o.dangTu) !== dung(dang) ? Math.sin(Math.PI * e) : 0;
    const hyM = m(hyOf(D0), hyOf(D1)), hzM = m(D0.hz || 0, D1.hz || 0) - 8 * nhun;
    const banOf = (J) => J.ban || [J.co[0], J.co[1], J.co[2] + 17];
    D = Object.assign({}, D1, { hy: hyM, hz: hzM, lean: m(D0.lean || 0, D1.lean || 0) + 0.22 * nhun, khom: m(D0.khom || 0, D1.khom || 0), coCui: m(D0.coCui || 0, D1.coCui || 0), cong: m(D0.cong || 0, D1.cong || 0),
      chan: (i, sx, hx, ph) => {
        // QUỲ: hạ TỪNG GỐI một (gối trước chạm đất, gối sau theo sau); đứng dậy thì chân kia chống lên trước — như người thật
        const quyDoi = /^quy/.test(o.dangTu) !== /^quy/.test(dang), xuong = /^quy/.test(dang), tre = quyDoi ? ((i === 0) === xuong ? 0 : 0.34) : 0;
        const u = Math.max(0, Math.min(1, (dK0 - tre) / (1 - (quyDoi ? 0.34 : 0)))), ei = u * u * u * (u * (6 * u - 15) + 10), li = (p, q) => p.map((v, j) => v + (q[j] - v) * ei);
        const a = D0.chan(i, sx, hx, ph, 0), b = D1.chan(i, sx, hx, ph, 0), co = li(a.co, b.co), ban = li(banOf(a), banOf(b));
        if (quyDoi) co[1] -= 10 * Math.sin(Math.PI * ei) * (xuong ? 0 : 1);   // đứng dậy: nhấc nhẹ bàn chân khi kéo về
        const pole = li(a.goi.map((v, j) => v - [hx, hyOf(D0), D0.hz || 0][j]), b.goi.map((v, j) => v - [hx, hyOf(D1), D1.hz || 0][j]));
        if (quyDoi) pole[2] = Math.max(pole[2], 60);   // gối luôn gập ra TRƯỚC (không gập ngược kiểu chân chim)
        const [goi] = _ik3([hx, hyM, hzM], co, 76, 74, pole); goi[1] = Math.min(goi[1], -8); return { goi, co, ban }; } });
    const t0 = D0.tay || (o.dangTu === 'dung' ? _tayNghi(o) : 'buong'), t1 = D1.tay || (dang === 'dung' ? _tayNghi(o) : 'buong');   // đầu/cuối là đứng: tay đi từ/tới dáng nghỉ, không giật
    if (o.tay == null && o.tayTu == null && t0 !== t1) o = Object.assign({}, o, { tay: t1, tayTu: t0, tayK: Math.max(0, Math.min(1, (dK0 - 0.12) / 0.88)) });   // tay theo trễ thân một nhịp
  }
  const phi = nam && goc !== 'thang' ? Math.PI / 2 : typeof goc === 'number' ? goc : ({ thang: 0, '3q': 0.66, nghieng: Math.PI / 2, lung: Math.PI }[goc] ?? 0.66);
  const c = Math.cos(phi), sn = Math.sin(phi), ac = Math.abs(c), lung = phi > 2.1, ngh = !lung && sn > 0.86, sau34 = lung ? Math.max(0, Math.min(1, (Math.PI - phi) / (Math.PI - 2.1))) : 0, q = lung ? 0 : Math.min(1, phi / (Math.PI / 2));
  const da = NV2_DA[o.da] || o.daMau || NV2_DA.tai, ao = o.aoMau || '#4a5462', quan = o.quanMau || '#2c3038', giay = o.giayMau || '#242026';
  const diK = dang === 'di' ? Math.max(0, Math.min(1, o.diK ?? 1)) : 1;   // 0..1: đang bắt đầu / dừng bước
  const ph = o.phase ?? t * (dang === 'chay' ? 9 : 6.5), sit = NV2_NGOI.includes(dK0 < 0.5 ? o.dangTu : dang) || (dK0 < 1 && D.hy > -153),   /* đang hạ hông khi đổi tư thế: vạt áo theo kiểu ngồi, không chìa ra sau như tấm bảng */ gia = o.tuoi === 'gia', trung = o.tuoi === 'trung';
  const kd = may === 'tren' ? 1.1 : may === 'duoi' ? 0.93 : 1;
  const Ym = (v) => may === 'tren' ? v * (0.8 + 0.2 * Math.min(1, -v / 330)) : may === 'duoi' ? v * (1.12 - 0.12 * Math.min(1, -v / 330)) : v;
  const kCao = o.cao ?? (typeof NV2_CAO === 'number' ? NV2_CAO : 0), sau = (p) => -p[0] * sn + p[2] * c, pj = (p) => [p[0] * c + p[2] * sn, Ym(p[1]) + sau(p) * kCao];   // máy hơi cao nhìn xuống (~9°): vật gần máy thấp xuống, xa máy cao lên → đọc được chiều sâu khi nhìn thẳng / từ sau
  ctx.save(); ctx.translate(x, y); if (o._tho) { ctx.rotate(o._tho[1]); ctx.scale(1, 1 + o._tho[0]); } const k = s * T.h; ctx.scale(o.flip ? -k : k, k);
  const L = o.flip ? [-L0[0], L0[1]] : L0;
  if (nam && goc !== 'thang') { const gc = typeof goc === 'number' ? goc : ({ '3q': 0.66, nghieng: Math.PI / 2, lung: Math.PI }[goc] ?? 0.66), cg = Math.cos(gc); ctx.scale((cg < -0.05 ? -1 : 1) * (0.6 + 0.4 * Math.abs(cg)), 1); }   // nằm: thân nằm dọc trục x, máy xoay thì thân co ngắn lại (nhìn từ đầu/chân) và lật khi sang phía bên kia
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(nam ? 0 : 0, 0, nam ? 175 : sit && dang !== 'ngoiGhe' ? 70 : 44, nam ? 10 : 7, 0, 0, Math.PI * 2); ctx.fill();
  if (nam) { ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + 4); ctx.clip(); ctx.translate(dangG === 'namCo' ? 60 : 162, ngh ? -15 : -28); ctx.rotate(-Math.PI / 2); }
  const sw = (nu ? 29 : 34) * T.vai, ww = (nu ? 21 : 26) * T.eo, hw = (nu ? 30 : 27) * T.eo, hy = typeof D.hy === 'function' ? D.hy(ph, diK) : D.hy;
  const dongB = dang === 'di' ? diK : dang === 'chay' ? 1.5 : 0, xoay = dongB * 0.13 * Math.cos(ph - 0.3), dua = dongB * 1.8 * Math.sin(ph), hz = (D.hz || 0) - (o.lui || 0), lean = (D.lean || 0) * (dang === 'di' ? diK : 1) + (D.khom || 0) + (o.khom ?? (gia && dangG !== 'nam' ? 0.1 : 0)), cong = (D.cong || 0) + (dangG === 'nam' || D.layK != null || o.tay === 'cheo' ? 0 : (T.gu || 0))   /* chèo: giữ dáng chèo anh đã chốt */, rot = (p) => { const dy = p[1] - hy, a = dy > 0 ? 0 : lean + cong * Math.min(1, -dy / 102), ca = Math.cos(a), sa = Math.sin(a), w = dy > 0 ? 0 : Math.min(1, -dy / 110), xo = p[0] * Math.cos(xoay * w) - p[2] * Math.sin(xoay * w), zo = p[2] * Math.cos(xoay * w) + p[0] * Math.sin(xoay * w);
    return [xo + dua * w, hy + dy * ca + zo * sa, zo * ca - dy * sa + hz]; };   // xoay: vai vặn ngược hông khi bước · dua: dồn người sang chân trụ   // xoay quanh hông, lưng cong dần (đủ cả độ dày)   // xoay quanh trục hông (đủ cả độ dày)
  const yVai = hy - 102, yCo = yVai - 8, yEo = hy - 38, yNguc = yVai + 28;
  const ao2 = NV2_AO[o.ao || 'thun'] || NV2_AO.thun, dai = ao2.dai, dao = dai > -100, robe = sit && dai > -60;
  const hem = dang === 'ngoiGhe' ? hy + 6 : sit ? Math.min(-4, hy + Math.min(30, dai + 160)) : dang === 'chay' ? hy + Math.min(Math.max(26, dai + 160), 72) : hy + Math.max(26, dai + 160), xo = sit || nam ? 0 : (ao2.xoe || 0);
  const ve = [];
  // --- chân: ĐÙI và CẲNG là 2 lớp riêng (đùi chĩa về máy thì vẽ đè lên áo; cẳng chạy ra sau thì nằm sau thân) ---
  const coChan = dai < -24 || robe || dang === 'chay', aoD = o.vayMau || ao, mauQ = (xa) => robe && dai > -24 ? (xa ? _toi2(aoD, 0.8) : aoD) :   /* aoD: váy khác màu áo (dân tộc) — đùi lúc ngồi theo màu váy */ (xa ? _toi2(quan, 0.78) : quan);
  for (const i of [0, 1]) {
    const sx = i ? 1 : -1, hx = sx * hw * 0.48, J = D.chan(i, sx, hx, ph, diK), H3 = [hx, hy, hz]; let G3 = J.goi, A3 = J.co;
    if (dangG === 'nam' && !o.namThang) { const k = i ? 1 : 0.35; G3 = [G3[0], G3[1] + 4 * k, G3[2] + 24 * k]; A3 = [A3[0], A3[1] - 2 * k, A3[2] + 6 * k]; }   /* 2026-12-12 anh duyệt: nằm không còn tấm ván — một gối co nhẹ, gối kia chùng */
    if (dang === 'dung' && dK0 >= 1 && o._trongTam && sx === -Math.sign(o._trongTam)) { const a = Math.max(0, (Math.abs(o._trongTam) - 0.15) / 0.85), e = a * a * (3 - 2 * a); G3 = [G3[0] - sx * 3 * e, G3[1] + 2 * e, G3[2] + 11 * e]; A3 = [A3[0] + sx * 3 * e, A3[1] - 4 * e, A3[2] + 3 * e]; }   // chân nghỉ: chùng gối, gót hơi nhấc
    const raSau = A3[2] < G3[2] - 25, ngangTruoc = !raSau && Math.abs(A3[1] - G3[1]) < Math.abs(A3[2] - G3[2]);
    const T3 = J.ban || (raSau ? [A3[0], A3[1] + 5, A3[2] - 17] : ngangTruoc ? [A3[0], A3[1] - 15, A3[2] + 4] : [A3[0], A3[1], A3[2] + 17]);
    const h = pj(H3), g = pj(G3), a = pj(A3), bc = pj(T3), zT = sau(G3), zS = (sau(G3) + sau(A3)) / 2, duiTruoc = Math.abs(G3[2]) > 25, thang = !duiTruoc && !raSau && G3[1] < -40;
    const diDung = (dang === 'di' || dang === 'dung') && !(dK0 < 1 && D.hy > -132);   /* đang ngồi xổm đứng dậy: gối còn co ra trước thì chân vẽ trước áo như dáng ngồi */   // đi / đứng: đùi + cẳng LUÔN nằm sau vạt áo, không lòi chân ra trước áo
    const aoDai = !sit && (dai > -60 || o.ao === 'dam'), oT = !diDung && duiTruoc && zT > (lung ? 22 : -5) && !aoDai && (dang !== 'chay' || G3[1] < -70) && !(layDong && D.layK > 0.5) ? 0.55 + zT * 0.01 : -40 + zT * 0.1, oS = !diDung && zS > 20 && !aoDai && (dang !== 'chay' || (G3[1] < -70 && !thang)) ? 0.5 + zS * 0.01 : -41 + zS * 0.1;   // áo dài/áo the: chân luôn nằm trong vạt áo
    ve.push([oS, () => {
      if (coChan) _to2(thang ? _chi2([dang === 'vaiDung' && aoDai ? [h[0] + (g[0] - h[0]) * 0.35, h[1] + (g[1] - h[1]) * 0.35] : h, g, a], [nu ? 12.5 : 13.5, 10, 7.5]) : _chi2([g, a], [10.5, 7.5]), mauQ(sau(A3) < -4), L, { sau: 4 });   // chân gần thẳng: 1 khối liền
      if (!coChan && !sit && dai > -60 && Math.max(T3[1], A3[1]) < hem - 6) return;   // bàn chân nhấc lên trong vạt áo dài: bị che
      const xa = sau(T3) < -4, ngan = Math.hypot(bc[0] - a[0], bc[1] - a[1]) < 6, f = ngan ? (() => { const e = new Path2D(); e.ellipse(bc[0], bc[1] + 1, 6.5, 4.2, 0, 0, Math.PI * 2); return e; })() : _chi2([[a[0], a[1] + 2], [bc[0], bc[1] + 2]], [7, raSau ? 5 : 6]);   // chân chĩa thẳng vào/ra máy: đế dẹt
      _to2(f, o.chanTran ? (xa ? _toi2(da, 0.8) : da) : (xa ? _toi2(giay, 0.8) : giay), L, { sau: 3 });
    }]);
    ve.push([oT, () => {
      if (coChan && !thang) _to2(_chi2([layDong && D.layK > 0.5 || (dang === 'vaiDung' && aoDai) ? [h[0] + (g[0] - h[0]) * 0.25, h[1] + (g[1] - h[1]) * 0.25] : h, g], [nu ? 12.5 : 13.5, 10.5]), mauQ(zT < -4), L, { sau: 4 });
      if (robe && !(dang === 'ngoiGhe' && lung)) _to2(_chi2([layDong && D.layK > 0.5 ? [h[0] + (g[0] - h[0]) * 0.25, h[1] + (g[1] - h[1]) * 0.25] : h, g], [17, 13.5]), zT < -4 ? _toi2(aoD, 0.8) : aoD, L, { sau: 5 });
      if ((coChan || robe) && G3[1] > -22) { const k = new Path2D(); k.ellipse(g[0], g[1] + 2, robe ? 15 : 12.5, 7.5, 0, 0, Math.PI * 2);
        _to2(k, robe ? (zT < -4 ? _toi2(aoD, 0.8) : aoD) : mauQ(zT < -4), L, { sau: 4 }); }
    }]);
  }
  if (layDong && D.layK > 0.5 && lung) { const xom = dang === 'ngoiXom', m3 = pj(xom ? [0, hy - 2, hz] : [0, hy + 18, hz - 6]), rx = hw * (xom ? 0.78 : 0.98) * (0.55 + 0.45 * Math.abs(c)) + 6 * sn, ry = xom ? 15 : 20 + 4 * Math.abs(c);   // lạy nhìn từ sau: mông + lưng dưới tròn, không thành hộp
    ve.push([55, () => { const p = new Path2D(); p.ellipse(m3[0], m3[1], rx, ry, 0, 0, Math.PI * 2); _to2(p, ao, L, { sau: 5 });
      _net(1, 'rgba(0,0,0,0.35)'); ctx.beginPath(); ctx.moveTo(m3[0], m3[1] - ry * 0.9); ctx.quadraticCurveTo(m3[0] + 1, m3[1], m3[0], m3[1] + ry * 0.5); ctx.stroke(); }]); }
  // --- thân áo (các tầng: y, nửa rộng, ngực trước z, lưng sau z) ---
  const bung = ((trung || gia) && !nu ? 17 : 10) * (T.bung || 1), nguc = nu && o.tuoi !== 'be' ? 17 : 13;
  const tang = [[yCo + 1, 9, 6, -6], [yVai + 8, sw, 10, -12], [yVai + 34, sw - 3, nguc, -12], [yEo, ww, bung, -10], [hy, hw, 12, -14], [hem, hw + xo, 12 + xo, -14 - xo]];
  // mỗi tầng = elip quanh xương sống (đã nghiêng theo lean); viền = 2 điểm xa nhất theo phương vuông góc xương sống trên màn hình
  const tam = tang.map(([yy, w, zf, zb]) => pj(rot([0, yy, (zf + zb) / 2])));
  const vien = tang.map(([yy, w, zf, zb], j) => {
    const A = tam[Math.max(0, j - 1)], B2 = tam[Math.min(tang.length - 1, j + 1)]; let dx = B2[0] - A[0], dy = B2[1] - A[1]; const n0 = Math.hypot(dx, dy) || 1; dx /= n0; dy /= n0;
    if (Math.hypot(B2[0] - A[0], B2[1] - A[1]) < 2) { dx = 0; dy = 1; }
    const nx = dy, ny = -dx; let lo = null, hi = null, mlo = 1e9, mhi = -1e9;
    for (let k = 0; k < 24; k++) { const th = k / 24 * Math.PI * 2, cs = Math.cos(th), si = Math.sin(th), P = pj(rot([w * cs, yy, si > 0 ? zf * si : -zb * si]));
      const v = (P[0] - tam[j][0]) * nx + (P[1] - tam[j][1]) * ny; if (v < mlo) { mlo = v; lo = P; } if (v > mhi) { mhi = v; hi = P; } }
    return { l: lo, r: hi, d: [dx, dy], n: [nx, ny] };
  });
  // tầng thẳng đứng (lean = 0) cho chi tiết áo; rồi biến dạng affine sang thân đang cúi
  const bien = tang.map(([yy, w, zf, zb]) => ({ y: Ym(yy), l: -w * ac + zb * sn, r: w * ac + zf * sn, z: 0 }));
  ve.push([0, () => {
    const p = new Path2D(), V = vien, N = V.length, Lp = V.map(v => v.l), Rp = V.map(v => v.r);
    const ctl = (P, v, s1) => [P[0] - v.d[0] * 10 + s1 * v.n[0] * 3, P[1] - v.d[1] * 10 + s1 * v.n[1] * 3];
    p.moveTo(Lp[0][0], Lp[0][1]); { const k = ctl(Lp[1], V[1], 1); p.quadraticCurveTo(k[0], k[1], Lp[1][0], Lp[1][1]); }
    for (let j = 2; j < N; j++) { const m = [(Lp[j - 1][0] + Lp[j][0]) / 2, (Lp[j - 1][1] + Lp[j][1]) / 2]; p.quadraticCurveTo(Lp[j - 1][0], Lp[j - 1][1], m[0], m[1]); }
    if (robe && (o.ao === 'aoDai' || o.ao === 'aoGam')) {   // áo dài lúc ngồi / quỳ: gấu bo tròn theo đùi, không thành tấm vuông
      const M = [(Lp[N - 1][0] + Rp[N - 1][0]) / 2, (Lp[N - 1][1] + Rp[N - 1][1]) / 2], mR = [(Rp[N - 1][0] + Rp[N - 2][0]) / 2, (Rp[N - 1][1] + Rp[N - 2][1]) / 2];
      p.quadraticCurveTo(Lp[N - 1][0], Lp[N - 1][1], M[0], M[1]); p.quadraticCurveTo(Rp[N - 1][0], Rp[N - 1][1], mR[0], mR[1]);
    } else { p.lineTo(Lp[N - 1][0], Lp[N - 1][1]); p.lineTo(Rp[N - 1][0], Rp[N - 1][1]); }
    for (let j = N - 2; j >= 1; j--) { const m = [(Rp[j + 1][0] + Rp[j][0]) / 2, (Rp[j + 1][1] + Rp[j][1]) / 2]; p.lineTo(m[0], m[1]);
      const e = j === 1 ? Rp[1] : [(Rp[j][0] + Rp[j - 1][0]) / 2, (Rp[j][1] + Rp[j - 1][1]) / 2]; p.quadraticCurveTo(Rp[j][0], Rp[j][1], e[0], e[1]); }
    { const k = ctl(Rp[1], V[1], -1); p.quadraticCurveTo(k[0], k[1], Rp[0][0], Rp[0][1]); }
    p.quadraticCurveTo((Lp[0][0] + Rp[0][0]) / 2 + V[0].d[0] * 4, (Lp[0][1] + Rp[0][1]) / 2 + V[0].d[1] * 4, Lp[0][0], Lp[0][1]); p.closePath();
    _to2(p, ao, L, { sau: 7, van: ao2.van || o.cu ? () => { if (ao2.van) ao2.van(o, { lung, ww: ww * ac, yEo: Ym(yEo) }); if (o.cu) _aoCu(o, { lung, ww: ww * ac, yEo: Ym(yEo), yVai: Ym(yVai), cx: pj(rot([0, yEo, 0]))[0] }); } : null });   // van nhận thêm khung lưng (dây thắt lưng nhìn từ sau)
    if (o.ao2Mau && (o.ao === 'aoDai' || o.ao === 'aoGam') && !sit && !nam) { const a = V[N - 1].l, b = V[N - 1].r, d = V[N - 1].d, k = 7; ctx.save(); ctx.clip(p); ctx.fillStyle = o.ao2Mau; ctx.beginPath(); ctx.moveTo(a[0] - d[0] * 9, a[1] - d[1] * 9); ctx.lineTo(b[0] - d[0] * 9, b[1] - d[1] * 9); ctx.lineTo(b[0] - d[0] * (9 - k), b[1] - d[1] * (9 - k)); ctx.lineTo(a[0] - d[0] * (9 - k), a[1] - d[1] * (9 - k)); ctx.closePath(); ctx.fill(); ctx.restore(); }   // viền gấu áo dài: theo mép gấu thật ở MỌI góc
    const sL = Math.sin(lean), cL = Math.cos(lean), cui = lean + cong > 0.9 && ac > 0.45;
    if (lung && o.ongNghe && !cui) { const yc = bien[0].y + 3; ctx.lineCap = 'round'; ctx.strokeStyle = NV2.vien; ctx.lineWidth = 5.2; ctx.beginPath(); ctx.moveTo(-15, yc + 2); ctx.quadraticCurveTo(0, yc + 11, 15, yc + 2); ctx.stroke(); ctx.strokeStyle = '#1D252F'; ctx.lineWidth = 3.2; ctx.stroke(); }   // ống nghe nhìn sau lưng: dây vắt ngang gáy
    if (lung || cui || cong > 0.2 || (lean > 0.25 && !(ao2.luonVe && !sit)) || !ao2.chiTiet) return;   // cúi rõ: bỏ khuy/viền (vạt dưới hông không nghiêng theo)
    ctx.save(); ctx.transform(1, 0, -sL * sn, cL, hy * sL * sn, hy - hy * cL);
    const nen = (x0) => x0 * c + (bien[2].z + 12) * sn;
    ao2.chiTiet(o, { sw, ww, hw, yVai: bien[1].y - 8, yCo: bien[0].y - 1, yEo: bien[3].y, yHong: bien[4].y, hem: bien[5].y, nen, q, ngh, ao, vaiAo: o.ao2Mau, ngoi: sit }); ctx.restore();
  }]);
  // --- cổ + đầu ---
  const gocDau = lean + cong + (D.coCui || 0) + (o.cuiDau || 0), cD = Math.cos(gocDau), sD = Math.sin(gocDau), Nk = rot([0, yCo, 0]), ov = [-30 * T.dau * kd + (o.tuoi === 'be' ? 7 : 7), 3];   /* 2026-12-12 anh duyệt: cổ người lớn ngắn đi 3 */   // cổ: trẻ con ngắn hơn   // đầu gập quanh cổ
  const vaiLung = lung && gocDau > 0.72 && lean + cong <= 0.9, hLung = vaiLung ? Math.min(1, (gocDau - 0.5) / 0.35) * 30 * Math.max(0, -c) : 0;   // cúi nhìn từ sau: đầu chúi ra trước-xuống, lọt thấp sau vai
  const dau3 = [0, Nk[1] + ov[0] * cD + ov[1] * sD, Nk[2] + ov[1] * cD - ov[0] * sD], dau = (q => [q[0], q[1] + hLung - (layDong && D.layK > 0.5 && !lung ? 12 * Math.abs(sn) : 0)])(pj(dau3)), co3 = pj(rot([0, yCo + 4, 0]));
  const layLung = lung && lean + cong > 0.9;
  if (layLung && dai <= -60) ve.push([80, () => { const P0 = pj(rot([0, hy - 6, hz])), P = [P0[0], P0[1] + 34], m = new Path2D(); m.ellipse(P[0], P[1], hw * 0.88, 17, 0, 0, Math.PI * 2); _to2(m, quan, L, { sau: 4 }); ctx.save(); ctx.clip(m); _net(); ctx.beginPath(); ctx.moveTo(P[0], P[1] - 17); ctx.lineTo(P[0], P[1] + 17); ctx.stroke(); ctx.restore(); }]);   // lạy nhìn từ sau: mông (màu quần) ló trên lưng áo ngắn   // lạy nhìn từ sau: đầu nằm sau thân, chỉ ló ra ở góc chéo
  if (!(layLung && c < -0.85) && !(lean + cong > 0.9 && ac > 0.3 && !lung)) ve.push([layLung || vaiLung ? -36 : 1, () => { _to2(_chi2([[dau[0] - (ngh ? 4 : 0), dau[1] + 12 * T.dau * kd], co3], o.tuoi === 'be' ? [6.8, 7.4] : [nu ? 6.3 : 8.4, nu ? 7.6 : 10.4]), da, L, { sau: 3 }); }]);
  const qD = !lung && !ngh && o._quayDau ? q + o._quayDau : q, mH = qD < 0, qH = Math.min(0.85, Math.abs(qD));   // quay đầu (người nghe): quay ngược hướng thân thì vẽ đầu soi gương
  const hd = (fn) => () => { ctx.save(); ctx.translate(dau[0], dau[1]); ctx.rotate((o.nghieng || 0) + Math.sin(t * 1.1) * 0.012 + rDau); ctx.scale(T.dau * kd * (window.DN_DAU_TO ?? (o.tuoi === 'be' ? 1.05 : 1.15)) * (mH ? -1 : 1), T.dau * kd * (window.DN_DAU_TO ?? (o.tuoi === 'be' ? 1.05 : 1.15))); fn(); ctx.restore(); };
  const dinhDau = lean + cong > 0.9 && ac > 0.3 && !lung;   // cúi sâu nhìn từ trước: thấy đỉnh đầu
  // đầu đi theo hướng CỘT SỐNG trên màn hình (đúng mọi góc máy: nghiêng, 3/4, nằm…), hệ số tăng ÊM theo độ gập, không bậc thang -> đầu không giật
  const sp0 = pj(rot([0, hy, 0])), sp1 = pj(rot([0, yCo, 0])), aSc = Math.atan2(sp1[0] - sp0[0], -(sp1[1] - sp0[1])), gG = Math.min(1, Math.max(0, (Math.abs(lean + cong) - 0.4) / 0.5));
  const rDau = dinhDau ? 0 : aSc * (0.35 + 0.65 * gG * gG * (3 - 2 * gG)) + ((D.coCui || 0) + (o.cuiDau || 0)) * 0.6 * Math.sign(sn) * Math.max(0, (Math.abs(sn) - 0.55) / 0.45) ** 2;
  if (o.mu === 'nonLa' && !nam && lean + cong > 0.9) { const N3 = [(sw + 34) * (c < 0 ? -1 : 1) * Math.min(1, Math.abs(c) * 1.6), -4, 8 - 100 * Math.max(0, Math.abs(sn) - 0.4) / 0.6], n = pj(N3);   // nón đặt cạnh người, nhìn nghiêng thì đặt trước đầu   // lạy: nón lá bỏ xuống đặt cạnh gối
    ve.push([c > -0.3 || Math.abs(sn) > 0.8 ? 70 : -45, () => { const rx = 32 * (0.5 + 0.5 * Math.abs(c)), p = new Path2D(); p.ellipse(n[0], n[1], rx, 9, 0, 0, Math.PI * 2); _to2(p, '#b89c62', L, { sau: 4 });
      const q2 = new Path2D(); q2.moveTo(n[0] - rx * 0.45, n[1] - 1); q2.lineTo(n[0], n[1] - 14); q2.lineTo(n[0] + rx * 0.45, n[1] - 1); q2.quadraticCurveTo(n[0], n[1] + 3, n[0] - rx * 0.45, n[1] - 1); q2.closePath(); _to2(q2, '#c9b07a', L, { sau: 3 }); }]); }
  const tocXoa = layDong && D.layK > 0.5 && !['khanSo', 'muRom', 'khanMoQua'].includes(o.mu) && ['dai', 'ngang', 'buoc', 'bim'].includes(o.toc || (o.gioi === 'nu' ? 'dai' : 'ngan'));   // lạy: tóc dài xõa xuống sàn trước đầu
  if (tocXoa) { const tm = o.tocMau || (o.tuoi === 'gia' ? '#a7a3a0' : o.tuoi === 'trung' ? '#2a2526' : '#181517'), dz0 = dau3[2], P = (x, y, z) => pj([x, y, z]);
    const rw = ['dai', 'ngang'].includes(o.toc || 'dai') ? 1 : 0.6, g = [P(-15 * rw, dau3[1] - 12, dz0 - 2), P(-19 * rw, -6, dz0 + 6), P(-22 * rw, 0, dz0 + 18), P(0, 4, dz0 + 34 * rw), P(22 * rw, 0, dz0 + 18), P(19 * rw, -6, dz0 + 6), P(15 * rw, dau3[1] - 12, dz0 - 2)];   // màn tóc rủ từ đỉnh đầu xuống sàn phía trước
    ve.push([lung ? -37 : 11, () => { const p = new Path2D(); p.moveTo(...g[0]); p.quadraticCurveTo(...g[1], ...g[2]); p.quadraticCurveTo(...g[3], ...g[4]); p.quadraticCurveTo(...g[5], ...g[6]); p.closePath(); _to2(p, tm, L, { sau: 4 });
      if (Math.abs(sn) < 0.7) { _net(0.9, 'rgba(255,255,255,0.14)'); } else ctx.strokeStyle = 'rgba(0,0,0,0)'; for (const k of [-0.5, 0, 0.5]) { const a0 = P(k * 12 * rw, dau3[1] - 8, dz0 + 2), a1 = P(k * 30 * rw, 0, dz0 + 20 + 8 * rw); ctx.beginPath(); ctx.moveTo(...a0); ctx.lineTo(...a1); ctx.stroke(); } }]); }
  if (!lung && !dinhDau && !tocXoa) ve.push([-30, (f => () => { if (!layDong) return f(); ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + pj([0, 0, 0])[1] + 1); ctx.clip(); f(); ctx.restore(); })(hd(() => { if (dongB) ctx.rotate(dongB * (0.03 + 0.03 * Math.sin(2 * ph - 1.2)) * sn); if (['dai', 'ngang', 'buoc'].includes(o.toc || (o.gioi === 'nu' ? 'dai' : '')) && rDau) { ctx.translate(0, -6); ctx.rotate(-rDau * 0.8); ctx.translate(0, 6); } tocSau(o, L, { q, ngh, lung }); }))]);   // tóc trễ nhịp, hơi bay ra sau
  const sanY = pj([0, 0, 0])[1], catSan = (f) => () => { if (!layDong) return f(); ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + sanY + 1); ctx.clip(); f(); ctx.restore(); };   // lạy: tóc/đầu không lọt dưới sàn
  if (dangG === 'nam' && o.goi !== false) ve.push([-90, () => { const r = 30 * T.dau * kd; ctx.save(); ctx.translate(dau[0] - r * 0.55, dau[1] + 2); for (let k = 0; k < 4; k++) { ctx.fillStyle = `rgba(40,30,36,${0.08 + k * 0.04})`; ctx.beginPath(); ctx.ellipse(0, 0, r * (0.42 - k * 0.06), r * (1.15 - k * 0.1), 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }]);   /* 2026-12-12 anh duyệt: đầu lún vào gối — vệt lõm dẹt dưới gáy (phía mặt gối), vẽ trước đầu */
  if (!(layLung && c < -0.85)) ve.push([layLung || vaiLung ? -35 : lung ? 40 : gocDau > 0.5 && !dinhDau && !layDong ? 62 : 12, catSan(hd(() => dauNguoi(t, tocXoa ? Object.assign({}, o, { toc: 'ngan', mu: null }) : (nam || lean + cong > 0.9) && o.mu === 'nonLa' ? Object.assign({}, o, { mu: null }) : mH && o.nhin ? Object.assign({}, o, { nhin: [-o.nhin[0], o.nhin[1]] }) : o, L, { da, q: qH, ngh, lung, sau34, dinh: dinhDau, cui: Math.max(0, Math.min(1, (gocDau - 0.15) / 0.75)) * ac })))]);
  // --- tay ---
  if (dang === 'dung' && !o.tay && o.tayTu == null && dK0 >= 1) { const tn = _tayNghi(o); if (tn !== 'buong') o = Object.assign({}, o, { tay: tn }); }   // đứng yên: dáng tay nghỉ theo tuổi (xem _tayNghi)
  if (dang === 'di' && (!o.tay || o.tay === 'buong' || o.tay === 'diTay') && o.tayTu == null) o = Object.assign({}, o, diK >= 1 ? { tay: 'diTay' } : { tay: 'diTay', tayTu: _tayNghi(o), tayK: diK });   // đi: tay buông tự đung đưa, to dần theo bước
  const kieu = layDong ? 'layDong' : dang === 'chay' && !['cheMat', 'cheMieng', 'om'].includes(o.tay) ? 'chay' : (D.tay === 'chapVai' ? D.tay : nam ? (o.tayNam || 'buong') : o.tay || D.tay || 'buong'), K = { sw, hw, hy, yVai, yNguc, yEo, yHong: hy, yMieng: yCo - 30 * T.dau * kd + 17 * T.dau * kd, yMat: yCo - 30 * T.dau * kd, ph, lac: o._tayLac, noiG: (() => { const c = o._noiCu; if (!c || !['dung', 'ngoiGhe', 'ngoiBet', 'ngoiXom'].includes(dang) || dK0 < 1) return 0; const v = (u) => Math.max(0, Math.min(1, u)), e = (u) => u * u * (3 - 2 * u);   // CỬ CHỈ KHI NÓI: 1 tay đưa ra trước ngực, nhấn nhịp theo câu, hạ dần khi hết câu
    return e(v(c[0] / 0.45)) * e(v(c[1] / 0.45)) * (0.8 + 0.2 * Math.sin(2 * Math.PI * c[0] / 1.15)); })(),
    noiKieu: (() => { const c = o._noiCu; if (!c) return [0, 0, 0]; const L = 2.4, u = c[0] / L, k = Math.floor(u), f = u - k, n = (c[2] || 0) * 3 + Math.round((o.mt || {}).rong * 7 || 0);   // đổi kiểu cử chỉ mỗi ~2,4 giây, câu khác bắt đầu bằng kiểu khác
      const b = Math.max(0, Math.min(1, (f - 0.78) / 0.22)); return [(((n + k) % 4) + 4) % 4, (((n + k + 1) % 4) + 4) % 4, b * b * (3 - 2 * b)]; })(), buong: (() => { const n = (o.net || 0) * 3 + Math.round(((o.mt || {}).rong || 1) * 17) + Math.round(((o.mt || {}).matTo || 1) * 7), a = (n % 5) - 1.5, z = 1 + (n % 4) * 2;   // tay buông riêng từng vai
    return o.tuoi === 'gia' ? [-2, -3, 8 + z * 0.5] : o.tuoi === 'be' ? [1, 0, 2] : [a, (n % 3) - 1, z]; })() };
  if (kieu === 'cheo') K.xa = o.flip ? -1 : 1;
  K.camI = kieu === 'cam' && !o.vatTrai && !lung && Math.abs(sn) > 0.8 && sau(rot([-(sw - 5), yVai + 6, 0])) > sau(rot([sw - 5, yVai + 6, 0])) ? 0 : 1;   // cầm 1 tay: nhìn nghiêng / 3/4 thì tay cầm là tay GẦN máy, thấy đủ vai-khuỷu-bàn tay (anh bắt 2026-12-11: tay xa mọc ra từ ngực)   // chèo: phía tay TRÁI (tay dưới). Lật hướng (flip là soi gương) thì đổi chỉ số tay để vẫn là tay PHẢI ở trên
  const kc = o.tayTu && (o.tayK ?? 1) < 0.5 && !layDong ? o.tayTu : kieu, camHuong = kc === 'huong' || kc === 'huongTran', chap = kc === 'chapTay' || kc === 'chapVai' || kc === 'chapTran' || camHuong || (kieu === 'layDong' && D.layK < 0.3 && !(o.tayTu && o.tayTu !== 'layDong' && (o.tayK ?? 1) < 0.6)), coTay = [], longTay = [];
  for (const i of [0, 1]) {
    const sx = i ? 1 : -1, S3 = rot([sx * (sw - 5), yVai + 6, 0]), d3 = _tayNV2(kieu, o, i, sx, K), D3 = kieu === 'layDong' ? (() => { const u = Math.max(0, Math.min(1, (D.layK - 0.2) / 0.65)), A = rot([sx * 3, K.yNguc - 6, 32]), B = [sx * (hw * 0.55 + 6), -6, S3[2] + 30], C = A.map((v, j) => v + (B[j] - v) * u);
          const tu = o.tayTu, kk = o.tayK; if (!tu || kk == null || kk >= 1 || tu === 'layDong') return C;   // quỳ xuống rồi chắp tay khấn: tay đi dần từ dáng cũ lên chỗ chắp đã duyệt
          const v0 = (NV2_TAY[tu] || NV2_TAY.buong)(i, sx, K), a0 = NV2_TAY_NEO.includes(tu) ? v0 : rot(v0), q = Math.max(0, kk), e = q * q * q * (q * (6 * q - 15) + 10); return a0.map((v, j) => v + (C[j] - v) * e); })()
      : (() => { const dich = (kk) => { const v = (NV2_TAY[kk] || NV2_TAY.buong)(i, sx, K); return NV2_TAY_NEO.includes(kk) ? v : rot(v); };
          const tu = o.tayTu, kk = o.tayK; if (!tu || kk == null || kk >= 1 || tu === kieu || kieu === 'chay') return NV2_TAY_NEO.includes(kieu) ? d3 : rot(d3);
          const a = dich(tu), b = dich(kieu), u = Math.max(0, kk), e = u * u * u * (u * (6 * u - 15) + 10); return a.map((v, j) => v + (b[j] - v) * e); })();
    const nghi = ['buong', 'chapSau', 'dauGoi', 'diTay'].includes(kc) && !layDong;   // tay đang nghỉ: được đung nhẹ + vẫy khi nói; dáng đã chốt (chắp, cầm, chèo, lạy…) giữ nguyên
    if (nghi && K.lac && kc !== 'diTay') { const q = i ? 1 : -0.8, f = kc === 'chapSau' || kc === 'dauGoi' ? 0.4 : 1; D3[0] += K.lac[0] * q * f; D3[1] += K.lac[1] * f; D3[2] += K.lac[2] * (i ? 1 : -0.7) * f; }
    const noiI = o.vat ? 0 : o.vatTrai ? 1 : sau(rot([-(sw - 5), yVai + 6, 0])) > sau(rot([sw - 5, yVai + 6, 0])) ? 1 : 0;   // tay nói = tay GẦN máy (thấy rõ, không vắt ngang bụng)
    let cuc = false;   // tay này đang làm cử chỉ nói (đã đưa ra trước)
    if (nghi && kc !== 'diTay' && K.noiG > 0) {   // CỬ CHỈ KHI NÓI — 4 kiểu xoay vòng: 0 nâng 1 tay ngang ngực · 1 xòe 2 tay · 2 mở tay sang bên · 3 nhấn tay thấp; khuỷu luôn khép sát sườn, cẳng tay đưa lên; tay cầm đồ không cử chỉ
      const gan = i === noiI, cam = (i === 1 && o.vat) || (i === 0 && o.vatTrai), dich = (kk) => { if (cam || (!gan && kc === 'chapSau')) return null; const v = [[16, 18, 24, 1], [20, 22, 20, 0], [26, 14, 16, 1], [14, 30, 22, 0]][kk] || [16, 18, 24, 1]; if (!gan && (v[3] || Math.abs(sn) > 0.3)) return null;   /* 3/4, nghiêng: chỉ tay gần máy (tay xa thành chống nạnh — anh chê); chính diện: kiểu 1, 3 hai tay */ return [sx * (sw + v[0]), yNguc + v[1] - (sit ? 4 : 0), v[2]];   /* đưa tay ra tự nhiên: xòe sang ngang + hơi ra trước (chủ yếu trong mặt phẳng hình → 2 đoạn tay thấy đủ, không bị kéo dài/ngắn), kiểu 0, 2 một tay, kiểu 1, 3 hai tay */ };   /* anh: tay nói không gãy, không tay ngắn tay dài → HAI tay gập đều như nhau, bàn tay ngang bụng, đưa ra trước ít (không bị góc 3/4 kéo dài); tay chắp sau lưng thì để nguyên */
      const R0 = D3.slice(), A = dich(K.noiKieu[0]), B = dich(K.noiKieu[1]), pA = A ? rot(A) : R0, pB = B ? rot(B) : R0; cuc = K.noiG * ((A ? 1 : 0) * (1 - K.noiKieu[2]) + (B ? 1 : 0) * K.noiKieu[2]) > 0.35;
      for (let j = 0; j < 3; j++) D3[j] = R0[j] + ((pA[j] + (pB[j] - pA[j]) * K.noiKieu[2]) - R0[j]) * K.noiG; }   // tay ngửa trước bụng, gần người — ra dáng giảng giải, không chỉ trỏ   // tay nói: khuỷu sát sườn, cẳng tay ngửa đưa ngang ra ngoài — thấy đủ chiều dài 2 đoạn tay, không chĩa vào máy (anh bắt: tay dài tay ngắn)
    const tayUp = D3[1] > -24;   // bàn tay úp sàn
    // hướng khuỷu (khung thân): bình thường chúc xuống + hơi ra ngoài + ra sau; chạy: ra sau; tay úp sàn: bè ra hai bên
    const Sb = [sx * (sw - 5), yVai + 6, 0], vP = cuc ? [sx * 0.6, 1, -0.5] : (typeof NV2_TAY_KHUYU !== 'undefined' && NV2_TAY_KHUYU[kc]) ? NV2_TAY_KHUYU[kc](i, sx) : kc === 'chapSau' ? [sx * 1.15, 0.55, -0.85] :   /* chắp sau lưng: khuỷu bè ra ngoài + ra sau → chính diện vẫn thấy bắp tay hai bên */ (camHuong || kc === 'chapTran') ? [sx * 1.5, 0.55, -0.35] : chap ? [sx * 0.85, 0.75, -0.15] :   /* cầm hương / nâng tay vái: khuỷu mở sang hai bên, không vắt chéo ngực */ kieu === 'chay' ? [sx * 0.25, 0.35, -1] : kc === 'cam' && i === K.camI ? [sx * 0.35, 1, 0.05] :   /* cầm 1 tay: khuỷu buông thẳng cạnh sườn */ kieu === 'omGoi' ? [sx * 1.6, 0.1, 0.25] : tayUp ? [sx, 0.35, -0.25] : [sx * 0.55, 1, -0.45];
    if ((camHuong || kc === 'chapTran') && !lung && Math.abs(c) > 0.2) D3[0] -= 0.55 * D3[2] * sn / c;   // 3/4: dời đôi tay về giữa người trên màn hình -> tay gần không vắt ngang ngực
    const P3 = kieu === 'layDong' && D.layK > 0.5 ? [sx * (hw * 0.62 + 18), -7, S3[2] - 26].map((v, j) => v - S3[j]) : rot(Sb.map((v, j) => v + vP[j] * 40)).map((v, j) => v - S3[j]);   // lạy: khuỷu hạ xuống sàn cạnh gối
    const [K3, W3] = _ik3(S3, D3, 52, 47, P3), S = pj(S3), khuyu = pj(K3), cot = pj(W3); coTay.push(cot); { const dx = cot[0] - khuyu[0], dy = cot[1] - khuyu[1], l = Math.hypot(dx, dy) || 1; longTay.push([cot[0] + dx / l * 8, cot[1] + dy / l * 8]); }   // giữa lòng bàn tay: sào chèo đi qua đây
    const dz = kieu === 'layDong' && D.layK > 0.5 ? (lung ? -30 : 8) + sau(S3) * 0.01 : (sau(S3) + sau(D3)) / 2 + (D3[2] > 14 && !(sau(S3) < -6 && D3[1] > hy - 30) ? (lung ? -24 : 24) : 0), xa = sau(S3) < -6,   /* tay XA với xuống thấp (nhặt đồ, tì đùi): nằm sau chân gần, không đè lên chân */ ma = xa ? _toi2(ao, 0.8) : ao, md = xa ? _toi2(da, 0.82) : da;
    if (lung && c < -0.6 && kieu === 'omGoi') ve.push([50, () => _to2(_chi2([S, khuyu], [10, 8.6]), ma, L, { sau: 4 })]);   // ôm gối nhìn từ sau: thấy bắp tay + khuỷu ôm hai bên lưng
    const xaCheo = kieu === 'cheo' && o.flip && !lung && sx === K.xa;   // chèo quay ngược: tay trái là tay xa → cả cánh tay nằm sau thân, chỉ bàn tay ló ra ở hông
    ve.push([kc === 'chapSau' && !cuc ? (lung ? 60 : Math.min(dz, -2)) : xaCheo ? -50 : lung ? (sau(S3) > 6 && D3[2] < 14 ? dz : dz - 20) : ['cheMat', 'cheMieng'].includes(kieu) ? dz : Math.min(dz, 11), () => {   // tay không đè lên mặt, trừ khi che mặt/miệng
      if (xaCheo) return;   // chèo quay ngược: không vẽ ống tay xa (nét thừa anh khoanh), chỉ vẽ bàn tay ở hông
      if (ao2.tayNgan || o.tayNgan) { const giua = [(S[0] + khuyu[0]) / 2, (S[1] + khuyu[1]) / 2]; _to2(_chi2([S, khuyu, cot], [7.5, 6.2, 4.8]), md, L, { sau: 3 }); _to2(_chi2([S, giua], [10.5, 9]), ma, L, { sau: 4 }); }
      else _to2(_chi2([S, [S[0] * 0.55 + khuyu[0] * 0.45, S[1] * 0.55 + khuyu[1] * 0.45], khuyu, [khuyu[0] * 0.6 + cot[0] * 0.4, khuyu[1] * 0.6 + cot[1] * 0.4], cot], [10.6, 11.2, 8.4, 8.6, ao2.tayRong ? 9.5 : 7.2]), ma, L, { sau: 4 });   /* 2026-12-12 anh duyệt: bắp tay phồng giữa, khuỷu thắt, cẳng tay to gần khuỷu nhỏ ở cổ tay */
      if (!chap && !xaCheo) banTay(cot, tayUp ? [cot[0] - sn * 12, cot[1] - (1 - Math.abs(sn)) * 7] : khuyu, md, L, kc === 'cheMieng' && i === 0 ? [sx * c - sn, 0] : [-sx * c + sn, 0], tayUp ? 0.75 + 0.25 * Math.abs(sn) : 1);   // úp sàn: ngón hướng trước
      const tayDat = kieu === 'lay' || kieu === 'chongTay' || kieu === 'layDong';   // tay úp/chống sàn: không cầm đồ
      if (i === (kc === 'xach' || kc === 'nhat' ? 0 : kc === 'cam' ? K.camI : 1) && o.vat && !tayDat && !chap && !nam && !(lung && D3[2] > 30)) { if (kc === 'cam') { const g = longTay[i]; o.vat(g[0], g[1] - 4); } else o.vat(cot[0], cot[1] + 8); _nguoiNgonCai(cot, md); }   // cầm 1 tay: đồ nằm trong lòng bàn tay, không treo dưới tay
      if (i === 0 && o.vatTrai && !tayDat && !chap && !nam && !(lung && D3[2] > 30)) { o.vatTrai(cot[0], cot[1] + 8); _nguoiNgonCai(cot, md); }
    }]);
    if (xaCheo) ve.push([20, () => banTay(cot, khuyu, md, L, [-sx * c + sn, 0], 1)]);
  }
  if (kieu === 'cheo' && o.sao) ve.push([lung || o.flip || Math.abs(sn) > 0.7 ? -60 : -2,   // nhìn nghiêng / sau lưng: sào ở phía bên kia người → thân che sào
    () => { const g = K.xa === 1 ? 0 : 1, T = coTay; o.sao(T[g], T[1 - g], null, pj([0, 0, 0])[0]); }]);   // sào nằm giữa thân và bàn tay
  if (kieu === 'cheo' && o.sao && !lung && (o.flip || Math.abs(sn) > 0.4)) ve.push([90, () => { const g = K.xa === 1 ? 0 : 1, T = coTay; o.sao(T[g], T[1 - g], T[1 - g], pj([0, 0, 0])[0]); }]);   // nhìn nghiêng: sào đè lên bàn tay trái (tay dưới)
  if (camHuong) ve.push([lung ? -21 : Math.abs(sn) > 0.8 ? 59.5 : 11.5, () => {   // NÉN HƯƠNG kẹp giữa hai bàn tay chắp (tay chắp đã chốt), que dài mảnh, đầu đỏ, khói mỏng
    const m = [(coTay[0][0] + coTay[1][0]) / 2, (coTay[0][1] + coTay[1][1]) / 2], ng = !lung && Math.abs(sn) > 0.8, nghe = lung ? 0 : (Math.sign(sn) || 1) * (ng ? 0.3 : 0.62 * Math.min(1, Math.abs(sn) / 0.6)) + (lung ? 0 : (Math.sign(sn) || 1) * 0.8 * (lean + cong)), Lq = 56;   // cúi vái: que hương ngả theo thân, chĩa ra trước   // 3/4: que ngả ra trước, không vắt qua mặt
    ctx.save(); ctx.translate(m[0], m[1] - 14); ctx.rotate(nghe);
    for (const d of [-1, 0, 1]) { const a = d * 0.07, x1 = Math.sin(a) * Lq, y1 = -Math.cos(a) * Lq;
      _net(1.1, '#6e2a1c'); ctx.beginPath(); ctx.moveTo(d * 1.2, 0); ctx.lineTo(x1, y1); ctx.stroke();
      _net(1.5, '#c9a56a'); ctx.beginPath(); ctx.moveTo(d * 1.2, 0); ctx.lineTo(Math.sin(a) * 14, -Math.cos(a) * 14); ctx.stroke();   // chân que (tre) vàng nhạt
      ctx.fillStyle = '#ff7a30'; ctx.beginPath(); ctx.arc(x1, y1, 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,60,0.25)'; ctx.beginPath(); ctx.arc(x1, y1, 4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(200,205,215,0.16)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -Lq - 2);   // khói
    for (let k = 1; k <= 8; k++) ctx.lineTo(Math.sin(t * 1.6 + k * 0.9) * (2 + k * 1.3), -Lq - 2 - k * 9); ctx.stroke(); ctx.restore(); }]);
  if (chap) ve.push([lung ? -20 : 60, () => { const m = [(coTay[0][0] + coTay[1][0]) / 2, (coTay[0][1] + coTay[1][1]) / 2], p = new Path2D();   // hai bàn tay chắp, ngón hướng lên
    if (!lung && Math.abs(sn) > 0.8) {   // nhìn nghiêng = tay chắp chính diện xoay 90°: vẫn dựng đứng, ngón chĩa lên; thấy mu bàn tay gần (4 ngón khép), ngón cái phía ngực, đầu ngón tay kia ló ra trước
      const dr = Math.sign(sn) || 1; ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(dr * 0.8, 0.8); ctx.rotate(0.3);
      const banTayN = () => { const h = new Path2D(); h.moveTo(-5, 6); h.quadraticCurveTo(-8.5, 0, -8, -9); h.quadraticCurveTo(-7, -21, -2.5, -27); h.quadraticCurveTo(1.5, -31, 5, -28);
        h.quadraticCurveTo(8, -24, 8, -14); h.quadraticCurveTo(8, -3, 6, 6); h.closePath(); return h; };   // bàn tay liền khối, ngón khép, ngón cái khuất
      ctx.save(); ctx.translate(5, 5); ctx.rotate(0.07); ctx.translate(-5, -5); _to2(banTayN(), _toi2(da, 0.8), L, { sau: 2, lw: 1.3 }); ctx.restore();   // tay bên kia áp sát, ló mép trước
      _to2(banTayN(), da, L, { sau: 2.5, lw: 1.4 });
      _net(0.8, 'rgba(60,30,20,0.42)'); ctx.beginPath();
      for (const k of [0, 3.2, 6.2]) { ctx.moveTo(-5 + k, -12 - k * 0.2); ctx.quadraticCurveTo(-4.2 + k * 0.85, -21 - k * 0.3, -1.6 + k * 0.75, -26.5 + k * 0.15); }   // khe ngón
      for (const k of [0, 3.2]) { ctx.moveTo(-4 + k, -11.5 - k * 0.2); ctx.quadraticCurveTo(-2.4 + k, -10.5, -1 + k, -11.8); }   // nếp đốt
      ctx.moveTo(-6.5, -2); ctx.quadraticCurveTo(-3.5, -4, 0, -3); ctx.stroke();
      _net(0.9, 'rgba(255,240,225,0.5)'); ctx.beginPath(); ctx.moveTo(0.5, -28.3); ctx.quadraticCurveTo(2.5, -30, 4.4, -28.2); ctx.stroke(); ctx.restore(); return; }
    const w = lung ? 1 : 1 - 0.3 * Math.abs(sn), X = (f) => m[0] + f * w, Y = (y) => m[1] + y;   // chính diện: 2 lòng bàn tay áp nhau, ngón khép chụm nhọn lên, cổ tay hơi tách
    for (const sd of [-1, 1]) { const h = new Path2D(); h.moveTo(X(0), Y(5)); h.lineTo(X(sd * 7.5), Y(6)); h.quadraticCurveTo(X(sd * 9.5), Y(-3), X(sd * 7.5), Y(-13)); h.quadraticCurveTo(X(sd * 5.5), Y(-25), X(sd * 1.2), Y(-31)); h.quadraticCurveTo(X(0), Y(-32), X(0), Y(-30)); h.closePath(); _to2(h, sd < 0 ? da : _toi2(da, 0.9), L, { sau: 2.5, lw: 1.2 }); }
    _net(0.8); ctx.beginPath(); ctx.moveTo(X(0), Y(-30)); ctx.lineTo(X(0), Y(4)); ctx.stroke();   // khe giữa 2 bàn tay
    _net(0.7, 'rgba(60,30,20,0.42)'); ctx.beginPath();
    for (const sd of [-1, 1]) for (const k of [2.6, 4.9]) { ctx.moveTo(X(sd * (7.6 - k * 0.25)), Y(-6 + k)); ctx.quadraticCurveTo(X(sd * (6 - k * 0.3)), Y(-18 + k * 0.6), X(sd * (1.8 + k * 0.25)), Y(-28 + k * 1.2)); }   // các ngón xếp lớp
    for (const sd of [-1, 1]) { ctx.moveTo(X(sd * 7.5), Y(1)); ctx.quadraticCurveTo(X(sd * 5), Y(2.5), X(sd * 2.5), Y(1.5)); }   // nếp cổ tay
    ctx.stroke(); _net(0.8, 'rgba(255,240,225,0.45)'); ctx.beginPath(); ctx.moveTo(X(-1.5), Y(-29)); ctx.quadraticCurveTo(X(0), Y(-31.5), X(1.5), Y(-29)); ctx.stroke(); }]);
  ve.sort((a, b) => a[0] - b[0]).forEach(v => v[1]());
  ctx.restore();
}

// BÀN TAY: lòng bàn tay + 4 ngón khép + ngón cái về phía "trong" (huong = hướng màn hình của mặt trong bàn tay)
// ÁO CŨ (o.cu 0..1): bạc màu, miếng vá khâu chỉ, vết ố, nếp nhàu — người nghèo / làm ruộng / người già trong làng; áo mới để cho địa chủ, người thành phố
function _aoCu(o, c) {
  const k = Math.min(1, o.cu), h = (n) => { const v = Math.sin(((o.net || 3) * 7.13 + n) * 12.9898) * 43758.5453; return v - Math.floor(v); }, sd = h(1) > 0.5 ? 1 : -1, cx = c.cx;
  ctx.fillStyle = `rgba(150,138,116,${0.12 * k})`; ctx.fillRect(-200, -400, 400, 420);   // bạc màu (ngả bụi, không ngả xanh)
  for (const n of [2, 3]) { ctx.fillStyle = `rgba(70,56,40,${0.16 * k})`; ctx.beginPath(); ctx.ellipse(cx + (h(n) - 0.5) * c.ww * 1.4, c.yVai + 30 + h(n + 5) * (c.yEo - c.yVai - 20), 5 + h(n + 9) * 4, 3.5 + h(n + 7) * 3, h(n) * 3, 0, 7); ctx.fill(); }   // vết ố
  if (k > 0.45 && !c.lung) { const px = cx + sd * c.ww * 0.45, py = c.yEo - 14; ctx.fillStyle = `rgba(120,100,72,${0.4 * k})`; ctx.beginPath(); ctx.roundRect(px - 6.5, py - 5.5, 13, 11, 2); ctx.fill();   // miếng vá
    ctx.setLineDash([2, 2]); _net(0.8, 'rgba(40,30,22,0.6)'); ctx.stroke(); ctx.setLineDash([]); }
  _net(0.9, `rgba(30,22,22,${0.28 * k})`); ctx.beginPath(); for (const n of [11, 12, 13]) { const yy = c.yEo - 4 + h(n) * 8, x0 = cx + (h(n + 3) - 0.5) * c.ww; ctx.moveTo(x0 - 6, yy); ctx.quadraticCurveTo(x0, yy - 2.5, x0 + 7, yy + 1); } ctx.stroke();   // nếp nhàu ngang eo
}
function banTay(cot, khuyu, mau, L, huong, dai = 1) {
  const a = Math.atan2(cot[1] - khuyu[1], cot[0] - khuyu[0]), lx = Math.cos(a - Math.PI / 2), ly = Math.sin(a - Math.PI / 2), cai = (huong[0] * lx + huong[1] * ly) >= 0 ? 1 : -1;
  ctx.save(); ctx.translate(cot[0], cot[1]); ctx.rotate(a - Math.PI / 2); ctx.scale(1.22, dai * 1.22);   /* 2026-12-12 anh duyệt: bàn tay to thêm 22 % — người lớn bàn tay ≈ mặt từ cằm tới chân tóc */
  // BÀN TAY CÓ NGÓN: lòng bàn tay + 4 ngón tách đầu (dài gầy, hơi xòe) + ngón cái — không còn tay cục (cỡ ngoài giữ như cũ ~17,5)
  for (const [fx, xo, fl] of [[-3.8, -0.9, 6.4], [-1.25, -0.25, 7.4], [1.25, 0.3, 7.1], [3.8, 0.95, 5.9]]) _to2(_chi2([[fx, 7.5], [fx + xo, 7.5 + fl]], [1.45, 1.2]), mau, L, { sau: 1.2, lw: 1.05 });
  const p = new Path2D(); p.moveTo(-5.2, 0); p.quadraticCurveTo(-6, 6, -5.2, 10.4); p.quadraticCurveTo(0, 11.6, 5.2, 10.4); p.quadraticCurveTo(6, 6, 5.2, 0); p.closePath();
  _to2(p, mau, L, { sau: 2.5, lw: 0.001 });
  _net(1.15); ctx.beginPath(); ctx.moveTo(-5, 9.6); ctx.quadraticCurveTo(-6, 6, -5.2, 0); ctx.lineTo(5.2, 0); ctx.quadraticCurveTo(6, 6, 5, 9.6); ctx.stroke();
  const th = new Path2D(); th.moveTo(cai * 4.5, 2.5); th.quadraticCurveTo(cai * 9.5, 5, cai * 8.5, 10.5); th.quadraticCurveTo(cai * 7, 12, cai * 5, 9); th.closePath(); _to2(th, mau, L, { sau: 1.5, lw: 1.1 });
  ctx.restore();
}

// GHẾ / ĐÔN gỗ cho dáng ngồi ghế: gheGo(x, y, s, goc) — y = sàn, vẽ TRƯỚC người
function gheGo(x, y, s, goc = 'thang', mau = '#5a4230', h = 1, phan) {   // phan: 'truoc' = gọi lần 2 SAU khi vẽ người — chỉ vẽ 2 chân gần máy + mép mặt ghế khi nhìn từ sau   // ghế gỗ 4 chân chiếu theo góc máy · h: tỉ lệ chiều cao người ngồi (trẻ con ghế thấp)
  const phi = typeof goc === 'number' ? goc : { thang: 0, '3q': 0.66, nghieng: Math.PI / 2, lung: Math.PI }[goc] ?? 0.66, c = Math.cos(phi), sn = Math.sin(phi);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const X = (px, pz) => px * c + pz * sn, Z = (px, pz) => -px * sn + pz * c, yS = -96 * h, hx = 31, hz = 22, z0 = -4;
  const goc4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * hx, z0 + b * hz]);
  const chan = goc4.map(([px, pz]) => ({ x: X(px, pz), d: Z(px, pz) })).sort((a, b) => a.d - b.d);
  const veChan = (k) => { const l = new Path2D(); l.rect(k.x - 2.6, yS + 6, 5.2, -yS - 6); _to2(l, _toi2(mau, k.d < 0 ? 0.68 : 0.82), [0.6, -0.6], { sau: 2 }); };
  if (phan === 'truoc') { if (c < -0.2) chan.slice(2).forEach(veChan); ctx.restore(); return; }
  chan.slice(0, 2).forEach(veChan);
  const mat = new Path2D(), dep = 7 * Math.abs(c) + 7 * Math.abs(sn);   // mặt ghế nhìn hơi từ trên: hình bình hành mỏng
  const xs = goc4.map(([px, pz]) => X(px, pz)), x0 = Math.min(...xs), x1 = Math.max(...xs);
  mat.rect(x0 - 2, yS - 2, x1 - x0 + 4, 8); _to2(mat, mau, [0.6, -0.6], { sau: 3 });
  _net(1, 'rgba(255,255,255,0.12)'); ctx.beginPath(); ctx.moveTo(x0, yS - 1); ctx.lineTo(x1, yS - 1); ctx.stroke();
  chan.slice(2).forEach(veChan); void dep;
  ctx.restore();
}

// trang phục: dai = mép dưới áo (y) · xoe = loe gấu · tayNgan / tayRong · van() hoa văn · chiTiet() cổ áo, khuy, dải vải
const NV2_AO = {
  thun: { dai: -150, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-9), K.yCo + 1); ctx.quadraticCurveTo(K.nen(0), K.yCo + 12, K.nen(9), K.yCo + 1); ctx.stroke(); } },
  somi: { dai: -146, chiTiet: (o, K) => { if (K.ngh) return; _net(); const x = K.nen(0) + K.q * 3; ctx.beginPath(); ctx.moveTo(K.nen(-10), K.yCo); ctx.lineTo(x - 1, K.yCo + 14); ctx.lineTo(K.nen(10), K.yCo); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, K.yCo + 14); ctx.lineTo(x, K.hem); ctx.stroke(); ctx.fillStyle = NV2.vien; for (let y = K.yCo + 26; y < K.hem; y += 20) { ctx.beginPath(); ctx.arc(x + 3, y, 1.3, 0, 7); ctx.fill(); } } },
  khoac: { dai: -146, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-11), K.yCo - 2); ctx.lineTo(K.nen(-4), K.yCo + 22); ctx.lineTo(K.nen(2), K.hem); ctx.moveTo(K.nen(11), K.yCo - 2); ctx.lineTo(K.nen(5), K.yCo + 22); ctx.stroke(); } },
  ngu: { dai: -150, van: () => { ctx.strokeStyle = 'rgba(225,232,240,0.14)'; ctx.lineWidth = 2.2; for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -330); ctx.lineTo(i * 8, 0); ctx.stroke(); } for (let y = -330; y <= 0; y += 8) { ctx.beginPath(); ctx.moveTo(-90, y); ctx.lineTo(90, y); ctx.stroke(); } },   // caro phủ hết chiều cao: ngồi/quỳ thân thấp vẫn là caro
    chiTiet: (o, K) => NV2_AO.somi.chiTiet(o, K) },
  baBa: { dai: -138, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-8), K.yCo + 2); ctx.quadraticCurveTo(K.nen(0), K.yCo + 9, K.nen(8), K.yCo + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(K.nen(0), K.yCo + 8); ctx.lineTo(K.nen(0), K.hem); ctx.stroke(); ctx.fillStyle = NV2.vien; for (let y = K.yCo + 22; y < K.hem - 4; y += 18) { ctx.beginPath(); ctx.arc(K.nen(0) + 3, y, 1.3, 0, 7); ctx.fill(); } } },
  aoDai: { dai: -46, xoe: 4, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(0), K.yCo + 4); ctx.quadraticCurveTo(K.nen(14), K.yCo + 10, K.nen(K.sw - 8), K.yVai + 30); ctx.stroke();
            if (K.vaiAo) { ctx.fillStyle = K.vaiAo; } } },
  caSa: { dai: -14, xoe: 8, tayRong: true, luonVe: true, chiTiet: (o, K) => {
      if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-9), K.yCo + 2); ctx.lineTo(K.nen(10), K.yEo + 10); ctx.stroke();
      if (K.vaiAo) { const p = new Path2D(); p.moveTo(K.nen(-K.sw + 2), K.yVai + 4); p.lineTo(K.nen(-K.sw + 16), K.yVai - 2); p.lineTo(K.nen(K.ww + 8), K.yEo + 34); p.lineTo(K.nen(K.ww - 6), K.yEo + 48); p.closePath(); ctx.fillStyle = K.vaiAo; ctx.fill(p); ctx.stroke(p); } } },
  lam: { dai: -18, xoe: 6, tayRong: true, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-9), K.yCo + 2); ctx.lineTo(K.nen(10), K.yEo + 6); ctx.stroke(); } },
  dam: { dai: -96, xoe: 14, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(-9), K.yCo + 1); ctx.quadraticCurveTo(K.nen(0), K.yCo + 12, K.nen(9), K.yCo + 1); ctx.moveTo(K.nen(-K.ww), K.yEo); ctx.quadraticCurveTo(0, K.yEo + 5, K.nen(K.ww), K.yEo); ctx.stroke(); } },
  dongPhuc: { dai: -150, tayNgan: true, chiTiet: (o, K) => NV2_AO.somi.chiTiet(o, K) },
  tang: { dai: -40, xoe: 10, tayRong: true, chiTiet: (o, K) => { if (K.ngh) return; _net(); ctx.beginPath(); ctx.moveTo(K.nen(0), K.yCo + 4); ctx.lineTo(K.nen(0), K.hem); ctx.stroke(); ctx.fillStyle = '#d8d4c8'; ctx.fillRect(K.nen(-K.ww - 2), K.yEo - 2, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 6); } },
  blouse: { dai: -120, chiTiet: (o, K) => { NV2_AO.khoac.chiTiet(o, K); if (o.ongNghe) _ongNghe(K); } },   // áo blouse mở vạt (ve áo như áo khoác) · o.ongNghe: ống nghe quàng cổ
};

// ỐNG NGHE Y TẾ quàng cổ (bác sĩ): dây cao su vòng sau gáy, một đầu thõng xuống ngực là mặt nghe tròn, đầu kia là chạc chữ Y với 2 núm tai nghe
function _ongNghe(K) {
  const DAY = '#1D252F', KIM = '#969CA0', y0 = K.yCo + 2, dai = Math.min(56, (K.yEo - K.yCo) * 0.78);
  const day = (pts, w = 3.2) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = NV2.vien; ctx.lineWidth = w + 2; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.strokeStyle = DAY; ctx.lineWidth = w; ctx.stroke(); };
  const matNghe = (x, y) => { ctx.fillStyle = KIM; ctx.strokeStyle = NV2.vien; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, 6.2, 6.2, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(29,37,47,0.55)'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); };
  if (K.ngh) {   // nhìn nghiêng: dây từ gáy vòng qua vai xuống trước ngực, mặt nghe trước ngực
    const xf = K.nen(0), xc = xf * 0.25; day([[xc, y0 - 3], [xc + (xf - xc) * 0.6, y0 + 8], [xf - Math.sign(xf || 1) * 3, y0 + dai * 0.55], [xf - Math.sign(xf || 1) * 4, y0 + dai]]); matNghe(xf - Math.sign(xf || 1) * 4, y0 + dai + 5); return; }
  const xa = K.nen(-11), xb = K.nen(11);
  day([[xa, y0], [K.nen(-13), y0 + dai * 0.5], [K.nen(-12), y0 + dai]]); matNghe(K.nen(-12), y0 + dai + 5);   // nhánh mặt nghe
  const yY = y0 + dai * 0.62; day([[xb, y0], [K.nen(12.5), y0 + dai * 0.35], [K.nen(12), yY]]);   // nhánh tai nghe: tới chạc Y
  for (const d of [-4.5, 4.5]) { day([[K.nen(12), yY], [K.nen(12 + d), yY + 13]], 2.2); ctx.fillStyle = KIM; ctx.strokeStyle = NV2.vien; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(K.nen(12 + d), yY + 15, 2.6, 0, 7); ctx.fill(); ctx.stroke(); }   // 2 ống kim loại + núm tai
}
// ---------------------------------------------------------------- ĐẦU (gốc = tâm đầu, đầu cao ~50, rộng ~38)
function tocSau(o, L, m) {   // tóc sau lưng: vẽ SAU thân áo
  const nu = o.gioi === 'nu', tuoi = o.tuoi || 'tre', gia = tuoi === 'gia', trung = tuoi === 'trung', toc = o.toc || (nu ? 'dai' : 'ngan');
  const tocMau = o.tocMau || (gia ? '#a7a3a0' : trung ? '#2a2526' : '#181517');
  TOC_SAU[toc]?.(o, { ngh: m.ngh, lung: m.lung, q: m.q, tocMau, rim: { rim: true, sau: 4 }, L, nu, be: tuoi === 'be', gia, dx: m.ngh ? 0 : m.q * 7 });
}
// khuôn cằm-quai hàm: (bề ngang w) → [y bắt đầu quai hàm, điểm uốn x, y, góc hàm x, y cằm, nửa bề ngang cằm]
const KHUON_NV2 = {   // nửa phải khuôn mặt, đi từ thái dương xuống cằm — toàn ĐƯỜNG THẲNG vát góc (nét kênh: mặt góc cạnh như mặt ma avatar), không tròn
  vuong:    (w) => [[w, 9], [w - 1.5, 19], [w * 0.5, 27], [w * 0.28, 28]],
  dai:      (w) => [[w - 0.3, 12], [w * 0.62, 25.5], [w * 0.26, 30], [w * 0.1, 30.5]],
  nhon:     (w) => [[w - 0.4, 6], [w * 0.62, 20], [w * 0.16, 29], [w * 0.05, 29.5]],
  traiXoan: (w) => [[w - 0.2, 8], [w * 0.7, 21], [w * 0.24, 28.2], [w * 0.1, 28.5]],
  gay:      (w) => [[w - 0.4, 4], [w - 2.8, 14], [w * 0.6, 24.5], [w * 0.22, 29.5], [w * 0.08, 29.8]],
  luc:      (w) => [[w + 0.4, 9], [w * 0.74, 21.5], [w * 0.34, 26], [w * 0.15, 26.3]],
};
function dauNguoi(t, o, L, m) {
  const nu = o.gioi === 'nu', tuoi = o.tuoi || 'tre', be = tuoi === 'be', gia = tuoi === 'gia', trung = tuoi === 'trung';
  const toc = o.toc || (nu ? 'dai' : 'ngan'), tocMau = o.tocMau || (gia ? '#a7a3a0' : trung ? '#2a2526' : '#181517'), q = m.q, ngh = m.ngh, lung = m.lung;
  const dx = ngh ? 0 : q * 7, net = o.net || 0, V = NV2_NET[net % 10], F = o.mt || {};
  const rim = { rim: true, sau: 4 }, c = { ngh, lung, q, tocMau, rim, L, nu, be, gia, dx, cui: m.cui || 0 };   // cui: mũ/khăn biết đầu đang cúi (khăn sô lúc lạy)
  const dauP = () => { const p = new Path2D();
    if (ngh) {
      p.moveTo(-17, -6); p.quadraticCurveTo(-19, -25, 2, -25); p.quadraticCurveTo(17, -24, 18, -8); p.lineTo(19, -2);
      const nm = (F.mui || 0) * 0.7 * (F.muiKieu === 'nut' ? 0.5 : 1), cy = ({ dai: 4, nhon: 3, gay: 3.5, traiXoan: 2, vuong: 2.5, luc: 0 }[F.khuon] ?? 1.5) * (be ? 0.5 : 1), cn = F.khuon === 'nhon' || F.khuon === 'traiXoan' ? -1.5 : F.khuon === 'vuong' ? 1 : 0;   // nghiêng: mũi, cằm theo khuôn riêng
      p.quadraticCurveTo(22 + nm * 0.5, 4, 24.5 + nm, 7 + nm * 0.3); p.lineTo(19.5, 9.5); p.quadraticCurveTo(20.5, 12, 19.5, 14); p.quadraticCurveTo(21, 16, 19, 18.5);
      p.quadraticCurveTo((be ? 18 : 17) + cn, (gia ? 24 : 23) + cy, (nu ? 10 : 12) + cn, 24 + cy); p.quadraticCurveTo(nu ? 2 : 0, 24 + cy, -6, 17 + cy * 0.6); p.quadraticCurveTo(-15, 12, -17, -6); }
    else if (lung) { const w = (be ? 20.5 : nu ? 18 : 19) + V[0] * 0.35;   // nhìn từ sau: sọ tròn, thu vào gáy
      p.moveTo(-w, -4); p.quadraticCurveTo(-w, -25, 0, -25); p.quadraticCurveTo(w, -25, w, -4); p.quadraticCurveTo(w + 0.5, 8, w - 4, 15); p.quadraticCurveTo(w - 9, 20, w - 11, 26);
      p.lineTo(-(w - 11), 26); p.quadraticCurveTo(-(w - 9), 20, -(w - 4), 15); p.quadraticCurveTo(-w - 0.5, 9, -w, -4); }
    else { const w = (be ? 20.5 : nu ? 18 : 19) + V[0] * 0.35 + (F.rong || 0) * (be ? 0.5 : 1), cx = (v) => v + (v > 0 ? -q * 2.5 : 0);
      const kh = KHUON_NV2[F.khuon] ? F.khuon : be ? 'luc' : nu ? 'traiXoan' : 'vuong', ds = KHUON_NV2[kh](w).map(([x, y]) => [x, be ? y * 0.9 : y]);
      if (typeof NV2_KIEU_MAT === 'undefined' || NV2_KIEU_MAT !== 'vat') { const [a1, a2, a3, a4] = [ds[0], ds[ds.length - 3] || ds[0], ds[ds.length - 2], ds[ds.length - 1]];   // mặt thon: cùng khung xương nhưng đường cong mềm
        p.moveTo(cx(-w), -4); p.quadraticCurveTo(cx(-w), -25, 0, -25); p.quadraticCurveTo(cx(w), -25, cx(w), -4); p.lineTo(cx(a1[0]), a1[1]); p.quadraticCurveTo(cx(a2[0] + 1.5), a2[1] + 2, cx(a3[0]), a3[1]); p.quadraticCurveTo(cx(a4[0] + 2), a4[1] + 0.8, 0, a4[1] + 0.6);
        p.quadraticCurveTo(cx(-a4[0] - 2), a4[1] + 0.8, cx(-a3[0]), a3[1]); p.quadraticCurveTo(cx(-a2[0] - 1.5), a2[1] + 2, cx(-a1[0]), a1[1]); p.lineTo(cx(-w), -4); p.closePath(); }
      else {
      p.moveTo(cx(-w), -4); p.lineTo(cx(-w * 0.86), -18); p.lineTo(cx(-w * 0.42), -24.5); p.lineTo(cx(w * 0.42), -24.5); p.lineTo(cx(w * 0.86), -18); p.lineTo(cx(w), -4);   // sọ vát: trán phẳng, hai góc thái dương
      ds.forEach(([x, y]) => p.lineTo(cx(x), y)); [...ds].reverse().forEach(([x, y]) => p.lineTo(cx(-x), y)); p.closePath(); } }
    p.closePath(); return p; };
  if (m.dinh) {   // cúi lạy nhìn từ trước: thấy ĐỈNH ĐẦU, tóc dài xõa xuống sàn
    const coToc = toc !== 'troc' && toc !== 'hoi';
    if (toc === 'dai' || toc === 'ngang' || toc === 'buoc') { const f = new Path2D(); f.moveTo(-17, -4); f.quadraticCurveTo(-27, 6, -31, 15); f.quadraticCurveTo(0, 21, 31, 15); f.quadraticCurveTo(27, 6, 17, -4); f.closePath(); _to2(f, tocMau, L, { sau: 3 }); }
    const e = new Path2D(); e.ellipse(0, 2, 19, 17, 0, 0, Math.PI * 2); _to2(e, coToc ? tocMau : m.da, L, { sau: 5 });
    if (toc === 'hoi') { _net(6, tocMau); ctx.beginPath(); ctx.ellipse(0, 2, 16, 14, 0, Math.PI + 0.25, 2 * Math.PI - 0.25); ctx.stroke(); }   // hói: vành tóc quanh gáy (phía trên khi cúi lạy)
    if (toc === 'bui') { const b = new Path2D(); b.ellipse(0, -15, 10, 7.5, 0, 0, 7); _to2(b, tocMau, L, { sau: 3 });   // búi tóc sau gáy: cúi lạy thì búi chổng lên phía trên đỉnh đầu
      _net(0.9, 'rgba(0,0,0,0.28)'); ctx.beginPath(); ctx.ellipse(0, -15, 6, 4, 0, 0.3, Math.PI * 2 - 0.3); ctx.stroke(); }
    if (coToc) { _net(1, 'rgba(0,0,0,0.22)'); ctx.beginPath(); for (const k of [-11, -5.5, 5.5, 11]) { ctx.moveTo(k * 1.2, 17); ctx.quadraticCurveTo(k, 4, k * 0.4, -9); } ctx.stroke();   // sợi tóc chải ngược về búi / gáy
      _net(1, 'rgba(255,255,255,0.13)'); ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(2, 2, 0, 17); ctx.stroke(); }
    if (o.mu) MU_NV[o.mu]?.(o, Object.assign({}, c, { lung: true }));
    return;
  }
  // 3/4 SAU: khối tóc/gáy phình về phía sau đầu (giãn sang trái, giữ mép phải), phía mặt lộ một dải má + tai
  const b34 = lung ? m.sau34 || 0 : 0, gian = (fn) => { if (!b34 || toc === 'troc' || toc === 'hoi') return fn(); ctx.save(); ctx.translate(-21 * 0.3 * b34, 0); ctx.scale(1 + 0.3 * b34, 1); fn(); ctx.restore(); };
  if (lung) gian(() => TOC_SAU[toc]?.(o, c));
  const che = toc === 'dai' || toc === 'ngang';
  if (lung && !che && b34 <= 0.08) { const w = (be ? 20.5 : nu ? 18 : 19) + V[0] * 0.35; for (const sx of [-1, 1]) { const e = new Path2D(); e.ellipse(sx * (w + 0.5), 3, 3.8, 7, sx * 0.12, 0, 7); _to2(e, m.da, L, { sau: 2, lw: 1.2 }); } }
  if (!lung) {
    if (ngh) { const e = new Path2D(); e.ellipse(-3, 3, 4, 7, 0, 0, 7); if (!che) _to2(e, m.da, L, { sau: 2, lw: 1.2 }); }
    else if (!che) { for (const ex of [-19 + q * 1.5, 19 - q * 4]) { const e = new Path2D(); e.ellipse(ex, 3, 4, 7, 0, 0, 7); _to2(e, m.da, L, { sau: 2, lw: 1.2 }); } }
  }
  _to2(dauP(), m.da, L, { sau: 5 });
  { const tai = Math.min(0.28, o.tai ?? ({ so: 0.12, kinhHai: 0.26 }[o.mat] ?? 0));   // MẶT TÁI khi sợ: phủ xám lạnh #8E9A9C lên da, tối đa 0,28 (quá 0,3 người sống đọc thành ma) — không đổi daMau
    if (tai > 0 && !o.daMau && !o.ma) { ctx.save(); ctx.clip(dauP()); ctx.globalAlpha = tai; ctx.fillStyle = '#8E9A9C'; ctx.fillRect(-60, -60, 120, 120); ctx.restore(); } }
  if (!lung) { const cu = ngh ? 0 : m.cui || 0;   // cúi đầu nhìn từ trước/3-4: mắt mũi miệng dồn xuống, mắt nhìn xuống
    if (cu > 0) { ctx.save(); ctx.translate(0, cu * 9); ctx.scale(1, 1 - cu * 0.25); }
    _matNV2(t, cu > 0.15 ? Object.assign({}, o, { nhin: [(o.nhin || [0, 0])[0], 1] }) : o, { ngh, q, dx, nu, be, gia, trung, net });
    if (cu > 0) ctx.restore(); }
  { const N = window.KD_NGUON, bg = o.bongGat ?? (N ? 0.34 : 0);   // BÓNG GẮT NỬA MẶT: chỉ cảnh đêm có nguồn sáng (KD_NGUON) — phía khuất đèn chìm tối, cạnh cứng; multiply #3A3036 ≤ 0,38 (luồng màu duyệt), không đen kịt
    if (bg > 0 && !lung && !o.ma && !o.daMau) { const T = ctx.getTransform(), nx = N ? N[0] - T.e : -1, mat = Math.sign(T.a || 1) * Math.sign(nx || -1), bien = ngh ? 4 : dx;   // mat: phía +x cục bộ có quay về đèn không
      ctx.save(); ctx.clip(dauP()); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#3A3036';
      /* 2026-12-12 anh duyệt: mép bóng CONG theo khối mặt (trán → hốc mắt lõm vào → gò má lồi ra sáng → quai hàm) thay đường thẳng dọc; mép mềm 2 lớp — hết "mặt nạ chia đôi" */
      const sd = mat > 0 ? -1 : 1;
      const mep = (d) => { const p = new Path2D(), X = (k) => bien + sd * (k + d); p.moveTo(X(1.5), -80); p.lineTo(X(1.5), -24); p.bezierCurveTo(X(0.5), -12, X(-3.5), -6, X(-4), 2); p.bezierCurveTo(X(-4.5), 9, X(1), 15, X(3.5), 24); p.lineTo(X(3.5), 80); p.lineTo(bien + sd * 90, 80); p.lineTo(bien + sd * 90, -80); p.closePath(); return p; };
      const A = Math.min(0.38, bg), n = 10; for (let i = 0; i < n; i++) { ctx.globalAlpha = 1 - Math.pow(1 - A, 1 / n); ctx.fill(mep(-2.7 + i * 0.6)); } ctx.restore(); } }   // 5 lớp chồng: lõi đậm đúng A, mép chuyển mềm ~5 px
  gian(() => TOC_TRUOC[toc]?.(o, c));
  if (lung && !['troc', 'hoi'].includes(toc) && !o.mu) gian(() => {   // sau đầu: xoáy tóc, sợi tóc chải xuống gáy, vệt bóng — không còn là khối đen trơn
    const dai = toc === 'dai' || toc === 'ngang', yE = dai ? 30 : toc === 'ngan' || toc === 'vuot' ? 18 : 14, cx = 3, cy = -17;
    ctx.save(); ctx.lineCap = 'round'; _net(1, 'rgba(255,255,255,0.11)');
    ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0.3, 5.2); ctx.stroke();
    for (const k of [-0.9, -0.4, 0.15, 0.7]) { ctx.beginPath(); ctx.moveTo(cx + k * 4, cy + 3); ctx.quadraticCurveTo(cx + k * 20, cy + 14, k * 17, yE - Math.abs(k) * 6); ctx.stroke(); }
    _net(3.2, 'rgba(255,255,255,0.08)'); ctx.beginPath(); ctx.arc(0, -4, 17, -2.55, -1.55); ctx.stroke(); ctx.restore(); });
  if (b34 > 0.08) {   // dải má, quai hàm và tai phía mặt (nhìn chéo từ sau)
    const w = (be ? 20.5 : nu ? 18 : 19) + V[0] * 0.35, vw = (4 + 6 * b34) * (che ? 0.75 : 1), m2 = new Path2D();
    m2.moveTo(w - vw * 0.5, -9); m2.quadraticCurveTo(w + 0.8, -6, w + 0.3, 2); m2.quadraticCurveTo(w, 13, w - vw * 0.7 - 2, nu || be ? 20 : 19.5);
    m2.quadraticCurveTo(w - vw - 3, 21, w - vw - 1.5, 15); m2.quadraticCurveTo(w - vw - 0.5, 2, w - vw * 0.5, -9); m2.closePath(); _to2(m2, m.da, L, { sau: 4, lw: 1.3 });
    if (!che) { const ex = w - vw + 1.5, e = new Path2D(); e.ellipse(ex, 3, 3.6, 6.6, -0.12, 0, 7); _to2(e, m.da, L, { sau: 2, lw: 1.2 });
      _net(0.9, 'rgba(60,40,40,0.5)'); ctx.beginPath(); ctx.moveTo(ex + 1, -1.5); ctx.quadraticCurveTo(ex - 1.6, 2, ex + 0.6, 6.5); ctx.stroke(); }
  }
  if (o.mu) (o.mu === 'nonLa' ? (f) => f() : gian)(() => MU_NV[o.mu]?.(o, c));   // khăn quấn ôm khối đầu nhìn chéo từ sau
  if (o.kinh && !lung) { const cuK = ngh ? 0 : m.cui || 0; ctx.save(); if (cuK > 0) { ctx.translate(0, cuK * 9); ctx.scale(1, 1 - cuK * 0.25); }   // kính đi theo mặt khi cúi
  if (o.kinh && !lung) { _net(1.3); const ex = ngh ? [[13, -1]] : [[-8.5 + dx, -1], [8.5 + dx, -1]]; ex.forEach(([a, b]) => { ctx.beginPath(); ctx.roundRect(a - 6.5, b - 4.5, 13, 9, 2.5); ctx.stroke(); }); if (!ngh) { ctx.beginPath(); ctx.moveTo(-2 + dx, -1); ctx.lineTo(2 + dx, -1); ctx.stroke(); } } ctx.restore(); }
}

function _matNV2(t, o, m) {
  const bc = o.mat || 'binh', nh = o.nhin || [0, 0], { ngh, q, dx, nu, be, gia, trung, net } = m, V = NV2_NET[net % 10], F = o.mt || {}, mT = F.matTo ?? 1, hip = F.matHip || 0;
  const KM = window.DN_MAT_TO ?? ({ so: 1.3, kinhHai: 1.45 }[bc] ?? 1),   /* mắt chỉ to khi sợ: bình thường hiền, sợ thì trợn — người xem thấy sự THAY ĐỔI */ lechMat = (net % 3 - 1) * 0.6 + (F.matCach || 0), rongMat = (1 + (KM - 1) * 0.35) * (be ? 6 : nu ? 5.4 : gia ? 4.6 : 5) * (1 + V[3] * 0.15) * mT, caoMat = KM * (be ? 4.2 : nu ? 3.3 : gia ? 2.4 : 3) * (1 + V[3] * 0.15) * mT * (1 - 0.35 * hip) * ({ so: 1.15, kinhHai: 1.3, lo: 1.05, nghi: 0.6, gian: 0.75, nham: 0, cuoi: 0.7 }[bc] ?? 1);
  const tach = (KM - 1) * (be ? 5 : 2.2), eyes = ngh ? [[13.5, -1, 0.72]] : [[-8.5 - tach - lechMat + dx * (1 - q * 0.3), -1, 1 - q * 0.3], [8.5 + tach + lechMat + dx * (1 + q * 0.1), -1, 1]];   // mắt to: tách xa hơn, không chạm nhau thành gọng kính
  if (F.goMa && !be) { _net(0.9, 'rgba(50,30,30,0.32)'); ctx.beginPath(); for (const sd of ngh ? [1] : [-1, 1]) { const gx = (ngh ? 9 : sd * 12.5) + dx * (sd > 0 ? 1.1 : 0.8); ctx.moveTo(gx - sd * 1.5, 5); ctx.quadraticCurveTo(gx + sd * 0.8, 9, gx - sd * 0.6, 12.5); } ctx.stroke(); }   // gò má
  if (F.tham && !be) eyes.forEach(([ex, ey, sc]) => { ctx.fillStyle = 'rgba(70,45,70,0.22)'; ctx.beginPath(); ctx.ellipse(ex, ey + caoMat + 2.6, rongMat * sc * 0.9, 2, 0, 0, 7); ctx.fill(); });   // quầng thâm
  if (F.nep && !be) { _net(0.8, `rgba(50,30,30,${0.3 * F.nep})`); ctx.beginPath(); for (const k of [0, 1, 2]) { const yy = -13.5 - k * 3, ww = 7 - k * 1.2; ctx.moveTo(dx - ww, yy); ctx.quadraticCurveTo(dx, yy - 1.4, dx + ww, yy); } ctx.stroke(); }   // nếp trán
  if (F.ruoi) { const [rx, ry] = F.ruoi; if (!ngh || rx > 0) { ctx.fillStyle = '#2a1c1c'; ctx.beginPath(); ctx.arc((ngh ? rx * 0.8 + 6 : rx) + dx * 1.1, ry, 0.95, 0, 7); ctx.fill(); } }   // nốt ruồi
  eyes.forEach(([ex, ey, sc]) => {
    const r = rongMat * sc;
    if (!be && (bc === 'so' || bc === 'kinhHai' || o.tai > 0.15)) { ctx.fillStyle = `rgba(90,74,80,${bc === 'kinhHai' ? 0.35 : 0.24})`; ctx.beginPath(); ctx.ellipse(ex, ey + caoMat + 2.4, r * 0.95, 2.4, 0, 0, 7); ctx.fill(); }   // quầng thâm khi sợ (#5A4A50, luồng màu duyệt)
    if (!be && (gia || trung || F.tham)) { _net(1.6, 'rgba(90,62,80,0.28)'); ctx.beginPath(); ctx.moveTo(ex - r * 0.75, ey + caoMat + 1.4); ctx.quadraticCurveTo(ex, ey + caoMat + 3, ex + r * 0.75, ey + caoMat + 1.2); ctx.stroke(); }
    if (gia) { _net(0.9, 'rgba(60,40,40,0.55)'); ctx.beginPath(); ctx.arc(ex, ey + 4.8, r * 0.85, 0.35, Math.PI - 0.35); ctx.stroke(); const ra = ex > dx ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex + ra * (r + 1.5), ey - 1); ctx.lineTo(ex + ra * (r + 4), ey - 2.5); ctx.moveTo(ex + ra * (r + 1.5), ey + 1); ctx.lineTo(ex + ra * (r + 4), ey + 2); ctx.stroke(); }
    if (caoMat < 0.3) { _net(1.4); ctx.beginPath(); ctx.moveTo(ex - r, ey); ctx.quadraticCurveTo(ex, ey + 2.2, ex + r, ey); ctx.stroke(); }
    else {
      const xe = F.matXech ?? V[4] * 0.6, ngo = ex > dx ? 1 : -1, cup = F.matKieu === 'cup' ? 1.4 : 0, yl = ey + 0.4 + (ngo < 0 ? cup - xe : 0), yr = ey - 0.3 + (ngo > 0 ? cup - xe : 0), duoi = F.matKieu === 'tron' ? 1.4 : F.matKieu === 'hip' ? 0.7 : 1;
      const e = new Path2D(); e.moveTo(ex - r, yl); e.quadraticCurveTo(ex - r * 0.2, ey - caoMat * 1.25, ex + r, yr); e.quadraticCurveTo(ex + r * 0.1, ey + caoMat * duoi, ex - r, yl); e.closePath();
      ctx.fillStyle = '#ece8e0'; ctx.fill(e);
      ctx.save(); ctx.clip(e); const ir = (1 + (KM - 1) * 0.45) * (be ? 3.1 : 2.4) * ({ so: 0.75, kinhHai: 0.55 }[bc] ?? 1) * (ngh ? 0.9 : 1), ix = ex + nh[0] * r * 0.45 + (ngh ? 1.2 : 0), iy = ey + nh[1] * 1.2;
      ctx.fillStyle = '#2b2220'; ctx.beginPath(); ctx.arc(ix, iy, ir + 0.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c0909'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.55, 0, 7); ctx.fill();
      if (bc !== 'kinhHai') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(ix + 0.9, iy - 0.9, 0.7, 0, 7); ctx.fill(); }
      ctx.restore();
      _net(nu ? 1.9 : 1.4); ctx.beginPath(); ctx.moveTo(ex - r - (nu ? 0.8 : 0), ey + 0.6); ctx.quadraticCurveTo(ex - r * 0.2, ey - caoMat * 1.25, ex + r + (nu ? 1 : 0), ey - 0.6); ctx.stroke();
      if (hip > 0.1) { _net(1.1 + hip, 'rgba(40,25,25,0.55)'); ctx.beginPath(); ctx.moveTo(ex - r * 1.05, ey - caoMat * 0.6); ctx.quadraticCurveTo(ex, ey - caoMat * 1.5 - 1.2 * hip, ex + r * (ex > dx && q > 0 && !ngh ? 0.8 : 1.05), ey - caoMat * 0.7); ctx.stroke(); }   // mí trên sụp
      _net(0.9); ctx.beginPath(); ctx.moveTo(ex - r * 0.7, ey + caoMat * 0.75); ctx.quadraticCurveTo(ex, ey + caoMat * 1.05, ex + r * 0.75, ey + caoMat * 0.55); ctx.stroke();
      if (!be && !gia && !nu) { _net(0.8, 'rgba(30,20,20,0.45)'); ctx.beginPath(); ctx.moveTo(ex - r * 0.6, ey - caoMat * 1.25 - 1.6); ctx.quadraticCurveTo(ex, ey - caoMat * 1.6 - 1.8, ex + r * 0.8, ey - caoMat * 1.1 - 1.4); ctx.stroke(); }
    }
    const mayY = ey - (be ? 8.5 : 7.5) - (KM - 1) * 9 - (F.mayCao || 0) - (o._mayNhuong || 0) - ({ so: 1.8, kinhHai: 2.6, buon: 0.6, lo: 0.9 }[bc] ?? 0), trong = ngh ? -1 : (ex < dx ? 1 : -1);
    const ng0 = { lo: [-2.2, 1.3], so: [-1.6, 1], kinhHai: [-2.2, 1.4], buon: [-2.4, 1.6], nghi: [0.8, -1], gian: [2.6, -1.4], cuoi: [0, 0.4] }[bc] || [0, 0], ng = [ng0[0] + 1.2 * (F.mayXech || 0), ng0[1] - 1.4 * (F.mayXech || 0)];
    ctx.lineWidth = Math.max(1, (nu ? 1.5 : be ? 1.3 : gia ? 1.6 : 2.3) + V[2] + (F.may || 0)); ctx.strokeStyle = gia ? '#7d7570' : '#1d1719'; ctx.lineCap = 'round';
    ctx.beginPath(); const thu = !ngh && ex > dx && q > 0 ? 1 - 0.45 * q : 1, xi = ex + trong * r * 0.9, xo = ex - trong * (r + 1.2) * thu;   // mắt xa ở góc 3/4: đuôi mày thu vào, không lòi ra ngoài má ctx.moveTo(xi, mayY + ng[0]); ctx.quadraticCurveTo(ex, mayY - (nu ? 2.2 : 1.2) + ng[0] * 0.4, xo, mayY + 1 + ng[1]); ctx.stroke();
  });
  const mui = (be ? 6 : nu ? 8 : 10) + V[1] + (F.mui || 0), mT2 = F.muiTo ?? 1;
  if (!ngh) { _net(1.25); const nx = dx * 1.35 + 0.5; ctx.beginPath(); const nut = F.muiKieu === 'nut'; ctx.moveTo(nx + (nut ? 1.8 : 1), nut ? mui * 0.5 : 0.5); ctx.quadraticCurveTo(nx + 2.8, mui * 0.75, nx + 2.4, mui); ctx.stroke(); ctx.beginPath(); ctx.moveTo(nx - 3.2 * mT2, mui + 0.6); ctx.quadraticCurveTo(nx, mui + 2.4, nx + 3 * mT2, mui + 0.6); ctx.stroke(); }
  if (trung || gia) { _net(gia ? 1.1 : 0.8, 'rgba(50,30,30,0.5)'); if (!ngh) { ctx.beginPath(); ctx.moveTo(dx - 6, 10); ctx.quadraticCurveTo(dx - 9, 15, dx - 7.5, 19); ctx.moveTo(dx + 8, 10); ctx.quadraticCurveTo(dx + 11, 15, dx + 9.5, 19); ctx.stroke(); }
    if (gia) { ctx.beginPath(); ctx.moveTo(dx - 9, -15); ctx.quadraticCurveTo(dx, -17, dx + 9, -15); ctx.moveTo(dx - 6, -18.5); ctx.quadraticCurveTo(dx, -20, dx + 6, -18.5); ctx.stroke(); } }
  const dongNoi = (o.noi || 0) > 0.06 || o._dangNoi, noi = o._dangNoi ? (o.noi || 0) : Math.max(o.noi || 0, bc === 'kinhHai' ? 0.9 : bc === 'so' ? 0.16 : 0) /* 2026-12-12: đang nói thì miệng theo giọng (khép được giữa chữ); IM mà sợ chỉ hé nhỏ, ĐỨNG YÊN */, my = be ? 15 : 16.5, mx = ngh ? 17 : dx * 1.2, mw = (ngh ? 3 : nu ? 5.6 : be ? 4.5 : 6.5) + (ngh ? 0 : V[5] * 0.6 + (F.mieng || 0)), my2 = my + Math.max(0, (F.mui || 0) * 0.35);
  const veMieng = () => {
  if (noi > 0.06) {   // miệng mở (anh chê há to đen ngòm, 2026-12-11): nói = hé vừa phải, môi trên phẳng, môi dưới cong; chỉ kinh hãi mới há rộng hơn
    const kh = bc === 'kinhHai', mo = new Path2D(); let h, w;
    if (kh) { h = 0.6 + 3.2 * Math.min(1, noi); w = mw * 0.46; mo.ellipse(mx + 0.6, my + h * 0.55, w, h, 0.18, 0, 7); }   // kinh hãi: miệng há méo lệch (không tròn đều)
    else { const tt = dongNoi ? (typeof t === 'number' ? t : 0) * 5.2 : 0, k = Math.floor(tt), f = tt - k, hs = (n) => { const v = Math.sin(n * 91.7 + mw * 13.1) * 43758.5453; return v - Math.floor(v); }, ss = f * f * (3 - 2 * f), rong = hs(k) + (hs(k + 1) - hs(k)) * ss;   // MIỆNG NÓI: mỗi tiếng một hình (a rộng · o tròn · e dẹt · m gần khép), chuyển êm giữa các tiếng
      const mo0 = Math.min(1, noi) * (0.55 + 0.45 * (hs(k + 7) + (hs(k + 8) - hs(k + 7)) * ss)); const hm = o._hinh; w = mw * (hm ? hm[0] : 0.42 + 0.4 * rong) * (ngh ? 0.8 : 1); h = 0.5 + 4.2 * mo0 * (hm ? hm[1] : 1.15 - 0.4 * rong);   // có chữ thoại: hình theo nguyên âm (tròn / rộng / bè); không có: xê dịch như cũ   // to hơn để thấy ở cỡ video
      mo.moveTo(mx - w, my); mo.quadraticCurveTo(mx, my - h * 0.28, mx + w, my); mo.quadraticCurveTo(mx + w * 0.55, my + h * 1.5, mx, my + h * 1.55); mo.quadraticCurveTo(mx - w * 0.55, my + h * 1.5, mx - w, my); mo.closePath(); }   // môi trên phẳng, môi dưới tròn — không há đen ngòm   // miệng tròn nhỏ (chữ o): không cong kiểu cười, không đen ngòm, không răng
    ctx.fillStyle = '#5a2c2c'; ctx.fill(mo); _net(1.1); ctx.stroke(mo);
    if (h > 1.6) { ctx.save(); ctx.clip(mo); ctx.fillStyle = 'rgba(160,84,84,0.75)'; ctx.beginPath(); ctx.ellipse(mx, my + h * (kh ? 1.3 : 1.45), w * 0.7, h * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  else { _net(1.3); ctx.beginPath(); const cong = { cuoi: -1.8, buon: 1.6, lo: 1.1, so: 0.8, gian: 1, nghi: 0.6 }[bc] ?? 0; ctx.moveTo(mx - mw, my + cong * 0.5); ctx.quadraticCurveTo(mx, my - cong, mx + mw, my + cong * 0.5 - (bc === 'nghi' ? 1.2 : 0)); ctx.stroke();
    if (F.miengKieu === 'day' && !ngh) { _net(1, 'rgba(40,20,20,0.6)'); ctx.beginPath(); ctx.moveTo(mx - mw * 0.45, my + 3.2); ctx.quadraticCurveTo(mx, my + 5, mx + mw * 0.45, my + 3.2); ctx.stroke(); }   // môi dưới
    if ((nu || F.moi) && !ngh) { ctx.fillStyle = `rgba(150,80,80,${nu ? 0.35 + 0.2 * (F.moi || 0) : 0.18 * F.moi})`; ctx.beginPath(); ctx.ellipse(mx, my + 2, mw * 0.6, 1.4 + 0.6 * (F.moi || 0), 0, 0, 7); ctx.fill(); } }
  };
  if (o.rau && noi > 0.06) { RAU_NV[o.rau]?.(o, { ngh, dx, mx, my, noi }); veMieng(); } else { veMieng(); if (o.rau) RAU_NV[o.rau]?.(o, { ngh, dx, mx, my, noi }); }   // đang nói: miệng vẽ đè lên râu (râu không che miệng)
  if (bc === 'so' || bc === 'kinhHai') { ctx.fillStyle = 'rgba(214,226,242,0.85)'; const gx = ngh ? -2 : -12.5 + dx * 0.5, gy = -14; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 2.6, gy + 5, gx, gy + 6); ctx.quadraticCurveTo(gx - 2.6, gy + 5, gx, gy); ctx.fill(); }   // giọt mồ hôi ở thái dương phía gần, nằm trong mặt
  if (o.nuocMat) { ctx.fillStyle = 'rgba(200,222,240,0.8)'; ctx.fillRect(-9 + dx, 2, 1.4, 10); }
}

const _tocTo = (p, c) => _to2(p, c.tocMau, c.L, c.rim);
const TOC_SAU = {
  dai: (o, c) => { const p = new Path2D(); if (c.ngh) { p.moveTo(2, -25); p.quadraticCurveTo(-26, -20, -24, 14); p.quadraticCurveTo(-26, 50, -20, 70); p.quadraticCurveTo(-8, 74, -2, 62); p.quadraticCurveTo(-6, 30, 0, 10); }
    else { p.moveTo(-20, -12); p.quadraticCurveTo(-27, 26, -24, 66); p.quadraticCurveTo(-10, 72, 0, 66); p.quadraticCurveTo(10, 72, 24, 66); p.quadraticCurveTo(27, 26, 20, -12); } p.closePath(); _tocTo(p, c); },
  ngang: (o, c) => { const p = new Path2D(); if (c.ngh) { p.moveTo(2, -25); p.quadraticCurveTo(-24, -20, -22, 10); p.quadraticCurveTo(-22, 24, -12, 28); p.lineTo(0, 14); } else { p.moveTo(-20, -10); p.quadraticCurveTo(-25, 14, -22, 28); p.lineTo(22, 28); p.quadraticCurveTo(25, 14, 20, -10); } p.closePath(); _tocTo(p, c); },
  buoc: (o, c) => { const p = new Path2D(), bx = c.ngh ? -16 : c.lung ? 0 : 17, L2 = c.lung ? 64 : 48, w = c.lung ? 9 : 6; p.moveTo(bx - w * 0.6, -16); p.quadraticCurveTo(bx - w * 1.6, 12, bx - w * 0.8, L2); p.quadraticCurveTo(bx + 1, L2 + 6, bx + w * 0.8, L2 - 4); p.quadraticCurveTo(bx + w * 0.9, 12, bx + w * 0.8, -12); p.closePath(); _tocTo(p, c); },
  bim: (o, c) => { for (const sx of c.ngh ? [-1] : [-1, 1]) { const p = new Path2D(), bx = sx * 22; p.moveTo(bx, -6); p.quadraticCurveTo(bx + sx * 10, 6, bx + sx * 4, 26); p.quadraticCurveTo(bx, 30, bx - sx * 3, 24); p.quadraticCurveTo(bx, 8, bx - sx * 2, -4); p.closePath(); _tocTo(p, c); } },
  bui: (o, c) => { const p = new Path2D(), bx = c.ngh ? -20 : 0, by = c.ngh ? -12 : -24; p.ellipse(bx, by, 10, 8, 0, 0, 7); _tocTo(p, c); },
};
const TOC_TRUOC = {
  ngan: (o, c) => { const p = new Path2D(); if (c.lung) { p.moveTo(-21, 2); p.quadraticCurveTo(-22.5, -28, 0, -28); p.quadraticCurveTo(22.5, -28, 21, 2); p.quadraticCurveTo(21.5, 11, 15, 17); p.quadraticCurveTo(9, 21, 7.5, 23.5); p.quadraticCurveTo(0, 22, -7.5, 23.5); p.quadraticCurveTo(-9, 21, -15, 17); p.quadraticCurveTo(-21.5, 11, -21, 2); }
    else if (c.ngh) { p.moveTo(-18, 6); p.quadraticCurveTo(-22, -28, 2, -28); p.quadraticCurveTo(20, -27, 19, -12); p.quadraticCurveTo(10, -17, 2, -14); p.quadraticCurveTo(-4, -6, -6, 2); p.quadraticCurveTo(-12, 0, -18, 6); }
    else { const d = c.dx; p.moveTo(-20, 0); p.quadraticCurveTo(-22, -29, d, -29); p.quadraticCurveTo(22, -29, 20 - c.q * 2.5, 0); p.lineTo(18 - c.q * 2.5, -8); p.quadraticCurveTo(10 + d, -19, -4 + d, -15); p.quadraticCurveTo(-13 + d, -13, -17, -8); }
    p.closePath(); _tocTo(p, c); },
  vuot: (o, c) => { TOC_TRUOC.ngan(o, c); if (!c.lung && !c.ngh) { _net(0.9, 'rgba(255,255,255,0.18)'); for (const xx of [-8, -2, 4, 10]) { ctx.beginPath(); ctx.moveTo(xx + c.dx, -17); ctx.quadraticCurveTo(xx + c.dx - 2, -24, xx + c.dx - 7, -27); ctx.stroke(); } } },
  hoi: (o, c) => { if (c.lung) { ctx.save(); const w = 19.5, cl = new Path2D(); cl.moveTo(-w, -4); cl.quadraticCurveTo(-w, -25, 0, -25); cl.quadraticCurveTo(w, -25, w, -4); cl.quadraticCurveTo(w + 0.5, 8, w - 4, 15); cl.quadraticCurveTo(w - 9, 20, w - 11, 26); cl.lineTo(-(w - 11), 26); cl.quadraticCurveTo(-(w - 9), 20, -(w - 4), 15); cl.quadraticCurveTo(-w - 0.5, 9, -w, -4); cl.closePath(); ctx.clip(cl);   // hói nhìn từ sau: đỉnh sọ trọc, nửa dưới sau gáy kín tóc bạc (không phải dải mỏng kiểu râu)
    const p = new Path2D(); p.moveTo(-w - 3, -11); p.quadraticCurveTo(-8, -6, 0, -6.5); p.quadraticCurveTo(8, -6, w + 3, -11); p.lineTo(w + 3, 32); p.lineTo(-w - 3, 32); p.closePath(); _tocTo(p, c);
    _net(0.9, 'rgba(0,0,0,0.18)'); for (let x = -14; x <= 14; x += 4.5) { const y0 = -3 + Math.abs(x) * 0.25; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x * 0.98, y0 + 9, x * 0.86, y0 + 17); ctx.stroke(); } ctx.restore();
    _net(0.8, 'rgba(255,255,255,0.22)'); for (const xx of [-12, -6, 0, 6, 12]) { ctx.beginPath(); ctx.moveTo(xx, -3 + Math.abs(xx) * 0.15); ctx.quadraticCurveTo(xx * 1.05, 5, xx * 0.8, 13); ctx.stroke(); } return; }   // hói: vành tóc móng ngựa sau gáy
    /* 2026-12-12 anh duyệt: vành tóc bạc xù nhẹ ôm sát sọ (thái dương → sau tai), màu bạc sáng, viền mảnh, mép ngoài gợn 3 lọn — hết "tai nghe" / "sừng" */
    const sang = (hex, k) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b2 = n & 255, f = (v) => Math.round(v + (225 - v) * k); return `rgb(${f(r)},${f(g)},${f(b2)})`; };
    const mau = sang(c.tocMau || '#798286', 0.45), toi = sang(c.tocMau || '#798286', 0.05);
    const ve = (sx, xa, y0, y1, day) => { const p = new Path2D(), h = y1 - y0; p.moveTo(xa, y0);
      for (let k = 0; k < 3; k++) { const ya = y0 + h * k / 3, yb = y0 + h * (k + 1) / 3; p.quadraticCurveTo(xa + sx * (day * 0.9 + (k === 1 ? 1.2 : 0.4)), (ya + yb) / 2, xa + sx * (k === 2 ? -0.5 : 0.3), yb); }
      p.quadraticCurveTo(xa - sx * day * 0.9, y1 - 3, xa - sx * day * 0.6, (y0 + y1) / 2); p.quadraticCurveTo(xa - sx * day * 0.4, y0 + 2, xa, y0); p.closePath();
      ctx.fillStyle = mau; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(40,36,44,0.18)'; ctx.fill(_liem2(p, c.L, 2)); ctx.restore();
      ctx.lineWidth = 1.0; ctx.strokeStyle = NV2.vien; ctx.lineJoin = 'round'; ctx.stroke(p);
      ctx.save(); ctx.clip(p); ctx.strokeStyle = toi; ctx.globalAlpha = 0.45; ctx.lineWidth = 0.7; for (const f of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(xa - sx * day * 0.5, y0 + h * f - 3); ctx.quadraticCurveTo(xa + sx * 0.5, y0 + h * f, xa + sx * day * 0.4, y0 + h * f + 3.5); ctx.stroke(); } ctx.restore(); };
    if (c.ngh) ve(-1, -17.5, -13, 11, 4.5);
    else for (const sx of [-1, 1]) ve(sx, sx * 18.6, -12, 11, 4.2); },
  troc: (o, c) => { ctx.fillStyle = 'rgba(70,72,80,0.28)'; ctx.beginPath(); if (c.lung) { ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-21, -27, 0, -27); ctx.quadraticCurveTo(21, -27, 20, 2); ctx.quadraticCurveTo(20, 12, 13, 17); ctx.quadraticCurveTo(0, 21, -13, 17); ctx.quadraticCurveTo(-20, 12, -20, 2); ctx.fill(); return; } if (c.ngh) ctx.ellipse(-1, -15, 18, 11, -0.1, Math.PI, 0); else ctx.ellipse(c.dx * 0.5, -15, 19.5, 11, 0, Math.PI, 0); ctx.fill(); },
  dai: (o, c) => { const p = new Path2D(); if (c.lung) { p.moveTo(-21, 10); p.quadraticCurveTo(-23, -28, 0, -28); p.quadraticCurveTo(23, -28, 21, 10); p.quadraticCurveTo(24, 40, 22, 66); p.quadraticCurveTo(0, 72, -22, 66); p.quadraticCurveTo(-24, 40, -21, 10); }
    else if (c.ngh) { p.moveTo(-17, 10); p.quadraticCurveTo(-23, -28, 2, -28); p.quadraticCurveTo(20, -27, 19.5, -10); p.quadraticCurveTo(12, -20, 4, -16); p.quadraticCurveTo(-2, -10, -5, 2); p.quadraticCurveTo(-8, 14, -10, 20); }
    else { const d = c.dx; p.moveTo(-21, 22); p.quadraticCurveTo(-23, -28, d, -28); p.quadraticCurveTo(23, -28, 21 - c.q * 2.5, 22); p.quadraticCurveTo(18, 30, 17, 40); p.quadraticCurveTo(15, 14, 17 - c.q * 2, -6);
      p.quadraticCurveTo(8 + d, -20, -6 + d, -17); p.quadraticCurveTo(-14 + d, -10, -16, 0); p.quadraticCurveTo(-16, 20, -18, 40); p.quadraticCurveTo(-19, 30, -21, 22); }
    p.closePath(); _tocTo(p, c); },
  ngang: (o, c) => { if (c.ngh) return TOC_TRUOC.dai(o, c); const p = new Path2D(), d = c.dx;
    if (c.lung) { p.moveTo(-21, 10); p.quadraticCurveTo(-23, -28, 0, -28); p.quadraticCurveTo(23, -28, 21, 10); p.lineTo(22, 28); p.lineTo(-22, 28); p.closePath(); _tocTo(p, c); return; }
    p.moveTo(-22, 27); p.quadraticCurveTo(-24, -29, d, -29); p.quadraticCurveTo(24, -29, 22, 27); p.lineTo(17, 27); p.quadraticCurveTo(17, 8, 16.5, -4); p.quadraticCurveTo(8 + d, -16, d - 4, -14); p.quadraticCurveTo(-12 + d, -12, -16.5, -4); p.quadraticCurveTo(-17, 8, -17, 27); p.closePath(); _tocTo(p, c); },
  buoc: (o, c) => { if (c.ngh || c.lung) return TOC_TRUOC.ngan(o, c); const p = new Path2D(), d = c.dx;   // tóc buộc: chải ra sau, mái rẽ, tóc mai dài
    p.moveTo(-20, 8); p.quadraticCurveTo(-22, -29, d, -29); p.quadraticCurveTo(22, -29, 20 - c.q * 2.5, 8); p.quadraticCurveTo(18, -6, 15, -12); p.quadraticCurveTo(6 + d, -20, d - 3, -18); p.quadraticCurveTo(-12 + d, -16, -15, -10); p.quadraticCurveTo(-18, -4, -20, 8); p.closePath(); _tocTo(p, c); },
  bim: (o, c) => TOC_TRUOC.ngan(o, c),
  bui: (o, c) => { const p = new Path2D(); if (c.lung) { p.moveTo(-20.5, 2); p.quadraticCurveTo(-22, -27, 0, -27); p.quadraticCurveTo(22, -27, 20.5, 2); p.quadraticCurveTo(21, 11, 15, 17); p.quadraticCurveTo(9, 21, 7.5, 23); p.quadraticCurveTo(0, 21.5, -7.5, 23); p.quadraticCurveTo(-9, 21, -15, 17); p.quadraticCurveTo(-21, 11, -20.5, 2); }
    else if (c.ngh) { p.moveTo(-17, 4); p.quadraticCurveTo(-22, -27, 2, -27); p.quadraticCurveTo(19, -26, 18, -12); p.quadraticCurveTo(6, -19, -6, -12); p.quadraticCurveTo(-12, -4, -17, 4); }
    else { const d = c.dx; p.moveTo(-20, 0); p.quadraticCurveTo(-21, -27, d, -27); p.quadraticCurveTo(21, -27, 20 - c.q * 2.5, 0); p.quadraticCurveTo(14, -19, d, -19); p.quadraticCurveTo(-14, -19, -20, 0); }
    p.closePath(); _tocTo(p, c); if (!c.ngh && !c.lung) { _net(0.9, 'rgba(0,0,0,0.4)'); ctx.beginPath(); ctx.moveTo(c.dx, -27); ctx.lineTo(c.dx, -19); ctx.stroke(); } },
  nam: (o, c) => { if (c.ngh || c.lung) return TOC_TRUOC.ngan(o, c); const p = new Path2D(), d = c.dx;
    p.moveTo(-22, 2); p.quadraticCurveTo(-24, -30, d, -30); p.quadraticCurveTo(24, -30, 22, 2); p.lineTo(19, 0); p.lineTo(18, -10); p.quadraticCurveTo(d, -9, -18, -10); p.lineTo(-19, 0); p.closePath(); _tocTo(p, c); },
};
const RAU_NV = {
  de: (o, c) => { const p = new Path2D(), x = c.mx, y0 = c.my + Math.max(5, 3.5 + 4.6 * (c.noi || 0) * 1.3);   // há miệng: chòm râu mọc dưới môi, không đè lên miệng
    p.moveTo(x - 4, y0); p.quadraticCurveTo(x, y0 + 13, x + 1, y0 + 17); p.quadraticCurveTo(x + 3, y0 + 9, x + 4, y0); p.closePath(); ctx.fillStyle = o.rauMau || o.tocMau || '#9a9592'; ctx.fill(p); _net(1); ctx.stroke(p); },
  mep: (o, c) => { ctx.strokeStyle = o.rauMau || o.tocMau || '#2a2426'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c.mx - 7, c.my - 0.5); ctx.quadraticCurveTo(c.mx, c.my - 4, c.mx + 7, c.my - 0.5); ctx.stroke(); },
  lun: (o, c) => { ctx.fillStyle = 'rgba(40,36,40,0.2)'; ctx.beginPath(); if (c.ngh) { const x = c.mx; ctx.moveTo(x - 13, c.my - 3); ctx.quadraticCurveTo(x - 12, c.my + 8, x - 3, c.my + 9); ctx.quadraticCurveTo(x + 2, c.my + 7, x + 2, c.my + 1); ctx.quadraticCurveTo(x - 6, c.my + 2, x - 13, c.my - 3); } else { const x = c.mx; ctx.moveTo(x - 12, c.my - 2); ctx.quadraticCurveTo(x - 11, c.my + 9, x, c.my + 12.5); ctx.quadraticCurveTo(x + 11, c.my + 9, x + 12, c.my - 2); ctx.quadraticCurveTo(x, c.my + 3, x - 12, c.my - 2); } ctx.fill(); },   // râu lún ôm theo cằm thon
};
const MU_NV = {
  khanDong: (o, c) => { const p = new Path2D(), d = c.dx, mau = o.muMau || '#2a1c1e'; p.moveTo(-22, -6); p.quadraticCurveTo(-23, -32, d, -32); p.quadraticCurveTo(23, -32, 22, -6); p.quadraticCurveTo(d, -12, -22, -6); p.closePath(); _to2(p, mau, c.L, { sau: 4 });
    _net(1, 'rgba(255,255,255,0.2)'); for (let yy = -26; yy < -8; yy += 5) { ctx.beginPath(); ctx.moveTo(-20, yy + 3); ctx.quadraticCurveTo(d, yy - 3, 20, yy + 3); ctx.stroke(); } },
  khanVan: (o, c) => MU_NV.khanDong(Object.assign({}, o, { muMau: o.muMau || '#8F4C47' }), c),
  khanTang: (o, c) => { const p = new Path2D(); p.moveTo(-22, -4); p.quadraticCurveTo(-23, -31, c.dx, -31); p.quadraticCurveTo(23, -31, 22, -4); p.lineTo(18, -12); p.lineTo(-18, -12); p.closePath(); _to2(p, '#e6e2d6', c.L, { sau: 4 }); },
  nonLa: (o, c) => { const p = new Path2D(); p.moveTo(-40, -14); p.lineTo(c.dx, -44); p.lineTo(40, -14); p.quadraticCurveTo(0, -8, -40, -14); p.closePath(); _to2(p, '#c9b07a', c.L, { sau: 5 }); },
};

// ngón cái đè lên mép vật sau khi vẽ vật (luật HINH.md: vật nằm trong lòng bàn tay, ngón cái đè mép) — 2026-12-11
function _nguoiNgonCai(cot, md) { ctx.save(); ctx.beginPath(); ctx.ellipse(cot[0], cot[1] + 4, 3.4, 6.2, 0.35, 0, 7); ctx.fillStyle = md; ctx.fill(); _net(1.2); ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- VẬT CẦM TAY (o.vat / o.vatTrai)
const VAT = {
  chuong: (x, y) => { const p = new Path2D(); p.moveTo(x - 6, y + 2); p.quadraticCurveTo(x - 6, y - 10, x, y - 10); p.quadraticCurveTo(x + 6, y - 10, x + 6, y + 2); p.lineTo(x + 8, y + 5); p.lineTo(x - 8, y + 5); p.closePath(); _to2(p, '#b8923e', [0.5, -0.6], { sau: 3 }); },
  bua: (x, y) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2); ctx.fillStyle = '#d8b84a'; ctx.fillRect(-5, -2, 10, 22); _net(1); ctx.strokeRect(-5, -2, 10, 22); _net(1.2, '#a01818'); ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-2, 8); ctx.lineTo(2, 11); ctx.lineTo(-1, 17); ctx.stroke(); ctx.restore(); },
  trangHat: (x, y) => { ctx.fillStyle = '#4a2e22'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 8, y + 10 + Math.sin(a) * 11, 1.8, 0, 7); ctx.fill(); } },
  den: (x, y) => { ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x - 5, y + 6, 10, 5); ctx.fillStyle = 'rgba(255,214,140,0.9)'; ctx.beginPath(); ctx.ellipse(x, y, 4, 7, 0, 0, 7); ctx.fill(); },
  dienThoai: (x, y) => { ctx.fillStyle = '#121216'; ctx.fillRect(x - 5, y - 6, 10, 17); ctx.fillStyle = 'rgba(190,215,255,0.9)'; ctx.fillRect(x - 3.8, y - 4.6, 7.6, 14); },
  nhang: (x, y) => { _net(1.4, '#b03020'); for (const d of [-2, 0, 2]) { ctx.beginPath(); ctx.moveTo(x + d, y + 4); ctx.lineTo(x + d * 2, y - 26); ctx.stroke(); } ctx.fillStyle = '#ff8a40'; for (const d of [-2, 0, 2]) { ctx.beginPath(); ctx.arc(x + d * 2, y - 26, 1.3, 0, 7); ctx.fill(); } },
  kiemGo: (x, y) => { ctx.save(); ctx.translate(x, y); ctx.rotate(0.9);   /* lưỡi chĩa lên phía TRƯỚC mặt, không đâm ngược vào người (anh bắt 2026-12-11) */ ctx.fillStyle = '#8a5a32'; ctx.fillRect(-2.5, -70, 5, 64); ctx.fillRect(-8, -6, 16, 4); _net(1); ctx.strokeRect(-2.5, -70, 5, 64); ctx.restore(); },
};

// ---------------------------------------------------------------- TỦ ĐỒ: KIỂU ÁO / MŨ / ĐỒ CẦM THÊM (luồng quần áo 2026-12-12)
// Đồ tang theo tục Việt: con trai — áo sô (vải gai thô, không viền gấu, sổ xơ) + mũ rơm (vòng rơm trên khăn sô) + dây chuối thắt lưng + gậy (cha mất: gậy tre tròn, mẹ mất: gậy vông vuông).
// con gái / con dâu — áo sô + khăn sô trùm đầu, không gậy · cháu — khăn tang trắng (dải vải buộc quanh đầu, 2 đuôi thả sau gáy) · chắt — khăn tang vàng.
const _SO = '#C7C1B2', _ROM = '#AD925B';
function _daySo(x0, x1, y, mau, dt) {   // dây chuối / dây rơm bện: 2 sợi xoắn
  ctx.lineCap = 'round'; ctx.strokeStyle = NV2.vien; ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.strokeStyle = mau; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,20,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = Math.min(x0, x1) + 2; x < Math.max(x0, x1) - 1; x += dt || 4.5) { ctx.moveTo(x - 1.6, y + 2); ctx.lineTo(x + 1.6, y - 2); } ctx.stroke();
}
function _gauXo(xa, xb, y) {   // gấu áo sô không viền: mép rách không đều + sợi xơ ngắn vừa (anh chốt: ngắn hơn bản đầu; lúc ngồi/quỳ không vẽ)
  ctx.lineCap = 'round'; for (let x = xa + 2; x < xb - 1; x += 3.2) { const r = ((x * 7.3) % 7 + 7) % 7, l = 2.5 + r * 0.8; ctx.strokeStyle = r > 4 ? 'rgba(70,58,40,0.75)' : 'rgba(205,200,186,0.95)'; ctx.lineWidth = r > 4 ? 0.9 : 1.6; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x + 1.5, y + l * 0.5, x + (r - 3) * 0.6, y + l); ctx.stroke(); }
  _net(1, 'rgba(70,58,40,0.6)'); ctx.beginPath(); ctx.moveTo(xa, y - 1); for (let x = xa; x < xb; x += 6) ctx.lineTo(x + 3, y - 1 + (((x * 3) % 5 + 5) % 5) - 2); ctx.stroke();
}
Object.assign(NV2_AO, {
  aoSo: { dai: -36, xoe: 9, tayRong: true,
    van: (o, V) => {   // vải sô: gai thô đan thưa, sợi to nhỏ không đều, vệt xơ, chỗ thủng — thấy cả từ sau lưng
      for (let i = -16; i <= 16; i++) { const r = ((i * 37 + 11) % 9 + 9) % 9; ctx.strokeStyle = `rgba(95,80,55,${0.1 + r * 0.025})`; ctx.lineWidth = 0.8 + (r % 3) * 0.5; ctx.beginPath(); ctx.moveTo(i * 5.6 + r * 0.4, -330); ctx.lineTo(i * 5.6 + 2 + (r % 4), 0); ctx.stroke(); }
      for (let y = -322; y < 0; y += 6) { const r = ((y * 7) % 11 + 11) % 11; ctx.strokeStyle = `rgba(95,80,55,${0.06 + r * 0.018})`; ctx.lineWidth = 0.7 + (r % 3) * 0.4; ctx.beginPath(); ctx.moveTo(-95, y); ctx.quadraticCurveTo(0, y + 2 + r * 0.3, 95, y + 1); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(70,55,35,0.45)'; ctx.lineWidth = 1; for (let k = 0; k < 26; k++) { const x = ((k * 53) % 170) - 85, y = -((k * 97) % 290) - 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y + 3, x + 7 + (k % 3), y + 1); ctx.stroke(); }   // sợi xơ quăn
      ctx.fillStyle = 'rgba(40,34,26,0.35)'; for (let k = 0; k < 4; k++) { const x = ((k * 71) % 120) - 60, y = -40 - ((k * 89) % 200); ctx.beginPath(); ctx.ellipse(x, y, 2.6, 1.4, 0.4, 0, 7); ctx.fill(); }   // lỗ thủng nhỏ
      if (V && V.lung && o.thatLung !== false) _daySo(-V.ww - 4, V.ww + 4, V.yEo + 4, o.dayMau || _ROM); },   // dây chuối nhìn từ sau: vòng qua lưng
    chiTiet: (o, K) => { if (K.ngh) { if (o.thatLung !== false) _daySo(K.nen(0) - 26, K.nen(0) + 1, K.yEo + 4, o.dayMau || _ROM); if (!K.ngoi) _gauXo(K.nen(0) - 34, K.nen(0) + 8, K.hem); return; }
      _net(); ctx.beginPath(); ctx.moveTo(K.nen(-9), K.yCo + 2); ctx.lineTo(K.nen(3), K.yCo + 16); ctx.lineTo(K.nen(10), K.yEo); ctx.stroke();   // vạt chéo áo tràng
      if (!K.ngoi) _gauXo(K.nen(-K.hw - 8), K.nen(K.hw + 8), K.hem);
      if (o.thatLung !== false) { const m = o.dayMau || _ROM, xn = K.nen(4); _daySo(K.nen(-K.ww - 4), K.nen(K.ww + 4), K.yEo + 4, m);
        ctx.strokeStyle = NV2.vien; ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(xn, K.yEo + 5); ctx.quadraticCurveTo(xn - 3, K.yEo + 26, xn - 1, K.yEo + 46); ctx.moveTo(xn + 2, K.yEo + 5); ctx.quadraticCurveTo(xn + 6, K.yEo + 22, xn + 5, K.yEo + 38); ctx.stroke();
        ctx.strokeStyle = m; ctx.lineWidth = 3.4; ctx.stroke();   // 2 đầu dây thả trước bụng
        ctx.beginPath(); ctx.ellipse(xn + 1, K.yEo + 5, 5, 4, 0, 0, 7); ctx.fillStyle = m; ctx.fill(); _net(1.2); ctx.stroke(); } } },   // nút buộc
  tuThan: { dai: -40, xoe: 7, tayNgan: false,   // áo tứ thân (gái quê xưa): vạt trước để ngỏ thấy yếm (ao2Mau) trên, váy đụp (quanMau) dưới; thắt lưng bao buông 2 dải
    chiTiet: (o, K) => { if (K.ngh) return; const yem = o.ao2Mau || '#AD925B', vay = o.quanMau || '#141B20', x0 = K.nen(0), w = 11 + 3 * (1 - K.q);
      ctx.fillStyle = yem; ctx.beginPath(); ctx.moveTo(x0 - w * 0.9, K.yCo + 6); ctx.lineTo(x0 + w * 0.9, K.yCo + 6); ctx.lineTo(x0 + w, K.yEo); ctx.lineTo(x0 - w, K.yEo); ctx.closePath(); ctx.fill(); _net(1.2); ctx.stroke();
      ctx.fillStyle = vay; ctx.beginPath(); ctx.moveTo(x0 - w, K.yEo + 8); ctx.lineTo(x0 + w, K.yEo + 8); ctx.lineTo(x0 + w + 6, K.hem); ctx.lineTo(x0 - w - 6, K.hem); ctx.closePath(); ctx.fill(); _net(1.2); ctx.stroke();
      const tl = o.thatLungMau || '#4E5746'; ctx.fillStyle = tl; ctx.fillRect(K.nen(-K.ww - 2), K.yEo - 1, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 9); _net(1.2); ctx.strokeRect(K.nen(-K.ww - 2), K.yEo - 1, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 9);
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 + d * 3, K.yEo + 8); ctx.lineTo(x0 + d * 6, K.yEo + 52); ctx.lineTo(x0 + d * 11, K.yEo + 50); ctx.lineTo(x0 + d * 7, K.yEo + 8); ctx.closePath(); ctx.fillStyle = tl; ctx.fill(); _net(1.1); ctx.stroke(); } } },
  quanPhuc: { dai: -146, chiTiet: (o, K) => { if (K.ngh) { _net(); ctx.fillStyle = o.thatLungMau || '#3B2C1F'; ctx.fillRect(K.nen(-6), K.yEo + 30, K.nen(10) - K.nen(-6), 7); return; }   // quân phục / cảnh phục: cổ bẻ, 2 túi ngực nắp, cầu vai, thắt lưng
      NV2_AO.somi.chiTiet(o, K); _net(1.2);
      for (const d of [-1, 1]) { const x = K.nen(d * 14), y = K.yVai + 22; ctx.strokeRect(x - 7, y, 14, 15); ctx.beginPath(); ctx.moveTo(x - 7, y + 4); ctx.lineTo(x + 7, y + 4); ctx.stroke();
        ctx.fillStyle = o.ao2Mau || _toi2(K.ao, 0.82); ctx.beginPath(); ctx.moveTo(K.nen(d * (K.sw - 2)), K.yVai + 4); ctx.lineTo(K.nen(d * (K.sw - 16)), K.yVai - 1); ctx.lineTo(K.nen(d * (K.sw - 16)), K.yVai + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      const x0 = K.nen(-K.ww - 1), x1 = K.nen(K.ww + 1); ctx.fillStyle = o.thatLungMau || '#3B2C1F'; ctx.fillRect(x0, K.yHong - 10, x1 - x0, 7); ctx.strokeRect(x0, K.yHong - 10, x1 - x0, 7); ctx.fillStyle = '#AD925B'; ctx.fillRect(K.nen(0) + K.q * 3 - 4, K.yHong - 11, 8, 9); } },
  aoToi: { dai: -70, xoe: 22, tayRong: true,   // áo tơi lá (đi mưa, xưa): lá cọ xếp lớp so le, mép tua
    van: () => { for (let y = -300; y < 0; y += 16) { ctx.strokeStyle = 'rgba(40,30,15,0.5)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let x = -110; x < 110; x += 7) { const o2 = (y / 16) % 2 ? 3.5 : 0; ctx.moveTo(x + o2, y); ctx.lineTo(x + o2 + 1.5, y + 14); } ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.10)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-110, y + 1); ctx.lineTo(110, y + 1); ctx.stroke(); } },
    chiTiet: (o, K) => { if (!K.ngoi) _gauXo(K.nen(-K.hw - 22), K.nen(K.hw + 22), K.hem); } },
});
NV2_AO.tang = NV2_AO.aoSo;   // tên cũ
NV2_AO.vest = { dai: -140, chiTiet: (o, K) => { if (K.ngh) return; const x = K.nen(0) + K.q * 3;   // com-lê: sơ mi trắng chữ V + cà vạt (ao2Mau) + ve áo vest
    ctx.fillStyle = '#DEDCD4'; ctx.beginPath(); ctx.moveTo(K.nen(-10), K.yCo); ctx.lineTo(K.nen(10), K.yCo); ctx.lineTo(x, K.yVai + 46); ctx.closePath(); ctx.fill(); _net(1.1); ctx.stroke();
    ctx.fillStyle = o.ao2Mau || '#8A4A44'; ctx.beginPath(); ctx.moveTo(x - 3, K.yCo + 4); ctx.lineTo(x + 3, K.yCo + 4); ctx.lineTo(x + 4, K.yVai + 38); ctx.lineTo(x, K.yVai + 44); ctx.lineTo(x - 4, K.yVai + 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    _net(1.3); ctx.beginPath(); ctx.moveTo(K.nen(-11), K.yCo - 1); ctx.lineTo(K.nen(-17), K.yVai + 18); ctx.lineTo(x, K.yVai + 48); ctx.lineTo(K.nen(17), K.yVai + 18); ctx.lineTo(K.nen(11), K.yCo - 1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, K.yVai + 48); ctx.lineTo(x, K.hem); ctx.stroke(); ctx.fillStyle = NV2.vien; for (const y of [K.yVai + 60, K.yVai + 80]) { ctx.beginPath(); ctx.arc(x + 4, y, 1.6, 0, 7); ctx.fill(); } } };
NV2_AO.vayCuoi = { dai: -6, xoe: 30, tayNgan: true, chiTiet: (o, K) => { if (K.ngh) return; _net(1.2); ctx.beginPath(); ctx.moveTo(K.nen(-K.sw + 8), K.yVai + 6); ctx.quadraticCurveTo(K.nen(-6), K.yVai + 22, K.nen(0), K.yVai + 14); ctx.quadraticCurveTo(K.nen(6), K.yVai + 22, K.nen(K.sw - 8), K.yVai + 6); ctx.stroke();   // váy cưới hiện đại: cổ tim, eo chít, chân váy dài loe chấm đất
    ctx.beginPath(); ctx.moveTo(K.nen(-K.ww), K.yEo + 2); ctx.quadraticCurveTo(K.nen(0), K.yEo + 8, K.nen(K.ww), K.yEo + 2); ctx.stroke();
    _net(1, 'rgba(120,110,95,0.35)'); for (const d of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(K.nen(d * K.ww), K.yEo + 8); ctx.quadraticCurveTo(K.nen(d * (K.hw + 14)), (K.yEo + K.hem) / 2, K.nen(d * (K.hw + 28)), K.hem - 2); ctx.stroke(); } } };   // nếp xếp chân váy
NV2_AO.aoGam = Object.assign({}, NV2_AO.aoDai, { van: (o) => { const m = o.vanMau || 'rgba(173,146,91,0.35)', h = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };   // áo dài gấm: hoa văn dệt chìm — chữ thọ tròn THƯA, to nhỏ, lệch nhẹ (không lưới đều như giấy dán tường) + mây cuộn nhỏ mờ xen giữa
  ctx.strokeStyle = m; for (let r = 0, y = -312; y < -6; y += 36, r++) for (let c = 0, x = -108 + (r % 2) * 22; x < 110; x += 44, c++) { const k = h(r, c), xx = x + (k - 0.5) * 10, yy = y + (h(c, r) - 0.5) * 8, R0 = 4.5 + k * 3.5;
    ctx.lineWidth = o.vanMau ? 1.7 : 1.3; ctx.beginPath(); ctx.arc(xx, yy, R0, 0, 7); ctx.moveTo(xx - R0 * 0.55, yy - R0 * 0.3); ctx.lineTo(xx + R0 * 0.55, yy - R0 * 0.3); ctx.moveTo(xx - R0 * 0.55, yy + R0 * 0.3); ctx.lineTo(xx + R0 * 0.55, yy + R0 * 0.3); ctx.moveTo(xx, yy - R0 * 0.7); ctx.lineTo(xx, yy + R0 * 0.7); ctx.stroke();
    const mx = xx + 22, my = yy + 18 + (k - 0.5) * 6; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(mx - 3, my, 3, Math.PI, 0); ctx.arc(mx + 3, my, 3, Math.PI, 0); ctx.stroke(); ctx.globalAlpha = 1; } } });   // áo dài gấm (cưới, lý trưởng, địa chủ)

// ---- MŨ / KHĂN (tọa độ đầu: đỉnh y≈-31, thái dương x≈±22; c.dx lệch tâm mặt ở 3/4; c.ngh nghiêng nhìn sang +x; c.lung sau lưng)
function _duoiKhan(c, mau, dai, rong) {   // 2 đuôi khăn thả sau gáy: nghiêng thấy 1 đuôi bay ra sau, sau lưng thấy cả 2, chính diện/3-4 khuất sau đầu
  if (!c.ngh && !c.lung) return; const ds = c.lung ? [-5, 5] : [0];
  for (const d of ds) { const x0 = c.lung ? d : -18, p = new Path2D(), lx = c.lung ? d * 0.6 : -10;
    p.moveTo(x0 - rong / 2, -8); p.quadraticCurveTo(x0 + lx - rong / 2, dai * 0.5, x0 + lx * 1.3 - rong / 2, dai); p.lineTo(x0 + lx * 1.3 + rong / 2, dai + 2); p.quadraticCurveTo(x0 + lx + rong / 2, dai * 0.5, x0 + rong / 2, -8); p.closePath(); _to2(p, mau, c.L, { sau: 2 }); }
}
Object.assign(MU_NV, {
  khanTang: (o, c) => { const mau = o.muMau || _SO, d = c.dx;   // dải khăn tang buộc quanh đầu ngang trán, nút + 2 đuôi sau gáy
    _duoiKhan(c, mau, 46, 7);
    const p = new Path2D(); if (c.ngh) { p.moveTo(-23, -14); p.quadraticCurveTo(0, -20, 21, -17); p.lineTo(21, -9); p.quadraticCurveTo(0, -12, -23, -6); }
    else { p.moveTo(-23, -13); p.quadraticCurveTo(d, -21, 23, -13); p.lineTo(23, -5); p.quadraticCurveTo(d, -13, -23, -5); } p.closePath(); _to2(p, mau, c.L, { sau: 2 });
    if (c.lung) { ctx.beginPath(); ctx.ellipse(0, -9, 5, 4, 0, 0, 7); ctx.fillStyle = mau; ctx.fill(); _net(1.1); ctx.stroke(); } },
  khanSo: (o, c) => { const mau = o.muMau || _SO, d = c.dx, p = new Path2D(), k = c.cui > 0.5 ? 0.25 : 1, Y = (v) => v > -4 ? -4 + (v + 4) * k : v;   // khăn sô trùm kín đầu, phủ xuống gáy và 2 bên vai · cúi lạy: vạt khăn ôm sát đầu (không vểnh)
    if (c.lung) { p.moveTo(-25, -4); p.quadraticCurveTo(-25, -35, 0, -35); p.quadraticCurveTo(25, -35, 25, -4); p.lineTo(26, Y(30)); p.quadraticCurveTo(0, Y(36), -26, Y(30)); p.closePath(); }
    else if (c.ngh) { p.moveTo(14, -8); p.quadraticCurveTo(18, -34, -4, -35); p.quadraticCurveTo(-26, -34, -25, -6); p.lineTo(-30 + 5 * (1 - k), Y(40)); p.quadraticCurveTo(-14, Y(44), -4, Y(38)); p.lineTo(-2, Y(6)); p.quadraticCurveTo(4, -6, 14, -8); p.closePath(); }
    else { p.moveTo(-24, Y(26)); p.lineTo(-23, -8); p.quadraticCurveTo(-24, -35, d, -35); p.quadraticCurveTo(24, -35, 23, -8); p.lineTo(24, Y(26)); p.lineTo(18, Y(24)); p.lineTo(17, -12); p.quadraticCurveTo(d, -22, -17, -12); p.lineTo(-18, Y(24)); p.closePath(); }
    _to2(p, mau, c.L, { sau: 3, van: () => { ctx.strokeStyle = 'rgba(120,105,80,0.2)'; ctx.lineWidth = 1; for (let x = -30; x < 30; x += 5) { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x + 2, 46); ctx.stroke(); } } });
    if (!c.lung && c.cui <= 0.5) { ctx.fillStyle = c.tocMau; const g = c.gia ? 1.35 : 1; for (const s of c.ngh ? [-1] : [-1, 1]) { const x0 = c.ngh ? 1 : d + s * 17; ctx.beginPath(); ctx.moveTo(x0, -14); ctx.quadraticCurveTo(x0 - s * 8 * g, -17, x0 - s * 11 * g, -13); ctx.quadraticCurveTo(x0 - s * 5 * g, -9, x0 - s * 2, 4 * g); ctx.lineTo(x0 + s * 0.5, 6 * g); ctx.closePath(); ctx.fill(); _net(0.9); ctx.stroke(); } } },   // tóc mai lộ dưới mép khăn: già tóc bạc, trẻ tóc đen — nhìn đám tang biết ai già ai trẻ
  muRom: (o, c) => { MU_NV.khanSo(Object.assign({}, o, { muMau: o.khanMau || _SO }), c);   // mũ rơm: vòng rơm bện đội trên khăn sô (con trai)
    const d = c.ngh ? -3 : c.dx, r = new Path2D(), w = c.ngh ? 24 : 26;   // vòng rơm: dải bện to quanh đầu ngang trán, chỏm hơi vồng
    if (c.ngh) { r.moveTo(-w, -12); r.quadraticCurveTo(0, -27, w - 4, -22); r.lineTo(w - 3, -12); r.quadraticCurveTo(0, -15, -w, -2); }
    else { r.moveTo(-w, -18); r.quadraticCurveTo(d, -31, w, -18); r.lineTo(w, -7); r.quadraticCurveTo(d, -19, -w, -7); } r.closePath();
    _to2(r, o.romMau || _ROM, c.L, { sau: 2, van: () => { _net(1, 'rgba(70,50,20,0.55)'); ctx.beginPath(); for (let x = -w; x < w; x += 3.4) { ctx.moveTo(x, -30); ctx.lineTo(x + 4, 0); } ctx.stroke(); } });
    _net(1.3, 'rgba(70,50,20,0.7)'); ctx.beginPath(); if (c.ngh) { ctx.moveTo(-w + 2, -7); ctx.quadraticCurveTo(0, -20, w - 4, -17); } else { ctx.moveTo(-w + 2, -12.5); ctx.quadraticCurveTo(d, -25, w - 2, -12.5); } ctx.stroke(); },   // đường bện giữa
  muCoi: (o, c) => { const d = c.ngh ? 3 : c.dx, p = new Path2D(), mau = o.muMau || '#4E5746';   // mũ cối (bộ đội): chỏm tròn cao + vành quanh
    p.moveTo(-29, -12); p.quadraticCurveTo(-27, -47, d, -47); p.quadraticCurveTo(27, -47, 29, -12); p.quadraticCurveTo(d, -6, -29, -12); p.closePath(); _to2(p, mau, c.L, { sau: 5 });
    const v = new Path2D(); v.ellipse(d * 0.6, -12, 33, 5.5, 0, 0, Math.PI * 2); _to2(v, _toi2(mau, 0.85), c.L, { sau: 2 });
    if (!c.lung && !c.ngh && o.muSao !== false) { ctx.fillStyle = '#AD925B'; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 4 * Math.PI / 5; ctx[k ? 'lineTo' : 'moveTo'](d + Math.cos(a) * 5, -27 + Math.sin(a) * 5); } ctx.closePath(); ctx.fill(); } },
  muKepi: (o, c) => { const d = c.ngh ? 4 : c.dx, mau = o.muMau || '#7D6B45', p = new Path2D();   // mũ kê-pi (công an): đỉnh bẹt rộng, lưỡi trai đen, huy hiệu
    p.moveTo(-23, -14); p.lineTo(-30, -36); p.quadraticCurveTo(d, -44, 30, -36); p.lineTo(23, -14); p.quadraticCurveTo(d, -10, -23, -14); p.closePath(); _to2(p, mau, c.L, { sau: 4 });
    ctx.fillStyle = '#8A4A44'; ctx.fillRect(-23, -19, 46, 5);
    if (!c.lung) { const l = new Path2D(); if (c.ngh) { l.moveTo(16, -15); l.quadraticCurveTo(30, -14, 34, -9); l.quadraticCurveTo(24, -9, 14, -11); } else { l.moveTo(-20, -14); l.quadraticCurveTo(d, -2, 20, -14); l.quadraticCurveTo(d, -9, -20, -14); } l.closePath(); _to2(l, '#1D252F', c.L, { sau: 1 });
      if (!c.ngh) { ctx.fillStyle = '#AD925B'; ctx.beginPath(); ctx.arc(d, -27, 4.5, 0, 7); ctx.fill(); _net(1); ctx.stroke(); } } },
  muBaoHiem: (o, c) => { const d = c.ngh ? 3 : c.dx, mau = o.muMau || '#58626F', p = new Path2D();   // mũ bảo hiểm nửa đầu (xe ôm, người đi xe máy)
    p.moveTo(-26, -10); p.quadraticCurveTo(-27, -43, d, -43); p.quadraticCurveTo(27, -43, 26, -10); p.quadraticCurveTo(d, -14, -26, -10); p.closePath(); _to2(p, mau, c.L, { sau: 5 });
    _net(1.4, '#1D252F'); ctx.beginPath(); ctx.moveTo(-21, -8); ctx.quadraticCurveTo(-20, 14, -10, 24); ctx.moveTo(21, -8); ctx.quadraticCurveTo(20, 14, 10, 24); if (!c.lung && !c.ngh) ctx.stroke(); },
  muBaoHo: (o, c) => { const d = c.ngh ? 3 : c.dx, mau = o.muMau || '#AD925B', p = new Path2D();   // mũ bảo hộ công nhân: chỏm có gờ giữa, vành trước
    p.moveTo(-27, -11); p.quadraticCurveTo(-27, -44, d, -44); p.quadraticCurveTo(27, -44, 27, -11); p.lineTo(32, -9); p.quadraticCurveTo(d, -4, -32, -9); p.closePath(); _to2(p, mau, c.L, { sau: 5 });
    _net(1.2); ctx.beginPath(); ctx.moveTo(d - 4, -43); ctx.quadraticCurveTo(d - 4, -26, d - 3, -11); ctx.moveTo(d + 4, -43); ctx.quadraticCurveTo(d + 4, -26, d + 3, -11); if (!c.ngh) ctx.stroke(); },
  khanMoQua: (o, c) => { const d = c.dx, mau = o.muMau || '#1E2128', p = new Path2D();   // khăn mỏ quạ (gái Bắc xưa): khăn vuông gấp chéo trùm đầu, mỏ nhọn trên trán, 2 vạt rủ 2 bên má
    if (c.lung) { p.moveTo(-25, -6); p.quadraticCurveTo(-25, -36, 0, -36); p.quadraticCurveTo(25, -36, 25, -6); p.lineTo(4, 30); p.lineTo(-4, 30); p.closePath(); }
    else if (c.ngh) { p.moveTo(22, -24); p.quadraticCurveTo(10, -38, -10, -35); p.quadraticCurveTo(-26, -30, -25, -6); p.lineTo(-20, 22); p.lineTo(-6, 18); p.lineTo(-4, -2); p.quadraticCurveTo(6, -18, 22, -24); p.closePath(); }
    else { p.moveTo(-25, 18); p.lineTo(-24, -12); p.quadraticCurveTo(-22, -34, d - 2, -36); p.lineTo(d, -27); p.lineTo(d + 2, -36); p.quadraticCurveTo(22, -34, 24, -12); p.lineTo(25, 18); p.lineTo(19, 16); p.lineTo(18, -14); p.quadraticCurveTo(d, -24, -18, -14); p.lineTo(-19, 16); p.closePath(); }
    _to2(p, mau, c.L, { sau: 3 }); },
  khanRan: (o, c) => { const d = c.ngh ? -2 : c.dx, mau = o.muMau || '#2B3F44', p = new Path2D();   // khăn rằn (Nam Bộ) quấn đầu: dải ca rô quanh trán, nút bên
    p.moveTo(-24, -10); p.quadraticCurveTo(-24, -32, d, -32); p.quadraticCurveTo(24, -32, 24, -10); p.quadraticCurveTo(d, -18, -24, -10); p.closePath();
    _to2(p, mau, c.L, { sau: 3, van: () => { ctx.fillStyle = 'rgba(222,220,212,0.75)'; for (let x = -26; x < 26; x += 8) for (let y = -34; y < -6; y += 8) if ((((x + 26) + (y + 34)) / 8) % 2 === 0) ctx.fillRect(x, y, 4.5, 4.5); } });
    if (!c.lung) { ctx.beginPath(); ctx.ellipse(c.ngh ? -18 : 21, -14, 5, 4, 0.5, 0, 7); ctx.fillStyle = mau; ctx.fill(); _net(1); ctx.stroke(); } },
  muYTa: (o, c) => { if (c.ngh && false) return; const d = c.ngh ? 0 : c.dx, p = new Path2D();   // mũ y tá: mũ vải trắng gập, viền xanh
    p.moveTo(-17, -17); p.lineTo(-15, -31); p.lineTo(15, -31); p.lineTo(17, -17); p.quadraticCurveTo(d, -21, -17, -17); p.closePath(); ctx.save(); ctx.translate(d * 0.5, 0); _to2(p, '#DEDCD4', c.L, { sau: 2 }); ctx.fillStyle = '#303D58'; ctx.fillRect(-16, -20, 32, 3); ctx.restore(); },
  khanVanCuoi: (o, c) => { const d = c.ngh ? -2 : c.dx, mau = o.muMau || '#8A4A44', vien = o.muVien || '#AD925B', p = new Path2D();   // khăn vấn cô dâu (khăn đóng cưới): vành tròn to hơn đầu, quấn nhiều lớp chéo, viền vàng, che kín tóc
    p.moveTo(-30, -6); p.quadraticCurveTo(-36, -40, d, -41); p.quadraticCurveTo(36, -40, 30, -6); p.quadraticCurveTo(d, -15, -30, -6); p.closePath(); _to2(p, mau, c.L, { sau: 5 });
    ctx.save(); ctx.clip(p); ctx.lineWidth = 2.6; for (let k = -4; k <= 4; k++) { ctx.strokeStyle = 'rgba(40,14,12,0.35)'; ctx.beginPath(); ctx.moveTo(-34 + k * 9, -2); ctx.quadraticCurveTo(-20 + k * 9, -26, -2 + k * 9, -48); ctx.stroke(); ctx.strokeStyle = 'rgba(255,225,200,0.16)'; ctx.beginPath(); ctx.moveTo(-31 + k * 9, -2); ctx.quadraticCurveTo(-17 + k * 9, -26, 1 + k * 9, -48); ctx.stroke(); }   // lớp khăn quấn chéo
    ctx.restore(); _net(2.4, vien); ctx.beginPath(); ctx.moveTo(-29, -9); ctx.quadraticCurveTo(d, -18, 29, -9); ctx.stroke();   // viền vàng mép dưới
    _net(1.6, vien); ctx.beginPath(); ctx.moveTo(-31, -22); ctx.quadraticCurveTo(d, -31, 31, -22); ctx.stroke(); },
});
Object.assign(VAT, {
  gayTre: (x, y) => { const p = new Path2D(); p.moveTo(x - 2.6, y - 22); p.lineTo(x + 2.6, y - 22); p.lineTo(x + 5.6, -2); p.lineTo(x + 0.4, -2); p.closePath(); _to2(p, '#b89c62', [0.5, -0.6], { sau: 2, lw: 1.2 });   // gậy tang tre tròn (cha mất): thẳng xuống đất, có đốt
    _net(1.2); for (let k = 1; k < 6; k++) { const t2 = k / 6, yy = y - 22 + (-2 - (y - 22)) * t2, xx = x + 3 * t2; ctx.beginPath(); ctx.moveTo(xx - 2.8, yy); ctx.lineTo(xx + 2.8, yy); ctx.stroke(); } },
  gayVong: (x, y) => { const p = new Path2D(); p.moveTo(x - 3, y - 22); p.lineTo(x + 3, y - 22); p.lineTo(x + 6, -2); p.lineTo(x, -2); p.closePath(); _to2(p, '#5a4230', [0.5, -0.6], { sau: 3, lw: 1.3 });   // gậy vông vuông (mẹ mất): đẽo 4 cạnh
    _net(0.9, 'rgba(255,240,220,0.3)'); ctx.beginPath(); ctx.moveTo(x - 0.5, y - 22); ctx.lineTo(x + 2.5, -2); ctx.stroke(); },
});

// ---------------------------------------------------------------- DÀN DIỄN VIÊN (dùng lại mọi truyện — truyện mới chỉ đổi tên)
// Trong truyện: nguoi(t, x, y, s, vai('THANH_NIEN_NU', { mat: 'so' })) — tên nhân vật nằm trong lời, không nằm trong hình.
// Kênh thêm / đè vai ở kenh/nhan-vat.js: const DAN = { MA_MOI: { …trường như dưới… } }
const DAN_GOC = {   // màu theo bảng màu kênh (luat/BANG-MAU.json, anh chốt 2026-12-10): da #B2BDC2, áo theo kiểu vai — xem do-nghe/NHAN-VAT.md
  BE_TRAI:        { cu: 0.4, ten: 'bé trai ~7 tuổi', gioi: 'nam', tuoi: 'be', toc: 'nam', ao: 'thun', tocMau: '#514034', aoMau: '#303D58', quanMau: '#141B20', tayNgan: true, net: 1 },
  BE_GAI:         { ten: 'bé gái ~7 tuổi', gioi: 'nu', tuoi: 'be', toc: 'bim', ao: 'dam', tocMau: '#1E2128', aoMau: '#303D58', net: 2 },
  THIEU_NIEN_NAM: { ten: 'nam sinh 15', gioi: 'nam', tuoi: 'thieu', toc: 'ngan', ao: 'dongPhuc', tocMau: '#1E2128', aoMau: '#828C95', quanMau: '#141B20', net: 4 },
  THIEU_NIEN_NU:  { ten: 'nữ sinh 15 (áo dài)', gioi: 'nu', tuoi: 'thieu', toc: 'buoc', ao: 'aoDai', tocMau: '#1E2128', aoMau: '#DEDCD4', quanMau: '#DEDCD4', net: 5 },
  THANH_NIEN_NAM: { than: { h: 1.06, vai: 0.95, eo: 0.88 }, ten: 'thanh niên 25', gioi: 'nam', tuoi: 'tre', toc: 'ngan', ao: 'khoac', tocMau: '#1E2128', aoMau: '#58626F', quanMau: '#141B20', net: 0 },
  THANH_NIEN_NU:  { than: { h: 0.97, vai: 0.92, eo: 0.9 }, ten: 'cô gái 24', gioi: 'nu', tuoi: 'tre', toc: 'dai', ao: 'ngu', tocMau: '#514034', aoMau: '#303D58', quanMau: '#141B20', net: 7 },
  TRUNG_NIEN_NAM: { than: { vai: 1.1, eo: 1.34, bung: 1.7 }, ten: 'đàn ông 45', gioi: 'nam', tuoi: 'trung', toc: 'vuot', ao: 'somi', tocMau: '#1E2128', aoMau: '#5E6366', quanMau: '#141B20', rau: 'lun', net: 3 },
  TRUNG_NIEN_NU:  { cu: 0.55, than: { vai: 1.02, eo: 1.2, bung: 1.2 }, ten: 'phụ nữ 45', gioi: 'nu', tuoi: 'trung', toc: 'ngang', ao: 'baBa', tocMau: '#090D11', aoMau: '#43405A', quanMau: '#403C3A', net: 6 },
  ONG_GIA:        { cu: 0.75, than: { h: 0.9, vai: 0.9, eo: 0.92, gu: 0.2 }, ten: 'ông 70', gioi: 'nam', tuoi: 'gia', toc: 'hoi', ao: 'baBa', tocMau: '#798286', aoMau: '#443E38', quanMau: '#3A3324', rau: 'de', net: 8 },
  BA_GIA:         { cu: 0.75, than: { h: 0.86, vai: 0.9, eo: 1.04, gu: 0.26 }, ten: 'bà 70', gioi: 'nu', tuoi: 'gia', toc: 'bui', ao: 'baBa', tocMau: '#798286', aoMau: '#2B3F44', quanMau: '#141B20', net: 9 },
  NHA_SU:         { than: { eo: 1.2, bung: 1.35 }, ten: 'sư thầy', gioi: 'nam', tuoi: 'trung', toc: 'troc', ao: 'caSa', aoMau: '#594734', ao2Mau: '#7D6B45', quanMau: '#5A5337', tay: 'chapTay', net: 2 },
  CHU_TIEU:       { cu: 0.35, ten: 'chú tiểu', gioi: 'nam', tuoi: 'be', toc: 'troc', ao: 'lam', aoMau: '#594734', quanMau: '#5A5337', tay: 'chapTay', net: 3 },
  NI_CO:          { ten: 'ni cô', gioi: 'nu', tuoi: 'tre', toc: 'troc', ao: 'lam', aoMau: '#5E6366', quanMau: '#4E5746', tay: 'chapTay', net: 4 },
  THAY_PHAP:      { than: { h: 1.05, vai: 0.9, eo: 0.86 }, ten: 'thầy pháp', gioi: 'nam', tuoi: 'trung', toc: 'ngan', mu: 'khanDong', muMau: '#3A3131', ao: 'aoDai', tocMau: '#798286', aoMau: '#1D252F', ao2Mau: '#8A4A44', quanMau: '#DEDCD4', rau: 'de', rauMau: '#798286', tay: 'lacChuong', vat: VAT.chuong, vatTrai: VAT.bua, net: 5 },
  BA_DONG:        { than: { eo: 1.16, bung: 1.15 }, ten: 'bà đồng', gioi: 'nu', tuoi: 'trung', toc: 'bui', mu: 'khanVan', ao: 'aoDai', tocMau: '#1E2128', aoMau: '#8A4A44', ao2Mau: '#AD925B', quanMau: '#DEDCD4', tay: 'huong', vat: VAT.nhang, net: 1 },   // cầm nén hương đứng thẳng (anh chốt bảng tay: 'huong', không cầm ngang ở cổ tay — 2026-12-11)
  THAY_CUNG_GIA:  { cu: 0.65, than: { h: 0.92, vai: 0.86, eo: 0.84, gu: 0.16 }, ten: 'ông thầy cúng già', gioi: 'nam', tuoi: 'gia', toc: 'hoi', mu: 'khanDong', ao: 'aoDai', tocMau: '#798286', aoMau: '#5E6366', quanMau: '#DEDCD4', rau: 'de', tay: 'huong', vat: VAT.nhang, net: 6 },   // cầm hương = chắp 2 tay trước ngực như bà đồng (anh bắt 2026-12-11: 'cam' làm 1 tay ngắn 1 tay dài)
  BAC_SI:         { than: { h: 1.04, vai: 0.97 }, ten: 'bác sĩ trực đêm', gioi: 'nam', tuoi: 'tre', toc: 'ngan', ao: 'blouse', ongNghe: true, tocMau: '#1E2128', aoMau: '#DEDCD4', quanMau: '#141B20', kinh: true, net: 8 },
  NONG_DAN:       { cu: 1, than: { vai: 1.14, eo: 1.06 }, ten: 'người làm ruộng', gioi: 'nam', tuoi: 'trung', toc: 'ngan', mu: 'nonLa', ao: 'baBa', tocMau: '#1E2128', aoMau: '#4E5746', quanMau: '#3A3324', chanTran: true, net: 7 },
};
// KHUÔN MẶT RIÊNG TỪNG VAI (o.mt): khuon tron|vuong|dai|nhon|traiXoan|gay · rong (bề ngang mặt) · matTo (cỡ mắt) · matHip (mí sụp 0..1) · matCach (mắt xa/gần)
//   matXech · may (mày dày +/-) · mayCao · mayXech (mày xếch) · mui (mũi dài) · muiTo (cánh mũi) · mieng (miệng rộng) · moi (môi dày 0..1) · goMa (gò má) · nep (nếp nhăn trán 0..1)
//   tham (quầng thâm mắt 0..1) · ruoi [x, y] (nốt ruồi). Vai mới trong kenh/nhan-vat.js khai thêm mt: {...}; không khai thì tự sinh theo tên vai (vẫn khác nhau).
const NV2_MAT = {
  BE_TRAI:        { matKieu: 'tron', muiKieu: 'nut', khuon: 'luc', rong: 0.6, matTo: 1.08, mui: -1, mieng: -0.4, may: 0.1 },
  BE_GAI:         { matKieu: 'tron', muiKieu: 'nut', khuon: 'luc', rong: -0.4, matTo: 1.18, matCach: -0.4, mieng: -0.9, may: -0.3, mayCao: 0.5 },
  THIEU_NIEN_NAM: { khuon: 'dai', rong: -0.8, matTo: 0.92, may: 0.4, mui: 0.6, mieng: -0.3, mayXech: 0.4 },
  THIEU_NIEN_NU:  { matKieu: 'tron', muiKieu: 'nut', miengKieu: 'day', khuon: 'traiXoan', matTo: 1.12, matXech: 0.5, mieng: -0.6, may: -0.2, moi: 0.6 },
  THANH_NIEN_NAM: { khuon: 'vuong', may: 0.4, mieng: 0.3 },
  THANH_NIEN_NU:  { miengKieu: 'day', khuon: 'nhon', rong: -0.5, matTo: 1.04, matXech: 0.8, moi: 1, mayCao: 0.4, mui: -0.4 },
  TRUNG_NIEN_NAM: { matKieu: 'hip', miengKieu: 'day', khuon: 'vuong', rong: 1.6, matTo: 0.85, may: 0.9, mayCao: -0.9, mui: 1, muiTo: 1.35, mieng: 0.6, goMa: 1, nep: 0.5 },
  TRUNG_NIEN_NU:  { matKieu: 'cup', khuon: 'luc', rong: 0.9, matTo: 0.92, matHip: 0.2, mieng: 0.4, moi: 0.5, ruoi: [7, 13] },
  ONG_GIA:        { matKieu: 'cup', khuon: 'gay', rong: -0.8, matTo: 0.9, matHip: 0.6, may: -0.3, mui: 2, muiTo: 1.2, mieng: -0.3, goMa: 1, nep: 1 },
  BA_GIA:         { matKieu: 'cup', khuon: 'luc', rong: -0.3, matTo: 0.85, matHip: 0.45, mui: -0.6, mieng: -0.8, nep: 1, matCach: 0.4 },
  NHA_SU:         { matKieu: 'hip', khuon: 'luc', rong: 1.2, matTo: 0.9, matHip: 0.3, may: -0.4, mayCao: 0.5, mieng: 0.3, mui: 0.4, muiTo: 1.2 },
  CHU_TIEU:       { matKieu: 'tron', muiKieu: 'nut', khuon: 'luc', rong: 0.3, matTo: 1.22, matCach: 0.3, mieng: -0.7, mui: -1.2 },
  NI_CO:          { matKieu: 'hip', muiKieu: 'nut', khuon: 'traiXoan', rong: -0.6, matTo: 0.96, matXech: -0.4, matHip: 0.25, may: -0.5, mayCao: 0.4, mieng: -0.5 },
  THAY_PHAP:      { matKieu: 'hip', khuon: 'gay', rong: -1, matTo: 0.88, matXech: 1, mayXech: 1.2, may: 0.5, mui: 1.6, goMa: 1, nep: 0.6, mieng: -0.6 },
  BA_DONG:        { miengKieu: 'day', khuon: 'vuong', rong: 0.4, matTo: 1.02, matXech: 0.7, mayXech: 0.9, may: 0.4, moi: 1, ruoi: [-6, 15], mieng: 0.5 },
  THAY_CUNG_GIA:  { matKieu: 'cup', khuon: 'dai', rong: 0.2, matTo: 0.86, matHip: 0.5, may: 0.9, mui: 1.2, muiTo: 1.3, nep: 1, mieng: 0.2 },
  BAC_SI:         { matKieu: 'hip', khuon: 'dai', rong: -0.6, matTo: 0.92, tham: 1, matHip: 0.25, may: 0.1, mui: 0.8, mieng: -0.2 },
  NONG_DAN:       { miengKieu: 'day', khuon: 'vuong', rong: 1.1, matTo: 0.9, may: 0.7, goMa: 1, mieng: 0.8, mui: 0.4, muiTo: 1.3, nep: 0.4 },
};
function _matTuDong(ma) { let h = 7; for (const ch of String(ma)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = (k) => ((h >>> (k * 3)) % 1000) / 1000 - 0.5;   // vai chưa khai mt: sinh khuôn mặt cố định theo tên
  return { khuon: ['luc', 'vuong', 'dai', 'nhon', 'traiXoan', 'gay'][h % 6], rong: r(1) * 2.4, matTo: 1 + r(2) * 0.25, matXech: r(3) * 1.4, may: r(4) * 1.2, mui: r(5) * 2.2, mieng: r(6) * 1.4, mayCao: r(7) * 1, matCach: r(8) * 0.8 }; }
function vai(ma, them) {
  const bang = Object.assign({}, DAN_GOC, (typeof DAN !== 'undefined') ? DAN : {});
  if (!bang[ma]) throw new Error(`chưa có vai ${ma} — xem DAN_GOC trong do-nghe/nguoi-kenh.js hoặc khai trong kenh/nhan-vat.js`);
  const o = Object.assign({}, bang[ma], them || {}); delete o.ten; if (!o.mt) o.mt = NV2_MAT[ma] || _matTuDong(ma); return o;
}
function dsVai() { return Object.assign({}, DAN_GOC, (typeof DAN !== 'undefined') ? DAN : {}); }

// ---------------------------------------------------------------- TỦ ĐỒ THEO DỊP / NGHỀ / THỜI XƯA (bảng: node cong-cu/bang_quan_ao.js <kênh>)
// Dùng: vai('THANH_NIEN_NAM', TU_DO.CHU_RE) · gộp thêm: vai('MA', Object.assign({}, TU_DO.TANG_CON_GAI, { mat: 'buon' }))
// Màu chỉ lấy mã đã có trong bảng màu kênh (luat/BANG-MAU.md). 'nhan' = tên hiển thị trên bảng.
const TU_DO = {
  // ĐÁM TANG — theo tục: con trai áo sô + mũ rơm + dây chuối + gậy; con gái/dâu áo sô + khăn sô; cháu khăn trắng; chắt khăn vàng
  TANG_CON_TRAI_CHA: { nhan: 'con trai — tang cha', nhom: 'tang', ao: 'aoSo', aoMau: '#C7C1B2', quanMau: '#C7C1B2', mu: 'muRom', vat: VAT.gayTre, tay: 'xach' },
  TANG_CON_TRAI_ME:  { nhan: 'con trai — tang mẹ', nhom: 'tang', ao: 'aoSo', aoMau: '#C7C1B2', quanMau: '#C7C1B2', mu: 'muRom', vat: VAT.gayVong, tay: 'xach' },
  TANG_CON_GAI:      { nhan: 'con gái / con dâu', nhom: 'tang', ao: 'aoSo', aoMau: '#C7C1B2', quanMau: '#C7C1B2', mu: 'khanSo' },
  TANG_CHAU:         { nhan: 'cháu (khăn trắng)', nhom: 'tang', ao: 'aoSo', aoMau: '#C7C1B2', quanMau: '#C7C1B2', thatLung: false, mu: 'khanTang' },
  TANG_CHAT:         { nhan: 'chắt (khăn vàng)', nhom: 'tang', mu: 'khanTang', muMau: '#AD925B' },
  VIENG_TANG:        { nhan: 'khách viếng', nhom: 'tang', aoMau: '#3E3A36', quanMau: '#141B20' },
  // CƯỚI
  CO_DAU:            { nhan: 'cô dâu (áo dài gấm, khăn vấn)', nhom: 'cuoi', ao: 'aoGam', aoMau: '#8A4A44', ao2Mau: '#AD925B', vanMau: 'rgba(214,180,110,0.7)', quanMau: '#DEDCD4', toc: 'bui', mu: 'khanVanCuoi' },   // cưới truyền thống: áo dài gấm đỏ thêu vàng + khăn vấn đỏ viền vàng che kín tóc
  CHU_RE:            { nhan: 'chú rể (áo gấm, khăn đóng)', nhom: 'cuoi', ao: 'aoGam', aoMau: '#303D58', ao2Mau: '#AD925B', vanMau: 'rgba(214,180,110,0.7)', quanMau: '#DEDCD4', mu: 'khanDong', muMau: '#303D58' },   // khăn đóng cùng màu áo
  CO_DAU_MOI:        { nhan: 'cô dâu hiện đại (váy cưới)', nhom: 'cuoi', ao: 'vayCuoi', aoMau: '#DEDCD4', quanMau: '#DEDCD4', toc: 'bui' },
  TET_CO_GAI:        { nhan: 'Tết — cô gái (áo dài vàng)', nhom: 'le', ao: 'aoDai', aoMau: '#AD925B', ao2Mau: '#7D6B45', quanMau: '#DEDCD4', toc: 'dai' },
  TET_BE:            { nhan: 'Tết — bé gái (áo dài)', nhom: 'le', ao: 'aoDai', aoMau: '#8A4A44', ao2Mau: '#AD925B', quanMau: '#DEDCD4' },
  ONG_DO:            { nhan: 'ông đồ (cho chữ ngày Tết)', nhom: 'le', ao: 'aoDai', aoMau: '#43405A', quanMau: '#DEDCD4', mu: 'khanDong', muMau: '#1D252F' },
  CHU_RE_MOI:        { nhan: 'chú rể hiện đại (com-lê)', nhom: 'cuoi', ao: 'vest', aoMau: '#1D252F', ao2Mau: '#8A4A44', quanMau: '#1D252F' },
  KHACH_CUOI:        { nhan: 'khách cưới (nữ)', nhom: 'cuoi', ao: 'aoDai', aoMau: '#43405A', quanMau: '#DEDCD4' },
  // TẾT · GIỖ · ĐI CHÙA
  TET_NAM:           { nhan: 'Tết / giỗ — nam (áo the)', nhom: 'le', ao: 'aoDai', aoMau: '#1D252F', quanMau: '#DEDCD4', mu: 'khanDong' },
  TET_NU:            { nhan: 'Tết / giỗ — nữ', nhom: 'le', ao: 'aoDai', aoMau: '#43405A', ao2Mau: '#AD925B', quanMau: '#DEDCD4', mu: 'khanVan', muMau: '#43405A' },
  DI_CHUA:           { nhan: 'đi chùa (áo tràng)', nhom: 'le', ao: 'lam', aoMau: '#594734', quanMau: '#594734' },
  // NGHỀ
  BO_DOI:            { nhan: 'bộ đội', nhom: 'nghe', ao: 'quanPhuc', aoMau: '#4E5746', quanMau: '#4E5746', mu: 'muCoi' },
  CONG_AN:           { nhan: 'công an', nhom: 'nghe', ao: 'quanPhuc', aoMau: '#7D6B45', ao2Mau: '#8A4A44', quanMau: '#7D6B45', mu: 'muKepi' },
  BAC_SI:            { nhan: 'bác sĩ', nhom: 'nghe', ao: 'blouse', aoMau: '#DEDCD4', quanMau: '#141B20', ongNghe: true },
  Y_TA:              { nhan: 'y tá', nhom: 'nghe', ao: 'blouse', aoMau: '#DEDCD4', quanMau: '#DEDCD4', mu: 'muYTa' },
  GIAO_VIEN:         { nhan: 'cô giáo', nhom: 'nghe', ao: 'aoDai', aoMau: '#303D58', quanMau: '#DEDCD4' },
  HOC_SINH:          { nhan: 'học sinh nam', nhom: 'nghe', ao: 'dongPhuc', aoMau: '#DEDCD4', quanMau: '#303D58' },
  NONG_DAN:          { nhan: 'nông dân', nhom: 'nghe', ao: 'baBa', aoMau: '#4E5746', quanMau: '#3A3324', mu: 'nonLa', chanTran: true },
  LAI_DO:            { nhan: 'lái đò / ngư dân', nhom: 'nghe', ao: 'baBa', aoMau: '#2B3F44', quanMau: '#3A3324', mu: 'nonLa', chanTran: true },
  BAN_CHO:           { nhan: 'bán hàng chợ', nhom: 'nghe', ao: 'baBa', aoMau: '#443E38', quanMau: '#141B20', mu: 'nonLa' },
  CONG_NHAN:         { nhan: 'công nhân', nhom: 'nghe', ao: 'somi', aoMau: '#303D58', quanMau: '#303D58', mu: 'muBaoHo' },
  XE_OM:             { nhan: 'xe ôm', nhom: 'nghe', ao: 'khoac', aoMau: '#625C4E', quanMau: '#141B20', mu: 'muBaoHiem', muMau: '#43405A' },
  NGUOI_MIEN_TAY:    { nhan: 'người miền Tây', nhom: 'nghe', ao: 'baBa', aoMau: '#443E38', quanMau: '#141B20', mu: 'khanRan' },
  // THỜI XƯA (truyện dân gian)
  GAI_QUE_XUA:       { nhan: 'gái quê xưa (tứ thân)', nhom: 'xua', ao: 'tuThan', aoMau: '#594734', ao2Mau: '#AD925B', quanMau: '#141B20', thatLungMau: '#4E5746', toc: 'ngan', mu: 'khanMoQua', muMau: '#1D252F', chanTran: true },   // tóc gọn trong khăn, không xõa đè khăn
  TRAI_CAY_XUA:      { nhan: 'trai cày xưa (áo cánh nâu)', nhom: 'xua', ao: 'baBa', aoMau: '#594734', quanMau: '#594734', chanTran: true },
  LY_TRUONG:         { nhan: 'lý trưởng (áo gấm)', nhom: 'xua', ao: 'aoGam', aoMau: '#1D252F', quanMau: '#DEDCD4', mu: 'khanDong' },
  DIA_CHU:           { nhan: 'địa chủ / bá hộ', nhom: 'xua', ao: 'aoGam', aoMau: '#594734', quanMau: '#DEDCD4', mu: 'khanDong' },
  DI_MUA_XUA:        { nhan: 'đi mưa (áo tơi)', nhom: 'xua', ao: 'aoToi', aoMau: '#7D6B45', quanMau: '#3A3324', mu: 'nonLa', chanTran: true },
};

// ===== TRANG PHỤC VÙNG MIỀN + DÂN TỘC (2026-12-12) — thổ cẩm màu trầm, không đỏ tươi / xanh lá rực / trắng tinh
const _CAM = [['#8A4A44', '#AD925B', '#C7C1B2'], ['#2B3F44', '#8A4A44', '#AD925B'], ['#AD925B', '#43405A', '#8A4A44'], ['#43405A', '#AD925B', '#2B3F44']];
function _bangCam(y, h, x0, x1, m) {   // một dải thổ cẩm: nền + răng cưa + quả trám + 2 chỉ viền
  ctx.fillStyle = m[0]; ctx.fillRect(x0, y, x1 - x0, h); const s = Math.max(6, h * 1.1);
  ctx.strokeStyle = m[1]; ctx.lineWidth = Math.max(1.2, h * 0.16); ctx.beginPath(); for (let x = x0; x < x1; x += s) { ctx.moveTo(x, y + h * 0.82); ctx.lineTo(x + s / 2, y + h * 0.18); ctx.lineTo(x + s, y + h * 0.82); } ctx.stroke();
  ctx.fillStyle = m[2]; for (let x = x0 + s / 2; x < x1; x += s) { ctx.beginPath(); ctx.moveTo(x, y + h * 0.4); ctx.lineTo(x + h * 0.14, y + h * 0.58); ctx.lineTo(x, y + h * 0.76); ctx.lineTo(x - h * 0.14, y + h * 0.58); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,16,16,0.55)'; ctx.fillRect(x0, y, x1 - x0, 1.3); ctx.fillRect(x0, y + h - 1.3, x1 - x0, 1.3); }
function _nenVay(y0, mau) { ctx.fillStyle = mau; ctx.fillRect(-130, y0, 260, 40 - y0); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(-130, y0, 260, 3); }   // phần váy khác màu áo (nền tối hơn ở mép cạp)
Object.assign(NV2_AO, {
  vayXoe: { dai: -34, xoe: 30,   // H'Mông nữ: áo chàm cổ chéo, váy xòe xếp ly nhiều dải thổ cẩm, tạp dề chàm trước
    van: (o, V) => { const y0 = V.yEo + 6, y1 = -34, H = y1 - y0; _nenVay(y0, o.vayMau || '#1F2A3A');
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = -126; x < 126; x += 7) { ctx.moveTo(x, y0 + 4); ctx.lineTo(x * 1.12, y1); } ctx.stroke();   // nếp ly
      [[0.18, 0.15, 0], [0.42, 0.2, 1], [0.7, 0.16, 2]].forEach(([f, h, k]) => _bangCam(y0 + H * f, H * h, -130, 130, _CAM[(k + (o.camK || 0)) % 4])); },
    chiTiet: (o, K) => { if (K.ngh) return; const x0 = K.nen(0), w = K.ww * 0.62, ta = o.taDeMau || '#1F2A3A';
      ctx.fillStyle = ta; ctx.beginPath(); ctx.moveTo(x0 - w, K.yEo + 4); ctx.lineTo(x0 + w, K.yEo + 4); ctx.lineTo(x0 + w + 3, K.hem - 6); ctx.lineTo(x0 - w - 3, K.hem - 6); ctx.closePath(); ctx.fill(); _net(1.2); ctx.stroke();   // tạp dề
      _bangCam(K.hem - 20, 12, x0 - w - 2, x0 + w + 2, _CAM[(1 + (o.camK || 0)) % 4]);
      for (const d of [-1, 1]) { ctx.strokeStyle = '#2B3F44'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(K.nen(d * 9), K.yCo + 2); ctx.lineTo(K.nen(-d * 4), K.yVai + 40); ctx.stroke(); ctx.strokeStyle = '#AD925B'; ctx.lineWidth = 1.6; ctx.stroke(); }   // cổ áo bắt chéo viền
      ctx.fillStyle = o.thatLungMau || '#8A4A44'; ctx.fillRect(K.nen(-K.ww - 2), K.yEo - 2, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 8); _net(1.1); ctx.strokeRect(K.nen(-K.ww - 2), K.yEo - 2, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 8); } },
  aoCom: { dai: -8, xoe: 4,   // Thái nữ: áo cóm ngắn bó, hàng cúc bạc hình bướm; váy ống đen dài, cạp + gấu thổ cẩm
    van: (o, V) => { const y0 = V.yEo - 2; _nenVay(y0, o.vayMau || '#16181C'); _bangCam(y0, 13, -130, 130, _CAM[(o.camK || 0) % 4]); _bangCam(-34, 12, -130, 130, _CAM[((o.camK || 0) + 2) % 4]); },
    chiTiet: (o, K) => { if (K.ngh) return; const x = K.nen(0) + K.q * 2; ctx.fillStyle = '#C7C1B2'; _net(0.8);
      for (let y = K.yCo + 8; y < K.yEo - 6; y += 9) for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 6, y - 4, x + d * 5, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke(); } } },
  vayQuan: { dai: -14, xoe: 5,   // Tây Nguyên nữ: áo chui đầu đen sọc đỏ sẫm ngang ngực, váy quấn đen nhiều sọc, gấu tua
    van: (o, V) => { const y0 = V.yEo + 8; const m = _CAM[(o.camK || 0) % 4]; _bangCam(V.yEo - 44, 10, -130, 130, m); _bangCam(V.yEo - 2, 6, -130, 130, [m[0], m[0], m[1]]);
      _nenVay(y0, o.vayMau || '#1C1C20'); for (const f of [0.15, 0.5, 0.82]) _bangCam(y0 + (-14 - y0) * f, 9, -130, 130, m); },
    chiTiet: (o, K) => { if (!K.ngoi) { ctx.strokeStyle = 'rgba(173,146,91,0.8)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let x = -K.hw - 4; x < K.hw + 4; x += 4) { ctx.moveTo(K.nen(x), K.hem - 1); ctx.lineTo(K.nen(x), K.hem + 5); } ctx.stroke(); } } },
  aoChui: { dai: -136,   // Tây Nguyên nam: áo chui đầu đen sọc ngang + khố thổ cẩm buông trước
    van: (o, V) => { const m = _CAM[(o.camK || 0) % 4]; _bangCam(V.yEo - 44, 10, -130, 130, m); _bangCam(V.yEo + 14, 7, -130, 130, m); },
    chiTiet: (o, K) => { if (K.ngh) return; const x0 = K.nen(0), m = _CAM[(o.camK || 0) % 4], y0 = K.yHong - 8, y1 = K.yHong + 64;
      ctx.fillStyle = '#1C1C20'; ctx.beginPath(); ctx.moveTo(x0 - 11, y0); ctx.lineTo(x0 + 11, y0); ctx.lineTo(x0 + 9, y1); ctx.lineTo(x0 - 9, y1); ctx.closePath(); ctx.fill(); _net(1.2); ctx.stroke();
      ctx.save(); ctx.clip(); for (let y = y0 + 10; y < y1 - 6; y += 16) _bangCam(y, 6, x0 - 12, x0 + 12, m); ctx.restore();
      ctx.strokeStyle = m[1]; ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = -8; x <= 8; x += 3) { ctx.moveTo(x0 + x, y1); ctx.lineTo(x0 + x, y1 + 7); } ctx.stroke(); } },
  sampot: { dai: -8, xoe: 6,   // Khmer nữ: áo dài tay ôm, váy sampot lụa quấn (nếp gom trước bụng), khăn sbai vắt chéo vai
    van: (o, V) => { const y0 = V.yEo + 2; _nenVay(y0, o.vayMau || '#43405A'); ctx.strokeStyle = 'rgba(255,240,210,0.14)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -120; x < 120; x += 14) { ctx.moveTo(x, y0 + 6); ctx.lineTo(x + 4, -10); } ctx.stroke(); _bangCam(-26, 8, -130, 130, ['#AD925B', '#7D6B45', '#C7C1B2']); },
    chiTiet: (o, K) => { if (K.ngh) return; const x0 = K.nen(0) + K.q * 3;
      _net(1.3); ctx.beginPath(); ctx.moveTo(x0 - 6, K.yEo + 4); ctx.quadraticCurveTo(x0 + 2, (K.yEo + K.hem) / 2, x0 - 2, K.hem - 2); ctx.moveTo(x0 + 4, K.yEo + 4); ctx.quadraticCurveTo(x0 + 9, (K.yEo + K.hem) / 2, x0 + 6, K.hem - 2); ctx.stroke();   // nếp gom
      const s = o.ao2Mau || '#AD925B'; ctx.fillStyle = s; ctx.beginPath(); ctx.moveTo(K.nen(-K.sw + 4), K.yVai - 2); ctx.lineTo(K.nen(-K.sw + 18), K.yVai - 4); ctx.lineTo(K.nen(K.ww + 2), K.yEo + 2); ctx.lineTo(K.nen(K.ww - 12), K.yEo + 8); ctx.closePath(); ctx.fill(); _net(1.2); ctx.stroke();   // khăn sbai
      ctx.fillStyle = '#7D6B45'; ctx.fillRect(K.nen(-K.ww - 2), K.yEo - 1, K.nen(K.ww + 2) - K.nen(-K.ww - 2), 5); } },
  xaRong: { dai: -10, xoe: 3,   // Khmer nam: áo cánh ngắn + xà rông kẻ ô buộc nút trước bụng
    van: (o, V) => { const y0 = V.yEo + 2; _nenVay(y0, o.vayMau || '#43405A'); ctx.strokeStyle = 'rgba(173,146,91,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -126; x < 126; x += 13) { ctx.moveTo(x, y0); ctx.lineTo(x, 0); } for (let y = y0 + 6; y < 0; y += 13) { ctx.moveTo(-130, y); ctx.lineTo(130, y); } ctx.stroke();
      ctx.strokeStyle = 'rgba(20,16,16,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -120; x < 126; x += 13) { ctx.moveTo(x, y0); ctx.lineTo(x, 0); } ctx.stroke(); },
    chiTiet: (o, K) => { if (K.ngh) return; const x0 = K.nen(4); ctx.fillStyle = o.vayMau || '#43405A'; ctx.beginPath(); ctx.ellipse(x0, K.yEo + 8, 7, 5, 0, 0, 7); ctx.fill(); _net(1.2); ctx.stroke();
      ctx.fillStyle = NV2.vien; for (let y = K.yCo + 10; y < K.yEo - 4; y += 16) { ctx.beginPath(); ctx.arc(K.nen(0) + K.q * 3, y, 1.6, 0, 7); ctx.fill(); } } },
});
NV2_AO.doBo = Object.assign({}, NV2_AO.baBa, { van: () => { const h = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };   // đồ bộ (Nam Bộ, mặc nhà / đi chợ): áo cánh in hoa nhỏ rải thưa
  ctx.fillStyle = 'rgba(222,214,196,0.55)'; for (let r = 0, y = -320; y < 0; y += 22, r++) for (let c = 0, x = -112 + (r % 2) * 11; x < 116; x += 22, c++) { const xx = x + (h(r, c) - 0.5) * 8, yy = y + (h(c, r) - 0.5) * 8; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + h(r, c) * 3; ctx.beginPath(); ctx.arc(xx + Math.cos(a) * 2.6, yy + Math.sin(a) * 2.6, 1.6, 0, 7); ctx.fill(); } } } });
Object.assign(MU_NV, {
  nonQuaiThao: (o, c) => { const d = c.ngh ? 0 : c.dx * 0.6, p = new Path2D();   // nón quai thao (Bắc, ngày hội): nón bằng to, vành phẳng, tua thao rủ 2 bên
    p.ellipse(d, -26, c.ngh ? 42 : 50, c.lung ? 11 : 9, 0, 0, 7); _to2(p, '#B39A66', c.L, { sau: 3, van: () => { ctx.strokeStyle = 'rgba(60,45,20,0.35)'; ctx.lineWidth = 1; for (const r of [14, 26, 38]) { ctx.beginPath(); ctx.ellipse(d, -26, r, r * 0.18, 0, 0, 7); ctx.stroke(); } } });
    const q = new Path2D(); q.moveTo(d - 14, -28); q.lineTo(d - 13, -36); q.quadraticCurveTo(d, -38, d + 13, -36); q.lineTo(d + 14, -28); q.closePath(); _to2(q, '#A48A58', c.L, { sau: 2 });
    if (!c.lung) { ctx.strokeStyle = '#1D252F'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(d + s * 44, -24); ctx.quadraticCurveTo(d + s * 30, 10, d + s * 10, 22); } ctx.stroke(); } },   // quai thao đen vòng qua cằm
  khanPieu: (o, c) => { const d = c.ngh ? -4 : c.dx, mau = o.muMau || '#16181C', p = new Path2D();   // Thái: khăn piêu đen trùm búi tóc cao (tằng cẩu), 2 đầu khăn thêu buông 2 bên
    if (c.ngh) { p.moveTo(18, -16); p.quadraticCurveTo(14, -44, -8, -44); p.quadraticCurveTo(-26, -40, -26, -12); p.lineTo(-24, 6); p.lineTo(-14, 4); p.quadraticCurveTo(-8, -22, 18, -16); p.closePath(); }
    else { p.moveTo(-24, -6); p.quadraticCurveTo(-26, -34, -10, -42); p.quadraticCurveTo(d, -50, 10, -42); p.quadraticCurveTo(26, -34, 24, -6); p.lineTo(18, -10); p.quadraticCurveTo(d, -24, -18, -10); p.closePath(); }
    _to2(p, mau, c.L, { sau: 3 }); if (!c.lung) { const m = _CAM[(o.camK || 0) % 4]; for (const x of c.ngh ? [-22] : [-24, 18]) { _bangCam(-8, 7, x, x + 7, m); } } },
  khanHmong: (o, c) => { const d = c.ngh ? -2 : c.dx * 0.7, mau = o.muMau || '#1F2A3A', p = new Path2D();   // H'Mông nữ: khăn quấn tròn to quanh đầu (mấn), sọc thổ cẩm
    p.ellipse(d, -26, c.ngh ? 26 : 33, 15, 0, 0, 7); _to2(p, mau, c.L, { sau: 4, van: () => { ctx.save(); ctx.clip(p); _bangCam(-30, 7, -40, 40, _CAM[(o.camK || 0) % 4]); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.2; for (const y of [-36, -20]) { ctx.beginPath(); ctx.ellipse(d, y + 2, 30, 4, 0, 0, Math.PI); ctx.stroke(); } } }); },
  muChop: (o, c) => { const d = c.ngh ? -2 : c.dx, mau = o.muMau || '#16181C', p = new Path2D();   // mũ chỏm vải (đàn ông H'Mông): nửa vòm ôm sọ, núm nhỏ trên đỉnh
    p.moveTo(-22, -12); p.quadraticCurveTo(-22, -34, d, -34); p.quadraticCurveTo(22, -34, 22, -12); p.quadraticCurveTo(d, -18, -22, -12); p.closePath(); _to2(p, mau, c.L, { sau: 3 });
    ctx.beginPath(); ctx.arc(d, -35, 3, 0, 7); ctx.fillStyle = '#8A4A44'; ctx.fill(); _net(1); ctx.stroke(); },
});
Object.assign(TU_DO, {
  // VÙNG MIỀN (người Kinh)
  BAC_NU_HOI:     { nhan: 'Bắc — gái ngày hội (tứ thân, nón quai thao)', nhom: 'mien', ao: 'tuThan', aoMau: '#7D6B45', ao2Mau: '#8A4A44', quanMau: '#141B20', thatLungMau: '#AD925B', toc: 'ngan', mu: 'nonQuaiThao' },
  BAC_NAM_XUA:    { nhan: 'Bắc — đàn ông xưa (áo the, khăn xếp)', nhom: 'mien', ao: 'aoDai', aoMau: '#1D252F', quanMau: '#C7C1B2', mu: 'khanDong', muMau: '#1D252F' },
  TRUNG_NU:       { nhan: 'Trung — gái Huế (áo dài tím, nón lá)', nhom: 'mien', ao: 'aoDai', aoMau: '#43405A', quanMau: '#C7C1B2', toc: 'dai', mu: 'nonLa' },
  TRUNG_NAM_XUA:  { nhan: 'Trung — đàn ông xưa (áo dài the xanh, khăn đóng)', nhom: 'mien', ao: 'aoDai', aoMau: '#303D58', quanMau: '#C7C1B2', mu: 'khanDong', muMau: '#303D58' },
  NAM_NU:         { nhan: 'Nam — gái Nam Bộ (bà ba, khăn rằn)', nhom: 'mien', ao: 'baBa', aoMau: '#7D6B45', quanMau: '#141B20', toc: 'dai', mu: 'khanRan' },
  // VÙNG MIỀN — NGÀY THƯỜNG (đi chợ, làm vườn, ở nhà kiểu từng miền)
  BAC_NU_NGAY:    { nhan: 'Bắc ngày thường — nữ (áo khoác len, quần đen)', nhom: 'mien', ao: 'khoac', aoMau: '#43405A', quanMau: '#141B20', toc: 'buoc' },
  BAC_NAM_NGAY:   { nhan: 'Bắc ngày thường — nam (áo khoác, mũ cối)', nhom: 'mien', ao: 'khoac', aoMau: '#594734', quanMau: '#3A3324', mu: 'muCoi', muMau: '#7D6B45', muSao: false },   // mũ cối dân dụng: không sao, màu cũ bạc — không nhầm bộ đội
  TRUNG_NU_NGAY:  { nhan: 'Trung ngày thường — nữ (áo cánh, nón lá)', nhom: 'mien', ao: 'baBa', aoMau: '#2B3F44', quanMau: '#141B20', toc: 'buoc', mu: 'nonLa' },
  TRUNG_NAM_NGAY: { nhan: 'Trung ngày thường — nam (sơ mi, nón lá)', nhom: 'mien', ao: 'somi', aoMau: '#625C4E', quanMau: '#3A3324', mu: 'nonLa' },
  NAM_NU_NGAY:    { nhan: 'Nam ngày thường — nữ (đồ bộ in hoa)', nhom: 'mien', ao: 'doBo', aoMau: '#43405A', quanMau: '#43405A', toc: 'buoc' },
  NAM_NAM_NGAY:   { nhan: 'Nam ngày thường — nam (áo thun, khăn rằn)', nhom: 'mien', ao: 'thun', aoMau: '#2B3F44', quanMau: '#3A3324', mu: 'khanRan' },
  NAM_NAM:        { nhan: 'Nam — đàn ông Nam Bộ (bà ba đen, khăn rằn)', nhom: 'mien', ao: 'baBa', aoMau: '#1D252F', quanMau: '#141B20', mu: 'khanRan' },
  // DÂN TỘC
  HMONG_NU:       { nhan: "H'Mông — nữ (váy xòe thổ cẩm, khăn quấn)", nhom: 'dantoc', ao: 'vayXoe', aoMau: '#1F2A3A', vayMau: '#1F2A3A', quanMau: '#1F2A3A', toc: 'ngan', mu: 'khanHmong', camK: 0 },
  HMONG_NAM:      { nhan: "H'Mông — nam (áo chàm, mũ chỏm)", nhom: 'dantoc', ao: 'baBa', aoMau: '#1F2A3A', quanMau: '#1F2A3A', mu: 'muChop' },
  THAI_NU:        { nhan: 'Thái — nữ (áo cóm cúc bạc, váy ống, khăn piêu)', nhom: 'dantoc', ao: 'aoCom', aoMau: '#2B3F44', vayMau: '#16181C', quanMau: '#16181C', toc: 'ngan', mu: 'khanPieu', camK: 2 },
  TAY_NU:         { nhan: 'Tày / Nùng — nữ (áo dài chàm, khăn chàm)', nhom: 'dantoc', ao: 'aoDai', aoMau: '#1F2A3A', quanMau: '#1F2A3A', toc: 'ngan', mu: 'khanVan', muMau: '#1F2A3A' },
  TAY_NGUYEN_NU:  { nhan: 'Tây Nguyên — nữ (áo chui, váy quấn sọc)', nhom: 'dantoc', ao: 'vayQuan', aoMau: '#1C1C20', vayMau: '#1C1C20', quanMau: '#1C1C20', toc: 'dai', chanTran: true, camK: 0 },
  TAY_NGUYEN_NAM: { nhan: 'Tây Nguyên — nam (áo chui sọc, khố)', nhom: 'dantoc', ao: 'aoChui', aoMau: '#1C1C20', quanMau: '#3A3324', chanTran: true, camK: 0 },
  KHMER_NU:       { nhan: 'Khmer Nam Bộ — nữ (sampot, khăn sbai)', nhom: 'dantoc', ao: 'sampot', aoMau: '#B39A66', vayMau: '#43405A', ao2Mau: '#8A4A44', quanMau: '#43405A', toc: 'bui' },
  KHMER_NAM:      { nhan: 'Khmer Nam Bộ — nam (áo cánh, xà rông)', nhom: 'dantoc', ao: 'xaRong', aoMau: '#7D6B45', vayMau: '#43405A', quanMau: '#43405A' },
});

// NHIỄU HẠT PHIM (gọi cuối cảnh)
function dnHat(t, manh = 0.06) {
  if (!dnHat._c) { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); dnHat._c = c; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = manh; ctx.globalCompositeOperation = 'overlay';
  const ox = Math.floor((t * 97) % 256), oy = Math.floor((t * 61) % 256);
  ctx.fillStyle = ctx.createPattern(dnHat._c, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(0, 0, 1920 + 256, 1080 + 256); ctx.restore();
}

// ===== ĐỘNG TÁC MỚI (anh duyệt 2026-12-12): dáng tay chống nạnh, bóp chân, lau sàn, đút cháo, đóng cửa + đồ cầm bát cháo, thìa, giẻ — hàm dn… ở kenh.js =====
(function () {
  const buong = (i, sx, K) => [sx * (K.sw + 4), K.yVai + 98, 3];
  Object.assign(NV2_TAY, {
    // CHỐNG NẠNH: hai bàn tay tì lên eo, khuỷu bè ra hai bên (hơi ra sau)
    chongNanh: (i, sx, K) => [sx * (K.sw + 3), K.yEo + 12, 7],
    // BÓP CHÂN (ngồi ghế, cúi về trước): hai bàn tay úp lên cẳng chân người nằm trước mặt; A/B thay nhau ấn
    bopA: (i, sx, K) => [sx * 8, K.hy + (i ? -18 : -26), i ? 86 : 96],
    bopB: (i, sx, K) => [sx * 8, K.hy + (i ? -26 : -18), i ? 96 : 86],
    // LAU (quỳ ngồi lên gót, cúi người): tay PHẢI cầm giẻ úp sàn trước gối, chà qua lại; tay trái đặt trên đùi (dauGoi đã chốt)
    lauA: (i, sx, K) => i === 0 ? [-34, -6, 104] : NV2_TAY.dauGoi(i, sx, K),
    lauB: (i, sx, K) => i === 0 ? [18, -6, 122] : NV2_TAY.dauGoi(i, sx, K),
    // ĐÚT CHÁO (ngồi ghế): tay trái bưng bát trước ngực; tay phải cầm thìa: múc ở bát → đưa ra trước tới miệng người nằm
    dutBat: (i, sx, K) => i === 1 ? [sx * 4, K.yNguc + 44, 40] : [6, K.yNguc + 36, 44],
    dutMieng: (i, sx, K) => i === 1 ? [sx * 4, K.yNguc + 44, 40] : [-6, K.yNguc + 60, 96],
    // ĐÓNG CỬA (đứng, phía bản lề): một tay vươn nắm mép cánh (cuaVuon) rồi đẩy thẳng tay ra (cuaDay) để cánh khép; tay kia buông
    cuaVuonP: (i, sx, K) => i === 0 ? [-12, K.yNguc + 20, 50] : buong(i, sx, K),
    cuaDayP: (i, sx, K) => i === 0 ? [-10, K.yNguc + 18, 110] : buong(i, sx, K),
    cuaVuonT: (i, sx, K) => i === 1 ? [12, K.yNguc + 20, 50] : buong(i, sx, K),
    cuaDayT: (i, sx, K) => i === 1 ? [10, K.yNguc + 18, 110] : buong(i, sx, K),
  });
  // HƯỚNG KHUỶU riêng của dáng tay (móc ở dòng chọn vP trong hàm nguoi). [ngang, xuống, trước]
  window.NV2_TAY_KHUYU = {
    chongNanh: (i, sx) => [sx * 1.8, 0.2, -0.35],   // khuỷu bè hẳn ra hai bên
  };
  NV2_TAY_NEO.push('lauA', 'lauB');   // tay lau sàn tính theo nền (không nghiêng theo thân)

  // ĐỒ CẦM (vẽ trong toạ độ người, đã nhân cỡ người — không nhân thêm)
  Object.assign(VAT, {
    batChao: (x, y) => { ctx.save(); ctx.translate(x, y - 4); ctx.lineJoin = 'round';   // bát sứ men ngà, cháo trắng, thìa gác miệng bát
      _net(1.2); ctx.fillStyle = '#d9d5cb'; ctx.beginPath(); ctx.moveTo(-15, -6); ctx.quadraticCurveTo(-13, 9, 0, 10); ctx.quadraticCurveTo(13, 9, 15, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.ellipse(0, -6, 15, 4, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a8a294'; ctx.fillRect(-6, 9, 12, 2.5); ctx.restore(); },
    thia: (x, y) => { ctx.save(); ctx.translate(x, y - 2); ctx.rotate(-0.5); _net(1); ctx.fillStyle = '#e4e0d6';   // thìa sứ: cán ngắn trong nắm tay, đầu thìa chĩa ra trước
      ctx.beginPath(); ctx.roundRect(-2, -3, 18, 4, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(20, -1, 6, 3.6, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2ede0'; ctx.beginPath(); ctx.ellipse(20, -2, 3.6, 1.8, 0, 0, 7); ctx.fill(); ctx.restore(); },
    gie: (x, y) => { ctx.save(); ctx.translate(x, y + 2); _net(1.2); ctx.fillStyle = '#8f8574';   // giẻ vải ướt: mảnh vải nhàu dưới lòng bàn tay, mép ló hai bên
      ctx.beginPath(); ctx.moveTo(-17, 1); ctx.quadraticCurveTo(-12, -6, -3, -4); ctx.quadraticCurveTo(6, -7, 15, -2); ctx.quadraticCurveTo(19, 3, 13, 6); ctx.quadraticCurveTo(0, 9, -12, 7); ctx.quadraticCurveTo(-19, 6, -17, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,26,20,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(-2, 4); ctx.moveTo(4, 0); ctx.lineTo(10, 3); ctx.stroke(); ctx.restore(); },
  });
  window.VAT_NHAP = VAT;   // tên cũ lúc thử nháp
})();

// ===== ĐỘNG TÁC ĐỢT 2 (anh duyệt 2026-12-12): ôm mặt khóc, phẩy tay, nằm chỉ (o.tayNam), vùng vẫy dưới nước, tay ma bám mạn =====
(function () {
  const e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  const buong = (i, sx, K) => [sx * (K.sw + 4), K.yVai + 98, 3];
  Object.assign(NV2_TAY, {
    // PHẨY TAY (gạt đi, xua): tay PHẢI giơ trước ngực lòng bàn tay ra ngoài (phayA) → hất ra ngoài-xuống (phayB); tay kia buông
    phayA: (i, sx, K) => i === 0 ? [-(K.sw - 8), K.yVai + 8, 46] : buong(i, sx, K),
    phayB: (i, sx, K) => i === 0 ? [-(K.sw + 46), K.yVai + 34, 12] : buong(i, sx, K),
    // VÙNG VẪY dưới nước: hai tay thay nhau giơ cao rồi đập xuống mặt nước (vayA: tay phải cao, tay trái đập; vayB ngược lại)
    vayA: (i, sx, K) => i === 0 ? [-(K.sw + 40), K.yVai - 70, 34] : [K.sw + 34, K.yVai + 46, 40],
    vayB: (i, sx, K) => i === 0 ? [-(K.sw + 34), K.yVai + 46, 40] : [K.sw + 40, K.yVai - 70, 34],
    // NẰM GIƠ TAY CHỈ (người nằm, cần móc o.tayNam trong nguoi-kenh.js): thân nằm vẽ bằng dáng đứng xoay −90°, nên "trước" (z) = lên trần, "lên" (−y) = về phía đầu.
    //   namChi: một tay giơ lên chéo về phía đầu giường, khuỷu hơi gập, ngón trỏ chỉ; tay kia buông dọc người.
    namChi: (i, sx, K) => i === 1 ? [sx * (K.sw + 4), K.yVai - 62, 50] : buong(i, sx, K),
    namChiP: (i, sx, K) => i === 0 ? [sx * (K.sw + 4), K.yVai - 62, 50] : buong(i, sx, K),
    //   namChiChan / namChiChanP: cùng dáng nhưng chéo về phía CHÂN giường (cửa sổ đặt phía chân) — dnNamChi(..., { huong: 'chan' }).
    namChiChan: (i, sx, K) => i === 1 ? [sx * (K.sw + 4), K.yVai + 92, 46] : buong(i, sx, K),
    namChiChanP: (i, sx, K) => i === 0 ? [sx * (K.sw + 4), K.yVai + 92, 46] : buong(i, sx, K),
  });

  // NẰM GIƠ TAY CHỈ (ông nằm liệt chỉ ra ngoài): Object.assign(oNam, dnNamChi(t, t0, { het })) — giơ tay run run (0,9 s), giữ, run nhẹ; het = giây hạ tay (1,0 s).
  //   o.tayP: true → tay phải. Mặc định chỉ về phía đầu giường; o.huong: 'chan' → chỉ chéo về phía chân giường (cửa sổ đặt phía chân).
  window.dnNamChi = function (t, t0, o = {}) { const u = t - t0, K = 'namChi' + (o.huong === 'chan' ? 'Chan' : '') + (o.tayP ? 'P' : ''), het = o.het;
    if (u <= 0) return { tayNam: 'buong' };
    const run = 0.06 * Math.sin(2 * Math.PI * u * 5.3) + 0.04 * Math.sin(2 * Math.PI * u * 3.1);   // tay người già yếu: run
    const vao = u < 0.9 ? e5(u / 0.9) : 1, ra = het != null && u > het ? e5((u - het) / 1.0) : 0, k = Math.max(0, Math.min(1, vao - ra + run * (vao - ra)));
    return { tayNam: K, tayTu: 'buong', tayK: k, cuiDau: -0.06 * (vao - ra), mat: o.mat ?? 'so', nhin: [0, -0.6 * (vao - ra)], noi: o.noi ?? 0.15 }; };

  // ÔM MẶT KHÓC (đứng / mọi dáng ngồi): Object.assign(o, dnOmMat(t, t0)) — dùng tay cheMat đã chốt (bộ vẽ vẽ tay ĐÈ lên mặt), thêm gục đầu + vai rung; — đưa tay lên (0,6 s) → gục đầu, vai rung theo nấc. o.het = giây bỏ tay xuống.
  window.dnOmMat = function (t, t0, o = {}) { const u = t - t0, kh0 = o.khom0 ?? (o.gia ? 0.1 : 0), het = o.het;
    if (u <= 0) return {};
    const vao = e5(u / 0.7) * (het != null ? 1 - e5((u - het) / 0.6) : 1), nac = Math.max(0, Math.sin(2 * Math.PI * u / 0.9)) ** 3, rung = Math.sin(2 * Math.PI * u * 6.5) * (0.3 + 0.7 * nac);
    const r = { khom: kh0 + (0.16 + 0.05 * nac) * vao + 0.012 * rung * vao, cuiDau: (0.22 + 0.04 * nac) * vao, nghieng: 0.03 * rung * vao, mat: 'nham' };
    if (het != null && u > het) return Object.assign(r, dnTay(t, t0 + het, 'cheMat', 'buong', 0.6));
    return Object.assign(r, u < 0.6 ? dnTay(t, t0, 'buong', 'cheMat', 0.6) : { tay: 'cheMat' }); };

  // PHẨY TAY: Object.assign(o, dnPhay(t, t0, { lan: 2 })) — giơ tay (0,3 s) → hất lan lần (0,28 s/lần) → hạ tay (0,45 s). Mặt ngoảnh đi.
  //   Sau đó quay đi: goc: dnQuay(t, t0 + d.xong, '3q', 'lung') hoặc dnDi(...). d.xong = giây (tính từ t0) lúc tay về.
  window.dnPhay = function (t, t0, o = {}) { const n = o.lan ?? 2, nh = o.nhip ?? 0.28, len = 0.3, u = t - t0, T = len + n * nh, xong = T + 0.45;
    if (u <= 0) return { tay: 'buong', xong };
    const quay = e5(u / 0.4) * (1 - e5((u - T) / 0.45)), r = { nhin: [-0.5 * quay, 0.05], nghieng: -0.05 * quay, xong };
    if (u < len) return Object.assign(r, dnTay(t, t0, 'buong', 'phayA', len));
    if (u < T) { const k = ((u - len) / nh) % 1, c = k < 0.45 ? e5(k / 0.45) : 1 - e5((k - 0.45) / 0.55); return Object.assign(r, { tay: 'phayB', tayTu: 'phayA', tayK: c }); }
    return Object.assign(r, dnTay(t, t0 + T, 'phayA', 'buong', 0.45)); };

  // VÙNG VẪY (người rơi xuống nước — chỉ thấy đầu, vai, tay trên mặt nước; dưới nước KHÔNG vẽ):
  //   veVungVay(t, t0, x, yNuoc, s, o, { chim }) — (x, yNuoc) = chỗ người cắt mặt nước; o = vai(...) như thường;
  //   chim 0..1: chìm dần (đầu thấp xuống, vẫy yếu đi) — câu "vùng vẫy nhỏ dần". Vẽ: người (cắt ở mặt nước) → vòng sóng → nước toé ở tay đập.
  window.veVungVay = function (t, t0, x, yN, s, o, c = {}) { const u = Math.max(0, t - t0), ch = Math.max(0, Math.min(1, c.chim ?? 0)), nh = 0.62 + 0.4 * ch, k = (u / nh) % 1, pha = Math.floor(u / nh) % 2;
    const luc = 1 - 0.7 * ch, nhap = Math.sin(2 * Math.PI * u / nh) * 7 * s * luc, sac = Math.max(0, Math.sin(2 * Math.PI * u / 1.7)) ** 6;   // đầu nhấp nhô; cơn sặc
    const yChan = yN + (218 + 40 * ch) * s + nhap;   // mặt nước ngang nách (chìm: tới cằm)
    const tay = { tay: pha ? 'vayA' : 'vayB', tayTu: pha ? 'vayB' : 'vayA', tayK: (k < 0.5 ? e5(k / 0.5) : 1) * luc + (1 - luc) * 0.5 };
    const p = Object.assign({}, o, { dang: 'dung', mat: 'kinhHai', noi: 0.45 + 0.45 * sac, cuiDau: -0.14 + 0.12 * sac, nghieng: 0.06 * Math.sin(2 * Math.PI * u / nh) }, tay);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 400 * s, yN - 800 * s, 800 * s, 800 * s); ctx.clip(); nguoi(t, x, yChan, s, p); ctx.restore();
    ctx.save(); for (let j = 0; j < 3; j++) { const r = ((u * 0.9 + j / 3) % 1); ctx.strokeStyle = `rgba(200,215,225,${0.45 * (1 - r) * luc + 0.08})`; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.ellipse(x, yN, (46 + 90 * r) * s, (6 + 9 * r) * s, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(225,232,238,0.55)'; ctx.beginPath(); ctx.ellipse(x, yN, 44 * s, 5 * s, 0, 0, 7); ctx.fill();
    const ht = dnViTriTay(t, x, yChan, s, p);   // nước toé chỗ bàn tay đập xuống (bàn tay gần mặt nước)
    for (const h of [ht.phai, ht.trai]) { if (!h) continue; const gan = Math.max(0, 1 - Math.abs(h[1] - yN) / (40 * s)); if (gan <= 0) continue;
      for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.42, d = (10 + 26 * gan) * s * (0.6 + 0.4 * ((j * 37) % 5) / 4); ctx.fillStyle = `rgba(230,238,244,${0.75 * gan * luc})`;
        ctx.beginPath(); ctx.ellipse(h[0] + Math.cos(a) * d, yN - 4 * s + Math.sin(a) * d * 1.3, 3 * s, 4.5 * s, a, 0, 7); ctx.fill(); }
      ctx.strokeStyle = `rgba(230,238,244,${0.6 * gan})`; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.ellipse(h[0], yN, 22 * s * gan + 6 * s, 4 * s, 0, 0, 7); ctx.stroke(); }
    ctx.restore(); return { yChan }; };
  // TAY MA BÁM MẠN ĐÒ (bậc 1: chỉ bàn tay + cẳng tay, KHÔNG mặt). (x, y) = điểm trên mép mạn chỗ bàn tay bám; s cỡ; o.lat lật trái–phải.
  //   Cẳng tay trồi từ dưới nước lên áp sát mặt ngoài mạn, bốn ngón co QUẶP qua mép trên (đốt cuối nằm trên mặt ván), ngón cái áp mặt ngoài.
  //   t0: lúc bàn tay vươn lên (0,7 s trồi + 0,35 s quặp); sau đó ngón siết nhẹ, giật khẽ. Da ma lạnh #A9B3B7 (BANG-MAU). Vẽ SAU mạn đò.
  window.veTayBamMan = function (t, t0, x, y, s, o = {}) { const u = t - t0; if (u <= 0) return;
    const len = e5(u / 0.7), quap = e5((u - 0.55) / 0.35), sie = 0.5 + 0.5 * Math.sin(u * 2.3) * Math.sin(u * 0.9), giat = Math.max(0, Math.sin(u * 7.1)) ** 12;
    const da = o.mau || '#A9B3B7', toi = shade(da, -0.32), vien = 'rgba(14,16,20,0.92)', lw = 2.6;
    ctx.save(); ctx.translate(x, y); ctx.scale((o.lat ? -1 : 1) * s, s); ctx.rotate(o.nghieng ?? -0.08); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const dy = (1 - len) * 150 + giat * 3;   // trồi lên: cả tay trượt từ dưới lên
    ctx.beginPath(); ctx.rect(-120, -60, 240, 60 + (o.day ?? 400)); ctx.clip();   // không vẽ dưới mặt nước: o.day = khoảng từ mép mạn tới mặt nước
    ctx.translate(0, dy);
    // cẳng tay: từ dưới lên tới cổ tay (ngay dưới mép), gầy, gân
    ctx.beginPath(); ctx.moveTo(-17, 260); ctx.quadraticCurveTo(-21, 120, -19, 34); ctx.lineTo(19, 30); ctx.quadraticCurveTo(22, 120, 16, 260); ctx.closePath();
    const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, toi); g.addColorStop(0.45, da); g.addColorStop(1, shade(da, -0.12)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = rgba(toi, 0.7); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, 200); ctx.quadraticCurveTo(-7, 120, -2, 60); ctx.moveTo(7, 170); ctx.quadraticCurveTo(9, 110, 5, 70); ctx.stroke();
    // mu bàn tay áp mặt ngoài mạn
    ctx.beginPath(); ctx.moveTo(-21, 40); ctx.quadraticCurveTo(-25, 14, -20, 2); ctx.lineTo(22, 0); ctx.quadraticCurveTo(25, 16, 20, 36); ctx.closePath(); ctx.fillStyle = da; ctx.fill(); ctx.strokeStyle = vien; ctx.lineWidth = lw; ctx.stroke();
    // bốn ngón: đốt gốc dựng lên tới mép (y≈0), rồi quặp qua mép nằm trên mặt ván (về phía sau, −y nhỏ, ngắn dần do phối cảnh)
    const q = quap * (0.85 + 0.15 * sie);
    [[-15, 0.92], [-5, 1], [5, 0.97], [15, 0.84]].forEach(([fx, dl], j) => { const L1 = 16 * dl, L2 = 15 * dl;
      const a = [fx, 2], b = [fx + j * 0.6 - 1, 2 - L1 * (1 - 0.35 * q)], c = [b[0] + 1, b[1] - L2 * (1 - q) + L2 * 0.55 * q];   // quặp: đốt cuối gập xuống mặt ván
      ctx.strokeStyle = vien; ctx.lineWidth = 9.5; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.stroke();
      ctx.strokeStyle = j % 2 ? da : shade(da, -0.06); ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.stroke();
      ctx.fillStyle = '#3a3430'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 0.5, 2.3, 1.6 + 1.2 * (1 - q), 0, 0, 7); ctx.fill();   // móng đen bẩn
      ctx.strokeStyle = rgba(toi, 0.8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(b[0] - 2.5, b[1] + 1); ctx.lineTo(b[0] + 2.5, b[1] + 1); ctx.stroke(); });   // nếp đốt
    // ngón cái áp mặt ngoài mạn, chĩa chéo
    ctx.strokeStyle = vien; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(20, 28); ctx.quadraticCurveTo(31, 20, 30, 8); ctx.stroke();
    ctx.strokeStyle = da; ctx.lineWidth = 6.8; ctx.beginPath(); ctx.moveTo(20, 28); ctx.quadraticCurveTo(31, 20, 30, 8); ctx.stroke();
    // nước nhỏ giọt từ cổ tay xuống
    for (let j = 0; j < 3; j++) { const k = ((u * 0.8 + j * 0.37) % 1); ctx.fillStyle = `rgba(190,205,215,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(-10 + j * 11, 44 + k * 120, 1.8, 3.2, 0, 0, 7); ctx.fill(); }
    ctx.restore(); };
})();
