#!/usr/bin/env python3
# Soát miệng thoại (anh chốt 2026-12-13, sau lỗi mồm đứng yên tập Xông đất):
# mỗi câu thoại trong moc.json lấy khung lúc câu đang phát trên video chương thật,
# kiểm người nói đổi hình miệng theo chữ/độ to, người nghe không mấp máy.
# Máy đo hai lớp: (1) hệ thống nhép miệng trong bộ vẽ (_songNV2/DN_THOAI) đúng người,
# (2) khung video thật đổi hình trong lúc câu phát + tờ ảnh soat-mieng.jpg để mở mắt.
# Dùng: python cong-cu/soat_mieng.py <dự án> [NN ...]   → soat-mieng.txt từng chương + dự án
# Miệng đứng yên / sai người = LỖI, thoát mã 1, cổng kiem_soat chặn.
import json, math, os, struct, subprocess, sys, tempfile
from PIL import Image, ImageChops

BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ''
if not P or not os.path.isdir(P):
    print('dùng: python cong-cu/soat_mieng.py <dự án> [NN ...]'); sys.exit(2)
chon = [a.zfill(2) for a in sys.argv[2:]]
chuong = sorted(d for d in os.listdir(P) if d.startswith('chuong-') and (not chon or d[-2:] in chon))

# ---- gom câu thoại ----
viec = []   # {chuong, canh, ai, text, bat_dau, ket_thuc}
for c in chuong:
    moc = json.load(open(os.path.join(P, c, 'giong', 'moc.json'), encoding='utf-8'))
    for i, m in enumerate(moc):
        if m.get('ai') and m.get('ai') != 'người kể':
            viec.append({'chuong': c[-2:], 'canh': i + 1, 'ai': m['ai'], 'text': m.get('text', ''),
                         'bat_dau': m['bat_dau'], 'ket_thuc': m['ket_thuc']})

# độ to giọng theo khung như xuat.js nạp DN_AM (thiếu nó dnMieng luôn 0)
am_chuong = {}
for c in chuong:
    g = os.path.join(P, c, 'giong', 'giong.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', g, '-ac', '1', '-ar', '6000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    n = len(raw) // 2; mau = struct.unpack('<%dh' % n, raw[:n * 2]); am = []
    for f in range(n // 200):
        doan = mau[f * 200:(f + 1) * 200]
        am.append(min(1, math.sqrt(sum((v / 32768) ** 2 for v in doan) / len(doan)) * 9))
    mx = max(0.05, max(am) if am else 0)
    am_chuong[c[-2:]] = [round(min(1, max(0, (v / mx - 0.1) / 0.55)) ** 0.75, 3) for v in am]
for v in viec: v['am'] = am_chuong[v['chuong']]

# ---- lớp 1: hệ thống nhép miệng đúng người (chạy bộ vẽ thật trong Chromium) ----
JS = r'''
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const BO = process.argv[2], P = process.argv[3], viec = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
const { chromium } = require(path.join(BO, 'node_modules', 'playwright'));
(async () => {
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11'] });
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.goto(pathToFileURL(path.join(BO, 'cong-cu', 'dung', 'khung.html')).href);
  await pg.waitForFunction(() => window.san, null, { timeout: 30000 });
  const bc = path.join(P, 'bo-canh.js');
  if (fs.existsSync(bc)) await pg.addScriptTag({ content: fs.readFileSync(bc, 'utf8') });
  const ra = await pg.evaluate((viec) => {
    const ham = { 'Minh': typeof MINH !== 'undefined' ? MINH : null, 'ông Hòa': typeof ONG_HOA !== 'undefined' ? ONG_HOA : null,
      'mẹ': typeof ME !== 'undefined' ? ME : null, 'cậu Sơn': typeof CAU_SON !== 'undefined' ? CAU_SON : null,
      'ông Lành': typeof ONG_LANH !== 'undefined' ? ONG_LANH : null };
    const ten = Object.keys(ham).filter(k => ham[k]);
    return viec.map(v => {
      const dai = v.ket_thuc - v.bat_dau, noi = {}, hinh = {};
      for (const k of ten) {
        const ds = [];
        for (let s = 0; s < 10; s++) {
          const tu = dai * (0.08 + 0.084 * s);
          window.DN_AM = v.am; window.DN_TG = v.bat_dau + tu;
          window.DN_THOAI = { ai: v.ai, dang: true, tu, con: dai - tu, so: v.canh, text: v.text, dai };
          const r = _songNV2(v.bat_dau + tu, 960, ham[k]({}));
          ds.push(r.noi == null ? 0 : +r.noi.toFixed(3));
          if (k === v.ai && r._hinh) (hinh[k] = hinh[k] || []).push(r._hinh.map(x => +x.toFixed(2)).join('x'));
        }
        noi[k] = ds;
      }
      window.DN_THOAI = null;
      return { ...v, noi, hinh: [...new Set(Object.values(hinh).flat())] };
    });
  }, viec);
  await br.close();
  console.log(JSON.stringify(ra));
})().catch(e => { console.error(e.message); process.exit(1); });
'''
with tempfile.TemporaryDirectory() as td:
    vf = os.path.join(td, 'viec.json'); json.dump(viec, open(vf, 'w', encoding='utf-8'), ensure_ascii=False)
    jf = os.path.join(td, 'soat.js'); open(jf, 'w', encoding='utf-8').write(JS)
    r = subprocess.run(['node', jf, BO, P, vf], capture_output=True, text=True, encoding='utf-8')
    if r.returncode != 0:
        print('soat_mieng: không chạy được bộ vẽ —', r.stderr.strip()[-500:]); sys.exit(1)
    ket = json.loads(r.stdout.strip().splitlines()[-1])

# ---- lớp 2: khung video thật lúc câu phát + tờ ảnh mở mắt ----
def khung(video, giay, ra):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(giay), '-i', video,
                    '-frames:v', '1', '-vf', 'scale=480:270', ra], check=True)

