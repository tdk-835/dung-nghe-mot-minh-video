# -*- coding: utf-8 -*-
"""THỐNG KÊ SOÁT — đo báo nhầm + lỗi lọt sau mỗi tập (luat/SOAT.md mục 11), 0 credit, chỉ đọc + ghi báo cáo:
  python cong-cu/thong_ke_soat.py <dự án>
Đọc kết luận người đã ghi để biết máy báo ĐÚNG hay NHẦM:
  · máy nghe   soat-nghe.txt (CẦN NGHE câu N)     ↔ soat-nghe-da-nghe.txt  « câu N máy nhầm » / « câu N lỗi thật: … »
  · liền mạch  soat-lien.txt (CẦN KIỂM)           ↔ soat-lien-da-xem.txt   mỗi dòng « máy nhầm » / « cố ý » / « lỗi thật »
  · khung lạ   ô LẠ tờ khac- (#02 #05 #08 #11)    ↔ da-mo.txt: ok = máy nhầm · cố ý / lỗi = máy đúng
  · hai người soát: số lỗi mỗi người tìm, số ô LỆCH (doi-chieu.txt)
  · LỖI LỌT: <dự án>/loi-lot.txt — lỗi anh bắt SAU khi đã qua cổng, mỗi dòng « chương NN · cảnh N · lỗi gì · tầng lẽ ra bắt (vd 4.2) »
Ra: <dự án>/thong-ke-soat.md + thêm một dòng vào bo/luat/SO-LIEU-SOAT.tsv (số liệu kênh qua các tập).
Gợi ý chỉnh: máy nào báo nhầm > 60 % → nới ngưỡng / sửa máy · tầng nào có lỗi lọt → thêm điều soát / lỗi mẫu vào thu_soat.py."""
import datetime, glob, json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
if len(sys.argv) < 2: sys.exit(__doc__)
P = sys.argv[1].rstrip('/\\'); BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
doc = lambda f: open(f, encoding='utf-8').read() if os.path.exists(f) else ''
dem = {k: [0, 0, 0] for k in ('nghe', 'lien', 'khac')}   # [máy báo, người kết luận nhầm, người kết luận đúng]
so_o = loi1 = loi2 = lech = 0; dong = []; nghe_kl = []
for d in sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]'))):
    c = d[-2:]
    gi = dict(re.findall(r'^CẦN NGHE\s+câu (\d+) @[\d.]+s \((\d+)%\)', doc(os.path.join(d, 'soat-nghe.txt')), re.M)); co = set(gi); dem['nghe'][0] += len(co)
    for n, v in re.findall(r'câu\s*(\d+)\D*?(máy nhầm|lỗi thật)', doc(os.path.join(d, 'soat-nghe-da-nghe.txt')), re.I):
        if n in co: dem['nghe'][1 if 'nhầm' in v.lower() else 2] += 1; nghe_kl.append((c, n, int(gi[n]), 'nham' if 'nhầm' in v.lower() else 'that'))
    sv = os.path.join(d, 'soat-video'); ot = doc(os.path.join(sv, 'o.tsv'))
    so_o += sum(1 for x in ot.splitlines() if x and not x.startswith('#'))
    A = doc(os.path.join(sv, 'da-mo.txt')); B = doc(os.path.join(sv, 'da-mo-2.txt'))
    loi1 += len(re.findall(r'#\d+\s*[:·\-–]?\s*lỗi', A)); loi2 += len(re.findall(r'#\d+\s*[:·\-–]?\s*lỗi', B))
    lech += len(re.findall(r'^\s*LỆCH', doc(os.path.join(sv, 'doi-chieu.txt')), re.M))
    for ma, so, v in re.findall(r'(khac-\d+#(\d+))\s*[:·\-–]?\s*(ok|lỗi|cố ý)', A):
        if int(so) % 3 == 2: dem['khac'][0] += 1; dem['khac'][1 if v == 'ok' else 2] += 1
sl = doc(os.path.join(P, 'soat-lien.txt')); dem['lien'][0] = len(re.findall(r'^\s*-?\s*CẦN KIỂM', sl, re.M))
for v in re.findall(r'(máy nhầm|cố ý|lỗi thật)', doc(os.path.join(P, 'soat-lien-da-xem.txt')), re.I): dem['lien'][1 if 'nhầm' in v.lower() else 2] += 1
lot = [x.strip() for x in doc(os.path.join(P, 'loi-lot.txt')).splitlines() if x.strip() and not x.startswith('#')]
tang = {}
for x in lot:
    m = re.search(r'tầng\s*([\d.]+)', x); tang[m.group(1) if m else '?'] = tang.get(m.group(1) if m else '?', 0) + 1
