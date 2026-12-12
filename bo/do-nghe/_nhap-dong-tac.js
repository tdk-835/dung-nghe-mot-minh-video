// ===== NHÁP ĐỘNG TÁC MỚI — ĐÃ GỘP VÀO BỘ CHUNG 2026-12-12 — chỉ để đối chiếu, KHÔNG nạp (2026-12-12) =====
// Tệp nháp: KHÔNG nạp trong khung.html, không chương nào dùng. Nạp SAU nguoi-kenh.js + kenh.js (chỉ trang thử nạp).
// Không đổi dáng đã chốt nào: chỉ THÊM dáng tay mới vào NV2_TAY và hàm dn… mới.
// Khi anh duyệt: chép các dáng tay vào NV2_TAY (nguoi-kenh.js), hàm dn… vào kenh.js, ghi DONG-TAC.md.
(function () {
  const e5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  const bu = (k) => k < 0.42 ? e5(k / 0.42) : k < 0.58 ? 1 : 1 - e5((k - 0.58) / 0.42);   // một nhịp: lên êm — giữ — về êm
  const buong = (i, sx, K) => [sx * (K.sw + 4), K.yVai + 98, 3];
  const kh0 = (o) => o.khom0 ?? (o.gia ? 0.1 : 0);   // độ khom nền: người già bộ vẽ tự khom 0,1 → truyền { gia: true } để động tác không làm thẳng lưng cụ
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
  // HƯỚNG KHUỶU riêng của dáng tay mới (cần MỘT dòng móc trong nguoi-kenh.js khi gộp — xem ghi chú cuối tệp). [ngang, xuống, trước]
  window.NV2_TAY_KHUYU = {
    chongNanh: (i, sx) => [sx * 1.8, 0.2, -0.35],   // khuỷu bè hẳn ra hai bên
  };
  NV2_TAY_NEO.push('lauA', 'lauB');   // tay lau sàn tính theo nền (không nghiêng theo thân)

  // ĐỒ CẦM (vẽ trong toạ độ người, đã nhân cỡ người — không nhân thêm)
  window.VAT_NHAP = {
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
  };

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
  // HO (sù sụ): Object.assign(o, dnHo(t, t0, { lan: 4 })) — đứng / ngồi: tay phải nắm che miệng, người gập theo từng cơn, mắt nhắm;
  //   nằm (dang 'nam' / 'namNgua'): không có tay, đầu và ngực giật theo cơn. Xong cơn tay hạ về buông.
  //   o.tay: 'phai' (mặc định) | 'trai' — chọn tay GẦN máy (3/4 lật: 'trai'), để cánh tay không vắt ngang ngực.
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
  // LAU SÀN (quỳ ngồi lên gót, cúi người chà giẻ): Object.assign(o, { vatTrai: VAT_NHAP.gie }, dnLau(t, t0, { het }))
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
  // ĐÚT CHÁO (ngồi ghế đầu giường, mặt hướng về người nằm): Object.assign(o, { dang: 'ngoiGhe', vat: VAT_NHAP.batChao, vatTrai: VAT_NHAP.thia }, dnDut(t, t0, { lan: 2 }))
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
