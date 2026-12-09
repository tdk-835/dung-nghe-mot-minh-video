// Một chương = một canvas 1920×1080. Nạp đúng các tệp vẽ của bộ dựng cũ (khung.html + bo-canh.js + canh.js)
// rồi mỗi khung gọi window.veKhung y như xuat.js. Mã cảnh không phải viết lại.
import { useCurrentFrame, delayRender, continueRender, cancelRender, staticFile } from 'remotion';
import { useLayoutEffect, useRef, useState, useEffect } from 'react';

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

const ve = (d, f) => {
  const s = f / 30; let i = 0; while (i + 1 < d.moc.length && s >= d.kt[i]) i++;
  const m = d.moc[i], t = s - d.bd[i], u = Math.min(1, t / Math.max(0.1, d.kt[i] - d.bd[i])), ke = m.ai === 'người kể';
  const p = t >= m.bat_dau - d.bd[i] - 0.1 ? { text: m.text, ai: ke ? '' : (m.ten || m.ai), thoai: !ke } : null;
  const th = !ke && t >= m.bat_dau - d.bd[i] && t <= m.ket_thuc - d.bd[i] ? { ai: m.ai, dang: true } : null;
  window.DN_TG = d.bd[i] + t; window.DN_THOAI = th;
  const c = (window.CANH || [])[i]; if (c) c._m = { loiTu: m.bat_dau - d.bd[i], dai: d.kt[i] - d.bd[i], lang: m.lang_truoc || 0 };
  window.veKhung(i, t, u, p);
};

export const Chuong = () => {
  const f = useCurrentFrame(), [san, setSan] = useState(null), [h] = useState(() => delayRender('nạp cảnh', { timeoutInMilliseconds: 120000 })), dau = useRef(true);
  useEffect(() => { nap().then(setSan).catch((e) => cancelRender(e)); }, []);
  useLayoutEffect(() => {
    if (!san) return;
    try { ve(san, f); } catch (e) { cancelRender(e); return; }
    if (dau.current) { dau.current = false; continueRender(h); }
  }, [san, f]);
  return <canvas id="c" width={1920} height={1080} style={{ width: '100%', height: '100%', display: 'block', background: '#000' }} />;
};
