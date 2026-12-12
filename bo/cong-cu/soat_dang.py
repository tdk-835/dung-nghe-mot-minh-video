# -*- coding: utf-8 -*-
"""SOÁT KHÂU ĐĂNG (luat/SOAT.md tầng 8), 0 credit:
  python cong-cu/soat_dang.py <dự án>
Kiểm dang-youtube.md + thumbnail + phụ đề, đối chiếu với video.mp4 thật:
  · tiêu đề (dòng « # … » đầu, phần trước « | »): có, ≤ 100 ký tự (giới hạn YouTube); > 60 ký tự → CẦN XEM (bị cắt trên điện thoại)
  · mốc chương trong « ## Mô tả »: dòng đầu 0:00, ≥ 3 mốc, tăng dần, cách nhau ≥ 10 s, mốc cuối < độ dài video;
    mỗi mốc « Chương N » lệch ≤ 2 s so với đầu chương thật (cộng độ dài xem-chuong-NN.mp4, trừ khi có moc-chuong.txt do xuat.js ghi)
  · mô tả ≤ 5000 ký tự · tag tổng ≤ 500 ký tự
  · thumb-*.jpg: 1280×720, ≤ 2 MB; làm soat-thumb-nho.jpg (cỡ YouTube trên điện thoại 246×138 và cỡ gợi ý 168×94) để soi chữ có đọc được không;
    độ tương phản chữ–nền đo thô (độ lệch sáng ở cỡ nhỏ) thấp → CẦN XEM
  · chon-loi.md có « Câu móc: » ≤ 90 ký tự (luat/DANG.md mục 1)
  · Facebook dang-facebook.md (đăng TEASER): tiêu đề · dòng đầu ≤ 125 ký tự · 3–5 hashtag · không tự dán link (dang_api thêm link bản đủ)
  · TikTok dang-tiktok.md (đăng TEASER): caption « ## Teaser » · dòng móc ≤ 150 · 3–6 hashtag · không link
  · teaser: dang/teaser/teaser-ngang.mp4 1920×1080 + teaser-doc.mp4 1080×1920, dài 90–125 s, mới hơn video.mp4;
    các đoạn không lấy gì từ chương twist trở đi (soat.json "twist")
  · Shorts dang-shorts.md: số mục « ## Phần N » = số phần goi_dang.py cắt · dòng móc ≤ 90 (thành tiêu đề) · 1–5 hashtag ·
    phan-NN.mp4 1080×1920, ≤ 180 s (quá 3 phút YouTube không coi là Shorts), có bia-NN.jpg, mới hơn video.mp4
  · phụ đề: tạo video.srt từ moc.json các chương (đúng lời, đúng giờ) nếu chưa có hoặc cũ hơn giọng
Ra: <dự án>/soat-dang.txt (dòng 2 « QUA » / « LỖI n · CẦN XEM m »). Thoát mã 1 khi có LỖI."""
import glob, json, os, re, subprocess, sys
from PIL import Image, ImageStat
sys.stdout.reconfigure(encoding='utf-8')
def dai_tep(f):
    try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout)
    except Exception: return 0.0
giay = lambda s: sum(int(x) * 60 ** k for k, x in enumerate(reversed(s.split(':'))))
srt_t = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'

