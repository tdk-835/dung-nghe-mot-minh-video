// SOI VÁI / THẮP HƯƠNG / NIỆM PHẬT: node cong-cu/soi_vai.js <kênh> [MA] → kenh/bang-nhan-vat/soi-vai.mp4 + soi-dong-tac.png (dải khung)
// Hàng 1: đứng → ngồi ghế → đứng dậy · Hàng 2: đứng → ngồi bệt → nằm ngửa → ngồi dậy · Hàng 3: đứng → quỳ → đứng. Mỗi hàng 2 góc: nghiêng + 3/4.
const fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), ma = process.argv[3] || 'THANH_NIEN_NAM';
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dongtac-')), N = 60 * 10;
  for (let k = 0; k < N; k++) {
    const url = await pg.evaluate(([ma, t]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
      const R = [
        ['BA_GIA', () => Object.assign({ dang: 'dung', vat: VAT.nhang }, dnVai(t, 1.0, { lan: 3, kieu: 'huong' }))],            // đứng thắp hương vái 3 vái
        ['NHA_SU', () => dnNiem(t)],                                                                                         // chắp tay niệm phật
        ['BA_GIA', () => t < 3.2 ? dnChuoi(t, [[0, 'dung'], [0.6, 'quyKhan', 1.6]]) : dnLay(t, 3.4, { lan: 2 })],   // quỳ xuống chắp tay khấn rồi lạy (mẫu quyKhan / quyLay đã duyệt)
      ];
      R.forEach(([ma2, f], r) => [['nghieng', 0], ['3q', 1]].forEach(([g, c]) => { const x = 480 + c * 960, y = 340 + r * 350;
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x - 420, y + 1); ctx.lineTo(x + 420, y + 1); ctx.stroke();
        nguoi(t, x, y, 0.95, vai(ma2, Object.assign({ goc: g, bong: 'trai' }, f()))); }));
      ctx.fillStyle = '#9aa'; ctx.font = '700 24px BeVietnam'; ctx.fillText(t.toFixed(2) + ' s', 20, 36);
      return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [ma, k / 60]);
    fs.writeFileSync(path.join(tmp, String(k).padStart(4, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(ra, 'soi-vai.mp4')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('✓ soi-vai.mp4'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
