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
      const [v, sa, p97] = doKhung(cv0), kb = Math.min(kep(0.36 / Math.max(v, 0.02), 0.85, 1.35), 0.92 / Math.max(p97, 0.05)), ks = kep(0.30 / Math.max(sa, 0.02), 0.6, 1.15);
      if (Math.abs(kb - 1) > 0.02 || Math.abs(ks - 1) > 0.02) { b0.globalCompositeOperation = 'copy'; b0.filter = `saturate(${ks.toFixed(3)}) brightness(${kb.toFixed(3)})`; b0.drawImage(cv0, 0, 0); b0.filter = 'none'; g0.globalCompositeOperation = 'copy'; g0.drawImage(ban, 0, 0); }
      { const [v2] = doKhung(cv0), kl = kep((0.34 - v2) * 3.2, 0, 0.75); if (kl > 0.02) { b0.globalCompositeOperation = 'copy'; b0.drawImage(cv0, 0, 0); g0.globalCompositeOperation = 'screen'; g0.globalAlpha = kl; g0.drawImage(ban, 0, 0); g0.globalAlpha = 1; } }   // cảnh còn tối: nâng vùng tối (không làm cháy đèn / trăng)
      g0.globalCompositeOperation = 'darken'; g0.fillStyle = '#E8ECEC'; g0.fillRect(0, 0, W0, H0); g0.restore(); window._daMauAm = false; return true; }   // false → khung tự nâng vùng tối (nangToi): sáng rõ như ảnh mẫu anh gửi
    if (P.mauAm) { if (!window._daMauAm) mauAmTuDong(); window._daMauAm = false; return true; }   // cảnh chưa tự gọi mauAm → máy tự tìm nguồn sáng ấm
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
    for (const [sc, x, y] of diem) { if (den.length >= 3 || sc < 0.5) break; if (den.every(q => Math.hypot(q[0] - x, q[1] - y) > 320)) den.push([x, y, 300 + 160 * Math.min(1, sc - 0.5), 0.3]); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.45; g.fillStyle = '#6a6a60'; g.fillRect(0, 0, W, H);   // bớt xanh lam / tím của tông cũ
    g.globalCompositeOperation = 'color'; g.globalAlpha = 0.28; g.fillStyle = '#4f5146'; g.fillRect(0, 0, W, H);       // nhuộm xám than ngả rêu
    g.restore();
    window.mauAm(den, { tram: 0.2, vien: 0.42, tam: den[0] ? [(den[0][0] + 960) / 2, (den[0][1] + 560) / 2] : [960, 560] }); window._daMauAm = false;
    if (typeof nangToi === 'function') nangToi(0.55);   // không để tối bệt
  };
  window.mauAm = function (den = [], o = {}) { window._daMauAm = true;
    const g = document.getElementById('c').getContext('2d'), W = 1920, H = 1080; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.tram ?? 0.34; g.fillStyle = 'rgb(120,132,128)'; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const [cx, cy] = o.tam || (den[0] ? [den[0][0], den[0][1]] : [960, 560]);
    const v = g.createRadialGradient(cx, cy, o.r0 ?? 260, (cx + 960) / 2, (cy + 540) / 2, o.r1 ?? 1250); v.addColorStop(0, 'rgba(8,8,8,0)'); v.addColorStop(0.55, 'rgba(8,9,9,0.35)'); v.addColorStop(1, `rgba(6,7,7,${o.vien ?? 0.62})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'screen'; for (const [x, y, r, a] of den) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,170,80,${a ?? 0.3})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.restore();
  };
})();
