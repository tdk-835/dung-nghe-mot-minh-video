# python cong-cu/soat_video.py <dự án> [chương ...] [--luc 0.3,0.8]
# Rút khung từ VIDEO THẬT đã dựng (chuong-NN/xem-chuong-NN.mp4), mỗi cảnh (= mỗi câu trong moc.json) ở các thời điểm --luc,
# ghép thành tờ soát 4 cột × 3 hàng (12 ô/tờ, mỗi ô 640×360, có nhãn "chương cảnh @lúc") → <chương>/soat-video/to-XX.jpg.
# Dùng ở bước g (soát đủ mọi cảnh trước khi gửi video dài): mở HẾT các tờ, đếm số ô đã mở, ghi vào TIEN-DO.md.
import json, os, subprocess, sys, glob

args = [a for a in sys.argv[1:] if not a.startswith('--')]
luc = [0.3, 0.8]
for a in sys.argv[1:]:
    if a.startswith('--luc'):
        luc = [float(x) for x in a.split('=', 1)[1].split(',')] if '=' in a else luc
if not args: sys.exit(__doc__ if __doc__ else 'python cong-cu/soat_video.py <dự án> [chương ...]')
P = args[0].rstrip('/\\')
chuong = args[1:] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
FONT = "C\\:/Windows/Fonts/arial.ttf" if os.name == 'nt' else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
tong = 0
for c in chuong:
    d = os.path.join(P, f'chuong-{c}'); v = os.path.join(d, f'xem-chuong-{c}.mp4'); mf = os.path.join(d, 'giong', 'moc.json')
    if not (os.path.exists(v) and os.path.exists(mf)): print(f'bỏ qua chương {c}: thiếu video hoặc moc.json'); continue
    m = json.load(open(mf, encoding='utf-8')); ra = os.path.join(d, 'soat-video'); os.makedirs(ra, exist_ok=True)
    for f in glob.glob(os.path.join(ra, '*.jpg')): os.remove(f)
    o = []
    for n in range(1, len(m) + 1):
        a = m[n - 1]['bat_dau']; b = m[n]['bat_dau'] if n < len(m) else m[n - 1]['ket_thuc']
        for f in luc:
            p = os.path.join(ra, f'_o{len(o):03d}.jpg')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a + (b - a) * f:.2f}', '-i', v, '-frames:v', '1', '-vf',
                            f"scale=640:360,drawtext=fontfile='{FONT}':text='{c} c{n} @{f}':x=6:y=6:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6", p], check=True)
            o.append(p)
    for k in range(0, len(o), 12):
        nh = o[k:k + 12]; n_ = len(nh); inp = []
        for f in nh: inp += ['-i', f]
        lay = '|'.join(f'{(i % 4) * 640}_{(i // 4) * 360}' for i in range(n_))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex',
                        f'xstack=inputs={n_}:layout={lay}:fill=black' if n_ > 1 else 'null', os.path.join(ra, f'to-{k // 12 + 1:02d}.jpg')], check=True)
    for f in o: os.remove(f)
    so = len(glob.glob(os.path.join(ra, 'to-*.jpg'))); tong += len(o)
    print(f'chương {c}: {len(m)} cảnh × {len(luc)} lúc = {len(o)} ô → {so} tờ ở {ra}')
print(f'TỔNG {tong} ô — phải mở hết từng tờ bằng mắt, đối chiếu bảng "Lỗi anh từng bắt" (luat/HINH.md)')