def soat(P):
    loi, xem, so = [], [], []
    dy = os.path.join(P, 'dang-youtube.md'); vid = os.path.join(P, 'video.mp4'); dv = dai_tep(vid)
    if not os.path.exists(dy): return ['chưa có dang-youtube.md'], xem, so
    t = open(dy, encoding='utf-8').read()
    m = re.search(r'^#\s+(.+)$', t, re.M); tieu = (m.group(1).split('|')[0].strip() if m else '')
    if not tieu: loi.append('dang-youtube.md: không thấy tiêu đề (dòng « # TIÊU ĐỀ | … » đầu tệp)')
    elif len(tieu) > 100: loi.append(f'tiêu đề {len(tieu)} ký tự > 100 (YouTube không nhận)')
    elif len(tieu) > 60: xem.append(f'tiêu đề {len(tieu)} ký tự > 60 — điện thoại cắt mất đuôi: « {tieu[:60]}… »')
    so.append(f'tiêu đề: {len(tieu)} ký tự')
    mt = re.search(r'^## Mô tả\s*$(.*?)(?=^## )', t, re.M | re.S); mo = mt.group(1).strip() if mt else ''
    if not mo: loi.append('dang-youtube.md: thiếu mục « ## Mô tả »')
    if len(mo) > 5000: loi.append(f'mô tả {len(mo)} ký tự > 5000')
    tg = re.search(r'^## Tag\s*$(.*?)(?=^## |\Z)', t, re.M | re.S)
    if tg and len(tg.group(1).strip()) > 500: loi.append(f'tag {len(tg.group(1).strip())} ký tự > 500')
    moc = [(giay(a), b.strip()) for a, b in re.findall(r'^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$', mo, re.M)]
    so.append(f'mốc chương: {len(moc)} · video {dv:.0f}s')
    if moc:
        if moc[0][0] != 0: loi.append('mốc chương đầu tiên phải là 0:00 (không thì YouTube không chia chương)')
        if len(moc) < 3: loi.append('cần ≥ 3 mốc chương')
        for (a, x), (b, y) in zip(moc, moc[1:]):
            if b - a < 10: loi.append(f'mốc « {y} » cách mốc trước {b - a}s (< 10s, YouTube bỏ chia chương)')
        if dv and moc[-1][0] >= dv: loi.append(f'mốc cuối {moc[-1][0]}s ≥ độ dài video {dv:.0f}s')
        # đối chiếu đầu chương thật
        ch = sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]'))); goc, that = 0.0, {}
        for d in ch:
            that[int(d[-2:])] = goc; goc += dai_tep(os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
        if dv and abs(goc - dv) > 3: loi.append(f'tổng độ dài các chương {goc:.0f}s ≠ video.mp4 {dv:.0f}s — video.mp4 cũ (ghép lại) hoặc bản ghép thêm / bớt đoạn; chưa đối chiếu được mốc chương')
        for a, x in (moc if not dv or abs(goc - dv) <= 3 else []):
            k = re.match(r'Chương\s+(\d+)', x)
            if k and int(k.group(1)) in that and abs(that[int(k.group(1))] - a) > 2:
                loi.append(f'mốc « {a // 60}:{a % 60:02d} {x} » lệch {a - that[int(k.group(1))]:+.0f}s so với đầu chương thật ({int(that[int(k.group(1))] // 60)}:{int(that[int(k.group(1))] % 60):02d})')
    elif mo: loi.append('mô tả không có mốc chương (0:00 …)')
    # thumbnail
    th = sorted(glob.glob(os.path.join(P, 'thumb-[0-9]*.jpg')))
    if not th: loi.append('chưa có thumb-1.jpg')
    nho = []
    for f in th:
        im = Image.open(f); kb = os.path.getsize(f) / 1024
        if im.size != (1280, 720): loi.append(f'{os.path.basename(f)}: cỡ {im.size[0]}×{im.size[1]} (phải 1280×720)')
        if kb > 2048: loi.append(f'{os.path.basename(f)}: {kb:.0f} KB > 2 MB')
        a, b = im.convert('RGB').resize((246, 138), Image.LANCZOS), im.convert('RGB').resize((168, 94), Image.LANCZOS)
        do = ImageStat.Stat(b.convert('L')).stddev[0]
        if do < 40: xem.append(f'{os.path.basename(f)}: ở cỡ nhỏ độ tương phản thấp ({do:.0f}) — chữ / mặt có nổi không?')
        nho.append((os.path.basename(f), a, b))
    if nho:
        W = sum(a.width + b.width + 30 for _, a, b in nho); can = Image.new('RGB', (W, 170), (18, 18, 18)); x = 0
        for _, a, b in nho: can.paste(a, (x, 16)); can.paste(b, (x + a.width + 10, 16)); x += a.width + b.width + 30
        can.save(os.path.join(P, 'soat-thumb-nho.jpg'), quality=90)
    # phụ đề
    srt = os.path.join(P, 'video.srt'); ch = sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
    gio = [os.path.join(d, 'giong', 'moc.json') for d in ch]
    if gio and (not os.path.exists(srt) or os.path.getmtime(srt) < max([os.path.getmtime(f) for f in gio if os.path.exists(f)] + [os.path.getmtime(vid) if os.path.exists(vid) else 0])):
        goc, n, out = 0.0, 0, []
        for d in ch:
            mf = os.path.join(d, 'giong', 'moc.json')
            if os.path.exists(mf):
                for x in json.load(open(mf, encoding='utf-8')):
                    chu = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', x.get('text', ''))).strip()
                    if chu: n += 1; out.append(f'{n}\n{srt_t(goc + x["bat_dau"])} --> {srt_t(goc + x["ket_thuc"])}\n{chu}\n')
            goc += dai_tep(os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
        open(srt, 'w', encoding='utf-8').write('\n'.join(out)); so.append(f'đã tạo video.srt ({n} câu)')
    elif os.path.exists(srt): so.append('video.srt mới hơn giọng')
    nen_tang(P, dv, loi, xem, so)
    return loi, xem, so

HASH = lambda t: re.findall(r'(?<![\w#])#\w+', t)
def nen_tang(P, dv, loi, xem, so):
    """Facebook + TikTok + chọn lời (luat/DANG.md)."""
    cl = os.path.join(P, 'chon-loi.md')
    if not os.path.exists(cl): loi.append('chưa có chon-loi.md (6 tiêu đề chấm điểm + câu móc chung — luat/DANG.md mục 1)')
    else:
        t = open(cl, encoding='utf-8').read(); m = re.search(r'^Câu móc:\s*(.+)$', t, re.M)
        if not m: loi.append('chon-loi.md thiếu dòng « Câu móc: … »')
        elif len(m.group(1).strip()) > 90: loi.append(f'câu móc chung {len(m.group(1).strip())} ký tự > 90')
    # Facebook
    ff = os.path.join(P, 'dang-facebook.md')
    if not os.path.exists(ff): loi.append('chưa có dang-facebook.md (luat/DANG.md mục 3)')
    else:
        t = open(ff, encoding='utf-8').read(); m = re.search(r'^#\s+(.+)$', t, re.M)
        if not m: loi.append('dang-facebook.md: thiếu tiêu đề « # … »')
        elif len(m.group(1)) > 255: loi.append('Facebook: tiêu đề > 255 ký tự')
        mt = re.search(r'^## Mô tả\s*$(.*?)(?=^## |\Z)', t, re.M | re.S); mo = mt.group(1).strip() if mt else ''
        if not mo: loi.append('dang-facebook.md: thiếu « ## Mô tả »')
        else:
            d1 = mo.splitlines()[0].strip()
            if len(d1) > 125: xem.append(f'Facebook: dòng đầu mô tả {len(d1)} ký tự > 125 — bị cắt trước « Xem thêm »')
            h = HASH(mo)
            if not 3 <= len(h) <= 5: loi.append(f'Facebook: {len(h)} hashtag (cần 3–5)')
            if re.search(r'youtu\.?be|https?://', mo, re.I): loi.append('Facebook: mô tả có link — để trống, dang_api tự thêm link bản đủ YouTube khi đăng')
        so.append('Facebook: có dang-facebook.md (teaser)')
    vid = os.path.join(P, 'video.mp4'); mv = os.path.getmtime(vid) if os.path.exists(vid) else 0
    co = lambda f: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    # TikTok — caption teaser
    tf = os.path.join(P, 'dang-tiktok.md')
    if not os.path.exists(tf): loi.append('chưa có dang-tiktok.md (luat/DANG.md mục 4)')
    else:
        t = open(tf, encoding='utf-8').read(); m = re.search(r'^## Teaser\s*$(.*?)(?=^## |\Z)', t, re.M | re.S); c = m.group(1).strip() if m else ''
        dong = [x for x in c.splitlines() if x.strip()]
        if not dong: loi.append('dang-tiktok.md: thiếu mục « ## Teaser » có caption')
        else:
            if len(dong[0]) > 150: xem.append(f'TikTok: dòng móc {len(dong[0])} ký tự > 150 — bị cắt trên màn hình')
            h = HASH(c)
            if not 3 <= len(h) <= 6: loi.append(f'TikTok: {len(h)} hashtag (cần 3–6)')
            if re.search(r'youtu\.?be|https?://', c, re.I): loi.append('TikTok: caption có link (TikTok không bấm được link — chỉ ghi « xem trọn trên YouTube »)')
        so.append('TikTok: có caption teaser' if dong else 'TikTok: thiếu caption')
    # teaser
    ts = os.path.join(P, 'dang', 'teaser'); ng, dc = os.path.join(ts, 'teaser-ngang.mp4'), os.path.join(ts, 'teaser-doc.mp4')
    if not (os.path.exists(ng) and os.path.exists(dc)): loi.append('chưa có dang/teaser/teaser-ngang.mp4 + teaser-doc.mp4 — chạy goi_dang.py')
    else:
        if co(ng) != '1920,1080': loi.append(f'teaser-ngang.mp4: cỡ {co(ng)} (phải 1920×1080)')
        if co(dc) != '1080,1920': loi.append(f'teaser-doc.mp4: cỡ {co(dc)} (phải 1080×1920)')
        d = dai_tep(ng)
        if not 90 <= d <= 125: loi.append(f'teaser dài {d:.0f}s — phải 1,5–2 phút (90–125 s): sửa teaser.json rồi chạy lại goi_dang.py --chi-teaser')
        if min(os.path.getmtime(ng), os.path.getmtime(dc)) < mv: loi.append('teaser cũ hơn video.mp4 — chạy lại goi_dang.py --chi-teaser')
        tj, sj = os.path.join(P, 'teaser.json'), os.path.join(P, 'soat.json')
        tw = json.load(open(sj, encoding='utf-8')).get('twist', []) if os.path.exists(sj) else []
        if os.path.exists(tj) and tw:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from goi_dang import chuong_dau
            dcu = chuong_dau(P, dai_tep(vid)); cat = min([dcu[c] for c in tw if c in dcu] or [1e9])
            lo = [x for x in json.load(open(tj, encoding='utf-8')).get('doan', []) if x[1] > cat + 0.5]
            if lo: loi.append(f'teaser lộ twist: đoạn {lo[0][0]:.0f}–{lo[0][1]:.0f}s nằm sau giây {cat:.0f} (đầu chương twist)')
        so.append(f'Teaser: {d:.0f}s · ngang + dọc')
    # Shorts
    sf = os.path.join(P, 'dang-shorts.md'); sh = os.path.join(P, 'dang', 'shorts')
    clip = sorted(glob.glob(os.path.join(sh, 'phan-[0-9][0-9].mp4')))
    if not os.path.exists(sf): loi.append('chưa có dang-shorts.md (luat/DANG.md mục 4b)'); return
    t = open(sf, encoding='utf-8').read(); muc = re.split(r'^## Phần\s+(\d+)\s*$', t, flags=re.M)[1:]
    phan = {int(muc[i]): muc[i + 1].strip() for i in range(0, len(muc), 2)}
    if not clip: loi.append('chưa có dang/shorts/phan-NN.mp4 — chạy goi_dang.py')
    elif len(phan) != len(clip) or sorted(phan) != list(range(1, len(clip) + 1)): loi.append(f'dang-shorts.md có {len(phan)} mục « ## Phần N », máy cắt {len(clip)} phần — phải bằng nhau, đánh số 1…{len(clip)}')
    for n, c in sorted(phan.items()):
        dong = [x for x in c.splitlines() if x.strip() and not x.strip().startswith('#')]
        if not dong: loi.append(f'Shorts phần {n}: chưa có dòng móc'); continue
        if len(dong[0]) > 90: xem.append(f'Shorts phần {n}: dòng móc {len(dong[0])} ký tự > 90 — tiêu đề Shorts bị cắt')
        h = HASH(c)
        if not 1 <= len(h) <= 5: loi.append(f'Shorts phần {n}: {len(h)} hashtag (cần 1–5, máy tự thêm #Shorts)')
        if re.search(r'youtu\.?be|https?://', c, re.I): loi.append(f'Shorts phần {n}: có link — máy tự thêm link bản đủ')
    for f in clip:
        n = os.path.basename(f)[5:7]
        if co(f) != '1080,1920': loi.append(f'Shorts {os.path.basename(f)}: cỡ {co(f)} (phải 1080×1920)')
        if dai_tep(f) > 180: loi.append(f'Shorts {os.path.basename(f)}: {dai_tep(f):.0f}s > 3 phút — YouTube không coi là Shorts')
        if not os.path.exists(os.path.join(sh, f'bia-{n}.jpg')): loi.append(f'Shorts: thiếu bìa bia-{n}.jpg')
        if os.path.getmtime(f) < mv: loi.append(f'Shorts {os.path.basename(f)} cũ hơn video.mp4 — chạy lại goi_dang.py'); break
    so.append(f'Shorts: {len(clip)} phần · {len(phan)} mục chữ')

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    P = sys.argv[1].rstrip('/\\'); loi, xem, so = soat(P)
    with open(os.path.join(P, 'soat-dang.txt'), 'w', encoding='utf-8') as g:
        g.write('Soát khâu đăng\n' + ('QUA' + (f' · CẦN XEM {len(xem)}' if xem else '') if not loi else f'LỖI {len(loi)} · CẦN XEM {len(xem)}') + '\n\n'
                + ''.join(f'  {x}\n' for x in so) + ''.join(f'- LỖI {x}\n' for x in loi) + ''.join(f'- CẦN XEM {x}\n' for x in xem)
                + '\nSoi soat-thumb-nho.jpg: chữ thumbnail đọc được ở cỡ nhỏ không?\n')
    [print(x) for x in so]; [print(' - LỖI', x) for x in loi]; [print(' - CẦN XEM', x) for x in xem]
    sys.exit(1 if loi else 0)
