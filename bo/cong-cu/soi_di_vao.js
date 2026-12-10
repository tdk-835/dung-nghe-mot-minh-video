// SOI ĐI VÀO - DỪNG - QUAY: node cong-cu/soi_di_vao.js <kênh> [MA,MA2] → kenh/bang-nhan-vat/soi-di-vao.mp4 (+ -soi.png: 12 khung)
// Kiểm: bắt đầu bước êm, chân không trượt (vạch đánh dấu chỗ chân trụ), dừng êm, xoay nghiêng -> 3/4 liền mạch, chân không lòi khỏi áo.
const fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), mas = (process.argv[3] || 'THANH_NIEN_NAM,BA_GIA').split(',');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'divao-')), N = 60 * 7, soi = [];
  for (let k = 0; k < N; k++) {
    const t = k / 60;
    const url = await pg.evaluate(([mas, t]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
      mas.forEach((ma, r) => { const y = 470 + r * 520, s = 1.15;
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y + 1); ctx.lineTo(1920, y + 1); ctx.stroke();
        for (let xx = 0; xx < 1920; xx += 60) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(xx, y + 3, 2, 10); }   // vạch sàn: soi chân trượt
        const d = dnDi(t, 250, 1500, 1.0, 5.0, { s, tuoi: vai(ma).tuoi });
        nguoi(t, d.x, y, s, vai(ma, { dang: d.dang, phase: d.phase, diK: d.diK, flip: d.flip, goc: d.goc, bong: 'trai' })); });
      ctx.fillStyle = '#9aa'; ctx.font = '700 26px BeVietnam'; ctx.fillText(t.toFixed(2) + ' s', 30, 50);
      return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [mas, t]);
    fs.writeFileSync(path.join(tmp, String(k).padStart(4, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(ra, 'soi-di-vao.mp4')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('✓ soi-di-vao.mp4'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
