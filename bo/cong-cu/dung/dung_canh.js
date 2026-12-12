// DỰNG RIÊNG CẢNH ĐÃ SỬA rồi ghép vào hinh.mp4 cũ (anh chốt 2026-12-12) — sửa 1 cảnh chỉ dựng vài phút thay vì cả chương:
//   node cong-cu/dung/dung_canh.js <thư mục chương> <cảnh> [cảnh …]      ví dụ: … chuong-03 20 32   (số cảnh = số câu trong giong/moc.json, đếm từ 1)
// Rồi trộn tiếng như thường: node cong-cu/dung/xuat.js --ghep <dự án> --chi NN — rồi soát lại cảnh đã dựng + 2 chỗ nối (dung-canh.txt ghi cảnh nào).
// Chỉ dùng khi CHỈ canh.js của chương này đổi sau lần dựng hinh.mp4. Bộ vẽ chung / bảng vai / bo-canh.js / khung / Remotion / giọng đổi → mọi cảnh đổi → dựng cả chương (xuat.js --chuong).
// Cách làm: cổng soát lỗi y như xuat.js --chuong · dựng khúc khung của từng cảnh, dư DN_DU giây (mặc định 1,5) mỗi bên cho chỗ chuyển cảnh · so phần dư với hinh.mp4 cũ
//   (phải trùng: PSNR ≥ 32 dB, không trùng = khung lệch → không ghép) · ghép, đếm khung bằng bản cũ · bản cũ cất vào <dự án>/_loi-cu/hinh-cu/.
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..'), DIR = path.resolve(process.argv[2] || ''), CANH = process.argv.slice(3).flatMap(x => x.split(',')).filter(Boolean).map(Number);
const dung = (ly) => { console.error('KHÔNG DỰNG RIÊNG CẢNH: ' + ly); process.exit(3); };
if (!process.argv[2] || !fs.existsSync(path.join(DIR, 'canh.js')) || !CANH.length || CANH.some(c => !Number.isInteger(c) || c < 1)) { console.error('dùng: node cong-cu/dung/dung_canh.js <thư mục chương> <cảnh> [cảnh …]'); process.exit(2); }
const tim = (ten) => { try { const p = JSON.parse(fs.readFileSync(path.join(GOC, 'cau-hinh', 'may.json'), 'utf8').replace(/^﻿/, ''))[ten]; if (p && fs.existsSync(p)) return p; } catch (e) { }
  const l = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', ten + '.exe'); return fs.existsSync(l) ? l : ten; };
const FF = tim('ffmpeg'), FP = tim('ffprobe'), ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 26 }).toString();
const hinh = path.join(DIR, 'hinh.mp4'), duAn = path.dirname(DIR), ten = path.basename(DIR), NN = ten.slice(-2);
if (!fs.existsSync(hinh)) dung('chưa có hinh.mp4 — dựng cả chương trước (xuat.js --chuong)');

// 1. cổng soát lỗi: dùng đúng cổng của xuat.js --chuong (soat_loi sạch, đủ cảnh, mới hơn mọi tệp vẽ)
const cong = spawnSync(process.execPath, [path.join(GOC, 'cong-cu', 'dung', 'xuat.js'), '--chuong', DIR], { env: { ...process.env, DN_CHI_KIEM: '1' }, encoding: 'utf8' });
if (cong.status !== 0) { process.stderr.write(cong.stderr || ''); dung('chưa qua cổng dựng (trên)'); }
// 2. chỉ canh.js được đổi sau lần dựng hinh.mp4
const tH = fs.statSync(hinh).mtimeMs, chung = [path.join(duAn, 'bo-canh.js'), path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(GOC, 'luat', 'BANG-MAU.json'), path.join(GOC, 'cong-cu', 'dung', 'khung.html'),
  path.join(GOC, 'cong-cu', 'remotion', 'dung.mjs'), path.join(DIR, 'giong', 'giong.mp3'), path.join(DIR, 'giong', 'moc.json'),
  ...fs.readdirSync(path.join(GOC, 'do-nghe')).filter(f => f.endsWith('.js')).map(f => path.join(GOC, 'do-nghe', f)),
  ...fs.readdirSync(path.join(GOC, 'cong-cu', 'remotion', 'src')).map(f => path.join(GOC, 'cong-cu', 'remotion', 'src', f))].filter(f => fs.existsSync(f) && fs.statSync(f).mtimeMs > tH);
