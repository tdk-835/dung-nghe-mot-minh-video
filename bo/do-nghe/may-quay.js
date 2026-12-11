// MÁY QUAY (may-quay.js) — "kiểu máy" dùng chung cho mọi video. Luật: luat/MAY-QUAY.md · cách gọi: do-nghe/API.md mục "Máy quay".
// Mọi hàm đổi phép biến hình của ctx → gọi SAU ctx.save() ở đầu ve(), vẽ cảnh, rồi ctx.restore() TRƯỚC kdToi / mauAm / phụ đề.
// Không khai const / let ở cấp ngoài (dự án có thể đã khai em, kep, S…): mọi biến phụ mang tiền tố _mq.
// Khung 1920 × 1080; ~180 px đáy để phụ đề.

var _MQ_CO = { toan: 1, trung: 1.5, can: 2.1, dacTa: 3 };   // cỡ cảnh → độ phóng so với khung toàn
function _mqKep(v) { return Math.max(0, Math.min(1, v)); }
function _mqEm(v) { v = _mqKep(v); return v * v * (3 - 2 * v); }

// ---- 1. Cỡ cảnh: cắt khung từ cùng một cảnh đã vẽ (thay cho vẽ lại) ----
// mayKhung(cx, cy, co, { vao: [x, y] })
//   (cx, cy) = điểm cần nhìn (đầu người, đồ vật) trong toạ độ cảnh toàn · co: 'toan' | 'trung' | 'can' | 'dacTa' | số
//   vao = chỗ điểm đó nằm trên màn hình (mặc định [960, 460]; luật 1/3: [700, 430] hoặc [1220, 430])
//   Tự kéo khung để không lộ mép cảnh. Trả về độ phóng k.
function mayKhung(cx, cy, co, o) {
  o = o || {}; var k = typeof co === 'number' ? co : (_MQ_CO[co] || 1); if (k <= 1.001) return 1;
  var v = o.vao || [960, 460], vx = v[0], vy = v[1];
  var x = Math.max(vx / k, Math.min(1920 - (1920 - vx) / k, cx)), y = Math.max(vy / k, Math.min(1080 - (1080 - vy) / k, cy));
  ctx.translate(vx, vy); ctx.scale(k, k); ctx.translate(-x, -y); return k;
}

// ---- 2. Slow_Zoom_In (đoạn tâm lý) và Jump_Punch_Shake (cú hù) ----
function mayZoom(t, t0, dai, max, fx, fy) { var k = 1 + (max - 1) * _mqEm((t - t0) / dai); ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy); }
function mayGiat(t, tg, fx, fy, k, rung) {
  k = k || 1.18; rung = rung == null ? 0.4 : rung; if (t < tg) return; var d = t - tg;
  ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy);
  if (d < rung) { var a = (1 - d / rung) * 16; ctx.translate(Math.sin(d * 95) * a, Math.cos(d * 71) * a * 0.7); }
}

// ---- 3. Chọn shot theo giây trong một câu ----
// mayShot(t, [0, 2.4, 4.1]) → 0, 1, 2 … (mốc bắt đầu của từng shot, giây tính từ đầu cảnh)
function mayShot(t, moc) { var i = 0; for (var j = 1; j < moc.length; j++) if (t >= moc[j]) i = j; return i; }

// ---- 4. Kiểu NGHI: cận 3/4 đứng im, đẩy rất chậm 100 → 106 % (chỉ đoạn tâm lý) ----
// mayNghi(t, dai, cx, cy, { co: 'can', vao })
function mayNghi(t, dai, cx, cy, o) { o = o || {}; mayKhung(cx, cy, o.co || 'can', o); mayZoom(t, 0, Math.max(3, dai), o.max || 1.06, cx, cy); }

// ---- 5. Kiểu DỌA: cắt dần vào 2–3 shot đứng im, rồi giật đúng giây hù ----
// mayDoa(t, { cx, cy, tg, cat: [giây shot 2, giây shot 3], buoc: ['toan', 'trung', 'can'], vao, k: 1.15 })
//   Không zoom mượt: mỗi shot đứng yên, đổi cỡ bằng CẮT. Trả về số shot (0, 1, 2…) để cảnh tự quyết vẽ gì ở shot nào
//   (vd shot cuối mới thấy ma). tg mặc định = mốc shot cuối.
function mayDoa(t, o) {
  var buoc = o.buoc || ['toan', 'trung', 'can'], tg = o.tg != null ? o.tg : 2;
  var cat = o.cat || (buoc.length === 3 ? [tg * 0.5, tg] : [tg]);
  var i = mayShot(t, [0].concat(cat)); mayKhung(o.cx, o.cy, buoc[i], o);
  if (i === buoc.length - 1) mayGiat(t, tg, o.cx, o.cy, o.k || 1.15, 0.4);
  return i;
}

// ---- 6. Kiểu THOẠI: cắt qua lại giữa hai người (shot – ngược shot) ----
// mayThoai(t, { A: [x, y], B: [x, y], luot: [[0, 'hai'], [2.1, 'A'], [4.3, 'B']], co: 'trung' })
//   A, B = điểm giữa mặt của hai người trong khung toàn (vy = chỗ mặt nằm trên màn hình, mặc định 400). Người nói nằm ở 1/3 phía mình, chừa khoảng nhìn về phía người kia.
//   'hai' = khung hai người (toàn). Trả về 'hai' | 'A' | 'B'.
function mayThoai(t, o) {
  var l = o.luot || [[0, 'hai']], ai = l[0][1];
  for (var i = 0; i < l.length; i++) if (t >= l[i][0]) ai = l[i][1];
  if (ai === 'hai') return ai;
  var P = ai === 'A' ? o.A : o.B, trai = P[0] < (ai === 'A' ? o.B : o.A)[0];
  mayKhung(P[0], P[1], o.co || 'trung', { vao: [trai ? 720 : 1200, o.vy || 400] }); return ai;
}

