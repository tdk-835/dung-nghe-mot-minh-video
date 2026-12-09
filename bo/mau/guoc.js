// Mẫu guốc gỗ nữ sơn son — anh chốt 2026-12-10 (dự án cheo-do-dem). Chép hàm này vào bo-canh.js của dự án khi truyện có guốc.
// Gọi: guoc(x, y, k, { uot, rong, goc }) — x,y là tâm mặt đế; k≈0.45 ở cảnh rộng, 1.6–2 ở cận.
function guoc(x, y, k = 1, o = {}) {   // guốc gỗ nữ sơn son, nhìn chéo từ trên: đế hình bàn chân (mũi tròn, eo thon, gót bầu), thành gỗ mộc, gót kê riêng, hoa vàng ở gót, quai nhung đen viền chỉ vàng · o.uot · o.rong · o.goc rad
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.goc || 0); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const L = 98, W = 46, NG = 0.56, VIEN = '#120806';
  const h = (u) => (0.9 - 0.24 * Math.exp(-(((u - 0.12) / 0.26) ** 2)) - 0.08 * Math.max(0, u - 0.55)) * Math.sqrt(Math.max(0, 1 - u ** 6));
  const P = (u, v) => [u * L, v * W * NG];
  const hinh = (u0, u1, dy, co = 1) => { const n = 48; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, [X, Y] = P(u, -h(u) * co); i ? ctx.lineTo(X, Y + dy) : ctx.moveTo(X, Y + dy); }
    for (let i = n; i >= 0; i--) { const u = u0 + (u1 - u0) * i / n, [X, Y] = P(u, h(u) * co); ctx.lineTo(X, Y + dy); } ctx.closePath(); };
  const khoi = (u0, u1, d0, d1, mau, mauDay) => {   // đùn khối từ mặt d0 xuống d1: viền ngoài trước, thân sau
    for (let d = d1; d >= d0; d -= 2) { hinh(u0, u1, d); ctx.strokeStyle = VIEN; ctx.lineWidth = 10; ctx.stroke(); }
    for (let d = d1; d >= d0; d -= 2) { hinh(u0, u1, d); const f = (d - d0) / Math.max(1, d1 - d0); ctx.fillStyle = f > 0.6 ? mauDay : mau; ctx.fill(); } };
  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(8, 50, 112, 18, 0, 0, Math.PI * 2); ctx.fill();
  khoi(0.34, 0.97, 16, 42, '#8a5a32', '#6a4224');   // gót kê
  khoi(-1, 1, 0, 16, '#c08a56', '#9c6a3c');          // thành đế gỗ mộc
  ctx.strokeStyle = 'rgba(80,44,20,0.45)'; ctx.lineWidth = 2; for (const [u0, u1, dy] of [[-0.9, 0.2, 8], [-0.4, 0.8, 12], [0.45, 0.9, 30]]) { ctx.beginPath(); ctx.moveTo(u0 * L, h(u0) * W * NG + dy); ctx.quadraticCurveTo((u0 + u1) / 2 * L, h((u0 + u1) / 2) * W * NG + dy + 2, u1 * L, h(u1) * W * NG + dy - 1); ctx.stroke(); }   // vân gỗ
  hinh(-1, 1, 0); ctx.fillStyle = '#7e1a12'; ctx.fill(); ctx.strokeStyle = VIEN; ctx.lineWidth = 5; ctx.stroke();   // mép vát sơn
  hinh(-0.97, 0.97, -1.5, 0.84); ctx.fillStyle = '#b8291b'; ctx.fill();   // mặt sơn son
  ctx.save(); hinh(-0.97, 0.97, -1.5, 0.84); ctx.clip(); ctx.fillStyle = 'rgba(255,200,170,0.18)'; ctx.beginPath(); ctx.ellipse(-30, -10, 70, 8, -0.04, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(60,8,4,0.3)'; ctx.beginPath(); ctx.ellipse(0.7 * L, 1, 20, 10, 0, 0, Math.PI * 2); ctx.fill();   // chỗ gót chân mòn
  ctx.save(); ctx.translate(0.42 * L, 2); ctx.scale(1, NG); ctx.fillStyle = '#e2b24c'; for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(0, -7, 3.6, 6.5, 0, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#7e1a12'; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();   // hoa vẽ vàng
  // quai nhung đen: dải ngang mũi đế, vồng lên giữa (nhấc khỏi mặt đế)
  const ua = -0.66, ub = -0.3, nang = (v) => 30 * (1 - v * v), Q = (u, v) => { const [X, Y] = P(u, v * h(u)); return [X + v * 3, Y - nang(v)]; };
  ctx.fillStyle = 'rgba(30,4,2,0.55)'; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const v = -1 + i / 10, [X, Y] = P(ua + 0.06, v * h(ua) * 0.9); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } for (let i = 20; i >= 0; i--) { const v = -1 + i / 10, [X, Y] = P(ub + 0.04, v * h(ub) * 0.9); ctx.lineTo(X, Y + 4); } ctx.closePath(); ctx.fill();   // bóng dưới quai
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const v = -1 + i / 12, [X, Y] = Q(ua, v); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } for (let i = 24; i >= 0; i--) { const v = -1 + i / 12, [X, Y] = Q(ub, v); ctx.lineTo(X, Y); } ctx.closePath();
  ctx.fillStyle = '#211617'; ctx.fill(); ctx.strokeStyle = VIEN; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 7; ctx.beginPath(); for (let i = 2; i <= 12; i++) { const v = -1 + i / 12, [X, Y] = Q((ua + ub) / 2 - 0.03, v); i > 2 ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();   // ánh nhung
  ctx.strokeStyle = '#d9a845'; ctx.lineWidth = 2.2; ctx.setLineDash([3, 4]); for (const uu of [ua + 0.035, ub - 0.035]) { ctx.beginPath(); for (let i = 1; i <= 23; i++) { const v = -1 + i / 12, [X, Y] = Q(uu, v); i > 1 ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); } ctx.setLineDash([]);   // chỉ vàng viền quai
  if (o.uot) { ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = 'rgba(120,150,170,0.5)'; ctx.beginPath(); ctx.ellipse(8, 52, 140, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(215,235,248,0.55)'; ctx.beginPath(); ctx.ellipse(10, -6, 40, 3.5, -0.03, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(205,228,242,0.8)'; for (const [dx, dy] of [[-70, 22], [30, 30], [86, 48]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 3.5, 6.5, 0, 0, Math.PI * 2); ctx.fill(); } }
  if (o.rong) { ctx.strokeStyle = '#4a6e30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-62, -36); ctx.bezierCurveTo(-30, -30, 10, 0, 30, 34); ctx.quadraticCurveTo(38, 50, 30, 64); ctx.stroke();
    ctx.strokeStyle = '#33521f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-48, -30); ctx.quadraticCurveTo(-70, -10, -84, 20); ctx.stroke(); }
  ctx.restore();
}
