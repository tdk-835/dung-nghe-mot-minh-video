// BẢNG MÀU KÊNH (anh chốt 2026-12-10 · số đo ở luat/BANG-MAU.json). Gọi sau khi vẽ xong mỗi khung, trước phụ đề.
// TÔNG CHÍNH từ 2026-12-10: 'am' — trầm u ám (xám than, xanh rêu ẩm, nâu gỗ), vàng cam ấm chỉ gom quanh nguồn sáng, đỏ chỉ cho đồ tâm linh.
//   Cảnh tông 'am' gọi mauAm([[x,y,bán kính,độ đậm], …], {tam,tram,vien}) ở CUỐI ve() — mỗi nguồn sáng (đèn bão, đèn dầu, cửa sổ) một vũng ấm.
// Tông cũ (giữ cho chuyện cũ): lanh_sang · lanh_toi (ngoài trời đêm, mặc định) · trung_tinh (trong nhà đêm) · sepia (hồi tưởng) · do_tram (ma có mặt / cảnh hook).
// Chọn tông: CANH[i].tong = 'do_tram' … hoặc window.TONG_CHUONG cho cả chương. Tắt cả lớp: window.DN_BANG_MAU = false.
// Cách làm: tông "màu riêng" nhuộm nhẹ về màu trung bình khung; tông "một màu" xám hoá rồi nhuộm theo dải màu của tông.
// Rồi đo chính khung ấy (ảnh thu nhỏ 64×36) và kéo về đúng độ sáng, độ bão hoà của tông. Mỗi khung tự đo mình nên dựng song song vẫn khớp.
(function () {
  const T = {
    lanh_sang: { m: '#656D71', v: 0.45, s: 0.22 },
    lanh_toi: { m: '#3A434A', v: 0.29, s: 0.32 },
    trung_tinh: { m: '#363737', v: 0.24, s: 0.26 },
    sepia: { m: '#342D21', v: 0.21, s: 0.42, mot: '#9E907B' },
    do_tram: { m: '#462B2A', v: 0.26, s: 0.47, mot: '#814F4D' },
    tu_nhien: { tuNhien: true },   // MẶC ĐỊNH (anh chốt 2026-12-11): giữ màu vẽ tự nhiên, không nhuộm — chỉ chặn trắng tinh
    am: { mauAm: true },   // CHỈ cho hook + các đoạn twist: xám than / rêu, vũng cam ấm quanh đèn
  };
  window.BANG_MAU = T;
  // có LÕI đèn ấm quanh (x, y)? đếm điểm sáng (≥190) đậm màu (bão hoà ≥ 0,40) ngả cam trong ô 64×64.
  // Đo trên khung thật (ch.07): mặt người da ấm dưới đèn còn tới ~0,35 → không lọt; lõi đèn dầu / nến ≥ 0,40.
  function loiDen(g, x, y, W, H) { const X = Math.max(0, Math.min(W - 64, Math.round(x) - 32)), Y = Math.max(0, Math.min(H - 64, Math.round(y) - 32)), d = g.getImageData(X, Y, 64, 64).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx >= 190 && (mx - mn) / mx >= 0.4 && d[i] > d[i + 2]) n++; } return n >= 8; }
  window.loiDen = loiDen;
  // LÕI ĐÈN vẽ SAU khâu màu: cảnh khai window.DN_LOI_DEN = [[x, y, r, màu?], …] (toạ độ màn hình 1920×1080, r ≤ 40) trong ve() → máy vẽ lõi lửa / bấc sau khi chỉnh màu,
  // để lửa giữ màu cam thật. Chỉ lõi nguồn sáng nhỏ (r kẹp 4–40), màu kẹp ấm và không trắng tinh (kênh ≤ 245). Mỗi khung tự xoá.
  function loiDenSau(g) { const L = window.DN_LOI_DEN; window.DN_LOI_DEN = null; if (!Array.isArray(L)) return;
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (const [x, y, r0, m] of L.slice(0, 6)) { const r = Math.max(4, Math.min(40, +r0 || 12)); let [R, G, B] = /^#?[0-9a-f]{6}$/i.test(m || '') ? [0, 2, 4].map(i => parseInt(String(m).replace('#', '').substr(i, 2), 16)) : [255, 178, 92];
      R = Math.min(245, R); G = Math.min(Math.min(225, G), R); B = Math.min(Math.min(150, B), G);   // ấm: R ≥ G ≥ B, không trắng tinh
      const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${R},${G},${B},1)`); q.addColorStop(0.55, `rgba(${R},${Math.round(G * 0.8)},${Math.round(B * 0.6)},0.85)`); q.addColorStop(1, `rgba(${R},${Math.round(G * 0.7)},${Math.round(B * 0.5)},0)`);
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.restore(); }
  window.loiDenSau = loiDenSau;
  function bongDen(g, x, y) {   // bóng đèn quanh chỗ khai (ô 160×160): tâm các điểm sáng nhất → [cx, cy, độ sáng]
    const X = Math.round(x) - 80, Y = Math.round(y) - 80, d = g.getImageData(X, Y, 160, 160).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]);
    let n = 0, sx = 0, sy = 0; for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) >= m - 12) { n++; sx += (i / 4) % 160; sy += Math.floor(i / 640); } return [X + sx / n, Y + sy / n, m]; }
  function diemAm(g, W, H) {   // quầng cam mềm quanh ĐÚNG các đèn cảnh đã khai trong kdSang(..., { den: [[x, y, r], …] }) — không tự dò (dò nhầm mặt người da ấm)
    const den = (window._denKhung || []).slice(0, 5); if (!den.length) return;
    g.save(); g.globalCompositeOperation = 'screen';
    for (const [x, y, r0] of den) { if (!(x > 24 && x < W - 24 && y > 24 && y < H - 24)) continue;
      if (!loiDen(g, x, y, W, H)) continue;   // chỉ khi thấy LÕI đèn sáng ấm ngay đó (đèn bị người / vật che thì thôi)
      const r = Math.max(160, Math.min(380, (r0 || 380) * 0.55)), a = window._denCoQuang ? 0.07 : 0.24;   // denDau đã tự vẽ quầng → chỉ thêm một chút, không chồng thành cục loá
      const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,168,84,${a})`); q.addColorStop(0.45, `rgba(255,150,70,${a * 0.35})`); q.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.restore(); }
  const nho = document.createElement('canvas'); nho.width = 64; nho.height = 36;
  const gn = nho.getContext('2d', { willReadFrequently: true }), ban = document.createElement('canvas');
  function doKhung(cv) {
    gn.clearRect(0, 0, 64, 36); gn.drawImage(cv, 0, 0, 64, 36); const d = gn.getImageData(0, 0, 64, 36).data; let V = 0, S = 0, n = 0; const h = new Uint32Array(256);
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); V += mx / 255; S += mx ? (mx - mn) / mx : 0; n++; h[mx]++; }
    let dem = 0, p97 = 255; for (let k = 255; k >= 0; k--) { dem += h[k]; if (dem > n * 0.03) { p97 = k; break; } }   // 3 % sáng nhất: không được thành trắng tinh
    return [V / n, S / n, p97 / 255];
  }
  const kep = (x, a, b) => Math.max(a, Math.min(b, x));
  window.toMau = function (c) {
    if (window.DN_BANG_MAU === false) return false;
    const P = T[(c && c.tong) || window.TONG_CHUONG || 'tu_nhien']; if (!P) return false;
    if (P.tuNhien) {   // màu tự nhiên ĐỒNG NHẤT (anh 2026-12-11): giữ sắc vẽ, chỉ kéo nhẹ mọi cảnh về cùng một độ sáng / độ đậm màu + phủ một lớp ấm trung tính rất mỏng → cảnh nọ nối cảnh kia không nhảy màu
      const cv0 = document.getElementById('c'), g0 = cv0.getContext('2d'), W0 = cv0.width, H0 = cv0.height; if (ban.width !== W0) { ban.width = W0; ban.height = H0; } const b0 = ban.getContext('2d');
      g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.filter = 'none';
      g0.globalCompositeOperation = 'color'; g0.globalAlpha = 0.12; g0.fillStyle = '#6e6a5e'; g0.fillRect(0, 0, W0, H0); g0.globalAlpha = 1;
      const chiDen = !!window._khungChiDen, denThay = chiDen ? (window._denKhung || []).slice(0, 5).filter(([x, y]) => x > 80 && x < W0 - 80 && y > 80 && y < H0 - 80).map(([x, y]) => bongDen(g0, x, y)).filter(b => b[2] >= 200) : [], [v, sa, p97] = doKhung(cv0), kb = Math.min(chiDen ? Math.max(kep(0.28 / Math.max(v, 0.02), 0.85, 1.15), Math.min(0.21 / Math.max(v, 0.02), 1.45)) : kep(0.38 / Math.max(v, 0.02), 0.85, 1.45), 0.94 / Math.max(p97, 0.05)), ks = window._khungDem ? kep(0.30 / Math.max(sa, 0.02), 0.6, 1.15) : kep(0.34 / Math.max(sa, 0.02), 0.6, 1.25);
      if (Math.abs(kb - 1) > 0.02 || Math.abs(ks - 1) > 0.02) { b0.globalCompositeOperation = 'copy'; b0.filter = `saturate(${ks.toFixed(3)}) brightness(${kb.toFixed(3)})`; b0.drawImage(cv0, 0, 0); b0.filter = 'none'; g0.globalCompositeOperation = 'copy'; g0.drawImage(ban, 0, 0); }
      { const [v2] = doKhung(cv0), kl = chiDen ? kep((0.20 - v2) * 3.4, 0, 0.5) : kep((0.37 - v2) * 3.4, 0, 0.85); if (kl > 0.02) { b0.globalCompositeOperation = 'copy'; b0.drawImage(cv0, 0, 0); g0.globalCompositeOperation = 'screen'; g0.globalAlpha = kl; g0.drawImage(ban, 0, 0); g0.globalAlpha = 1; } }   // cảnh còn tối: nâng vùng tối (không làm cháy đèn / trăng)
      // chiDen: đêm trong nhà chỉ có đèn (anh 2026-12-12: đèn bạc, góc tối bị nâng, loá) → đích sáng 0,28, kéo sáng tối đa 1,15, chỉ nâng tối khi dưới 0,17
      if (window._khungDem && window.DN_DIEM_AM !== false) diemAm(g0, W0, H0);   // cảnh đêm: quầng cam ấm quanh đèn / cửa sổ / hương → cảnh có chỗ ấm chỗ lạnh
      g0.globalCompositeOperation = 'darken'; g0.fillStyle = '#E8ECEC'; g0.fillRect(0, 0, W0, H0); for (const [x, y] of denThay) { const q = g0.createRadialGradient(x, y, 0, x, y, 46); q.addColorStop(0, '#FFC27A'); q.addColorStop(0.6, '#FFE2BC'); q.addColorStop(1, '#FFFFFF'); g0.globalCompositeOperation = 'multiply'; g0.fillStyle = q; g0.fillRect(x - 46, y - 46, 92, 92); }   // bóng đèn thật: nhuộm lửa ấm #FFC27A (không bạc trắng)
      loiDenSau(g0); g0.restore(); window._daMauAm = false; window._khungDem = false; window._denKhung = null; window._khungChiDen = false; window._denCoQuang = false; return true; }   // false → khung tự nâng vùng tối (nangToi): sáng rõ như ảnh mẫu anh gửi
    if (P.mauAm) { if (!window._daMauAm) mauAmTuDong(); { const g1 = document.getElementById('c').getContext('2d'); g1.save(); g1.setTransform(1, 0, 0, 1, 0, 0); loiDenSau(g1); g1.restore(); } window._daMauAm = false; window._khungDem = false; window._denKhung = null; window._khungChiDen = false; window._denCoQuang = false; return true; }   // cảnh chưa tự gọi mauAm → máy tự tìm nguồn sáng ấm
    const cv = document.getElementById('c'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    if (ban.width !== W) { ban.width = W; ban.height = H; } const b = ban.getContext('2d');
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
    if (P.mot) {   // một màu: giữ sáng tối, thay sắc bằng sắc của tông
      b.globalCompositeOperation = 'copy'; b.filter = 'grayscale(1)'; b.drawImage(cv, 0, 0); b.filter = 'none';
      g.globalCompositeOperation = 'copy'; g.drawImage(ban, 0, 0);
      g.globalCompositeOperation = 'color'; g.fillStyle = P.mot; g.fillRect(0, 0, W, H);
    } else { g.globalCompositeOperation = 'color'; g.globalAlpha = 0.35; g.fillStyle = P.m; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    const loc = (f) => { b.globalCompositeOperation = 'copy'; b.filter = f; b.drawImage(cv, 0, 0); b.filter = 'none'; g.globalCompositeOperation = 'copy'; g.drawImage(ban, 0, 0); };
    loc('contrast(1.2)');   // sâu vùng tối: bảng màu đo 38 % diện tích đen
    for (let lan = 0; lan < 4; lan++) {   // đo → kéo về đích, tối đa bốn lượt (các lượt sau sửa phần lệch do vùng cháy sáng / sát đen)
      const [v, s, p97] = doKhung(cv), kb = Math.min(kep(P.v / Math.max(v, 0.02), 0.4, 1.5), 0.9 / Math.max(p97, 0.05)), ks = kep(P.s / Math.max(s, 0.02), 0.2, 2);
      if (Math.abs(kb - 1) < 0.02 && Math.abs(ks - 1) < 0.02) break;
      loc(`saturate(${ks.toFixed(3)}) brightness(${kb.toFixed(3)})`);
    }
    g.globalCompositeOperation = 'darken'; g.fillStyle = '#DDE5E9'; g.fillRect(0, 0, W, H);   // trần sáng: không điểm nào sáng hơn trắng lạnh của bảng (cấm trắng tinh)
    g.restore(); return true;
  };
  // lớp màu ấm (tông 'am'): bóng ngả xám than / rêu, tối phủ viền, vàng cam mềm gom quanh từng nguồn sáng — không chói, không neon
  // tông 'am' TỰ ĐỘNG (cảnh cũ vẽ theo tông lạnh, chưa đặt đèn): kéo sắc lạnh về xám than / rêu, tìm các điểm sáng ấm (đèn, lửa, cửa sổ) làm vũng ấm
  window.mauAmTuDong = function (o = {}) {   // o.khongDen: giữ màu tông âm nhưng KHÔNG làm vũng cam (bát hương / que hương không phải đèn)
    const cv = document.getElementById('c'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    gn.clearRect(0, 0, 64, 36); gn.drawImage(cv, 0, 0, 64, 36); const d = gn.getImageData(0, 0, 64, 36).data, diem = [];
    for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), k = i / 4;
      const am = (r - b) / 255, sc = mx / 255 * (0.35 + Math.max(0, am) * 2.2); if (mx > 120 && r >= b) diem.push([sc, (k % 64 + 0.5) * W / 64, (Math.floor(k / 64) + 0.5) * H / 36]); }
    diem.sort((x, y) => y[0] - x[0]); const den = []; if (o.khongDen) diem.length = 0;
    const loi = (x, y) => loiDen(g, x, y, W, H);   // 2026-12-12: phải thấy LÕI đèn — da người sống giờ ấm, không được nhận nhầm mặt là đèn
    for (const [sc, x, y] of diem) { if (den.length >= 3 || sc < 0.5) break; if (den.every(q => Math.hypot(q[0] - x, q[1] - y) > 320) && loi(x, y)) den.push([x, y, 300 + 160 * Math.min(1, sc - 0.5), 0.3]); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.45; g.fillStyle = '#6a6a60'; g.fillRect(0, 0, W, H);   // bớt xanh lam / tím của tông cũ
    g.globalCompositeOperation = 'color'; g.globalAlpha = 0.28; g.fillStyle = '#4f5146'; g.fillRect(0, 0, W, H);       // nhuộm xám than ngả rêu
    g.restore();
    window.mauAm(den, { tram: 0.2, vien: 0.42, tam: den[0] ? [(den[0][0] + 960) / 2, (den[0][1] + 560) / 2] : [960, 560] }); window._daMauAm = false;
    if (typeof nangToi === 'function') { const k = den.length >= 2 ? 0.55 : den.length ? 0.68 : 0.78; if (k === 0.55) nangToi(k); else { const anh = g.getImageData(0, 0, W, H); nangToi(k); if (doKhung(cv)[0] > 0.32) { g.putImageData(anh, 0, 0); nangToi(0.55); } } }   // tông am phải giữ độ sáng ≤ 0,35 (soat_loi): nâng quá thì lùi về mức cũ   // không để tối bệt — 2026-12-12: cảnh không có lõi đèn thật thì nâng tối mạnh hơn (bù vũng cam giả cũ)
  };
  window.mauAm = function (den = [], o = {}) { window._daMauAm = true;
    const g = document.getElementById('c').getContext('2d'), W = 1920, H = 1080; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.tram ?? 0.34; g.fillStyle = 'rgb(120,132,128)'; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const [cx, cy] = o.tam || (den[0] ? [den[0][0], den[0][1]] : [960, 560]);
    const v = g.createRadialGradient(cx, cy, o.r0 ?? 260, (cx + 960) / 2, (cy + 540) / 2, o.r1 ?? 1250); v.addColorStop(0, 'rgba(8,8,8,0)'); v.addColorStop(0.55, 'rgba(8,9,9,0.35)'); v.addColorStop(1, `rgba(6,7,7,${o.vien ?? 0.62})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'screen'; for (const [x, y, r, a] of (o.lanh || [])) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(185,205,235,${a ?? 0.25})`); q.addColorStop(1, 'rgba(185,205,235,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // o.lanh: vũng sáng trăng lạnh (hook: mặt nước loáng trăng)
    g.globalCompositeOperation = 'screen'; for (const [x, y, r, a] of den) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,170,80,${a ?? 0.3})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.restore();
  };
})();

