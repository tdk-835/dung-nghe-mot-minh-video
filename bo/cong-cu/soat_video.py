# -*- coding: utf-8 -*-
"""SOÁT VIDEO THẬT (tầng 4 luat/SOAT.md) — rút khung từ chuong-NN/xem-chuong-NN.mp4 đã dựng, làm 3 loại tờ để MỞ BẰNG MẮT:
  python cong-cu/soat_video.py <dự án> [01 03 …] [--luc=0.15,0.5,0.85] [--day] [--khong-khac]
  · to-XX.jpg   mọi cảnh (= mỗi câu trong moc.json), mỗi cảnh ở các lúc --luc (mặc định 3 lúc; --day = 5 lúc 0.1…0.9), 12 ô / tờ
  · noi-XX.jpg  mọi chỗ nối cảnh: một hàng 4 ô (−0,3 s · +0,1 · +0,25 · +0,6 quanh đầu cảnh sau), 3 chỗ nối / tờ —
                soát hai cảnh chồng nhau, ma hiện trước cú hù, kiểu chuyển (MAY-QUAY.md mục "Chuyển cảnh")
  · khac-XX.jpg khung KHÁC THƯỜNG máy dò được giữa cảnh (một khung chớp rồi mất · một mảng nhảy chỗ cục bộ — tay / đồ / người nhảy):
                một hàng 3 ô (khung trước · khung lạ · khung sau), khoanh đỏ chỗ đổi, 4 chỗ / tờ, tối đa 24 chỗ / chương (lạ nhất trước)
Mở HẾT mọi tờ (to-, noi-, khac-), ghi tên từng tờ + lỗi tìm được vào soat-video/da-mo.txt. kiem_soat.py kiểm đủ cả 3 loại."""
import json, os, subprocess, sys, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf-8')

args = [a for a in sys.argv[1:] if not a.startswith('--')]
luc = [0.15, 0.5, 0.85]
for a in sys.argv[1:]:
    if a.startswith('--luc='): luc = [float(x) for x in a.split('=', 1)[1].split(',')]
