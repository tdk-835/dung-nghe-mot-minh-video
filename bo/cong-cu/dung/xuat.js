// Dựng theo CHƯƠNG. Dự án = ket-qua/<tên>/ (bo-canh.js dùng chung · chuong-01/ … · tieng.json · thumb.js).
//   node cong-cu/dung/xuat.js --xem   <thư mục chương>   → <chương>/to-xem.jpg (khung cuối mỗi cảnh)
//   node cong-cu/dung/xuat.js --chuong <thư mục chương>   → <chương>/hinh.mp4 (hình 1920×1080 30 khung/giây, chưa có tiếng)
//        (mặc định dựng bằng Remotion: cong-cu/remotion/dung.mjs — vẽ bằng card, nhiều luồng, nén NVENC · DN_MAY=cu = cách cũ, DN_NVENC=0 = nén bằng CPU)
//   node cong-cu/dung/xuat.js --ghep  <thư mục dự án>     → <dự án>/video.mp4 (nối các chương + giọng + nhạc liền + tiếng đêm + tiếng động, −14 LUFS)
//   node cong-cu/dung/xuat.js --ghep  <thư mục dự án> --chi NN → chuong-NN/xem-chuong-NN.mp4 (một chương, trộn y như bản ghép — bản gửi anh duyệt chương)
//   node cong-cu/dung/xuat.js --thumb <thư mục dự án>     → <dự án>/thumb-1.jpg, thumb-2.jpg (1280×720) + thumb-dien-thoai.jpg
// Cảnh i của chương bắt đầu ở đầu câu i (trừ khoảng [lặng] trước câu đó) và chạy tới đầu cảnh sau.
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..', '..');
const { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const A = process.argv.slice(2), CHE = ['--xem', '--chuong', '--ghep', '--thumb'].find(x => A.includes(x)), DIR = CHE ? path.resolve(A[A.indexOf(CHE) + 1] || '') : null, FPS = Number(process.env.DN_FPS || 30);   // DN_FPS=60: chuyển động mượt gấp đôi (dựng lâu gấp đôi)
if (!CHE || !DIR || !fs.existsSync(DIR)) { console.error('dùng: --xem|--chuong <thư mục chương>  ·  --ghep|--thumb <thư mục dự án>'); process.exit(2); }
if (CHE === '--chuong') {   // CỔNG DỰNG (anh chốt 2026-12-12): chỉ dựng chương có soat_loi.js sạch, chạy đủ mọi cảnh, MỚI HƠN mọi tệp vẽ (luat/BANG-MAU.md mục 7)
  const BO = path.resolve(__dirname, '..', '..'), duAn = path.dirname(DIR), sl = path.join(DIR, 'soat-loi.txt'), cam = (ly) => { console.error(`KHÔNG DỰNG ${path.basename(DIR)}: ${ly}\n  → chạy: node cong-cu/soat_loi.js "${DIR}" rồi sửa hết lỗi máy bắt`); process.exit(3); };
  if (!fs.existsSync(sl)) cam('chưa chạy soat_loi.js');
  const bc = fs.readFileSync(sl, 'utf8').split(/\r?\n/), soCanh = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'giong', 'moc.json'), 'utf8')).length; } catch (e) { return 0; } })();
  if (!/^Máy không bắt lỗi nào/.test(bc[1] || '')) cam('soat_loi.js còn lỗi (xem soat-loi.txt)');
  const m = (bc[0] || '').match(/cảnh (\d+)-(\d+)/); if (!m || +m[1] !== 1 || (soCanh && +m[2] !== soCanh)) cam(`soat_loi.js chưa soát đủ mọi cảnh (${m ? m[1] + '-' + m[2] : '?'} / ${soCanh})`);
  const tSoat = fs.statSync(sl).mtimeMs, moiHon = [path.join(DIR, 'canh.js'), path.join(duAn, 'bo-canh.js'), path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(BO, 'cong-cu', 'soat_loi.js'), path.join(BO, 'luat', 'BANG-MAU.json'), path.join(BO, 'cong-cu', 'dung', 'khung.html'),
    ...fs.readdirSync(path.join(BO, 'do-nghe')).filter(f => f.endsWith('.js')).map(f => path.join(BO, 'do-nghe', f))].filter(f => fs.existsSync(f) && fs.statSync(f).mtimeMs > tSoat);
  if (moiHon.length) cam('có tệp vẽ / luật sửa SAU lần soát cuối: ' + moiHon.map(f => path.relative(BO, f).replace(/\\/g, '/')).join(', '));

  if (process.env.DN_CHI_KIEM) { console.log(`QUA CỔNG DỰNG ${path.basename(DIR)}`); process.exit(0); }   // chỉ kiểm cổng, không dựng
}
function tim(ten) {
  try { const p = JSON.parse(fs.readFileSync(path.join(GOC, 'cau-hinh', 'may.json'), 'utf8').replace(/^﻿/, ''))[ten]; if (p && fs.existsSync(p)) return p; } catch (e) { }
  const l = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', ten + '.exe'); return fs.existsSync(l) ? l : ten;
}
const FF = tim('ffmpeg'), FP = tim('ffprobe'), ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a]);
const dai = (f) => +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
const docJ = (f, md) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return md; } };
const chuongCua = (du) => fs.readdirSync(du).filter(d => /^chuong-\d+$/.test(d)).sort().map(d => path.join(du, d));
const mocCua = (ch) => { const moc = docJ(path.join(ch, 'giong', 'moc.json'), null), g = path.join(ch, 'giong', 'giong.mp3'); if (!moc || !fs.existsSync(g)) throw new Error(`${path.basename(ch)} chưa có giọng — chạy cong-cu/doc_giong.py ${path.basename(ch)}`);
  const d = dai(g), bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : d)); return { moc, d, bd, kt, g }; };

