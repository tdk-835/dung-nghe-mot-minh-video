# -*- coding: utf-8 -*-
"""SOÁT HAY — máy đo nhịp cả truyện (luat/SOAT.md tầng 7), 0 credit, chỉ đọc:
  python cong-cu/soat_hay.py <dự án>
Máy KHÔNG phán hay / dở — chỉ chỉ ra chỗ ĐÁNG NGHI để anh xem kỹ:
  · 30 giây đầu: câu lời đầu tiên vào lúc mấy giây · số lần cắt cảnh · cú hù đầu tiên ở giây thứ mấy
  · cảnh dài: cảnh > CANH_DAI giây · cảnh > TINH_DAI giây mà hình gần như đứng yên (đo trên video chương, nếu có)
  · khoảng lặng: giữa hai câu lời > LANG_DAI giây mà không có tiếng hù / tiếng động
  · cú hù: khoảng dài nhất không có cú hù ("hu": true trong tieng.json) > HU_CACH giây
  · tốc độ kể: số từ / phút lúc đang nói, mỗi chương — ngoài TU_PHUT là quá chậm / quá vội
Ngưỡng là ngưỡng TẠM — chỉnh theo số liệu kênh (thong_ke_soat.py) và nhận xét của anh.
Ra: <dự án>/soat-hay.txt (dòng 2 « CẦN XEM n chỗ » hoặc « KHÔNG CÓ CHỖ ĐÁNG NGHI »)
    <dự án>/soat-hay-anh.md (bảng hỏi cho anh — tạo nếu chưa có; anh xem liền một mạch rồi trả lời)."""
import glob, json, os, re, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
CANH_DAI, TINH_DAI, LANG_DAI, HU_CACH, TU_PHUT = 12.0, 6.0, 2.5, 180.0, (120, 185)
HOOK_LOI, HOOK_CAT, HOOK_HU = 3.0, 4, 30.0
_NF = os.path.join(os.environ.get('DN_LUAT') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'luat'), 'NGUONG.json')
if os.path.exists(_NF): CANH_DAI = float(json.load(open(_NF, encoding='utf-8')).get('canh_dai', CANH_DAI))   # giu_chan.py tự chỉnh theo khán giả thật   # 30 giây đầu: lời vào trước 3 s · ≥ 4 lần cắt · cú hù trước giây 30

def dai_tep(f):
    try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout)
    except Exception: return 0.0
def dong_video(v, w=64, h=36, fps=4):   # độ chuyển động theo thời gian (trung bình |khung − khung trước|, 4 khung / giây)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f'fps={fps},scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
    return np.concatenate([[0.0], np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))]), fps
mm = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'

def soat(P):
    ch = sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
    tieng = json.load(open(os.path.join(P, 'tieng.json'), encoding='utf-8')) if os.path.exists(os.path.join(P, 'tieng.json')) else []
    bao, so, goc, cat, hu, loi_dau = [], [], 0.0, [], [], None
    for d in ch:
        c = int(d[-2:]); mf = os.path.join(d, 'giong', 'moc.json')
        if not os.path.exists(mf): continue
        m = json.load(open(mf, encoding='utf-8')); v = os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')
        dai = dai_tep(v) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
        bd = [0.0 if i == 0 else max(0.0, x['bat_dau'] - (x.get('lang_truoc') or 0) - 0.1) for i, x in enumerate(m)]; kt = bd[1:] + [dai]
        cat += [goc + t for t in bd]
        if loi_dau is None and m: loi_dau = goc + m[0]['bat_dau']
        ev = []   # mọi tiếng động (trừ nền nơi chốn) của chương, giây tính từ đầu chương
        for x in tieng:
            if x.get('chuong') != c or not 0 < x.get('canh', 0) <= len(m): continue
            t = bd[x['canh'] - 1] + x.get('giay', 0)
            if x.get('hu'): hu.append(goc + t)
            if not x.get('nen'): ev.append(t)
        dt = lambda i: kt[i] - bd[i]
        for i in range(len(m)):
            if dt(i) > CANH_DAI: bao.append(f'CẢNH DÀI  chương {d[-2:]} cảnh {i + 1} · {dt(i):.1f}s (ở {mm(goc + bd[i])}) — có lý do giữ lâu không, có gì chuyển động không?')
        if os.path.exists(v):
            e, f = dong_video(v)
            for i in range(len(m)):
                if dt(i) <= TINH_DAI: continue
                seg = e[int(bd[i] * f) + 1:int(kt[i] * f)]
                if len(seg) and np.percentile(seg, 90) < 0.6: bao.append(f'TĨNH LÂU  chương {d[-2:]} cảnh {i + 1} · {dt(i):.1f}s gần như đứng hình (chuyển động {np.percentile(seg, 90):.2f}) — thêm máy đẩy / cử động / cắt ngắn?')
        noi = [(x['ket_thuc'], y['bat_dau']) for x, y in zip(m, m[1:])]
        for a, b in noi:
            if b - a > LANG_DAI and not any(a - 0.3 <= t <= b + 0.3 for t in ev):
                bao.append(f'LẶNG DÀI  chương {d[-2:]} {mm(goc + a)}–{mm(goc + b)} · {b - a:.1f}s không lời, không tiếng động — chủ ý giữ nhịp hay hụt?')
        noi_s = sum(x['ket_thuc'] - x['bat_dau'] for x in m); tu = sum(len(re.findall(r'\w+', re.sub(r'\[[^\]]*\]', '', x.get('text', '')))) for x in m)
        tpp = tu / max(1e-6, noi_s) * 60
        so.append(f'chương {d[-2:]}: {len(m)} cảnh · {dai:.0f}s · trung bình {dai / max(1, len(m)):.1f}s/cảnh · kể {tpp:.0f} từ/phút')
        if not TU_PHUT[0] <= tpp <= TU_PHUT[1]: bao.append(f'TỐC ĐỘ KỂ chương {d[-2:]}: {tpp:.0f} từ/phút ({"chậm" if tpp < TU_PHUT[0] else "vội"}; tạm chuẩn {TU_PHUT[0]}–{TU_PHUT[1]})')
        goc += dai
    # 30 giây đầu
    n_cat = sum(1 for t in cat if 0 < t < 30); hu0 = min(hu) if hu else None
    so.insert(0, f'30 giây đầu: lời vào lúc {loi_dau or 0:.1f}s · {n_cat} lần cắt · cú hù đầu tiên ' + (f'ở {mm(hu0)}' if hu0 is not None else 'KHÔNG CÓ'))
    if (loi_dau or 0) > HOOK_LOI: bao.insert(0, f'MỞ ĐẦU   câu lời đầu vào lúc {loi_dau:.1f}s (> {HOOK_LOI:.0f}s) — người xem lướt đi trước khi nghe gì')
    if n_cat < HOOK_CAT: bao.insert(0, f'MỞ ĐẦU   chỉ {n_cat} lần cắt cảnh trong 30 giây đầu (< {HOOK_CAT}) — dễ thấy chậm')
    if hu0 is None or hu0 > HOOK_HU: bao.insert(0, f'MỞ ĐẦU   chưa có cú hù nào trong {HOOK_HU:.0f} giây đầu')
    hu = sorted(hu); moc = [0.0] + hu + [goc]
    if goc:
        k = max(range(len(moc) - 1), key=lambda j: moc[j + 1] - moc[j]); g = moc[k + 1] - moc[k]
        so.append(f'cú hù: {len(hu)} cú trong {mm(goc)} · khoảng không hù dài nhất {mm(moc[k])}–{mm(moc[k + 1])} ({g:.0f}s)')
        if g > HU_CACH: bao.append(f'ĐOẠN CHÙNG {mm(moc[k])}–{mm(moc[k + 1])}: {g:.0f}s không có cú hù nào (> {HU_CACH:.0f}s) — đoạn này giữ người xem bằng gì?')
    return so, bao

