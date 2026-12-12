# python cong-cu/ghep_tieng.py <dự án> <N> <thư mục đề xuất>  — thay mọi mục KHAI TAY của chương N bằng <đề xuất>/chNN.json (đã kiểm: cảnh có thật, đủ trường, loai có thật, hù am 0,7–0,9),
# giữ mục máy gắn (c<N>-song/cheo-…), ghi tệp tạm rồi đổi tên, xoá tệp tiếng cũ để tieng_dong.py tạo lại. Quy trình: luat/TIENG.md cuối tờ; mẫu giao việc: luat/TIENG-DE-XUAT.md
import json, os, sys, subprocess
sys.stdout.reconfigure(encoding='utf-8')
DA, N, DX = sys.argv[1], int(sys.argv[2]), sys.argv[3]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tieng_dong import LOAI as _L, LIEN as _N
LOAI = set(_L) | set(_N) | {'hu', 'nghet'}
moc = json.load(open(f'{DA}/chuong-{N:02d}/giong/moc.json', encoding='utf-8')); n = len(moc)
d = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{DA}/chuong-{N:02d}/giong/giong.mp3'],capture_output=True,text=True).stdout)
bd = [0] + [max(0, m['bat_dau'] - (m.get('lang_truoc') or 0) - 0.1) for m in moc[1:]]; kt = bd[1:] + [d]
P = json.load(open(f'{DX}/ch{N:02d}.json', encoding='utf-8')); loi = []; ten = set()
for x in P:
    for k in ('ten','loai','canh','giay','dai','am'):
        if k not in x: loi.append(f"{x.get('ten')}: thiếu {k}")
    x['chuong'] = N
    if x.get('loai') not in LOAI: loi.append(f"{x.get('ten')}: loai {x.get('loai')} chưa có")
    if x.get('loai') == 'cheo' or (x.get('loai') == 'song' and not x.get('nen')): loi.append(f"{x['ten']}: song/cheo để máy gắn")
    c = int(x.get('canh', 0))
    if not 1 <= c <= n: loi.append(f"{x.get('ten')}: cảnh {c} không có (chỉ {n})")
    elif not x.get('nen') and float(x['giay']) > kt[c-1] - bd[c-1]: loi.append(f"{x['ten']}: giây {x['giay']} quá cảnh {c} dài {kt[c-1]-bd[c-1]:.2f}")
    if x['ten'] in ten: loi.append(f"trùng tên {x['ten']}")
    ten.add(x['ten'])
    if x.get('hu') and not 0.7 <= x['am'] <= 0.9: loi.append(f"{x['ten']}: hù am {x['am']}")
rieng = [x for x in P if not x.get('nen')]
if not 3 <= len(rieng) <= 8: print(f"  ⚠ {len(rieng)} tiếng riêng (luật 3–5)")
if loi: print('\n'.join('  ⛔ ' + l for l in loi)); sys.exit(1)
tj = f'{DA}/tieng.json'; T = json.load(open(tj, encoding='utf-8'))
may = lambda x: x['loai'] in ('song','cheo') and x['ten'].startswith(f'c{N}-')   # mục máy gắn
cu = [x for x in T if x.get('chuong') == N and not may(x)]
T = [x for x in T if not (x.get('chuong') == N and not may(x))] + P
json.dump(T, open(tj + '.tam', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(tj + '.tam', tj)
giu = {x['ten'] for x in cu} & ten
print(f"chương {N}: {n} cảnh · cũ {len(cu)} mục riêng → mới {len(rieng)} riêng + {len(P)-len(rieng)} nền · giữ tên {len(giu)}, bỏ {len(cu)-len(giu)}")
for x in cu + P:   # xoá hết tệp cũ của các mục này → tieng_dong.py tạo lại đúng so/cach/dai mới
    f = f"{DA}/tieng/{x['ten']}.mp3"
    if os.path.exists(f): os.remove(f)
