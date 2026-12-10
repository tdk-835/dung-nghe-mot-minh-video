// SOI 1 TƯ THẾ: 8 góc lớn để kiểm từng chi tiết — node cong-cu/thu_dang.js <kênh> <dang> [MA,MA2] → kenh/bang-nhan-vat/soi-<dang>.png
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), dang = 'quyLay', mas = (process.argv[3] || 'THANH_NIEN_NU,NHA_SU').split(',');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const f = path.join(kenh, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const url = await pg.evaluate(([dang, mas]) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
    const G = [[0, 'chính diện'], [0.4, '20°'], [0.66, '3/4'], [1.1, '60°'], [Math.PI / 2, 'nghiêng'], [2.2, '3/4 sau'], [Math.PI, 'quay lưng'], ['tren', 'máy trên']];
    ctx.font = '700 30px Oswald'; ctx.fillStyle = '#eee'; ctx.fillText('LẠY — trên: chuỗi động tác nhìn nghiêng (lay 0 → 1) · dưới: lúc trán chạm đất ở 8 góc', 30, 44); ctx.font = '700 17px BeVietnam'; ctx.textAlign = 'center';
    const ma = mas[0], Ks = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
    Ks.forEach((k, i) => { const x = 125 + i * 238, y = 520; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 112, y - 430, 224, 450); ctx.fillStyle = '#9aa'; ctx.fillText('lay ' + k, x, y - 408);
      nguoi(0.7, x - 30, y, 1.1, vai(ma, { dang, lay: k, goc: 'nghieng', bong: 'trai' })); });
    [mas[1] || ma].forEach((ma, r0) => G.forEach(([g, tg], i) => { const r = 1; const x = 125 + i * 238, y = 520 + r * 500; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 112, y - 430, 224, 450);
      ctx.fillStyle = '#9aa'; ctx.fillText(tg, x, y - 438 + 30);
      nguoi(0.7, x - (g === Math.PI / 2 ? 30 : 0), y, 1.1, vai(ma, { dang, lay: 1, goc: g === 'tren' ? '3q' : g, may: g === 'tren' ? 'tren' : 'ngang', bong: 'trai', phase: 1.1, tay: undefined })); }));
    return document.getElementById('c').toDataURL('image/png'); }, [dang, mas]);
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, 'soi-lay-dong.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log('✓ soi-' + dang + '.png'); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
