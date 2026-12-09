// Soi cử động + che khuất: mỗi cảnh chụp 4 thời điểm (10 %, 40 %, 70 %, 95 %) theo đúng mốc giọng → <chương>/soi-canh.jpg (mỗi hàng 1 cảnh)
//   node cong-cu/soi_canh.js <thư mục chương> [cảnh đầu] [cảnh cuối]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
(async () => { const CH = path.resolve(process.argv[2]), duAn = path.dirname(CH), moc = JSON.parse(fs.readFileSync(path.join(CH, 'giong', 'moc.json'), 'utf8'));
  const dGiong = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(CH, 'giong', 'giong.mp3')]).toString();
  const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : dGiong));
  const a = +(process.argv[3] || 1) - 1, b = +(process.argv[4] || moc.length) - 1;
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  for (const f of [path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(duAn, 'bo-canh.js'), path.join(CH, 'canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const tam = path.join(CH, '_soi'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam); let n = 0;
  for (let i = a; i <= b; i++) for (const f of [0.1, 0.4, 0.7, 0.95]) { const m = moc[i], d = kt[i] - bd[i], t = d * f;
    const p = { text: `${i + 1} · ${Math.round(f * 100)}% · ${m.text}`, ai: '', thoai: false };
    const b64 = await pg.evaluate(([i, t, u, mm, p]) => { const c = window.CANH[i]; if (c) c._m = mm; return window.veKhung(i, t, u, p); }, [i, t, f, { loiTu: m.bat_dau - bd[i], dai: d, lang: m.lang_truoc || 0 }, p]);
    fs.writeFileSync(path.join(tam, `s${String(++n).padStart(3, '0')}.jpg`), Buffer.from(b64.split(',')[1], 'base64')); }
  await br.close(); if (loi.length) console.log('LỖI:', [...new Set(loi)].join(' | '));
  const ra = path.join(CH, 'soi-canh.jpg'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tam, 's%03d.jpg'), '-vf', `scale=480:-2,tile=4x${b - a + 1}:padding=6`, '-frames:v', '1', ra]); if (!process.env.GIU) fs.rmSync(tam, { recursive: true, force: true });
  console.log('→', ra); })();
