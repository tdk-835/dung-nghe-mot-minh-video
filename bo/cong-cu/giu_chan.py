# -*- coding: utf-8 -*-
"""GIỮ CHÂN SAU ĐĂNG — vòng số liệu khán giả thật (luat/SOAT.md mục 13), 0 credit, không cần vidIQ:
  python cong-cu/giu_chan.py <dự án>
Đầu vào: <dự án>/giu-chan.csv — tải từ YouTube Studio (Số liệu phân tích → Chế độ nâng cao → Tỷ lệ giữ chân người xem → Xuất CSV)
  khoảng 7 ngày sau khi đăng. Máy tự nhận hai cột số: vị trí trong video (% hoặc giây) và % người xem còn lại.
  Không tải được thì chụp biểu đồ gửi Claude, Claude đọc số ghi tay cùng mẫu « vị trí %,giữ chân % » mỗi dòng.
Làm:
  · ghép đường giữ chân với từng cảnh (mốc cảnh từ moc.json, giãn theo độ dài video.mp4) → độ rơi mỗi cảnh (% người xem mất / phút)
  · 30 giây đầu: còn bao nhiêu % ở giây 30 · 10 cảnh rơi dốc nhất (kèm vì sao nghi: dài / có hù / không)
  · ĐỘ SỢ THẬT (món 6): mỗi cú hù ("hu": true trong tieng.json) đo giữ chân 20 s sau so với 20 s trước — cú hù làm người xem Ở LẠI hay BỎ ĐI
Ghi số liệu kênh: luat/SO-LIEU-GIU-CHAN.tsv (mỗi cảnh một dòng) + luat/SO-LIEU-HU.tsv (mỗi cú hù một dòng).
Đủ số liệu (≥ 2 tập) → tự tính lại ngưỡng cảnh dài cho soat_hay.py, ghi luat/NGUONG.json (soat_hay đọc tệp này thay ngưỡng đoán).
Ra: <dự án>/giu-chan.txt."""
import csv, glob, json, os, re, statistics, subprocess, sys, datetime
sys.stdout.reconfigure(encoding='utf-8')
BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LUAT = os.environ.get('DN_LUAT') or os.path.join(BO, 'luat')
def dai_tep(f):
    try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout)
    except Exception: return 0.0
so = lambda x: float(re.sub(r'[^\d.\-]', '', x.replace(',', '.'))) if re.search(r'\d', x or '') else None
mm = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'

def doc_csv(f, dv):
    dong = []
    for r in csv.reader(open(f, encoding='utf-8-sig')):
        v = [so(x) for x in r]; v = [x for x in v if x is not None]
        if len(v) >= 2: dong.append((v[0], v[-1]))
    if not dong: return []
    mx = max(x for x, _ in dong)
    if mx <= 100.5 and (dv > 101 or mx > dv * 1.2): dong = [(x / 100 * dv, y) for x, y in dong]   # cột vị trí là % (0–100)
    elif mx <= 1.01: dong = [(x * dv, y) for x, y in dong]                     # tỉ lệ 0–1
    if max(y for _, y in dong) <= 1.01: dong = [(x, y * 100) for x, y in dong]
    return sorted(dong)
def giu(dong, t):   # % còn lại ở giây t (nội suy)
    for (a, x), (b, y) in zip(dong, dong[1:]):
        if a <= t <= b: return x + (y - x) * (t - a) / max(1e-9, b - a)
    return dong[0][1] if t < dong[0][0] else dong[-1][1]

