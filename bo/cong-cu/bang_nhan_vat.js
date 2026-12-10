// BẢNG DÀN DIỄN VIÊN 2D: mọi vai (DAN_GOC + kenh/nhan-vat.js) → <kênh>/kenh/bang-nhan-vat/
//   node cong-cu/bang_nhan_vat.js <thư mục kênh>            → dan-dien-vien.png (cả dàn) + <MÃ>.png (4 góc + 8 biểu cảm mỗi vai)
//   node cong-cu/bang_nhan_vat.js <thư mục kênh> MA          → chỉ vai đó
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), chi = process.argv[3], f = path.join(kenh, 'kenh', 'nhan-vat.js');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message));
  await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true });
  const luu = async (ten, fn, arg) => { const url = await pg.evaluate(fn, arg); fs.writeFileSync(path.join(ra, ten), Buffer.from(url.split(',')[1], 'base64')); console.log('✓ ' + path.join(ra, ten)); };
  const nen = `ctx.setTransform(1,0,0,1,0,0); const g = ctx.createLinearGradient(0,0,0,1080); g.addColorStop(0,'#2b2e38'); g.addColorStop(1,'#15161c'); ctx.fillStyle=g; ctx.fillRect(0,0,1920,1080);`;
  if (!chi) await luu('dan-dien-vien.png', (nen) => { eval(nen);
    const ds = Object.entries(dsVai()), hang = 2, cot = Math.ceil(ds.length / hang);
    ds.forEach(([ma, v], i) => { const r = Math.floor(i / cot), c = i % cot, x = 80 + c * (1760 / (cot - 1 || 1)), y = 470 + r * 520;
      nguoi(1, x, y, 1.25, vai(ma, { goc: '3q', bong: 'trai' }));
      ctx.fillStyle = '#d8d9de'; ctx.font = '700 15px BeVietnam'; ctx.textAlign = 'center'; ctx.fillText(ma, x, y + 34); ctx.fillStyle = '#8f949e'; ctx.font = '700 13px BeVietnam'; ctx.fillText(v.ten || '', x, y + 54); });
    dnHat(1, 0.04); return document.getElementById('c').toDataURL('image/png'); }, nen);
  const ma = await pg.evaluate(() => Object.keys(dsVai()));
  for (const m of ma.filter(x => !chi || x === chi)) await luu(m + '.png', ([m, nen]) => { eval(nen);
    ctx.fillStyle = '#e8e6df'; ctx.font = '700 44px Oswald'; ctx.textAlign = 'left'; ctx.fillText(m + '  ·  ' + (dsVai()[m].ten || ''), 60, 76);
    [['nghieng', 'NGHIÊNG'], ['3q', '3/4'], ['thang', 'CHÍNH DIỆN'], ['lung', 'QUAY LƯNG']].forEach(([g, ten], i) => { const x = 170 + i * 250;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - 115, 120, 230, 760); nguoi(1, x, 840, 2.15, vai(m, Object.assign({ goc: g, bong: 'trai' }, g === 'nghieng' || g === 'lung' ? { tay: 'buong' } : {})));
      ctx.fillStyle = '#c9ccd3'; ctx.font = '700 22px BeVietnam'; ctx.textAlign = 'center'; ctx.fillText(ten, x, 920); });
    [['binh', 'bình thường'], ['so', 'sợ'], ['kinhHai', 'kinh hãi'], ['nghi', 'nghi ngờ'], ['buon', 'buồn'], ['gian', 'giận'], ['cuoi', 'cười'], ['nham', 'nhắm mắt']].forEach(([b, ten], i) => {
      const x = 1150 + (i % 4) * 190, y = 300 + Math.floor(i / 4) * 360; ctx.save(); ctx.beginPath(); ctx.rect(x - 88, y - 170, 176, 290); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(); ctx.clip();
      const v = vai(m, { goc: '3q', mat: b, bong: 'trai', tay: 'buong' }), T = NV2_TUOI[v.tuoi || 'tre'], s = 4.4 / T.dau; nguoi(1, x, y - 60 + 290 * s * T.h, s, v); ctx.restore();
      ctx.fillStyle = '#c9ccd3'; ctx.font = '700 20px BeVietnam'; ctx.textAlign = 'center'; ctx.fillText(ten, x, y + 150); });
    dnHat(1, 0.04); return document.getElementById('c').toDataURL('image/png'); }, [m, nen]);
  await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
