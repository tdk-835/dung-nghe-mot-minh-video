// Một chương = một canvas 1920×1080. Nạp đúng các tệp vẽ của bộ dựng cũ (khung.html + bo-canh.js + canh.js)
// rồi mỗi khung gọi window.veKhung y như xuat.js. Mã cảnh không phải viết lại.
import { useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender, staticFile } from 'remotion';
import { useLayoutEffect, useRef, useState, useEffect } from 'react';

// KHUNG 2K (2026-12-11): canvas thật W×H (vd 2560×1440) nhưng mã cảnh vẫn vẽ theo toạ độ 1920×1080.
// Mọi canvas cỡ đầy khung (canvas chính + bộ đệm lớp lkInto, bộ đệm màu…) có ctx được vá: "ma trận đơn vị" của mã cảnh = phóng S lần
// → nét, chữ vẽ thẳng ở độ phân giải cao (không phóng ảnh). drawImage(ảnh đầy khung, x, y) khi đang ở ma trận phóng S → vẽ về cỡ logic.
const caiDat2K = (W, H) => {
  const S = W / 1920; if (Math.abs(S - 1) < 1e-6 || window._dn2K) return; window._dn2K = true;
  const P = CanvasRenderingContext2D.prototype, st = P.setTransform, gt = P.getTransform, di = P.drawImage, gc = HTMLCanvasElement.prototype.getContext;
  const va = (g) => {
    if (g._dnS) return; g._dnS = S;
    g.setTransform = function (a, b, c, d, e, f) { if (a && typeof a === 'object') ({ a, b, c, d, e, f } = a); return st.call(this, a * S, b * S, c * S, d * S, e * S, f * S); };
    g.resetTransform = function () { return st.call(this, S, 0, 0, S, 0, 0); };
    g.getTransform = function () { const m = gt.call(this); return new DOMMatrix([m.a / S, m.b / S, m.c / S, m.d / S, m.e / S, m.f / S]); };
    g.drawImage = function (im, ...r) {
      if (r.length === 2 && im && im.width === W && im.height === H) { const m = gt.call(this); if (Math.abs(m.a - S) < 1e-3 && Math.abs(m.d - S) < 1e-3 && !m.b && !m.c) return di.call(this, im, r[0], r[1], 1920, 1080); }
      return di.call(this, im, ...r); };
  };
  HTMLCanvasElement.prototype.getContext = function (k, ...o) { const g = gc.call(this, k, ...o); if (k === '2d' && g && this.width === W && this.height === H) va(g); return g; };
};

let napP = null;
const nap = () => napP || (napP = (async () => {
  const d = await (await fetch(staticFile('du-lieu.json'))).json();
  for (const f of d.font) { const ff = new FontFace(f.ten, `url(${staticFile(f.tep)})`, { weight: f.dam }); await ff.load(); document.fonts.add(ff); }
  const loi = [], bat = (e) => loi.push(e.message);
  window.addEventListener('error', bat);
  for (const t of d.nap) {   // gắn từng tệp như thẻ <script> để const/let toàn cục dùng chung được
    const s = document.createElement('script');
    s.textContent = (await (await fetch(staticFile(t))).text()) + `\n//# sourceURL=${t}`;
    document.head.appendChild(s); if (loi.length) break;
  }
  window.removeEventListener('error', bat);
  if (loi.length) throw new Error('tệp cảnh lỗi: ' + loi.join(' | '));
  window.DN_AM = d.am; window.DN_KHONG_ANH = true;
  const ghi = (ten, k) => { const f = window[ten]; if (typeof f !== 'function' || f._dnGhi) return; const w = function (...a) { if (window._dnGoi) window._dnGoi[k] = 1; return f.apply(this, a); }; w._dnGhi = 1; window[ten] = w; };
  [['mayGiat', 'hu'], ['mayDoa', 'hu'], ['kdChop', 'hu'], ['kdRung', 'hu'], ['mayThoai', 'thoai'], ['mayQuaVai', 'thoai']].forEach(([a, b]) => ghi(a, b));
  return d;
})());

