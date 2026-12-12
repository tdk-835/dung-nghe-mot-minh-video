// ANIMATIC — bản thô một chương: mỗi cảnh vài khung tĩnh + giọng thật, cỡ nhỏ (960×540), dựng trong vài phút thay vì cả giờ.
//   node cong-cu/animatic.js <thư mục chương> [--khung=3]
// Dùng TRƯỚC khi vẽ kỹ / dựng thật (luat/SOAT.md tầng 0): anh xem nhịp, bố cục, diễn xuất, thời lượng từng cảnh — sửa ở đây gần như miễn phí.
// Mỗi cảnh lấy --khung lúc đều nhau (mặc định 3: 15 % · 50 % · 85 %), giữ mỗi khung 1/3 thời lượng cảnh; góc trên ghi « cảnh N · Xs ».
// Ra: <chương>/animatic-NN.mp4 (tên bắt đầu bằng « animatic » nên cổng gửi cho qua — đây là bản thô, không phải video thành phẩm)
//     <chương>/animatic-NN.txt (bảng thời lượng từng cảnh, câu lời đầu cảnh — để anh ghi nhận xét theo số cảnh).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
(async () => {
  const CH = path.resolve(process.argv.filter(x => !x.startsWith('--'))[2] || ''); if (!fs.existsSync(path.join(CH, 'canh.js'))) { console.log('cách dùng: node cong-cu/animatic.js <thư mục chương>'); process.exit(2); }
  const NK = Math.max(1, +((process.argv.find(x => x.startsWith('--khung=')) || '--khung=3').split('=')[1]));
  const duAn = path.dirname(CH), so = path.basename(CH).slice(-2), mp3 = path.join(CH, 'giong', 'giong.mp3');
  const moc = JSON.parse(fs.readFileSync(path.join(CH, 'giong', 'moc.json'), 'utf8'));
  const dGiong = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString();
  const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : dGiong));
  const luc = NK === 1 ? [0.5] : Array.from({ length: NK }, (_, j) => 0.15 + 0.7 * j / (NK - 1));
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'animatic-')), ds = [], loiVe = [];
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loiJs = [];
  pg.on('pageerror', e => loiJs.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  for (const f of [path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(duAn, 'bo-canh.js'), path.join(CH, 'canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  for (let i = 0; i < moc.length; i++) { const d = kt[i] - bd[i];
    for (const u of luc) {
      const r = await pg.evaluate(([i, t, u, mm, nhan, tg]) => { window.DN_TG = tg; window.DN_THOAI = null; const c = window.CANH[i]; if (c) c._m = mm;
        let e = null; try { window.veKhung(i, t, u, { text: '' }); } catch (x) { e = x.message; if (window.DN_GO) e += ' @ ' + x.stack; }
        const o = document.createElement('canvas'); o.width = 960; o.height = 540; const g = o.getContext('2d');
        if (e) { g.fillStyle = '#300'; g.fillRect(0, 0, 960, 540); g.fillStyle = '#f88'; g.font = '700 26px sans-serif'; g.fillText('LỖI VẼ: ' + e.slice(0, 60), 20, 280); } else g.drawImage(document.getElementById('c'), 0, 0, 960, 540);
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 260, 34); g.fillStyle = '#ffd76a'; g.font = '700 22px sans-serif'; g.fillText(nhan, 10, 25);
        return { e, img: o.toDataURL('image/jpeg', 0.82) }; }, [i, d * u, u, { loiTu: moc[i].bat_dau - bd[i], dai: d, lang: moc[i].lang_truoc || 0 }, `cảnh ${i + 1} · ${d.toFixed(1)}s`, bd[i] + d * u]);
      if (r.e) { console.log(`cảnh ${i + 1} @${u}: LỖI VẼ ${r.e} (giữ khung đỏ cho khớp giọng)`); loiVe.push(i + 1); }
      const f = path.join(tam, `${String(ds.length).padStart(5, '0')}.jpg`); fs.writeFileSync(f, Buffer.from(r.img.split(',')[1], 'base64')); ds.push([f, d / luc.length]); } }
  await br.close();
  if (!ds.length) { console.log('không vẽ được khung nào'); process.exit(1); }
  const lst = path.join(tam, 'ds.txt'); fs.writeFileSync(lst, ds.map(([f, t]) => `file '${f.replace(/\\/g, '/')}'\nduration ${t.toFixed(3)}\n`).join('') + `file '${ds[ds.length - 1][0].replace(/\\/g, '/')}'\n`);
  const ra = path.join(CH, `animatic-${so}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', mp3, '-vf', 'fps=15,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-c:a', 'aac', '-b:a', '96k', '-shortest', ra]);
  fs.rmSync(tam, { recursive: true, force: true });
  const bang = moc.map((m, i) => `${String(i + 1).padStart(3)} · ${(kt[i] - bd[i]).toFixed(1).padStart(5)}s · ${String(m.text || '').replace(/\s+/g, ' ').slice(0, 90)}`);
  const daiNhat = moc.map((m, i) => [kt[i] - bd[i], i + 1]).sort((a, b) => b[0] - a[0]).slice(0, 5);
  fs.writeFileSync(path.join(CH, `animatic-${so}.txt`), `Animatic chương ${so} · ${moc.length} cảnh · ${dGiong.toFixed(1)}s · ${luc.length} khung/cảnh\n`
    + `Cảnh dài nhất: ${daiNhat.map(([t, n]) => `c${n} ${t.toFixed(1)}s`).join(' · ')}\n`
    + (loiVe.length ? `LỖI VẼ ở cảnh: ${[...new Set(loiVe)].join(', ')}\n` : '') + (loiJs.length ? `LỖI JS: ${[...new Set(loiJs)].slice(0, 5).join(' | ')}\n` : '')
    + `Nhận xét của anh ghi theo số cảnh vào animatic-${so}-anh.txt (vd « c4 lê thê, cắt còn 3s »).\n\n` + bang.join('\n') + '\n');
  console.log(`xong: ${ra} (${ds.length} khung, ${dGiong.toFixed(1)}s) + animatic-${so}.txt`);
})().catch(e => { console.error(e); process.exit(1); });