// ===== 4 điểm màu anh duyệt (2026-12-12) =====
// 1 · tre ban đêm: trong kdSang('dem' | 'denDau' | 'denPin' | 'denXe') kdTre tự vẽ màu đêm (tối, ngả lam) — kinh-di.js đọc window.KD_DEM_TRE.
// 2 · viền trăng: người SỐNG trong cảnh đêm có một viền sáng mảnh ở mép phía nguồn sáng (trăng = src.trang, hoặc đèn đầu tiên).
//     Không đổi dáng / mặt / tay: chỉ thêm sáng lên mép bóng người. Bỏ qua: vai có daMau (ma), bóng soi ngược dưới nước, người mờ (alpha < 0,3).
//     Tắt: window.DN_VIEN_TRANG = false. Đậm nhạt: window.DN_VIEN_TRANG = 0..1 (mặc định 0,55).
// 3 · loangTrang(t, x, yN, o): vệt trăng loáng lấp lánh trên mặt nước dưới trăng — gọi TRONG kdSang, sau khi vẽ nước, trước đò / người.
(function () {
  const DEM = { dem: 1, denDau: 1, denPin: 1, denXe: 1 };
  if (typeof kdSang === 'function') { const kdSang0 = kdSang;
    kdSang = function (khoa, ve, src = {}) { const cu = [window.KD_DEM_TRE, window.KD_NGUON, window.KD_NGUON_AM];
      window.KD_DEM_TRE = !!DEM[khoa]; if (DEM[khoa]) { window._khungDem = true; if (src && Array.isArray(src.den)) window._denKhung = (window._denKhung || []).concat(src.den.filter(d => Array.isArray(d))); } const den0 = src && Array.isArray(src.den) && Array.isArray(src.den[0]) ? src.den[0] : null;   // không khai trăng mà có đèn (trong nhà) → viền theo đèn, màu ấm
      window.KD_NGUON_AM = !!(den0 && !(src && src.trang)); if (DEM[khoa] && den0 && !(src && src.trang)) window._khungChiDen = true; if (khoa === 'denDau') window._denCoQuang = true; window.KD_NGUON = !DEM[khoa] ? null : (src && src.trang) || den0 || (khoa === 'dem' ? [1500, 140] : null);
      try { return kdSang0(khoa, ve, src); } finally { window.KD_DEM_TRE = cu[0]; window.KD_NGUON = cu[1]; window.KD_NGUON_AM = cu[2]; } }; }
  // da người sống trong cảnh đêm: ấm và đậm màu hơn một bậc, vì lớp ánh trăng của kdSang rút màu + nhuộm lam (ra tới khung vẫn còn ấm nhẹ)
  const DA_DEM = { sang: '#DCC4A8', tai: '#D6BB9C', vang: '#D6BB9C', ngam: '#CDAF90', gia: '#CDAF90' };
  window.DA_SONG = () => (window._khungDem ? DA_DEM.tai : '#C9BDAD');   // da người SỐNG cho tay / mặt vẽ tay trong canh.js (ngày #C9BDAD, đêm ấm hơn) — cấm ghi thẳng da lạnh cũ #B2BDC2 (soat_loi chặn)
  if (typeof nguoi === 'function') { const nguoi0 = nguoi; let B = null, R = null;
    nguoi = function (t, x, y, s, o = {}) {
      const c = ctx, L = window.KD_NGUON, T = c.getTransform(), muc = window.DN_VIEN_TRANG === undefined ? 0.65 : +window.DN_VIEN_TRANG;
      if (!window.KD_DEM_TRE || !L || !muc || (o && o.daMau) || T.d <= 0 || c.globalAlpha < 0.3 || !c.canvas) return nguoi0(t, x, y, s, o);
      const W = c.canvas.width, H = c.canvas.height;
      if (!B || B.width !== W || B.height !== H) { B = document.createElement('canvas'); B.width = W; B.height = H; R = document.createElement('canvas'); R.width = W; R.height = H; }
      const b = B.getContext('2d'), r = R.getContext('2d');
      b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none'; b.clearRect(0, 0, W, H); b.setTransform(T);
      let kq; const daCu = Object.assign({}, NV2_DA); Object.assign(NV2_DA, DA_DEM); ctx = b; try { kq = nguoi0(t, x, y, s, o); } finally { ctx = c; Object.assign(NV2_DA, daCu); }
      const sx = Math.hypot(T.a, T.b) || 1, yc = y - 150 * s, px = T.a * x + T.c * yc + T.e, py = T.b * x + T.d * yc + T.f;
      let dx = L[0] - px, dy = L[1] - py; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const w = Math.max(2.2, Math.min(5, 3.0 * s * sx));   // độ dày viền theo cỡ người trên khung
      b.setTransform(1, 0, 0, 1, 0, 0);
      r.setTransform(1, 0, 0, 1, 0, 0); r.filter = 'none'; r.globalAlpha = 1; r.globalCompositeOperation = 'copy'; r.drawImage(B, 0, 0);
      r.globalCompositeOperation = 'destination-out'; r.drawImage(B, -dx * w, -dy * w);   // còn lại: mép bóng người phía nguồn sáng
      r.globalCompositeOperation = 'source-in'; r.fillStyle = window.KD_NGUON_AM ? 'rgb(255,212,158)' : 'rgb(214,226,242)'; r.fillRect(0, 0, W, H);
      b.globalCompositeOperation = 'source-atop'; b.globalAlpha = Math.min(1, muc); b.drawImage(R, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(B, 0, 0); c.restore(); return kq; }; }
  window.loangTrang = function (t, x, yN, o = {}) {
    const n = o.n ?? 18, dai = o.dai ?? 420, a = o.a ?? 0.85, rong = o.rong ?? 130;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, yN + dai * 0.25, 0, x, yN + dai * 0.25, dai * 0.75); g.addColorStop(0, `rgba(150,170,200,${0.1 * a})`); g.addColorStop(1, 'rgba(150,170,200,0)');
    ctx.fillStyle = g; ctx.fillRect(x - dai, yN + 2, 2 * dai, dai * 1.1);
    for (let k = 0; k < n; k++) { const u = k / n, yy = yN + 6 + Math.pow(u, 1.3) * dai, nh = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.1 + k * 1.9)),
      w = rong * (1 - u * 0.5) * (0.55 + 0.45 * nh), xx = x + Math.sin(t * 1.3 + k * 1.7) * 16 * u;
      ctx.fillStyle = `rgba(232,238,248,${(a * (1 - u * 0.65) * (0.45 + 0.55 * nh)).toFixed(3)})`; ctx.beginPath(); ctx.roundRect(xx - w / 2, yy, w, 3 + 4 * u, 3); ctx.fill();
      if (k % 3 === 1) { ctx.fillStyle = `rgba(255,255,255,${(a * 0.8 * nh * (1 - u)).toFixed(3)})`; ctx.beginPath(); ctx.arc(xx + w * 0.3, yy + 1, 2.2, 0, 7); ctx.fill(); } }
    ctx.restore(); };
})();
