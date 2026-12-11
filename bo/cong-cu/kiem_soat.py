# python cong-cu/kiem_soat.py <dự án> [chương ...]
# CỔNG BẮT BUỘC trước khi gửi anh bất cứ video nào (luat/SOAT.md bản 2). Thoát mã 1 = CHƯA ĐƯỢC GỬI.
# Kiểm từng chương:
#   1. soat_loi.js sạch · soat_giong.py sạch · soat_may.py QUA (chạy lại ngay lúc kiểm)
#   2. soat-ky-thuat.txt (soat_ky_thuat.py) mới hơn video chương và QUA
#   3. đã chạy soat_video.py SAU lần dựng cuối: mọi tờ to- / noi- / khac- mới hơn xem-chuong-NN.mp4
#   4. soat-video/da-mo.txt (người soát 1) + da-mo-2.txt (người soát 2, độc lập) kết luận TỪNG Ô trong o.tsv, mới hơn các tờ; doi_chieu: KHỚP, không còn ô lỗi
#   4b. dong.json (soat_lien.js) mới hơn canh.js; có cử động thì phải có tờ dong-
#   4c. máy nghe (soat_nghe.py, khi đã cài faster-whisper): soat-nghe.txt mới hơn giong.mp3, không LỖI; có CẦN NGHE thì soat-nghe-da-nghe.txt mới hơn nó
# Cả truyện:
#   5. soat-lien.txt (soat_lien.js) mới hơn mọi canh.js / bo-canh.js, không còn LỖI; có CẦN KIỂM thì soat-lien-da-xem.txt mới hơn nó
#   6. TIEN-DO.md ghi SAU lần mở tờ cuối và có ngày hôm nay (YYYY-MM-DD) — dòng ghi của lần gửi này (luat/SOAT.md mục 9)
# Bộ lỗi mẫu: cong-cu/.thu-soat-qua.txt (thu_soat.py bắt đủ) mới hơn mọi máy soát.
# Gửi bản ghép (không chỉ định chương): bản ghép mới hơn mọi chương + <dự án>/soat-ky-thuat.txt mới hơn video.mp4 và QUA.
import datetime, glob, importlib.util, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from doi_chieu import doi_chieu
CO_NGHE = importlib.util.find_spec('faster_whisper') is not None
sys.stdout.reconfigure(encoding='utf-8'); sys.stderr.reconfigure(encoding='utf-8')

if len(sys.argv) < 2: sys.exit('python cong-cu/kiem_soat.py <dự án> [chương ...]')
P = sys.argv[1].rstrip('/\\'); BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CC = os.path.join(BO, 'cong-cu')
chuong = [c[-2:] for c in sys.argv[2:]] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
loi = []; mt = lambda f: os.path.getmtime(f) if os.path.exists(f) else 0
def chay(*a): return subprocess.run(list(a), capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, PYTHONIOENCODING='utf-8'))
def qua(f): return os.path.exists(f) and (open(f, encoding='utf-8').read().splitlines() + ['', ''])[1].startswith('QUA')
def nguon_may(c):   # mọi thứ ảnh hưởng tới kết quả ba máy soát: đổi bất kỳ tệp nào → chạy lại
    d = os.path.join(P, f'chuong-{c}'); k = os.path.dirname(os.path.dirname(os.path.abspath(P)))
    ds = [os.path.join(d, x) for x in ('canh.js', 'loi.md', f'xem-chuong-{c}.mp4', 'hinh.mp4', os.path.join('giong', 'giong.mp3'), os.path.join('giong', 'moc.json'))]
    ds += [os.path.join(P, 'bo-canh.js'), os.path.join(k, 'kenh', 'nhan-vat.js'), os.path.join(BO, 'luat', 'BANG-MAU.json'), os.path.join(CC, 'dung', 'khung.html')]
    ds += glob.glob(os.path.join(BO, 'do-nghe', '*.js')) + [os.path.join(CC, x) for x in ('soat_loi.js', 'soat_giong.py', 'soat_may.py', 'kiem_soat.py')]
    return max(mt(f) for f in ds)