if (chung.length) dung('có tệp dùng chung / giọng sửa SAU lần dựng hinh.mp4 → mọi cảnh đổi, phải dựng cả chương: ' + chung.map(f => path.relative(GOC, f).replace(/\\/g, '/')).join(', '));

// 3. mốc cảnh y như dung.mjs
const moc = JSON.parse(fs.readFileSync(path.join(DIR, 'giong', 'moc.json'), 'utf8'));
const d = +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(DIR, 'giong', 'giong.mp3')]).toString().trim();
const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : d));
if (CANH.some(c => c > moc.length)) dung(`chương chỉ có ${moc.length} cảnh`);
const st = execFileSync(FP, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate,nb_frames,height', '-of', 'json', hinh]).toString(), S = JSON.parse(st).streams[0];
const FPS = Math.round(eval(S.r_frame_rate)), CAO = +S.height, N = +S.nb_frames || Math.ceil(d * FPS);
if (Math.abs(N - Math.ceil(d * FPS)) > 2) dung(`hinh.mp4 có ${N} khung, giọng cần ${Math.ceil(d * FPS)} — độ dài đã đổi, dựng cả chương`);
const DU = Math.round((+process.env.DN_DU || 1.5) * FPS);
let doan = CANH.sort((a, b) => a - b).map(c => [Math.max(0, Math.floor(bd[c - 1] * FPS) - DU), Math.min(N - 1, Math.ceil(kt[c - 1] * FPS) - 1 + DU), [c]]);
doan = doan.reduce((a, x) => { const t = a[a.length - 1]; if (t && x[0] <= t[1] + 1) { t[1] = Math.max(t[1], x[1]); t[2].push(...x[2]); } else a.push(x); return a; }, []);

// 4. dựng từng khúc bằng Remotion (DN_DOAN / DN_RA của dung.mjs), cùng fps + cỡ với bản cũ
const tam = path.join(DIR, '_dung-canh'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam);
const t0 = Date.now();
doan.forEach(([a, b, cs], k) => {
  console.log(`  dựng cảnh ${cs.join(', ')} · khung ${a}–${b} (${((b - a + 1) / FPS).toFixed(1)} giây)`);
  const r = spawnSync(process.execPath, [path.join(GOC, 'cong-cu', 'remotion', 'dung.mjs'), DIR], { stdio: 'inherit', cwd: GOC, env: { ...process.env, DN_DOAN: `${a}-${b}`, DN_RA: path.join(tam, `k${k}.mp4`), DN_FPS: String(FPS), DN_CAO: String(CAO) } });
  if (r.status !== 0) dung('Remotion dựng khúc lỗi');
});

// 5. so phần dư (cảnh không sửa) với bản cũ — phải trùng, không thì khung lệch
const psnr = (moi, aMoi, aCu, so) => { const o = ff(['-i', moi, '-i', hinh, '-filter_complex', `[0:v]trim=start_frame=${aMoi}:end_frame=${aMoi + so},setpts=PTS-STARTPTS[x];[1:v]trim=start_frame=${aCu}:end_frame=${aCu + so},setpts=PTS-STARTPTS[y];[x][y]psnr=stats_file=-`, '-f', 'null', '-']);
  const v = [...o.matchAll(/psnr_avg:(\S+)/g)].map(m => m[1] === 'inf' ? 99 : +m[1]); return v.length ? Math.min(...v) : 0; };
const bao = [];
doan.forEach(([a, b, cs], k) => { const f = path.join(tam, `k${k}.mp4`), n = +JSON.parse(execFileSync(FP, ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'json', f]).toString()).streams[0].nb_read_frames;
  if (n !== b - a + 1) dung(`khúc cảnh ${cs.join(',')} có ${n} khung, cần ${b - a + 1}`);
  const so = Math.min(8, Math.floor(DU / 2)), p1 = a > 0 ? psnr(f, 0, a, so) : 99, p2 = b < N - 1 ? psnr(f, n - so, b + 1 - so, so) : 99;
  console.log(`  so phần dư với bản cũ: đầu ${p1.toFixed(1)} dB · cuối ${p2.toFixed(1)} dB`);
  if (Math.min(p1, p2) < 32) dung(`phần dư cảnh ${cs.join(',')} không trùng bản cũ (${p1.toFixed(1)} / ${p2.toFixed(1)} dB < 32) — khung lệch, dựng cả chương`);
  bao.push(`cảnh ${cs.join(', ')} · khung ${a}–${b} · dư đầu ${p1.toFixed(1)} dB · dư cuối ${p2.toFixed(1)} dB`); });