const ve = (d, f, fps = 30) => {
  const s = f / fps; let i = 0; while (i + 1 < d.moc.length && s >= d.kt[i]) i++;
  const m = d.moc[i], t = s - d.bd[i], u = Math.min(1, t / Math.max(0.1, d.kt[i] - d.bd[i])), ke = m.ai === 'người kể';
  const p = t >= m.bat_dau - d.bd[i] - 0.1 ? { text: m.text, ai: ke ? '' : (m.ten || m.ai), thoai: !ke } : null;
  const th = !ke && t >= m.bat_dau - d.bd[i] && t <= m.ket_thuc - d.bd[i] ? { ai: m.ai, dang: true, tu: t - (m.bat_dau - d.bd[i]), con: m.ket_thuc - d.bd[i] - t, so: i, text: m.text, dai: m.ket_thuc - m.bat_dau } : null;   // text + dai: hình miệng theo chữ (nguoi-kenh.js _hinhMieng)
  window.DN_TG = d.bd[i] + t; window.DN_THOAI = th;
  const c = (window.CANH || [])[i]; if (c) c._m = { loiTu: m.bat_dau - d.bd[i], dai: d.kt[i] - d.bd[i], lang: m.lang_truoc || 0 };
  // CHUYỂN CẢNH theo nghĩa của cảnh (luat/MAY-QUAY.md mục "Chuyển cảnh", anh duyệt quy trình 2026-12-12). Kiểu:
  //   'cat'  cắt thẳng — cảnh có cú hù hoặc ngay sau cú hù (mayGiat/mayDoa/kdChop/kdRung), thoại cắt qua lại (mayThoai/mayQuaVai ở cả hai cảnh), cùng nơi đổi cỡ (khai mayChuyen(c, 'cat')), c.hu / c.catCung
  //   'hoa'  hoà 0,5 s (mặc định, anh chê cắt cứng 2026-12-11) · 'hoaCham' hoà 1 s — đổi nơi / trôi thời gian / hồi tưởng
  //   'den'  qua đen: 2 khung đen rồi sáng dần 0,6 s — nhảy đêm / hết một hồi, khoảng thở sau cao trào (khai tay)
  // Đầu chương mờ từ đen 0,6 s, cuối chương mờ ra đen sau câu cuối (nối chương = tối → sáng).
  const cc = (window.CANH || [])[i], XF = { hoa: 0.5, hoaCham: 1.0, den: 0.6, cat: 0 };
  let kieu = cc && (cc.chuyen || ((cc.hu || cc.catCung) && 'cat')), cu = null, goiCu = {};
  if (i > 0 && t < 1.0 && kieu !== 'cat') {
    const j = i - 1, mj = d.moc[j], tj = s - d.bd[j], cj = (window.CANH || [])[j];
    if (cj) cj._m = { loiTu: mj.bat_dau - d.bd[j], dai: d.kt[j] - d.bd[j], lang: mj.lang_truoc || 0 };
    window._dnGoi = {}; window.DN_THOAI = null; window.veKhung(j, tj, 1, null); goiCu = window._dnGoi;
    cu = window._dnCu || (window._dnCu = document.createElement('canvas')); const cv = document.getElementById('c'); if (cu.width !== cv.width) { cu.width = cv.width; cu.height = cv.height; }
    cu.getContext('2d').drawImage(cv, 0, 0);
    window.DN_THOAI = th; if (c) c._m = { loiTu: m.bat_dau - d.bd[i], dai: d.kt[i] - d.bd[i], lang: m.lang_truoc || 0 };
  }
  window._dnGoi = {}; window.veKhung(i, t, u, null); const goi = window._dnGoi;   // phụ đề vẽ SAU lớp chuyển cảnh → chữ không mờ theo
  if (i > 0 && !kieu) kieu = (goi.hu || goiCu.hu) ? 'cat' : (goi.thoai && goiCu.thoai) ? 'cat' : 'hoa';
  const g = document.getElementById('c').getContext('2d'), den = (a) => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.globalAlpha = Math.min(1, a); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080); g.restore(); };
  if (i > 0 && cu && (kieu === 'hoa' || kieu === 'hoaCham') && t < XF[kieu]) { const x = t / XF[kieu], a = 1 - x * x * (3 - 2 * x);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.globalAlpha = a; g.drawImage(cu, 0, 0); g.restore(); }
  if (i > 0 && kieu === 'den' && t < 0.08 + XF.den) den(t < 0.08 ? 1 : 1 - (t - 0.08) / XF.den);
  if (i === 0 && !(cc && cc.chuyen === 'cat')) den(1 - s / 0.6);   // đầu chương: sáng dần 0,6 s (câu đầu bắt đầu ~0,4 s — giọng đọc khi hình đang sáng lên là được; phụ đề luôn rõ)
  const n = d.moc.length - 1, het = d.kt[n], tat = Math.max(d.moc[n].ket_thuc + 0.15, het - 0.6);
  if (i === n && s > tat) den((s - tat) / Math.max(0.2, het - tat));   // cuối chương
  if (typeof window.vePhuDe === 'function') window.vePhuDe(p);
};

export const Chuong = () => {
  const { width: W, height: H, fps } = useVideoConfig(), f = useCurrentFrame(), [san, setSan] = useState(null), [h] = useState(() => delayRender('nạp cảnh', { timeoutInMilliseconds: 120000 })), dau = useRef(true);
  useEffect(() => { caiDat2K(W, H); nap().then(setSan).catch((e) => cancelRender(e)); }, []);
  useLayoutEffect(() => {
    if (!san) return;
    try { ve(san, f, fps); } catch (e) { cancelRender(e); return; }
    if (dau.current) { dau.current = false; continueRender(h); }
  }, [san, f]);
  return <canvas id="c" width={W} height={H} style={{ width: '100%', height: '100%', display: 'block', background: '#000' }} />;
};
