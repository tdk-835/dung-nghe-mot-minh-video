const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
// SOI Ô: vẽ tối đa 8 ô (vai × dáng × góc) vào 1 ảnh để soi kỹ.
// node cong-cu/soi_o.js <ảnh ra.png> '[["BA_GIA","chay","3q"],["NHA_SU","ngoiGhe","lung",{"mat":"so"}]]'
// góc: thang | 3q | nghieng | lung | số radian. Phần tử thứ 4 (tuỳ chọn) = tuỳ chọn đè lên vai.
const GOC = path.resolve(__dirname, '..'), out = process.argv[2];
const { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  const url = await pg.evaluate((ARG) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#23252d'; ctx.fillRect(0, 0, 1920, 1080);
    const CELLS = JSON.parse(ARG);
    ctx.font = '700 15px BeVietnam'; ctx.fillStyle = '#9aa'; ctx.textAlign = 'center';
    CELLS.forEach(([ma, dang, g, ex], i) => { if (ex) for (const k of ['vat', 'vatTrai']) if (typeof ex[k] === 'string') ex[k] = VAT[ex[k]];   // vat: tên trong VAT ("nhang", "dienThoai"…)
      const j = i % 4, r = Math.floor(i / 4), cx = 10 + j * 475, cy = 40 + r * 515;
      ctx.fillStyle = '#9aa'; ctx.fillText(ma + ' · ' + dang + ' · ' + (typeof g === 'number' ? (g * 180 / Math.PI).toFixed(0) + '°' : g) + (ex ? ' ' + JSON.stringify(ex) : ''), cx + 230, cy - 8);
      ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, 460, 500); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(cx, cy, 460, 500);
      if (dang === 'ngoiGhe') gheGo(cx + 230, cy + 488, 1.3, g, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h);
      const nm = dang === 'nam'; nguoi(0.7, cx + 230 + (nm ? -22 : 0), cy + 488, nm ? 1.0 : 1.3, vai(ma, Object.assign({ goc: g, dang, bong: 'trai', phase: 1.1 }, ['dung', 'di'].includes(dang) ? {} : { tay: undefined }, ex || {}))); if (dang === 'ngoiGhe') gheGo(cx + 230, cy + 488, 1.3, g, undefined, (NV2_TUOI[vai(ma).tuoi] || NV2_TUOI.tre).h, 'truoc'); ctx.restore(); });
    return document.getElementById('c').toDataURL('image/png'); }, process.argv[3]);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await br.close(); if (loi.length) { console.error(loi.join('\n')); process.exit(1); } console.log('ok');
})();