// 6. ghép: bản cũ ngoài các khúc + khúc mới, nén lại một lượt, đếm khung
const vao = ['-i', hinh], loc = [], noi = []; let tr = 0;
doan.forEach(([a, b], k) => { vao.push('-i', path.join(tam, `k${k}.mp4`));
  if (a > tr) { loc.push(`[0:v]trim=start_frame=${tr}:end_frame=${a},setpts=PTS-STARTPTS[c${k}]`); noi.push(`[c${k}]`); }
  loc.push(`[${k + 1}:v]setpts=PTS-STARTPTS[m${k}]`); noi.push(`[m${k}]`); tr = b + 1; });
if (tr < N) { loc.push(`[0:v]trim=start_frame=${tr},setpts=PTS-STARTPTS[cz]`); noi.push('[cz]'); }
const moi = path.join(tam, 'hinh-moi.mp4'), mr = `${Math.round((CAO > 1080 ? 18 : 10) * (FPS > 30 ? 1.5 : 1))}M`, lenh = (enc) => [...vao, '-filter_complex', `${loc.join(';')};${noi.join('')}concat=n=${noi.length}:v=1:a=0,fps=${FPS}[v]`, '-map', '[v]', ...enc, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', moi];
try { ff(lenh(process.env.DN_NVENC === '0' ? ['-c:v', 'libx264', '-crf', '20', '-preset', 'medium'] : ['-c:v', 'h264_nvenc', '-b:v', mr, '-preset', 'p5'])); }
catch (e) { console.log('  (NVENC không chạy → nén bằng CPU)'); ff(lenh(['-c:v', 'libx264', '-crf', '20', '-preset', 'medium'])); }
const nm = +JSON.parse(execFileSync(FP, ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'json', moi]).toString()).streams[0].nb_read_frames;
if (nm !== N) dung(`bản ghép có ${nm} khung, bản cũ ${N} — không thay`);

// 7. cất bản cũ, thay bản mới, ghi sổ
const cu = path.join(duAn, '_loi-cu', 'hinh-cu'); fs.mkdirSync(cu, { recursive: true });
const gio = new Date(tH).toTimeString().slice(0, 5).replace(':', '');
fs.renameSync(hinh, path.join(cu, `hinh-${NN}-${gio}.mp4`)); fs.renameSync(moi, hinh); fs.rmSync(tam, { recursive: true, force: true });
const dong = `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · dựng riêng ${bao.join(' | ')} · bản cũ _loi-cu/hinh-cu/hinh-${NN}-${gio}.mp4\n`;
fs.appendFileSync(path.join(DIR, 'dung-canh.txt'), dong);
console.log(`→ ${ten}/hinh.mp4 thay ${CANH.length} cảnh · ${N} khung · ${((Date.now() - t0) / 1000).toFixed(0)} giây\n  tiếp: node cong-cu/dung/xuat.js --ghep "${duAn}" --chi ${NN} · rồi soát lại cảnh ${CANH.join(', ')} + chỗ nối hai bên (dung-canh.txt)`);
