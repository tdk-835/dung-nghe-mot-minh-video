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
  return d;
})());

const ve = (d, f, fps = 30) => {
  const s = f / fps; let i = 0; while (i + 1 < d.moc.length && s >= d.kt[i]) i++;
  const m = d.moc[i], t = s - d.bd[i], u = Math.min(1, t / Math.max(0.1, d.kt[i] - d.bd[i])), ke = m.ai === 'người kể';
  const p = t >= m.bat_dau - d.bd[i] - 0.1 ? { text: m.text, ai: ke ? '' : (m.ten || m.ai), thoai: !ke } : null;
  const th = !ke && t >= m.bat_dau - d.bd[i] && t <= m.ket_thuc - d.bd[i] ? { ai: m.ai, dang: true } : null;
  window.DN_TG = d.bd[i] + t; window.DN_THOAI = th;
  const c = (window.CANH || [])[i]; if (c) c._m = { loiTu: m.bat_dau - d.bd[i], dai: d.kt[i] - d.bd[i], lang: m.lang_truoc || 0 };
  // CHUYỂN CẢNH MƯỢT (anh chê cắt cứng, 2026-12-11): 0,5 giây đầu mỗi cảnh hoà dần từ cảnh trước (cảnh trước vẫn chạy tiếp, không đứng hình).
  // Cảnh hù (CANH[i].hu hoặc .catCung) giữ cắt cứng.
  const XF = 0.5, cc = (window.CANH || [])[i];
  let cu = null;
  if (i > 0 && t < XF && !(cc && (cc.hu || cc.catCung))) {
    const j = i - 1, mj = d.moc[j], tj = s - d.bd[j], cj = (window.CANH || [])[j];
    if (cj) cj._m = { loiTu: mj.bat_dau - d.bd[j], dai: d.kt[j] - d.bd[j], lang: mj.lang_truoc || 0 };
    window.DN_THOAI = null; window.veKhung(j, tj, 1, null);
    cu = window._dnCu || (window._dnCu = document.createElement('canvas')); const cv = document.getElementById('c'); if (cu.width !== cv.width) { cu.width = cv.width; cu.height = cv.height; }
    cu.getContext('2d').drawImage(cv, 0, 0);
    window.DN_THOAI = th; if (c) c._m = { loiTu: m.bat_dau - d.bd[i], dai: d.kt[i] - d.bd[i], lang: m.lang_truoc || 0 };
  }
  window.veKhung(i, t, u, p);
  if (cu) { const g = document.getElementById('c').getContext('2d'), x = t / XF, a = 1 - x * x * (3 - 2 * x);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.globalAlpha = a; g.drawImage(cu, 0, 0); g.restore(); }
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