TEN = {'nghe': 'Máy nghe giọng (soat_nghe)', 'lien': 'Liền mạch (soat_lien)', 'khac': 'Khung lạ (soat_video tờ khac-)'}
ra = [f'# Thống kê soát · {os.path.basename(P)} · {datetime.date.today().isoformat()}', '', '| Máy | Báo | Đã kết luận | Nhầm | Tỉ lệ nhầm | Gợi ý |', '|---|---|---|---|---|---|']
for k, (bao, nham, dung) in dem.items():
    kl = nham + dung; tl = nham / kl if kl else None
    goi = '' if tl is None else ('NỚI NGƯỠNG / SỬA MÁY — báo nhầm nhiều, người sẽ quen bỏ qua' if tl > 0.6 else 'ổn' if tl < 0.3 else 'theo dõi')
    ra.append(f'| {TEN[k]} | {bao} | {kl}{" (thiếu " + str(bao - kl) + ")" if kl < bao else ""} | {nham} | {"—" if tl is None else f"{tl:.0%}"} | {goi} |')
ra += ['', f'Hai người soát: {so_o} ô · người 1 bắt {loi1} lỗi · người 2 bắt {loi2} lỗi · lệch {lech} ô' + (' — người 2 không bắt thêm gì: xem lại cách soát của người 2' if so_o and loi2 == 0 and loi1 > 0 else ''),
       f'LỖI LỌT (anh bắt sau cổng): {len(lot)}' + ('' if not lot else ' — theo tầng: ' + ' · '.join(f'{k}: {v}' for k, v in sorted(tang.items())))]
ra += [f'- {x}' for x in lot]
if lot: ra.append('→ Mỗi lỗi lọt: thêm một lỗi mẫu tương ứng vào thu_soat.py (máy) hoặc một điều vào bảng soát ô 4.2 (mắt), để không lọt lần hai.')
open(os.path.join(P, 'thong-ke-soat.md'), 'w', encoding='utf-8').write('\n'.join(ra) + '\n')
tsv = os.environ.get('DN_SO_LIEU') or os.path.join(BO, 'luat', 'SO-LIEU-SOAT.tsv'); moi = not os.path.exists(tsv)
with open(tsv, 'a', encoding='utf-8') as g:
    if moi: g.write('ngay\tdu_an\to\tnghe_bao\tnghe_nham\tlien_bao\tlien_nham\tkhac_bao\tkhac_nham\tnguoi1_loi\tnguoi2_loi\tlech\tlot\n')
    g.write('\t'.join(map(str, [datetime.date.today().isoformat(), os.path.basename(P), so_o, dem['nghe'][0], dem['nghe'][1], dem['lien'][0], dem['lien'][1], dem['khac'][0], dem['khac'][1], loi1, loi2, lech, len(lot)])) + '\n')
print('\n'.join(ra))
# MÓN 7 — tự chỉnh ngưỡng máy nghe: gom kết luận từng câu qua các tập; đủ ≥ 30 câu thì chỉ còn báo câu giống < ngưỡng
LUAT = os.path.dirname(tsv); nt = os.path.join(LUAT, 'SO-LIEU-NGHE.tsv')
cu = [x for x in (open(nt, encoding='utf-8').read().splitlines() if os.path.exists(nt) else ['ngay\tdu_an\tchuong\tcau\tgiong_pt\tket_luan']) if x.split('\t')[1:2] != [os.path.basename(P)]]
open(nt, 'w', encoding='utf-8').write('\n'.join(cu + [f'{datetime.date.today().isoformat()}\t{os.path.basename(P)}\t{c}\t{n}\t{g}\t{k}' for c, n, g, k in nghe_kl]) + '\n')
h = [x.split('\t') for x in open(nt, encoding='utf-8').read().splitlines()[1:] if x.strip()]
if len(h) >= 30:
    that = [int(x[4]) for x in h if x[5] == 'that']; nham = [int(x[4]) for x in h if x[5] == 'nham']
    tren = min(100, (max(that) if that else 90) + 3) / 100   # giữ báo MỌI câu giống bằng câu lỗi thật cao nhất + 3 % — không bỏ sót lỗi thật đã gặp
    nf = os.path.join(LUAT, 'NGUONG.json'); N = json.load(open(nf, encoding='utf-8')) if os.path.exists(nf) else {}
    N['nghe_can_nghe'] = tren; N['nghe_nguon'] = f'thong_ke_soat.py {datetime.date.today().isoformat()} · {len(h)} câu ({len(that)} lỗi thật)'
    json.dump(N, open(nf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    bot = sum(1 for g in nham if g / 100 >= tren)
    print(f'\nMáy nghe tự chỉnh: chỉ báo câu giống < {tren:.0%} → bớt {bot}/{len(nham)} báo nhầm, vẫn bắt {len(that)}/{len(that)} lỗi thật đã gặp')
else: print(f'\nMáy nghe: {len(h)}/30 câu có kết luận — đủ 30 thì tự chỉnh ngưỡng')
