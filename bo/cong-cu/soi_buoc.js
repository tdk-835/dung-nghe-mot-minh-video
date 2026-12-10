// SOI DÁNG ĐI / CHẠY: node cong-cu/soi_buoc.js <kênh> [di|chay] [MA,MA2]
// → kenh/bang-nhan-vat/soi-buoc-<dang>.png (8 khung 1 chu kỳ, nghiêng + chính diện) và soi-buoc-<dang>.mp4 (đi tại chỗ 3 góc, lặp 4 giây)
const fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), dang = process.argv[3] || 'di', mas = (process.argv[4] || 'THANH_NIEN_NU,THAY_PHAP').split(',');
function tim(ten) { try { const p = JSON.parse(fs.readFileSync(path.join(GOC, 'cau-hinh', 'may.json'), 'utf8').replace(/^﻿/, ''))[ten]; if (p && fs.existsSync(p)) return p; } catch (e) { }
  const l = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', ten + '.exe'); return fs.existsSync(l) ? l : ten; }
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true });
  const bang = await pg.evaluate(([dang, mas]) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
    ctx.font = '700 30px Oswald'; ctx.fillStyle = '#eee'; ctx.fillText('SOI ' + (dang === 'chay' ? 'CHẠY' : 'ĐI') + ' — 8 khung một chu kỳ (trên: nghiêng · dưới: chính diện)', 30, 44); ctx.font = '700 15px BeVietnam'; ctx.textAlign = 'center';
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const x = 125 + i * 238, y = 520 + r * 500, ph = i / 8 * Math.PI * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 112, y - 430, 224, 450); ctx.fillStyle = '#9aa'; ctx.fillText('khung ' + (i + 1), x, y - 405);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x - 110, y + 1); ctx.lineTo(x + 110, y + 1); ctx.stroke();
      nguoi(0.7, x, y, 1.1, vai(mas[0], { dang, goc: r ? 'thang' : 'nghieng', bong: 'trai', phase: ph })); }
    return document.getElementById('c').toDataURL('image/png'); }, [dang, mas]);
  fs.writeFileSync(path.join(ra, 'soi-buoc-' + dang + '.png'), Buffer.from(bang.split(',')[1], 'base64'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'buoc-')), N = 120, chuKy = dang === 'chay' ? 0.7 : 1.1;
  for (let k = 0; k < N; k++) {
    const url = await pg.evaluate(([dang, mas, ph]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
      const G = [['thang', 'chính diện'], ['nghieng', 'nghiêng']]; ctx.font = '700 22px BeVietnam'; ctx.textAlign = 'center';
      mas.forEach((ma, r) => G.forEach(([g, tg], i) => { const x = 330 + i * 630, y = 500 + r * 520; ctx.fillStyle = '#9aa'; if (!r) ctx.fillText(tg, x, 40);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(x - 250, y + 1); ctx.lineTo(x + 250, y + 1); ctx.stroke();
        nguoi(0.7, x, y, 1.0, vai(ma, { dang, goc: g, bong: 'trai', phase: ph })); }));
      return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [dang, mas, k / (30 * chuKy) * Math.PI * 2]);
    fs.writeFileSync(path.join(tmp, String(k).padStart(4, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  const mp4 = path.join(ra, 'soi-buoc-' + dang + '.mp4');
  execFileSync(tim('ffmpeg'), ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('✓ soi-buoc-' + dang + '.png + .mp4'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