loi, dong_chuong = [], {}
for v in ket:
    c = v['chuong']; d = os.path.join(P, 'chuong-' + c)
    video = os.path.join(d, f'xem-chuong-{c}.mp4')
    noi_noi = v['noi'].get(v['ai'], [])
    bien = (max(noi_noi) - min(noi_noi)) if noi_noi else 0
    nghe = {k: max(ds) for k, ds in v['noi'].items() if k != v['ai'] and ds and max(ds) > 0.02}
    # khung thật: 4 lúc trong câu, đo đổi hình ngoài vùng phụ đề (đáy 15%)
    doi = None
    if os.path.exists(video):
        anh = []
        with tempfile.TemporaryDirectory() as td:
            for s in range(4):
                f = os.path.join(td, f'{s}.jpg')
                khung(video, v['bat_dau'] + (v['ket_thuc'] - v['bat_dau']) * (0.15 + 0.23 * s), f)
                im = Image.open(f).convert('L'); anh.append(im.crop((0, 0, 480, 230)))
            doi = max(sum(ImageChops.difference(anh[i], anh[i + 1]).histogram()[j] * j for j in range(256))
                      / (480 * 230) for i in range(3))
    dong = (f"chương {c} cảnh {v['canh']} [{v['ai']}] «{v['text'][:40]}» · miệng người nói "
            f"{min(noi_noi) if noi_noi else 0:.2f}–{max(noi_noi) if noi_noi else 0:.2f} (biến {bien:.2f}) · "
            f"hình miệng {len(v['hinh'])} kiểu · khung thật đổi {doi:.2f}" if doi is not None else
            f"chương {c} cảnh {v['canh']} [{v['ai']}] · chưa có video chương")
    van = []
    if not noi_noi or bien < 0.12: van.append('MIỆNG NGƯỜI NÓI ĐỨNG YÊN')
    if nghe: van.append('người nghe mấp máy: ' + ', '.join(nghe))
    if doi is not None and doi < 0.15: van.append('khung hình gần như đứng yên lúc thoại')
    if van:
        loi.append(dong + ' — LỖI: ' + '; '.join(van))
    dong_chuong.setdefault(c, []).append(dong + (' — LỖI: ' + '; '.join(van) if van else ' · ok'))

for c in chuong:
    n = c[-2:]; ds = dong_chuong.get(n, [])
    loi_c = [x for x in ds if 'LỖI' in x]
    with open(os.path.join(P, c, 'soat-mieng.txt'), 'w', encoding='utf-8') as f:
        f.write(f"Soát miệng thoại chương {n} · {len(ds)} câu thoại\n")
        f.write('QUA — miệng người nói cử động đúng người, người nghe không mấp máy.\n' if not loi_c
                else f"MÁY BẮT {len(loi_c)} LỖI MIỆNG:\n")
        f.write('\n'.join(ds) + '\n')
with open(os.path.join(P, 'soat-mieng.txt'), 'w', encoding='utf-8') as f:
    f.write(f"Soát miệng thoại · {len(ket)} câu thoại · {len(chuong)} chương\n")
    f.write('QUA — miệng người nói cử động đúng người, người nghe không mấp máy.\n' if not loi
            else f"MÁY BẮT {len(loi)} LỖI MIỆNG:\n" + '\n'.join(loi) + '\n')
print(f"soat_mieng: {len(ket)} câu thoại, {len(loi)} lỗi miệng")
for x in loi: print(' -', x)
sys.exit(1 if loi else 0)