def may_soat(c):   # ba máy soát chạy lại khi có gì đổi từ lần qua trước (dấu .qua-may.txt), song song từng chương cho kịp hạn 10 phút của hook chan_gui
    d = os.path.join(P, f'chuong-{c}'); ra = []; dau = os.path.join(d, '.qua-may.txt')
    if mt(dau) > nguon_may(c): return ra
    if chay('node', os.path.join(CC, 'soat_loi.js'), d).returncode != 0: ra.append(f'chương {c}: soat_loi.js còn lỗi — chạy lại và sửa')
    if chay(sys.executable, os.path.join(CC, 'soat_giong.py'), P, f'chuong-{c}').returncode != 0: ra.append(f'chương {c}: soat_giong.py còn LỖI (luat/GIONG.md mục 4b)')
    if chay(sys.executable, os.path.join(CC, 'soat_may.py'), d).returncode != 0: ra.append(f'chương {c}: soat_may.py chưa QUA (luat/MAY-QUAY.md)')
    if not ra: open(dau, 'w', encoding='utf-8').write(f'soat_loi + soat_giong + soat_may QUA {datetime.datetime.now().isoformat(timespec="seconds")}\n')
    return ra
co_video = [c for c in chuong if os.path.exists(os.path.join(P, f'chuong-{c}', f'xem-chuong-{c}.mp4'))]
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(max_workers=3) as ex: KQ = dict(zip(co_video, ex.map(may_soat, co_video)))
da_mo_moi = 0
for c in chuong:
    d = os.path.join(P, f'chuong-{c}'); v = os.path.join(d, f'xem-chuong-{c}.mp4'); sv = os.path.join(d, 'soat-video')
    if not os.path.exists(v): loi.append(f'chương {c}: chưa có video xem-chuong-{c}.mp4'); continue
    loi += KQ.get(c, [])
    kt = os.path.join(d, 'soat-ky-thuat.txt')
    if mt(kt) < mt(v): loi.append(f'chương {c}: chưa chạy soat_ky_thuat.py sau lần dựng cuối')
    elif not qua(kt): loi.append(f'chương {c}: soat-ky-thuat.txt còn lỗi kỹ thuật — sửa, dựng lại')
    to = sorted(glob.glob(os.path.join(sv, 'to-*.jpg'))); cac = sorted(glob.glob(os.path.join(sv, '*.jpg')))
    if not to: loi.append(f'chương {c}: chưa chạy soat_video.py'); continue
    if not glob.glob(os.path.join(sv, 'noi-*.jpg')): loi.append(f'chương {c}: chưa có tờ chỗ nối noi-XX.jpg — chạy soat_video.py bản mới')
    if min(mt(f) for f in cac) < mt(v): loi.append(f'chương {c}: video dựng lại SAU lần soát — chạy lại soat_video.py rồi mở lại hết các tờ')
    dj, cj = os.path.join(d, 'dong.json'), os.path.join(d, 'canh.js')
    if mt(dj) < mt(cj): loi.append(f'chương {c}: dong.json cũ hơn canh.js — chạy soat_lien.js rồi soat_video.py (tờ cử động)')
    elif json.load(open(dj, encoding='utf-8')) and not glob.glob(os.path.join(sv, 'dong-*.jpg')): loi.append(f'chương {c}: có cử động mà chưa có tờ dong- — chạy lại soat_video.py')
    if mt(os.path.join(sv, 'o.tsv')) < mt(v): loi.append(f'chương {c}: chưa có o.tsv mới — chạy soat_video.py bản mới')
    for dm in (os.path.join(sv, 'da-mo.txt'), os.path.join(sv, 'da-mo-2.txt')):
        if os.path.exists(dm) and mt(dm) < max(mt(f) for f in cac): loi.append(f'chương {c}: {os.path.basename(dm)} cũ hơn các tờ soát — mở lại các tờ mới')
        da_mo_moi = max(da_mo_moi, mt(dm))
    ok, bao = doi_chieu(sv)
    if not ok: loi += [f'chương {c}: {x}' for x in bao[:12]] + ([f'chương {c}: … còn {len(bao) - 12} chỗ (python cong-cu/doi_chieu.py)'] if len(bao) > 12 else [])
    sn, snx, gm = os.path.join(d, 'soat-nghe.txt'), os.path.join(d, 'soat-nghe-da-nghe.txt'), os.path.join(d, 'giong', 'giong.mp3')
    if CO_NGHE:
        if mt(sn) < mt(gm): loi.append(f'chương {c}: chưa chạy soat_nghe.py (máy nghe giọng) sau lần đọc giọng cuối')
        else:
            l2 = (open(sn, encoding='utf-8').read().splitlines() + ['', ''])[1]
            if 'MÁY BẮT' in l2: loi.append(f'chương {c}: soat-nghe.txt còn LỖI — đọc lại câu đó')
            if 'CẦN NGHE' in l2 and mt(snx) < mt(sn): loi.append(f'chương {c}: soat-nghe.txt có câu CẦN NGHE — nghe từng câu, ghi kết luận vào soat-nghe-da-nghe.txt')