if '--day' in sys.argv: luc = [0.1, 0.3, 0.5, 0.7, 0.9]
KHAC = '--khong-khac' not in sys.argv
if not args: sys.exit(__doc__)
P = args[0].rstrip('/\\')
chuong = [x[-2:] for x in args[1:]] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
FW, FH, w, h, DAY = 640, 360, 160, 90, 15     # ô tờ soát · khung đo · số hàng đáy (vùng phụ đề) bỏ khi đo
NOI = [-0.3, 0.1, 0.25, 0.6]
try: FONT = ImageFont.truetype('C:/Windows/Fonts/arial.ttf' if os.name == 'nt' else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
except Exception: FONT = ImageFont.load_default()

def probe(v):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-show_entries', 'format=duration', '-of', 'json', v], capture_output=True, text=True)
    j = json.loads(r.stdout); n, d = j['streams'][0]['r_frame_rate'].split('/'); return float(n) / float(d), float(j['format']['duration'])

def giai_ma(v, cao, rong):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v, '-an', '-vf', f'scale={rong}:{cao}:flags=area,format=rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    n = rong * cao * 3; k = 0
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield k, np.frombuffer(b, np.uint8).reshape(cao, rong, 3); k += 1
    p.wait()

def do_khac(v, fps, bien):
    """Lượt 1: đo chuyển động từng khung (160×90 xám, bỏ vùng phụ đề) → chỗ lạ: [(k, điểm, kiểu)]."""
    d1, c1, d02 = [], [], []; F = []
    for k, f in giai_ma(v, h, w):
        g = f.mean(axis=2)[:-DAY]
        if F: dd = np.abs(g - F[-1]); d1.append(float(dd.mean())); c1.append(float((dd > 20).mean()))
        else: d1.append(0.0); c1.append(0.0)
        d02.append(float(np.abs(g - F[-2]).mean()) if len(F) >= 2 else 0.0)   # d02[k] = |F_k − F_{k−2}| (cho tâm k−1)
        F = (F + [g])[-2:]
    d1, c1, d02 = np.array(d1), np.array(c1), np.array(d02); N = len(d1); W1 = int(fps)
    tranh = np.zeros(N, bool)
    for b in bien:   # bỏ ±0,15 s quanh mỗi chỗ nối cảnh (cắt / hoà là cố ý)
        k = int(round(b * fps)); tranh[max(0, k - int(0.15 * fps)):k + int(0.15 * fps) + 1] = True
    ev = []
    for k in range(2, N - 1):
        if tranh[k] or c1[k] > 0.35: continue   # c1 lớn = cắt cảnh / chớp cả khung (cố ý)
        med = float(np.median(d1[max(1, k - W1):k + W1])) or 0.05
        thr = max(3 * med, 1.0)
        if d1[k] > thr and d1[k + 1] > thr and c1[k + 1] <= 0.35 and d02[k + 1] < 0.5 * min(d1[k], d1[k + 1]):
            ev.append((k, min(d1[k], d1[k + 1]) / med, 'chớp một khung rồi mất'))
        elif 0.002 < c1[k] and d1[k] > max(6 * med, 1.5):
            ev.append((k, d1[k] / med, 'mảng nhảy chỗ cục bộ'))
    ev.sort(key=lambda e: -e[1]); chon = []
    for e in ev:
        if all(abs(e[0] - x[0]) > 0.5 * fps for x in chon): chon.append(e)
        if len(chon) >= 24: break
    return sorted(chon), len(ev)

def nhan(im, chu, mau=(255, 255, 255)):
    d = ImageDraw.Draw(im); b = d.textbbox((6, 4), chu, font=FONT); d.rectangle([b[0] - 4, b[1] - 3, b[2] + 4, b[3] + 3], fill=(0, 0, 0)); d.text((6, 4), chu, font=FONT, fill=mau)

def to(ds, cot, ra, ten):
    """ds = [ảnh 640×360]; xếp thành tờ `cot` cột, 3 hàng mỗi tờ."""
    so = 0
    for k in range(0, len(ds), cot * 3):
        nh = ds[k:k + cot * 3]; hang = (len(nh) + cot - 1) // cot; T = Image.new('RGB', (cot * FW, hang * FH), (0, 0, 0))
        for i, im in enumerate(nh): T.paste(im, ((i % cot) * FW, (i // cot) * FH))
        so += 1; T.save(os.path.join(ra, f'{ten}-{so:02d}.jpg'), quality=88)
    return so

tong = {'to': 0, 'noi': 0, 'khac': 0, 'o': 0}
for c in chuong:
    d = os.path.join(P, f'chuong-{c}'); v = os.path.join(d, f'xem-chuong-{c}.mp4'); mf = os.path.join(d, 'giong', 'moc.json')
    if not (os.path.exists(v) and os.path.exists(mf)): print(f'bỏ qua chương {c}: thiếu video hoặc moc.json'); continue
    m = json.load(open(mf, encoding='utf-8')); ra = os.path.join(d, 'soat-video'); os.makedirs(ra, exist_ok=True)
    for f in glob.glob(os.path.join(ra, '*.jpg')): os.remove(f)
    fps, dai = probe(v); N = int(dai * fps)
    bd = [0.0 if i == 0 else max(0.0, x['bat_dau'] - (x.get('lang_truoc') or 0) - 0.1) for i, x in enumerate(m)]   # đầu cảnh như xuat.js
    kt = bd[1:] + [dai]
    ki = lambda t: min(N - 1, max(0, int(round(t * fps))))
    can = {}   # khung cần → [(loại, thứ tự, nhãn)]
    for i in range(len(m)):
        for j, f in enumerate(luc): can.setdefault(ki(bd[i] + (kt[i] - bd[i]) * f), []).append(('to', i * len(luc) + j, f'{c} c{i + 1} @{f}'))
    for i in range(1, len(m)):
        for j, dt in enumerate(NOI): can.setdefault(ki(bd[i] + dt), []).append(('noi', (i - 1) * 4 + j, f'nối c{i}→c{i + 1} {dt:+.2f}s'))
    ev, n_ev = do_khac(v, fps, bd[1:]) if KHAC else ([], 0)
    for e, (k, diem, kieu) in enumerate(ev):
        for j, kk in enumerate([k - 1, k, k + 1]): can.setdefault(min(N - 1, max(0, kk)), []).append(('khac', e * 3 + j, f'{c} {int(k / fps // 60)}:{k / fps % 60:05.2f} {["trước", "LẠ", "sau"][j]}'))
    o = {'to': {}, 'noi': {}, 'khac': {}}; cu = None; khac_cu = {}
    for k, f in giai_ma(v, FH, FW):
        if k in can:
            for loai, so, chu in can[k]:
                im = Image.fromarray(f.copy());
                if loai == 'khac':
                    e = so // 3; j = so % 3
                    if j == 1 and cu is not None:   # khoanh đỏ chỗ đổi so với khung trước
                        dd = np.abs(f.astype(np.int16) - cu.astype(np.int16)).max(axis=2); dd[-DAY * 4:] = 0; ys, xs = np.nonzero(dd > 25)
                        if len(xs): x0, x1, y0, y1 = np.percentile(xs, 2), np.percentile(xs, 98), np.percentile(ys, 2), np.percentile(ys, 98); ImageDraw.Draw(im).rectangle([x0 - 6, y0 - 6, x1 + 6, y1 + 6], outline=(255, 40, 40), width=4)
                        chu += f' · {ev[e][2]} ×{ev[e][1]:.0f}'
                nhan(im, chu, (255, 120, 120) if loai == 'khac' and so % 3 == 1 else (255, 255, 255)); o[loai][so] = im
        cu = f
    n_to = to([o['to'][k] for k in sorted(o['to'])], 4, ra, 'to'); n_noi = to([o['noi'][k] for k in sorted(o['noi'])], 4, ra, 'noi'); n_khac = to([o['khac'][k] for k in sorted(o['khac'])], 3, ra, 'khac')
    so_o = len(o['to']) + len(o['noi']) + len(o['khac'])
    tong['to'] += n_to; tong['noi'] += n_noi; tong['khac'] += n_khac; tong['o'] += so_o
    print(f'chương {c}: {len(m)} cảnh × {len(luc)} lúc → {n_to} tờ to · {len(m) - 1} chỗ nối → {n_noi} tờ noi · {len(ev)} chỗ lạ (máy thấy {n_ev}) → {n_khac} tờ khac · {so_o} ô')
print(f'TỔNG {tong["o"]} ô · {tong["to"]} tờ to · {tong["noi"]} tờ noi · {tong["khac"]} tờ khac — phải mở hết từng tờ bằng mắt, ghi vào soat-video/da-mo.txt')
