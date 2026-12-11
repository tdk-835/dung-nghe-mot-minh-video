# python cong-cu/kiem_soat.py <dự án> [chương ...]
# CỔNG BẮT BUỘC trước khi gửi anh bất cứ video nào (luat/SOAT.md). Thoát mã 1 = CHƯA ĐƯỢC GỬI.
# Kiểm từng chương:
#   1. soat_loi.js sạch (thoát mã 0)
#   2. đã chạy soat_video.py SAU lần dựng cuối (to-XX.jpg mới hơn xem-chuong-NN.mp4)
#   3. có soat-video/da-mo.txt ghi tên MỌI tờ to-XX.jpg đã mở bằng mắt (+ lỗi tìm được), mới hơn các tờ
# Nếu gửi bản ghép (video.mp4 / xem-video-*.mp4): bản ghép phải mới hơn mọi chương.
import glob, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8'); sys.stderr.reconfigure(encoding='utf-8')

if len(sys.argv) < 2: sys.exit('python cong-cu/kiem_soat.py <dự án> [chương ...]')
P = sys.argv[1].rstrip('/\\'); BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
chuong = sys.argv[2:] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
loi = []; mt = os.path.getmtime
for c in chuong:
    d = os.path.join(P, f'chuong-{c}'); v = os.path.join(d, f'xem-chuong-{c}.mp4'); sv = os.path.join(d, 'soat-video')
    if not os.path.exists(v): loi.append(f'chương {c}: chưa có video xem-chuong-{c}.mp4'); continue
    r = subprocess.run(['node', os.path.join(BO, 'cong-cu', 'soat_loi.js'), d], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0: loi.append(f'chương {c}: soat_loi.js còn lỗi — chạy lại và sửa')
    to = sorted(glob.glob(os.path.join(sv, 'to-*.jpg')))
    if not to: loi.append(f'chương {c}: chưa chạy soat_video.py'); continue
    if min(mt(f) for f in to) < mt(v): loi.append(f'chương {c}: video dựng lại SAU lần soát — chạy lại soat_video.py rồi mở lại hết các tờ')
    dm = os.path.join(sv, 'da-mo.txt')
    if not os.path.exists(dm): loi.append(f'chương {c}: chưa có soat-video/da-mo.txt (ghi tên từng tờ đã mở + lỗi tìm được)'); continue
    if mt(dm) < max(mt(f) for f in to): loi.append(f'chương {c}: da-mo.txt cũ hơn các tờ soát — mở lại các tờ mới')
    ghi = open(dm, encoding='utf-8').read()
    thieu = [os.path.basename(f) for f in to if os.path.basename(f) not in ghi]
    if thieu: loi.append(f'chương {c}: chưa mở tờ {", ".join(thieu)}')
ghep = [f for f in [os.path.join(P, 'video.mp4')] + glob.glob(os.path.join(P, 'xem-video*.mp4')) if os.path.exists(f)]
cv = [os.path.join(P, f'chuong-{c}', f'xem-chuong-{c}.mp4') for c in chuong]
cv = [f for f in cv if os.path.exists(f)]
for g in (ghep if len(sys.argv) == 2 else []):  # chỉ kiểm bản ghép khi gửi bản dài (không chỉ định chương)
    if cv and mt(g) < max(mt(f) for f in cv): loi.append(f'{os.path.basename(g)} cũ hơn video chương — ghép lại trước khi gửi bản dài')
if loi:
    print('CHƯA ĐƯỢC GỬI (luat/SOAT.md):'); [print(' -', x) for x in loi]; sys.exit(1)
print(f'Qua cổng soát: {len(chuong)} chương — nhớ báo anh bằng con số (mẫu cuối luat/SOAT.md).')
