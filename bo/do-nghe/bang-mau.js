// BẢNG MÀU KÊNH (anh chốt 2026-12-10 · số đo ở luat/BANG-MAU.json). Gọi sau khi vẽ xong mỗi khung, trước phụ đề.
// Mỗi cảnh một tông: lanh_sang · lanh_toi (ngoài trời đêm, mặc định) · trung_tinh (trong nhà đêm) · sepia (hồi tưởng) · do_tram (ma có mặt / cảnh hook).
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
    const P = T[(c && c.tong) || window.TONG_CHUONG || 'lanh_toi']; if (!P) return false;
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
})();