# bộ lỗi mẫu: máy soát phải còn bắt đủ lỗi cài sẵn sau lần sửa cuối
may_soat_tep = [os.path.join(CC, f) for f in ('soat_loi.js', 'soat_lien.js', 'soat_video.py', 'soat_ky_thuat.py', 'doi_chieu.py', 'thu_soat.py')]
if mt(os.path.join(CC, '.thu-soat-qua.txt')) < max(mt(f) for f in may_soat_tep): loi.append('máy soát đã sửa mà chưa chạy lại bộ lỗi mẫu: python cong-cu/thu_soat.py (phải BẮT ĐỦ)')
if not CO_NGHE: print('CẢNH BÁO: chưa cài máy nghe giọng (soat_nghe.py) — lỗi đọc sai dấu chưa được máy soát')
# 5. liền mạch cả truyện
sl, slx = os.path.join(P, 'soat-lien.txt'), os.path.join(P, 'soat-lien-da-xem.txt')
nguon = glob.glob(os.path.join(P, 'chuong-*', 'canh.js')) + [os.path.join(P, 'bo-canh.js')]
if not os.path.exists(sl): loi.append('chưa chạy soat_lien.js (liền mạch cả truyện)')
elif mt(sl) < max(mt(f) for f in nguon): loi.append('soat-lien.txt cũ hơn canh.js / bo-canh.js — chạy lại soat_lien.js')
else:
    t = open(sl, encoding='utf-8').read()
    if 'MÁY BẮT' in t: loi.append('soat-lien.txt còn LỖI liền mạch — sửa cảnh rồi chạy lại soat_lien.js')
    if 'CẦN KIỂM' in t and mt(slx) < mt(sl): loi.append('soat-lien.txt có chỗ CẦN KIỂM — mở xem từng chỗ, ghi kết luận vào soat-lien-da-xem.txt')
# 6. ghi tiến độ
td = os.path.join(P, 'TIEN-DO.md'); hom_nay = datetime.date.today().isoformat()
if da_mo_moi and (mt(td) < da_mo_moi or hom_nay not in open(td, encoding='utf-8').read()):
    loi.append(f'TIEN-DO.md chưa có dòng ghi lần soát này (ngày {hom_nay}, số ô đã mở, lỗi tìm / đã sửa — luat/SOAT.md mục 9)')
# bản ghép
ghep = [f for f in [os.path.join(P, 'video.mp4')] + glob.glob(os.path.join(P, 'xem-video*.mp4')) if os.path.exists(f)]
cv = [f for f in (os.path.join(P, f'chuong-{c}', f'xem-chuong-{c}.mp4') for c in chuong) if os.path.exists(f)]
if len(sys.argv) == 2:  # chỉ kiểm bản ghép khi gửi bản dài (không chỉ định chương)
    for g in ghep:
        if cv and mt(g) < max(mt(f) for f in cv): loi.append(f'{os.path.basename(g)} cũ hơn video chương — ghép lại trước khi gửi bản dài')
    gv, gk = os.path.join(P, 'video.mp4'), os.path.join(P, 'soat-ky-thuat.txt')
    if os.path.exists(gv):
        if mt(gk) < mt(gv): loi.append('bản ghép: chưa chạy soat_ky_thuat.py sau lần ghép cuối')
        elif not qua(gk): loi.append('bản ghép: soat-ky-thuat.txt còn lỗi kỹ thuật')
if loi:
    print('CHƯA ĐƯỢC GỬI (luat/SOAT.md):'); [print(' -', x) for x in loi]; sys.exit(1)
print(f'Qua cổng soát: {len(chuong)} chương — nhớ báo anh bằng con số (mẫu mục 9 luat/SOAT.md).')
