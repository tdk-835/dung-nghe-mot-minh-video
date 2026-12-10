// SOI 1 TƯ THẾ: 8 góc lớn để kiểm từng chi tiết — node cong-cu/thu_dang.js <kênh> <dang> [MA,MA2] → kenh/bang-nhan-vat/soi-<dang>.png
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), dang = process.argv[3] || 'quy', mas = (process.argv[4] || 'THANH_NIEN_NU,ONG_GIA').split(',');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const url = await pg.evaluate(([dang, mas]) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
    const G = [[0, 'chính diện'], [0.4, '20°'], [0.66, '3/4'], [1.1, '60°'], [Math.PI / 2, 'nghiêng'], [2.2, '3/4 sau'], [Math.PI, 'quay lưng'], ['tren', 'máy trên']];
    ctx.font = '700 30px Oswald'; ctx.fillStyle = '#eee'; ctx.fillText('SOI tư thế: ' + dang, 30, 44); ctx.font = '700 17px BeVietnam'; ctx.textAlign = 'center';
    mas.forEach((ma, r) => G.forEach(([g, tg], i) => { const x = 125 + i * 238, y = 520 + r * 500; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 112, y - 430, 224, 450);
      ctx.fillStyle = '#9aa'; ctx.fillText(tg, x, y - 438 + 30);
      nguoi(0.7, x, y, 1.1, vai(ma, { dang, goc: g === 'tren' ? '3q' : g, may: g === 'tren' ? 'tren' : 'ngang', bong: 'trai', phase: 1.1, tay: undefined })); }));
    return document.getElementById('c').toDataURL('image/png'); }, [dang, mas]);
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, 'soi-' + dang + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log('✓ soi-' + dang + '.png'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
