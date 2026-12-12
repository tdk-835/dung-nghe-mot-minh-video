// ===== NHÁP ĐỢT 2 — ĐÃ GỘP VÀO BỘ CHUNG 2026-12-12 — chỉ để đối chiếu, KHÔNG nạp: ôm mặt ngồi, phẩy tay, nằm chỉ, vùng vẫy dưới nước, tay ma bám mạn =====
// Tệp nháp: KHÔNG nạp trong khung.html, không chương nào dùng. Nạp SAU nguoi-kenh.js + kenh.js (+ _nhap-dong-tac.js) — chỉ trang thử nạp.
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
  });

  // NẰM GIƠ TAY CHỈ (ông nằm liệt chỉ ra ngoài): Object.assign(oNam, dnNamChi(t, t0, { het })) — giơ tay run run (0,9 s), giữ, run nhẹ; het = giây hạ tay (1,0 s).
  //   o.tayP: true → tay phải. Chỉ hướng về phía đầu giường (cửa sổ đặt phía đầu giường).
  window.dnNamChi = function (t, t0, o = {}) { const u = t - t0, K = o.tayP ? 'namChiP' : 'namChi', het = o.het;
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
