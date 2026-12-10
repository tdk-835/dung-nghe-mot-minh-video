// SOI 1 GÓC, ĐỦ 14 TƯ THẾ, PHÓNG TO: node cong-cu/soi_goc.js <kênh> [MA] [goc=thang] → kenh/bang-nhan-vat/soi-goc-<goc>-<MA>.png
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), ma = process.argv[3] || 'THANH_NIEN_NU', gocA = process.argv[4] || 'thang', f = path.join(kenh, 'kenh', 'nhan-vat.js');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const url = await pg.evaluate(([ma, gocA]) => {
    const gc = isNaN(+gocA) ? gocA : +gocA;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
    const dang = [['dung', 'đứng'], ['di', 'đi'], ['chay', 'chạy'], ['vaiDung', 'vái'], ['ngoiGhe', 'ngồi ghế'], ['ngoiBet', 'ngồi bệt'], ['ngoiXom', 'ngồi co'], ['quy', 'quỳ ngồi gót'], ['quyKhan', 'quỳ khấn'], ['quyLay', 'lạy'], ['quyThang', 'quỳ thẳng'], ['quyMotGoi', 'quỳ 1 gối'], ['ngoiThien', 'ngồi thiền'], ['nam', 'nằm ngửa']];
    ctx.font = '700 30px Oswald'; ctx.fillStyle = '#eee'; ctx.fillText('SOI góc ' + gocA + ' — ' + ma, 30, 44); ctx.font = '700 17px BeVietnam'; ctx.textAlign = 'center';
    dang.forEach(([d, td], i) => { const x = 140 + (i % 7) * 274, y = 525 + Math.floor(i / 7) * 500; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 130, y - 430, 260, 450);
      ctx.fillStyle = '#9aa'; ctx.fillText(td, x, y - 405);
      if (d === 'ngoiGhe') gheGo(x, y, 1.0, gc, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h);
      nguoi(0.7, x + (d === 'nam' ? -10 : d === 'quyLay' ? -35 : d === 'ngoiBet' ? -25 : 0), y, d === 'nam' ? 0.7 : 1.0, vai(ma, Object.assign({ dang: d, goc: gc, bong: 'trai', phase: 1.1 }, ['dung', 'di'].includes(d) ? {} : { tay: undefined }))); if (d === 'ngoiGhe') gheGo(x, y, 1.0, gc, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h, 'truoc'); });
    return document.getElementById('c').toDataURL('image/png'); }, [ma, gocA]);
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true }); const ten = 'soi-goc-' + gocA + '-' + ma + '.png';
  fs.writeFileSync(path.join(ra, ten), Buffer.from(url.split(',')[1], 'base64')); console.log('✓ ' + ten); await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
