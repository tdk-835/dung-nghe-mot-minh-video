// SOI ĐỘNG TÁC SỢ / NHẶT ĐỒ: node cong-cu/soi_khac.js <kênh> [MA] → kenh/bang-nhan-vat/soi-khac.mp4 + soi-dong-tac.png (dải khung)
// Hàng 1: đứng → ngồi ghế → đứng dậy · Hàng 2: đứng → ngồi bệt → nằm ngửa → ngồi dậy · Hàng 3: đứng → quỳ → đứng. Mỗi hàng 2 góc: nghiêng + 3/4.
const fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), ma = process.argv[3] || 'THANH_NIEN_NAM';
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dongtac-')), N = 60 * 7;
  for (let k = 0; k < N; k++) {
    const url = await pg.evaluate(([ma, t]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#343846'; ctx.fillRect(0, 0, 1920, 1080);
      const R = [
        ['THANH_NIEN_NU', (s) => dnGiatMinh(t, 1.5, { s })],                        // giật mình lùi lại
        ['BE_GAI', (s) => t < 1 ? {} : dnRun(t)],                                   // run sợ ôm người
        ['THANH_NIEN_NAM', (s) => dnNgaLui(t, 1.5, { s })],                          // ngã ngồi, chống tay lết lùi
        ['ONG_GIA', (s) => { const n = dnNhat(t, 1.5); if (n.coVat) n.vat = VAT.den; return n; }],   // cúi nhặt cây đèn
      ];
      R.forEach(([ma2, f], r) => [['nghieng', 0], ['3q', 1]].forEach(([g, c]) => { const x = 300 + (r % 2) * 960 + c * 440, y = 470 + Math.floor(r / 2) * 400, s = 0.9, d = f(s);   // 2 hàng × 4 cột, chừa đáy cho thanh điều khiển video
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x - 200, y + 1); ctx.lineTo(x + 200, y + 1); ctx.stroke();
        nguoi(t, x + (d.dx || 0), y, s, vai(ma2, Object.assign({ goc: g, bong: 'trai' }, d))); }));
      ctx.fillStyle = '#9aa'; ctx.font = '700 24px BeVietnam'; ctx.fillText(t.toFixed(2) + ' s', 20, 36);
      return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [ma, k / 60]);
    fs.writeFileSync(path.join(tmp, String(k).padStart(4, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(ra, 'soi-khac.mp4')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('✓ soi-khac.mp4'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