// ---- 7. QUA VAI: người quay lưng to, tối, mờ ở tiền cảnh; vẽ SAU cùng (sau người ở hậu cảnh) ----
// mayQuaVai(t, ma, ben, { s: 4.6, x, y, toi: 0.5, vai: { … } })   ben: 'trai' | 'phai'
//   Không dùng cho người đang chèo (dáng chèo khoá). Người tiền cảnh KHÔNG nói trong shot này.
function mayQuaVai(t, ma, ben, o) {
  o = o || {}; var s = o.s || 4.6, x = o.x != null ? o.x : (ben === 'phai' ? 1700 : 220), y = o.y != null ? o.y : 1080 + 300 * s * 0.55;
  ctx.save(); ctx.filter = 'brightness(' + (1 - (o.toi == null ? 0.5 : o.toi)) + ') blur(' + (o.mo == null ? 3 : o.mo) + 'px)';
  nguoi(t, x, y, s, vai(ma, Object.assign({ goc: 'lung', flip: ben === 'phai' }, o.vai || {})));
  ctx.restore();
}

// ---- 8. RÌNH: vật che tối mờ ở mép khung, như có ai đứng sau nhìn trộm ----
// mayCheTien(ben, { kieu: 'cot' | 'la' | 'khe', rong: 220, mau }) — vẽ SAU cảnh, TRƯỚC kdToi; không phóng theo máy (vẽ ở toạ độ màn hình)
function mayCheTien(ben, o) {
  o = o || {}; var kieu = o.kieu || 'cot', w = o.rong || 220, mau = o.mau || '#06080a';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'blur(' + (o.mo == null ? 14 : o.mo) + 'px)'; ctx.fillStyle = mau;
  var trai = ben !== 'phai';
  if (kieu === 'cot') { var x0 = trai ? 0 : 1920 - w, g = ctx.createLinearGradient(trai ? 0 : 1920, 0, trai ? w : 1920 - w, 0);
    g.addColorStop(0, mau); g.addColorStop(0.55, mau); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = o.a == null ? 0.92 : o.a; ctx.fillStyle = g; ctx.fillRect(x0 - 20, -20, w + 40, 1120); }
  else if (kieu === 'khe') { ctx.fillRect(-20, -20, 560, 1120); ctx.fillRect(1360, -20, 580, 1120); }
  else { for (var i = 0; i < 9; i++) { var yy = 60 + i * 120, xx = trai ? 0 : 1920; ctx.beginPath(); ctx.ellipse(xx + (trai ? 1 : -1) * (w * 0.55 + Math.sin(i * 2.3) * 60), yy, w * 0.75, 70, (trai ? -0.5 : 0.5) + Math.sin(i) * 0.3, 0, 7); ctx.fill(); } }
  ctx.restore();
}

// ---- 9. Giữ khâu màu đúng chỗ đèn khi máy phóng / cắt khung ----
// bang-mau.js ghi đèn của kdSang(…, { den }) vào window._denKhung rồi vẽ quầng cam (diemAm) theo toạ độ MÀN HÌNH sau khi cảnh vẽ xong.
// Khi cảnh nằm trong mayKhung / mayZoom / mayGiat, toạ độ đèn khai trong cảnh là toạ độ CẢNH → đổi sang màn hình bằng phép biến hình đang có.
// Phần vẽ của kdSang vẫn nhận toạ độ cảnh như cũ (vẽ dưới cùng phép biến hình nên đúng chỗ).
if (typeof kdSang === 'function' && !kdSang._mq) {
  var _mqSang0 = kdSang;
  kdSang = function (khoa, ve, src) {
    var d0 = window._denKhung, n = d0 ? d0.length : 0, M = ctx.getTransform();
    try { return _mqSang0.apply(this, arguments); }
    finally {
      var d = window._denKhung, dongNhat = M.a === 1 && M.b === 0 && M.c === 0 && M.d === 1 && M.e === 0 && M.f === 0;
      if (d && !dongNhat && !window._mqTatSuaDen) { var k = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)), i0 = d === d0 ? n : 0;
        for (var i = i0; i < d.length; i++) { var p = d[i]; d[i] = [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f, (p[2] || 380) * k].concat(p.slice(3)); } }
    }
  };
  kdSang._mq = true;
}
// mayDiem(x, y) → [x, y] trên màn hình của một điểm trong cảnh (dùng cho window.DN_LOI_DEN — toạ độ màn hình — khi cảnh có cắt khung)
function mayDiem(x, y) { var M = ctx.getTransform(); return [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]; }

// ---- 10. Kiểu chuyển cảnh (bộ dựng Remotion đọc CANH[i].chuyen; luật: MAY-QUAY.md mục "Chuyển cảnh") ----
// mayChuyen(canh, 'cat' | 'hoa' | 'hoaCham' | 'den') → trả lại chính cảnh đó; hoặc sau mảng: CANH[i].chuyen = 'cat'
// Tự động (không cần khai): cảnh có cú hù / ngay sau cú hù → cắt; hai cảnh thoại liền nhau (mayThoai/mayQuaVai) → cắt; còn lại hoà 0,5 s.
// Phải khai tay: cùng nơi đổi cỡ / chèn cận đồ vật cùng nơi → 'cat' · đổi nơi kèm trôi thời gian, hồi tưởng → 'hoaCham' · nhảy đêm, hết một hồi → 'den'.
function mayChuyen(c, kieu) { if (c) c.chuyen = kieu; return c; }
