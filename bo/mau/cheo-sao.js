// Mẫu sào chèo đò — anh chốt 2026-12-10 (dự án cheo-do-dem). Chép cả tệp vào bo-canh.js của dự án khi truyện có cảnh chèo đò.
// Dùng: nguoi(t, x, y, s, vai(VAI_MA.X, { goc: 'nghieng' | 'thang' | 'lung', flip, tay: 'cheo' })) — góc 3q tự đổi thành nghieng — sào tự có, cắt ở mặt nước ngay dưới chân.
// Mặt nước ở chỗ khác (vd. người đứng cao trên đò): { tay: 'cheo', sao: cheoSao(yNuoc) } — yNuoc tính ở toạ độ đang vẽ.
// KHÔNG dùng tay 'cam' + vat (maiCheo…) để chèo nữa: dáng đó bị anh bắt lỗi (tay như mọc thêm, thấy sào dưới nước).
function cheoSao(yNuoc, o = {}) {
  const yd = ctx.getTransform().transformPoint(new DOMPoint(0, yNuoc)).y;   // mép nước theo toạ độ màn hình, lấy lúc tạo
  return (A, B, quanh) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    ctx.save(); const cur = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + yd); ctx.setTransform(cur); ctx.clip();   // không bao giờ thấy sào dưới nước
    if (quanh) { ctx.beginPath(); ctx.arc(quanh[0], quanh[1], o.quanh ?? 22, 0, 7); ctx.clip(); }   // quanh: chỉ vẽ đoạn sào đè lên bàn tay trái
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = (o.day ?? 11) + 5; ctx.beginPath();
    const len = Math.max(140, l * 2.4); ctx.moveTo(A[0] - ux * len, A[1] - uy * len); ctx.lineTo(A[0] + ux * 3000, A[1] + uy * 3000); ctx.stroke();   // một đường thẳng qua hai bàn tay
    ctx.strokeStyle = o.mau || '#6a4a2a'; ctx.lineWidth = o.day ?? 11; ctx.stroke(); ctx.restore(); };
}
{ const _nguoiCheo = nguoi;   // tay 'cheo': tự thêm sào cắt ở mặt nước dưới chân; góc 3q đổi thành nghieng (chèo chỉ dùng nghiêng, chính diện, sau lưng)
  nguoi = function (t, x, y, s, o = {}) { if (o && o.tay === 'cheo') { o = Object.assign({}, o); if (!o.sao) o.sao = cheoSao(y + 12 * s); if (o.goc === '3q' || o.goc == null) o.goc = 'nghieng'; }return _nguoiCheo(t, x, y, s, o); }; }
