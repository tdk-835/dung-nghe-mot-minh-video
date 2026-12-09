// Vẽ thử nhanh 1 khung từ đoạn mã: node cong-cu/ve_thu.js <dự án> <tệp .js chứa thân hàm (t)> <ra.jpg> [t]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
(async () => { const [duAn, ma, ra, tt] = process.argv.slice(2);
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  for (const f of [path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(duAn, 'bo-canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  await pg.addScriptTag({ content: 'window.CANH=[{ve(t,u){' + fs.readFileSync(ma, 'utf8') + '}}];' });
  const b64 = await pg.evaluate(([t]) => window.veKhung(0, t, 0.5, null), [+(tt || 1)]);
  if (loi.length) console.log('LỖI', loi.join(' | ')); fs.writeFileSync(ra, Buffer.from(b64.split(',')[1], 'base64')); await br.close(); })();
