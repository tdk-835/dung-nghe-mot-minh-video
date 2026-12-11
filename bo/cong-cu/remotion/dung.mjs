// Dựng hình một chương bằng Remotion: vẽ bằng card đồ hoạ (ANGLE), nhiều tab song song, nén bằng NVENC của card NVIDIA.
//   node cong-cu/remotion/dung.mjs <thư mục chương>      → <chương>/hinh.mp4 (giống hệt --chuong của xuat.js)
// Biến môi trường: DN_LUONG = số tab vẽ song song (mặc định 8 luồng — anh chốt 2026-12-10; máy ít lõi thì số lõi − 2) · DN_NVENC=0 để nén bằng CPU.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler'; import { selectComposition, renderMedia } from '@remotion/renderer';

const DAY = path.dirname(fileURLToPath(import.meta.url)), GOC = path.resolve(DAY, '..', '..'), DIR = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(DIR, 'canh.js'))) { console.error('dùng: node cong-cu/remotion/dung.mjs <thư mục chương>'); process.exit(2); }
const tim = (ten) => { try { const p = JSON.parse(fs.readFileSync(path.join(GOC, 'cau-hinh', 'may.json'), 'utf8').replace(/^﻿/, ''))[ten]; if (p && fs.existsSync(p)) return p; } catch (e) { }
  const l = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', ten + '.exe'); return fs.existsSync(l) ? l : ten; };
const FF = tim('ffmpeg'), FP = tim('ffprobe'), FPS = +process.env.DN_FPS || 60;   // 60 khung/giây mặc định (anh chọn 2026-12-11); DN_FPS=30 cho bản nhanh

// mốc cảnh (giống mocCua của xuat.js)
const moc = JSON.parse(fs.readFileSync(path.join(DIR, 'giong', 'moc.json'), 'utf8')), g = path.join(DIR, 'giong', 'giong.mp3');
const d = +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', g]).toString().trim();
const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : d));
// độ to giọng theo khung → nhép môi
const raw = execFileSync(FF, ['-v', 'error', '-i', g, '-ac', '1', '-ar', '6000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), n = raw.length >> 1, am = [];
for (let f = 0; f * 200 < n; f++) { let s2 = 0, c = 0; for (let q = f * 200; q < Math.min(n, f * 200 + 200); q++) { const v = raw.readInt16LE(q * 2) / 32768; s2 += v * v; c++; } am.push(Math.min(1, Math.sqrt(s2 / Math.max(1, c)) * 9)); }
const mx = Math.max(0.05, ...am);

// thư mục public: các tệp vẽ theo đúng thứ tự trong khung.html, rồi bảng nhân vật kênh, bo-canh.js, canh.js
const PUB = path.join(DIR, '_remotion', 'pub'), GOI = path.join(DIR, '_remotion', 'goi'); fs.rmSync(PUB, { recursive: true, force: true }); fs.mkdirSync(PUB, { recursive: true });
const html = fs.readFileSync(path.join(GOC, 'cong-cu', 'dung', 'khung.html'), 'utf8'), nap = []; let k = 0;
const them = (ma) => { const t = `s${String(k++).padStart(2, '0')}.js`; fs.writeFileSync(path.join(PUB, t), ma); nap.push(t); };
for (const m of html.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)) them(m[1] ? fs.readFileSync(path.resolve(GOC, 'cong-cu', 'dung', m[1]), 'utf8') : m[2]);
let nvKenh = null; for (let q = path.dirname(DIR), j = 0; j < 6; j++, q = path.dirname(q)) { const f = path.join(q, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) { nvKenh = f; break; } }
for (const f of [nvKenh, path.join(path.dirname(DIR), 'bo-canh.js'), path.join(DIR, 'canh.js')]) if (f && fs.existsSync(f)) them(fs.readFileSync(f, 'utf8'));
for (const f of ['BeVietnamPro-Bold.ttf', 'Oswald.ttf']) fs.copyFileSync(path.join(GOC, 'fonts', f), path.join(PUB, f));
fs.writeFileSync(path.join(PUB, 'du-lieu.json'), JSON.stringify({ moc, bd, kt, am: am.map(v => v / mx > 0.18 ? 1 : 0), nap,
  font: [{ ten: 'BeVietnam', tep: 'BeVietnamPro-Bold.ttf', dam: '700' }, { ten: 'Oswald', tep: 'Oswald.ttf', dam: '200 700' }] }));

const t0 = Date.now(), so = Math.ceil(d * FPS), luong = +process.env.DN_LUONG || Math.min(8, Math.max(2, os.cpus().length - 2));
const serveUrl = await bundle({ entryPoint: path.join(DAY, 'src', 'index.jsx'), publicDir: PUB, outDir: GOI });
const CAO = +process.env.DN_CAO || 1440;   // chiều cao khung: 1440 = 2K (mặc định, anh chọn 2026-12-11), 1080 = Full HD. Cảnh vẫn vẽ theo toạ độ 1920×1080, Chuong.jsx phóng lên
const chromiumOptions = { gl: 'angle' }, inputProps = { so, cao: CAO, fps: FPS };
const composition = await selectComposition({ serveUrl, id: 'Chuong', inputProps, chromiumOptions });
const ra = process.env.DN_RA ? path.resolve(process.env.DN_RA) : path.join(DIR, 'hinh.mp4'); let buoc = -1;
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: ra, inputProps, chromiumOptions, concurrency: luong, ...(process.env.DN_DOAN ? { frameRange: process.env.DN_DOAN.split('-').map(Number) } : {}), imageFormat: 'jpeg', jpegQuality: 92,
  hardwareAcceleration: process.env.DN_NVENC === '0' ? 'disable' : 'if-possible', ...(process.env.DN_NVENC === '0' ? { crf: 20 } : { videoBitrate: `${Math.round((CAO > 1080 ? 18 : 10) * (FPS > 30 ? 1.5 : 1))}M` }),
  onProgress: ({ renderedFrames }) => { const b = Math.floor(renderedFrames / 300); if (b !== buoc) { buoc = b; process.stdout.write(`  khung ${renderedFrames}/${so}\r`); } } });
fs.rmSync(path.dirname(PUB), { recursive: true, force: true });
console.log(`→ ${path.basename(DIR)}/hinh.mp4 · ${d.toFixed(1)} giây · ${moc.length} cảnh · vẽ ${((Date.now() - t0) / 1000).toFixed(0)} giây (Remotion, ${luong} luồng)`);