def lam(P):
    vid = os.path.join(P, 'video.mp4'); dv = dai_tep(vid); f = os.path.join(P, 'giu-chan.csv')
    if not os.path.exists(f): sys.exit(f'chưa có {f} — tải CSV từ YouTube Studio (xem đầu tệp này)')
    dong = doc_csv(f, dv)
    if len(dong) < 10: sys.exit('giu-chan.csv quá ít điểm (< 10)')
    tieng = json.load(open(os.path.join(P, 'tieng.json'), encoding='utf-8')) if os.path.exists(os.path.join(P, 'tieng.json')) else []
    canh, hu, goc = [], [], 0.0
    for d in sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]'))):
        mf = os.path.join(d, 'giong', 'moc.json')
        if not os.path.exists(mf): continue
        m = json.load(open(mf, encoding='utf-8')); c = int(d[-2:])
        dai = dai_tep(os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
        bd = [0.0 if i == 0 else max(0.0, x['bat_dau'] - (x.get('lang_truoc') or 0) - 0.1) for i, x in enumerate(m)]; kt = bd[1:] + [dai]
        huc = {x['canh'] for x in tieng if x.get('chuong') == c and x.get('hu')}
        for i in range(len(m)): canh.append([c, i + 1, goc + bd[i], goc + kt[i], int(i + 1 in huc)])
        for x in tieng:
            if x.get('chuong') == c and x.get('hu') and 0 < x.get('canh', 0) <= len(m): hu.append((c, x['canh'], goc + bd[x['canh'] - 1] + x.get('giay', 0)))
        goc += dai
    k = dv / goc if goc and dv else 1.0   # giãn mốc theo video thật (bản ghép có thể khác tổng chương chút ít)
    for x in canh: x[2] *= k; x[3] *= k
    hu = [(c, n, t * k) for c, n, t in hu]
    roi = []; BO_DAU = 30 if dv >= 300 else 0   # video dài: bỏ 30 s đầu (ai cũng rơi mạnh) khỏi xếp hạng + hiệu chỉnh
    for c, n, a, b, h in canh:
        if b - a < 1: continue
        roi.append((c, n, a, b - a, h, (giu(dong, a) - giu(dong, b)) / (b - a) * 60))
    tb = statistics.median(r[5] for r in roi if r[2] >= BO_DAU) if any(r[2] >= BO_DAU for r in roi) else 0
    hq = [(c, n, t, giu(dong, max(0, t - 20)) - giu(dong, t), giu(dong, t) - giu(dong, min(dv, t + 20))) for c, n, t in hu]
    ra = [f'Giữ chân sau đăng · {os.path.basename(P)} · {len(dong)} điểm · video {mm(dv)}',
          f'Giây 30: còn {giu(dong, 30):.0f} % · giữa video: {giu(dong, dv / 2):.0f} % · cuối: {giu(dong, dv * 0.98):.0f} % · rơi trung vị {tb:.1f} %/phút', '',
          f'10 cảnh rơi dốc nhất{" sau giây 30" if BO_DAU else ""} (người xem bỏ đi):']
    for c, n, a, dd, h, r in sorted((x for x in roi if x[2] >= BO_DAU), key=lambda r: -r[5])[:10]:   # bỏ 30 s đầu (ai cũng rơi mạnh, báo riêng ở dòng trên)
        ra.append(f'  chương {c:02d} cảnh {n} ở {mm(a)} · {dd:.1f}s · rơi {r:.1f} %/phút (×{r / tb:.1f} trung vị){" · có cú hù" if h else ""}{" · cảnh dài" if dd > 12 else ""}' if tb else f'  chương {c:02d} cảnh {n}')
    ra += ['', 'ĐỘ SỢ THẬT — cú hù giữ người xem hay đuổi đi (rơi 20 s trước → 20 s sau, % người xem):']
    for c, n, t, truoc, sau in hq:
        ra.append(f'  chương {c:02d} cảnh {n} ở {mm(t)}: trước {truoc:.1f} · sau {sau:.1f} → ' + ('GIỮ ĐƯỢC (rơi chậm lại)' if sau < truoc * 0.8 else 'ĐUỔI ĐI (rơi nhanh hơn)' if sau > truoc * 1.2 else 'không đổi'))
    if not hq: ra.append('  (tieng.json không có cú hù nào)')
    open(os.path.join(P, 'giu-chan.txt'), 'w', encoding='utf-8').write('\n'.join(ra) + '\n')
    # số liệu kênh
    hom = datetime.date.today().isoformat(); da = os.path.basename(P)
    def them(ten, dau, hang):
        f = os.path.join(LUAT, ten); cu = open(f, encoding='utf-8').read().splitlines() if os.path.exists(f) else [dau]
        cu = [x for x in cu if not x.split('\t')[1:2] == [da]]   # chạy lại cùng dự án → thay số cũ
        open(f, 'w', encoding='utf-8').write('\n'.join(cu + hang) + '\n')
    them('SO-LIEU-GIU-CHAN.tsv', 'ngay\tdu_an\tchuong\tcanh\tdai\thu\troi_phut\troi_so_trung_vi', [f'{hom}\t{da}\t{c}\t{n}\t{dd:.1f}\t{h}\t{r:.2f}\t{r / tb if tb else 0:.2f}' for c, n, a, dd, h, r in roi if a >= BO_DAU])   # 30 s đầu không vào hiệu chỉnh (rơi tự nhiên)
    them('SO-LIEU-HU.tsv', 'ngay\tdu_an\tchuong\tcanh\tgiay\troi_truoc\troi_sau', [f'{hom}\t{da}\t{c}\t{n}\t{t:.1f}\t{a:.2f}\t{b:.2f}' for c, n, t, a, b in hq])
    print('\n'.join(ra)); hieu_chinh()

def hieu_chinh():
    """≥ 2 tập: tìm độ dài cảnh mà từ đó người xem rơi nhanh hơn hẳn → ngưỡng CẢNH DÀI cho soat_hay (luat/NGUONG.json)."""
    f = os.path.join(LUAT, 'SO-LIEU-GIU-CHAN.tsv')
    if not os.path.exists(f): return
    h = [x.split('\t') for x in open(f, encoding='utf-8').read().splitlines()[1:] if x.strip()]
    if len({x[1] for x in h}) < 2: print('\n(hiệu chỉnh ngưỡng: cần ≥ 2 tập có số liệu giữ chân — hiện 1)'); return
    for nguong in (8, 10, 12, 14, 16):   # chặn trong 8–16 s: số liệu ít thì không kéo ngưỡng về mức vô lý
        dai = [float(x[7]) for x in h if float(x[4]) > nguong]; ngan = [float(x[7]) for x in h if float(x[4]) <= nguong]
        if len(dai) >= 5 and len(ngan) >= 5 and statistics.median(dai) > 1.3 * statistics.median(ngan): break
    else: nguong = None
    nf = os.path.join(LUAT, 'NGUONG.json'); N = json.load(open(nf, encoding='utf-8')) if os.path.exists(nf) else {}
    if nguong: N['canh_dai'] = nguong; N['canh_dai_nguon'] = f'giu_chan.py {datetime.date.today().isoformat()} · {len({x[1] for x in h})} tập · {len(h)} cảnh'
    json.dump(N, open(nf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'\nHiệu chỉnh: cảnh dài > {nguong}s làm người xem rơi nhanh hơn 1,3 lần → soat_hay dùng ngưỡng này' if nguong else '\nHiệu chỉnh: chưa thấy độ dài cảnh nào làm rơi nhanh hơn hẳn — giữ ngưỡng cũ')

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    lam(sys.argv[1].rstrip('/\\'))
