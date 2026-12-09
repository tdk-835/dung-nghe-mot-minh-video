// BẢNG TƯ THẾ × GÓC cho 1 vai: node cong-cu/bang_tu_the.js <thư mục kênh> [MA]  → kenh/bang-nhan-vat/tu-the-<MA>.png
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), ma = process.argv[3] || 'THANH_NIEN_NU', f = path.join(kenh, 'kenh', 'nhan-vat.js');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const url = await pg.evaluate((ma) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#2b2e38'); g.addColorStop(1, '#15161c'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    const dang = [['dung', 'đứng'], ['di', 'đi'], ['chay', 'chạy'], ['vaiDung', 'vái'], ['ngoiGhe', 'ngồi ghế'], ['ngoiBet', 'ngồi bệt'], ['ngoiXom', 'ngồi co'], ['quy', 'quỳ ngồi gót'], ['quyKhan', 'quỳ khấn'], ['quyLay', 'lạy'], ['quyThang', 'quỳ thẳng'], ['quyMotGoi', 'quỳ 1 gối'], ['ngoiThien', 'ngồi thiền'], ['nam', 'nằm ngửa']];
    const goc = [['thang', 'chính diện'], ['3q', '3/4'], ['nghieng', 'nghiêng'], ['lung', 'quay lưng']];
    ctx.fillStyle = '#e8e6df'; ctx.font = '700 34px Oswald'; ctx.fillText(ma + ' — tư thế × góc', 40, 50);
    ctx.font = '700 13px BeVietnam'; ctx.textAlign = 'center';
    goc.forEach(([gc, tg], r) => { ctx.fillStyle = '#9aa0aa'; ctx.save(); ctx.translate(26, 200 + r * 246); ctx.rotate(-Math.PI / 2); ctx.fillText(tg, 0, 0); ctx.restore(); });
    dang.forEach(([d, td], cIdx) => { const x = 112 + cIdx * 131; ctx.fillStyle = '#c9ccd3'; ctx.fillText(td, x, 88);
      goc.forEach(([gc], r) => { const y = 318 + r * 246; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - 63, y - 200, 126, 222);
        if (d === 'ngoiGhe') gheGo(x, y - 18, 0.48, gc, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h);
        nguoi(0.7, x + (d === 'nam' ? -8 : 0), y - 18, d === 'nam' || d === 'namCo' ? 0.36 : 0.48, vai(ma, Object.assign({ dang: d, goc: gc, bong: 'trai', phase: 1.1 }, ['dung', 'di'].includes(d) ? {} : { tay: undefined }))); if (d === 'ngoiGhe') gheGo(x, y - 18, 0.48, gc, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h, 'truoc'); }); });
    return document.getElementById('c').toDataURL('image/png'); }, ma);
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, 'tu-the-' + ma + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log('✓ ' + path.join(ra, 'tu-the-' + ma + '.png')); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