async function mo(duAn, canh) {   // mở trang khung, nạp bộ cảnh dùng chung + tệp cảnh của chương / thumbnail
  const br = await chromium.launch(process.env.DN_GPU === '0' ? {} : { args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }),   // vẽ bằng card đồ hoạ (DN_GPU=0 để tắt)
    pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'khung.html')).href); await pg.waitForFunction(() => window.san, null, { timeout: 30000 });
  let nvKenh = null; for (let d = path.resolve(duAn), k = 0; k < 6; k++, d = path.dirname(d)) { const f = path.join(d, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) { nvKenh = f; break; } }   // bảng nhân vật cấp kênh (dùng lại mọi tập)
  for (const f of [nvKenh, path.join(duAn, 'bo-canh.js'), canh]) if (f && fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') + `\n//# sourceURL=${path.basename(f)}` });
  if (loi.length) throw new Error('tệp cảnh lỗi: ' + loi.join(' | '));
  return { br, pg, loi };
}
const ghi = (b64, f) => fs.writeFileSync(f, Buffer.from(b64.split(',')[1], 'base64'));

(async () => {
  if (CHE === '--chuong' && process.env.DN_MAY !== 'cu' && fs.existsSync(path.join(GOC, 'cong-cu', 'remotion', 'node_modules', '@remotion', 'renderer'))) {   // máy dựng mặc định: Remotion + card đồ hoạ (DN_MAY=cu để dùng cách cũ)
    const r = spawnSync(process.execPath, [path.join(GOC, 'cong-cu', 'remotion', 'dung.mjs'), DIR], { stdio: 'inherit', cwd: GOC }); process.exit(r.status ?? 1);
  }
  if (CHE === '--thumb') {
    const { br, pg, loi } = await mo(DIR, path.join(DIR, 'thumb.js'));
    const n = await pg.evaluate(() => (window.THUMB || []).length); if (!n) throw new Error('thumb.js chưa khai window.THUMB');
    const ra = [];
    for (let k = 0; k < n; k++) { const t = path.join(DIR, `_t${k}.jpg`), f = path.join(DIR, `thumb-${k + 1}.jpg`); ghi(await pg.evaluate(k => window.veThumb(k), k), t); ff(['-i', t, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', f]); fs.rmSync(t); ra.push(f); }
    await br.close(); if (loi.length) throw new Error(loi.join(' | '));
    const vao = []; ra.forEach(f => vao.push('-i', f)); const nho = ra.map((f, k) => `[${k}]scale=168:95:flags=lanczos,pad=180:107:6:6:color=#111111[t${k}]`).join(';'), dt = path.join(DIR, 'thumb-dien-thoai.jpg');
    ff(ra.length > 1 ? [...vao, '-filter_complex', `${nho};${ra.map((f, k) => `[t${k}]`).join('')}hstack=inputs=${ra.length}`, dt] : [...vao, '-filter_complex', nho, '-map', '[t0]', dt]);
    console.log(`→ ${ra.map(f => path.basename(f)).join(' · ')} · thumb-dien-thoai.jpg (cỡ điện thoại)`); return;
  }
  if (CHE === '--xem' || CHE === '--chuong') {
    const duAn = path.dirname(DIR), M = mocCua(DIR), { br, pg, loi } = await mo(duAn, path.join(DIR, 'canh.js'));
    { const raw = execFileSync(FF, ['-v', 'error', '-i', M.g, '-ac', '1', '-ar', '6000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), n = raw.length >> 1, am = [];   // độ to giọng theo khung → nhép môi
      for (let f = 0; f * 200 < n; f++) { let s2 = 0, c = 0; for (let q = f * 200; q < Math.min(n, f * 200 + 200); q++) { const v = raw.readInt16LE(q * 2) / 32768; s2 += v * v; c++; } am.push(Math.min(1, Math.sqrt(s2 / Math.max(1, c)) * 9)); }
      const mx = Math.max(0.05, ...am); await pg.evaluate((a) => { window.DN_AM = a; }, am.map(v => Math.min(1, Math.max(0, (v / mx - 0.1) / 0.55)) ** 0.75)); }
    const so = await pg.evaluate(() => (window.CANH || []).length); if (so !== M.moc.length) console.log(`⚠ canh.js có ${so} cảnh, giọng có ${M.moc.length} câu — cảnh thiếu sẽ đen`);
    const khung = (i, t, u) => { const m = M.moc[i], p = t >= m.bat_dau - M.bd[i] - 0.1 ? { text: m.text, ai: m.ai === 'người kể' ? '' : (m.ten || m.ai), thoai: m.ai !== 'người kể' } : null;
      const th = m.ai !== 'người kể' && t >= m.bat_dau - M.bd[i] && t <= m.ket_thuc - M.bd[i] ? { ai: m.ai, dang: true, tu: t - (m.bat_dau - M.bd[i]), con: m.ket_thuc - M.bd[i] - t, so: i, text: m.text, dai: m.ket_thuc - m.bat_dau } : null;   // câu thoại đang phát → nhân vật đúng vai nhép miệng
      return pg.evaluate(([i, t, u, p, mm, tg, th]) => { window.DN_TG = tg; window.DN_THOAI = th; const c = (window.CANH || [])[i]; if (c) c._m = mm; return window.veKhung(i, t, u, p); }, [i, t, u, p, { loiTu: m.bat_dau - M.bd[i], dai: M.kt[i] - M.bd[i], lang: m.lang_truoc || 0 }, M.bd[i] + t, th]); };
    if (CHE === '--xem') {
      const tam = path.join(DIR, '_xem'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam);
      const toi = [];
      for (let i = 0; i < M.moc.length; i++) { const f = path.join(tam, `x${String(i + 1).padStart(3, '0')}.jpg`); ghi(await khung(i, (M.kt[i] - M.bd[i]) * 0.96, 0.96), f); if (loi.length) throw new Error(loi.join(' | '));
        const sang = await pg.evaluate(() => { const g = document.getElementById('c').getContext('2d'), d = g.getImageData(0, 0, 1920, 860).data; let s = 0, n = 0; for (let k = 0; k < d.length; k += 4 * 97) { s += 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; n++; } return s / n; });
        if (sang < 25) toi.push(`${i + 1} (${sang.toFixed(0)})`); }
      if (toi.length) console.log(`· ô tối dưới 25/255 ở cảnh ${toi.join(', ')} (bảng màu cần vùng đen sâu, chỉ sửa khi người / vật chính chìm mất)`); else console.log('✓ không ô nào tối dưới 25/255');
      await br.close(); const n = M.moc.length, cot = n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5, hang = Math.ceil(n / cot);
      ff(['-i', path.join(tam, 'x%03d.jpg'), '-vf', `scale=${cot >= 5 ? 384 : 640}:-2,tile=${cot}x${hang}:padding=8`, '-frames:v', '1', path.join(DIR, 'to-xem.jpg')]); fs.rmSync(tam, { recursive: true, force: true });
      console.log(`→ ${path.basename(DIR)}/to-xem.jpg (khung cuối ${n} cảnh)`); return;
    }
    const FR = path.join(DIR, '_khung'); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR);
    const N = Math.ceil(M.d * FPS); let i = 0; const t0 = Date.now();
    for (let f = 0; f < N; f++) { const s = f / FPS; while (i + 1 < M.moc.length && s >= M.kt[i]) i++; const t = s - M.bd[i], u = Math.min(1, t / Math.max(0.1, M.kt[i] - M.bd[i]));
      ghi(await khung(i, t, u), path.join(FR, `f${String(f).padStart(5, '0')}.jpg`)); if (loi.length) throw new Error(loi.join(' | ')); if (f % 300 === 0) process.stdout.write(`  khung ${f}/${N}\r`); }
    await br.close();
    ff(['-framerate', String(FPS), '-i', path.join(FR, 'f%05d.jpg'), ...(process.env.DN_NVENC === '0' ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20'] : ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '21', '-b:v', '10M']), '-pix_fmt', 'yuv420p', '-t', M.d.toFixed(2), path.join(DIR, 'hinh.mp4')]);
    fs.rmSync(FR, { recursive: true, force: true }); console.log(`→ ${path.basename(DIR)}/hinh.mp4 · ${M.d.toFixed(1)} giây · ${M.moc.length} cảnh · vẽ ${((Date.now() - t0) / 1000).toFixed(0)} giây`); return;
  }
  // --ghep: nối chương + trộn tiếng cả bài
  const CHI = A.includes('--chi') ? String(A[A.indexOf('--chi') + 1] || '').slice(-2) : null;   // --chi NN: trộn tiếng một chương như bản ghép → chuong-NN/xem-chuong-NN.mp4 (bản gửi anh duyệt chương)
  const CH = chuongCua(DIR).filter(c => !CHI || path.basename(c).slice(-2) === CHI); if (!CH.length) throw new Error(CHI ? `không có chuong-${CHI}` : 'chưa có chuong-01 …');
  const MC = CH.map(mocCua);
  for (const c of CH) if (!fs.existsSync(path.join(c, 'hinh.mp4'))) throw new Error(`${path.basename(c)} chưa dựng hình — chạy --chuong ${path.basename(c)}`);
  // mốc chương lấy theo độ dài HÌNH (hinh.mp4), tiếng mỗi chương đệm / cắt cho bằng đúng hình → hết lệch tiếng–hình dồn dần (cũ: hụt ≈ 10 ms / chương vì đệm mp3)
  const HD = CH.map(c => dai(path.join(c, 'hinh.mp4'))), lech = []; let tong = 0; for (const d of HD) { lech.push(tong); tong += d; }
  MC.forEach((m, i) => { if (Math.abs(m.d - HD[i]) > 0.5) console.log(`⚠ ${path.basename(CH[i])}: giọng ${m.d.toFixed(2)} s, hình ${HD[i].toFixed(2)} s — giọng đổi sau khi dựng hình? dựng lại --chuong`); });
  const ds = path.join(DIR, `_ds${CHI ? '-' + CHI : ''}.txt`); fs.writeFileSync(ds, CH.map(c => `file '${path.join(c, 'hinh.mp4').replace(/\\/g, '/')}'`).join('\n'));
  const hinh = path.join(DIR, `_hinh${CHI ? '-' + CHI : ''}.mp4`); ff(['-f', 'concat', '-safe', '0', '-i', ds, '-c', 'copy', hinh]);
  const dg = path.join(DIR, `_giong${CHI ? '-' + CHI : ''}.txt`); fs.writeFileSync(dg, '');   // (giữ tên tệp tạm cũ để dọn)
  const giong = path.join(DIR, `_giong${CHI ? '-' + CHI : ''}.wav`);   // giữ stereo: tiếng ma lệch tai (xu_ly_giong)
  ff([...MC.flatMap(m => ['-i', m.g]), '-filter_complex', MC.map((m, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${HD[i].toFixed(3)},atrim=0:${HD[i].toFixed(3)},asetpts=N/SR/TB[g${i}]`).join(';') + ';' + MC.map((m, i) => `[g${i}]`).join('') + `concat=n=${MC.length}:v=0:a=1[a]`, '-map', '[a]', '-ar', '48000', giong]);
  const nhacTen = (docJ(path.join(DIR, 'nhac.json'), {}).bai) || 'ke', nhac = path.join(GOC, 'nhac', nhacTen === 'cang' ? 'cang.mp3' : 'ke.mp3'), nen = path.join(GOC, 'tai-nguyen', 'nen-dem.mp3');
  const soCh = (x) => { const n = x.chuong == null ? 1 : x.chuong | 0; return CH.findIndex(c => +(path.basename(c).match(/\d+/) || [-1])[0] === n); };
  const tieng = docJ(path.join(DIR, 'tieng.json'), []).filter(x => {   // tiếng gắn vào cảnh không có → BỎ + báo (cũ: dồn hết vào câu cuối chương)
    const c = soCh(x); if (c < 0) { if (!CHI) console.log(`⚠ bỏ tiếng ${x.ten}: không có chương ${x.chuong}`); return false; }
    if ((x.canh | 0) < 1 || (x.canh | 0) > MC[c].moc.length) { console.log(`⚠ bỏ tiếng ${x.ten}: ${path.basename(CH[c])} không có cảnh ${x.canh} (chỉ ${MC[c].moc.length}) — sửa tieng.json`); return false; }
    return true; });
  const luc = (x) => { const c = soCh(x), M = MC[c], k = (x.canh | 0) - 1; return lech[c] + M.bd[k] + (+x.giay || 0); };
  // ===== TRỘN B (anh duyệt 2026-12-12, luat/TIENG.md mục "Trộn"): 4 bus — giọng · nhạc · NỀN NƠI CHỐN · tiếng động — + cú hù không nén
  const hu = tieng.filter(x => x.hu).map(luc), D = tong.toFixed(2), FO = Math.max(0, tong - 3).toFixed(2), f2 = (v) => v.toFixed(2);
  // (2) IM THẬT trước cú hù: mọi lớp trừ giọng tắt dần 0,25 s → im 1,2 s → HÙ → im tiếp 1 s rồi trở lại dần 1,5 s
  const HU_TO = 1.5, DRONE = 0.6, RISER = 0.9;   // (K1) hù +3,5 dB so với trước (trần trộn 0,9 thay 0,6) · ù / xì dâng: chốt sau trộn thử chương 00 (xì nổi +2,3 dB trên dải giọng 1,2–7 kHz lúc dâng) — luat/TIENG.md
  const IM = 1.2, cong = hu.length ? hu.map(h => `if(lt(t,${f2(h)}),clip((${f2(h - IM)}-t)/0.25,0,1),clip((t-${f2(h + 1)})/1.5,0,1))`).join('*') : '1';
  // (K4) NỀN TẮT SỚM (luat/TIENG.md "Kinh dị"): gió/nước tắt dần từ 6 s, im hẳn 3 s trước cú hù — "cả xóm bỗng im" — trở lại 1 s sau hù trong 1,5 s
  const congNen = hu.length ? hu.map(h => `(if(lt(t,${f2(h)}),clip((${f2(h - 3)}-t)/3,0,1),clip((t-${f2(h + 1)})/1.5,0,1))*(1+0.4*clip((t-${f2(h - 9)})/6,0,1)*clip((${f2(h - 3)}-t)/3,0,1)))`).join('*') : '1';   // nen tho: dang x1,4 trong 9-3 s truoc hu roi tat som (luat/TIENG.md)
  const nhacVol = hu.length ? `${cong}*` + hu.map(h => `if(between(t,${f2(h)},${f2(h + 4)}),0.4,1)`).join('*') : '1';
  // (4) NHẠC THEO CẢNH (luat/TIENG.md): nền `ke`; từ 2 cảnh trước mỗi cú hù tới 4 s sau hù chuyển `cang` (hoà 2,5 s); 6 s trước hù nhạc dâng dần (×1,8) rồi cổng im cắt.
  //   nhac.json: {"theo_canh": false} = một bài cả truyện như cũ · "doan": [{"chuong":N,"canh_tu":a,"canh_den":b,"bai":"ke"|"cang"|"im"}] = chỉnh tay (đè lên tự động)
  const NJ = docJ(path.join(DIR, 'nhac.json'), {}), theoCanh = NJ.theo_canh !== false;
  const tuyet = (c, k) => lech[c] + MC[c].bd[Math.max(0, Math.min(MC[c].moc.length - 1, k))];
  const doan = { cang: [], im: [], ke: [] };
  if (theoCanh) for (const x of tieng.filter(x => x.hu)) { const c = soCh(x), k = (x.canh | 0) - 1; doan.cang.push([tuyet(c, k - 2), luc(x) + 4]); }
  for (const d of (NJ.doan || [])) { const c = CH.findIndex(cc => +(path.basename(cc).match(/\d+/) || [-1])[0] === d.chuong); if (c < 0) continue;
    const a = tuyet(c, (d.canh_tu | 0) - 1), b = (d.canh_den | 0) >= MC[c].moc.length ? lech[c] + HD[c] : tuyet(c, d.canh_den | 0); (doan[d.bai] || doan.ke).push([a, b]); }
  const bat = (ds, f) => ds.length ? `min(1,${ds.map(([a, b]) => `clip((t-${f2(a)})/${f},0,1)*clip((${f2(b)}-t)/${f},0,1)`).join('+')})` : '0';
  const selCang = theoCanh ? `max(0,${bat(doan.cang, 2.5)}-${bat(doan.ke, 2.5)})` : (nhacTen === 'cang' ? '1' : '0'), selIm = bat(doan.im, 1.5);
  // (K1) ĐOẠN DỒN NHỎ LẠI: 6 s trước hù nhạc LÙI dần còn 0,5 (lớp ù + tiếng dâng thay nhạc giữ căng) → im → hù to hơn hẳn (chênh to–nhỏ)
  const dang = hu.length ? hu.map(h => `if(lt(t,${f2(h)}),1-0.5*clip((t-${f2(h - 6.9)})/6,0,1),1)`).join('*') : '1';
  // (K2) LỚP GÂY BẤT AN (chỉ tiếng ồn có lọc, không cao độ): ù trầm suốt đoạn căng (cùng đoạn nhạc `cang`) + tiếng xì dâng 8 s trước mỗi hù, cổng im cắt
  const droneVol = `${bat(doan.cang, 3)}*${cong}`;
  const riserVol = hu.length ? '(' + hu.map(h => `if(between(t,${f2(h - 8)},${f2(h - IM)}),pow((t-${f2(h - 8)})/${(8 - IM).toFixed(2)},3),0)`).join('+') + `)*${cong}` : '0';
  // (K6) GIỌNG THÌ THẦM ĐOẠN DỒN (anh chốt 2026-12-12 "Hạ 3 dB"): chỉ trong máy trộn, không đụng giong.mp3 — giọng kể hạ dần 3 dB (trong 2 s) suốt đoạn dồn
  //      = từ đầu cảnh cách cảnh hù 2 cảnh (cùng chỗ nhạc chuyển `cang`; ít nhất DON s trước hù), giữ thấp tới 0,5 s sau hù rồi trả lại trong 2 s → cú hù bật lên
  const GIONG_HA = 0.708, DON = 10, haG = (1 - GIONG_HA).toFixed(3);
  const giongVol = tieng.filter(x => x.hu).map(x => { const h = luc(x), c = soCh(x), a = Math.min(h - DON, tuyet(c, (x.canh | 0) - 3));
    return `if(lt(t,${f2(h)}),1-${haG}*clip((t-${f2(a)})/2,0,1),1-${haG}*clip((${f2(h + 2.5)}-t)/2,0,1))`; }).reduce((p, q) => p ? `min(${p},${q})` : q, '') || '1';
  // (K5) BÓP NGHẸT (tai nhân vật): tiếng loai "nghet" (giay, dai — chìm nước, choáng) + tự động 2,5 s sau mỗi hù (ù tai) → mọi lớp trừ giọng kể lọc còn trầm
  const nghet = tieng.filter(x => x.loai === 'nghet').map(x => [luc(x), luc(x) + (+x.dai || 2)]).concat(hu.map(h => [h + 0.15, h + 2.6]));
  const nhacKe = path.join(GOC, 'nhac', 'ke.mp3'), nhacCang = path.join(GOC, 'nhac', 'cang.mp3');
  const laNen = (x) => x.nen || x.loai === 'song';
  // (1) nền nơi chốn: chương nào đã khai nền ("nen": true) thì tắt tiếng đêm chung (nen-dem) trong chương đó
  const coNen = CH.map((c, i) => tieng.some(x => laNen(x) && soCh(x) === i));
  const demVol = [congNen, ...CH.map((c, i) => coNen[i] ? `if(between(t,${f2(lech[i])},${f2(lech[i] + HD[i])}),0,1)` : '').filter(Boolean)].join('*');
  const vao = ['-i', giong, '-stream_loop', '-1', '-i', nhacKe, '-stream_loop', '-1', '-i', nen, '-stream_loop', '-1', '-i', nhacCang,
    '-f', 'lavfi', '-i', `anoisesrc=color=brown:r=48000:a=0.5:seed=11:d=${D}`, '-f', 'lavfi', '-i', `anoisesrc=color=pink:r=48000:a=0.5:seed=12:d=${D}`];   // vào 4 = ù · 5 = xì dâng
  // (5) chia dải: nhạc khoét 3 kHz (vùng giọng) −4 dB, cắt dưới 40 Hz · nền + tiếng đêm cắt dưới 80 Hz · tiếng động cắt dưới 60 Hz (trừ tim/u/dap/hu giữ bass)
  let loc = `[0:a]asplit=4[v0][k1][k2][k3];[v0]volume='${giongVol}':eval=frame[v];[1:a]atrim=0:${D},volume='(1-(${selCang}))':eval=frame[mk];[3:a]atrim=0:${D},volume=0.6,volume='${selCang}':eval=frame[mc];[mk][mc]amix=inputs=2:normalize=0,afade=t=in:d=2,afade=t=out:st=${FO}:d=3,highpass=f=40,equalizer=f=3000:t=q:w=1.2:g=-4,volume=0.09,volume='${nhacVol}*${dang}*(1-(${selIm}))':eval=frame[m0];[m0][k1]sidechaincompress=threshold=0.03:ratio=3:attack=40:release=600[m];[2:a]atrim=0:${D},highpass=f=80,volume=0.055,volume='${demVol}':eval=frame[n]`, tron = '[v][m][n]', k = 6;   // vào 3 = cang
  loc += `;[4:a]atrim=0:${D},lowpass=f=170,highpass=f=28,tremolo=f=0.13:d=0.5,volume=${DRONE},volume='${droneVol}':eval=frame[dr1];[5:a]atrim=0:${D},highpass=f=1200,lowpass=f=7000,volume=${RISER},volume='${riserVol}':eval=frame[dr2];[dr1][dr2]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo[dr]`;
  const VANG = { song: 'aecho=0.8:0.5:70:0.12', nha: 'aecho=0.8:0.6:30|55:0.22|0.14', dai: 'aecho=0.8:0.75:110|230|370:0.32|0.22|0.14' };   // (6) tiếng vang theo không gian
  const thuong = [], hu_ = [], nen_ = [];
  for (const x of tieng) { if (x.loai === 'nghet') continue; const f = path.join(DIR, 'tieng', x.ten + '.mp3'); if (!fs.existsSync(f)) { console.log(`⚠ thiếu tiếng ${x.ten} — chạy cong-cu/tieng_dong.py`); continue; }
    const ms = Math.max(0, Math.round(luc(x) * 1000)); vao.push('-i', f);
    const p = Math.max(-1, Math.min(1, +x.ben || 0)), L = Math.min(1, 1 - p), R = Math.min(1, 1 + p);   // (4) trái–phải theo vật trên hình
    const hp = laNen(x) || ['tim', 'u', 'dap', 'hu'].includes(x.loai) ? '' : 'highpass=f=60,';
    const vg = VANG[x.vang] ? VANG[x.vang] + ',' : '';
    loc += `;[${k}:a]aformat=channel_layouts=mono,${hp}${vg}adelay=${ms},volume=${((+x.am || 0.5) * (x.hu ? HU_TO : 1)).toFixed(3)},pan=stereo|c0=${L.toFixed(2)}*c0|c1=${R.toFixed(2)}*c0[t${k}]`;
    (x.hu ? hu_ : laNen(x) ? nen_ : thuong).push(`[t${k}]`); k++; }
  // (1)(7) bus NỀN: các nền gối nhau (giay -0.5, dai cảnh+1 s) → cắt trầm → nới rộng 2 tai (Haas 14 ms) → cổng hù → lùi nhẹ khi có lời (ratio 2,5), hết lời dâng lại
  if (nen_.length) { loc += `;${nen_.join('')}amix=inputs=${nen_.length}:normalize=0:duration=longest,highpass=f=80,pan=mono|c0=0.5*c0+0.5*c1,asplit[nl][nr0];[nr0]adelay=14[nr];[nl][nr]join=inputs=2:channel_layout=stereo,volume='${congNen}':eval=frame[nb0];[nb0][k3]sidechaincompress=threshold=0.03:ratio=2.5:attack=80:release=900[nb]`; tron += '[nb]'; }
  else loc += ';[k3]anullsink';
  // (3) tiếng động: nén theo giọng NHẸ (ratio 3, cũ 6) — tiếng của truyện đặt vào khoảng hở giữa câu chứ không đè chữ
  if (thuong.length) { loc += `;${thuong.join('')}amix=inputs=${thuong.length}:normalize=0:duration=longest,volume='${cong}':eval=frame[fx0];[fx0][k2]sidechaincompress=threshold=0.02:ratio=3:attack=15:release=350[fx]`; tron += '[fx]'; }
  else loc += ';[k2]anullsink';
  tron += hu_.join('') + '[dr]';
  { const bgIn = tron.slice(3), nBg = bgIn.split('[').length - 1, W = bat(nghet, 0.3);   // (K5) mọi lớp trừ giọng → trộn → hoà khô / bóp nghẹt theo cửa sổ W
    loc += `;${bgIn}amix=inputs=${nBg}:normalize=0:duration=first,asplit[bgk][bgm];[bgm]lowpass=f=450,volume='${W}':eval=frame[bgm2];[bgk]volume='1-(${W})':eval=frame[bgk2];[bgk2][bgm2]amix=inputs=2:normalize=0[bg]`; tron = '[v][bg]'; }
  const vaoTron = 2;
  const tw = path.join(DIR, `_tron${CHI ? '-' + CHI : ''}.wav`);
  ff([...vao, '-filter_complex', `${loc};${tron}amix=inputs=${vaoTron}:normalize=0:duration=first,alimiter=limit=0.9:attack=4:release=60:level=false[a]`, '-map', '[a]', '-t', D, '-ar', '48000', tw]);
  const r = (spawnSync(FF, ['-hide_banner', '-i', tw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '');
  let L = {}; try { L = JSON.parse(r.slice(r.lastIndexOf('{'), r.lastIndexOf('}') + 1)); } catch (e) { }
  if (L.input_lra) { const rg = (spawnSync(FF, ['-hide_banner', '-i', giong, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '').match(/LRA:\s+(-?[\d.]+)/g), lg = rg ? parseFloat(rg[rg.length - 1].split(/\s+/)[1]) : NaN;   // LRA của riêng giọng kể = sàn: lớp nền không đẩy được chênh to–nhỏ vượt giọng (đo 2026-12-12)
    console.log(`  (8) độ chênh to–nhỏ LRA ${L.input_lra} LU · riêng giọng ${isNaN(lg) ? '?' : lg.toFixed(1)} LU (đích: trộn ≥ giọng; nhỏ hơn giọng là nền đang nén mất chênh) · trước chuẩn hoá ${L.input_i} LUFS`); }
  const ln = L.input_i ? `volume=${(-14 - parseFloat(L.input_i)).toFixed(2)}dB,alimiter=limit=0.84:attack=3:release=50:level=false` : 'loudnorm=I=-14:TP=-1.5';
  ff(['-i', hinh, '-i', tw, '-af', ln, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', D, '-movflags', '+faststart', CHI ? path.join(CH[0], `xem-chuong-${CHI}.mp4`) : path.join(DIR, 'video.mp4')]);
  for (const f of [ds, dg, hinh, giong, tw]) fs.rmSync(f, { force: true });
  const gio = (s) => { s = Math.floor(s); return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  if (!CHI) fs.writeFileSync(path.join(DIR, 'moc-chuong.txt'), lech.map((t, i) => `${gio(t)} Chương ${i + 1}`).join('\n') + '\n');   // mốc chương YouTube: dòng đầu 0:00 (đặt tên chương khi viết dang-youtube.md)
  const p = Math.floor(tong / 60), g = Math.round(tong % 60);
  console.log(`→ ${CHI ? path.basename(CH[0]) + '/xem-chuong-' + CHI + '.mp4' : path.basename(DIR) + '/video.mp4'} · ${p} phút ${g} giây · ${CH.length} chương · ${tieng.length} tiếng động`);
})().catch(e => { console.error('⛔', e.message); process.exit(1); });