HOI = """# Soát hay — anh trả lời sau khi xem LIỀN MỘT MẠCH
Xem bản điện thoại (xem-video-dien-thoai.mp4), có tiếng, không tua, không dừng. Ghi mốc mm:ss khi thấy gì.
Mỗi câu ghi sau « Trả lời: ». Cổng ĐĂNG chỉ mở khi đủ mọi câu và dòng cuối « Kết luận: ĐĂNG ».

## 0. Đã xem liền một mạch trên điện thoại, có tiếng?
Trả lời:
## 1. 30 giây đầu có giữ anh lại xem tiếp không? Vì sao?
Trả lời:
## 2. Chỗ nào lê thê, muốn tua? (mm:ss)
Trả lời:
## 3. Cú hù nào ăn, cú nào hụt? (mm:ss)
Trả lời:
## 4. Twist có rõ, có bất ngờ không?
Trả lời:
## 5. Giọng kể chỗ nào đều đều / sai cảm xúc? (mm:ss)
Trả lời:
## 6. Nhạc / tiếng động chỗ nào lạc hình? (mm:ss)
Trả lời:
## 7. Chỗ nào khó hiểu chuyện gì đang xảy ra? (mm:ss)
Trả lời:
## 8. Xem xong có muốn bấm video khác của kênh không?
Trả lời:

Kết luận:
"""
def bang_hoi_xong(f):
    """→ (xong?, lý do) — đủ mọi « Trả lời: » và « Kết luận: ĐĂNG »."""
    if not os.path.exists(f): return False, 'chưa có soat-hay-anh.md (chạy soat_hay.py để tạo bảng hỏi)'
    t = open(f, encoding='utf-8').read(); tl = re.findall(r'^Trả lời:(.*)$', t, re.M)
    trong = sum(1 for x in tl if not x.strip())
    if len(tl) < 9 or trong: return False, f'soat-hay-anh.md còn {max(trong, 9 - len(tl))} câu anh chưa trả lời'
    if not re.search(r'^Kết luận:\s*ĐĂNG\b', t, re.M): return False, 'soat-hay-anh.md chưa có « Kết luận: ĐĂNG » của anh'
    return True, ''

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    P = sys.argv[1].rstrip('/\\'); so, bao = soat(P)
    with open(os.path.join(P, 'soat-hay.txt'), 'w', encoding='utf-8') as g:
        g.write('Soát hay — máy đo nhịp (chỉ chỉ chỗ đáng nghi, anh quyết)\n' + (f'CẦN XEM {len(bao)} chỗ\n' if bao else 'KHÔNG CÓ CHỖ ĐÁNG NGHI\n') + '\n'
                + ''.join(f'  {x}\n' for x in so) + '\n' + ''.join(f'- {x}\n' for x in bao))
    ha = os.path.join(P, 'soat-hay-anh.md')
    if not os.path.exists(ha): open(ha, 'w', encoding='utf-8').write(HOI)
    [print(x) for x in so]; print(f'{len(bao)} chỗ cần xem:'); [print(' -', x) for x in bao]
