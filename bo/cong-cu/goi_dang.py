# -*- coding: utf-8 -*-
"""GÓI ĐĂNG (luat/DANG.md), 0 credit:
  python cong-cu/goi_dang.py <dự án> [--toi-da=N] [--ra=<thư mục>] [--chi-chia] [--chi-teaser]
Làm <dự án>/dang/:
  youtube/   thumb-*.jpg · video.srt · youtube.md (chép dang-youtube.md)                      → YouTube bản đủ
  shorts/    phan-NN.mp4 (dọc 1080×1920, 1–3 phút ≤ 178 s, kết ở chỗ treo) · bia-NN.jpg · shorts.md · cac-phan.txt/json   → YouTube Shorts
  teaser/    teaser-ngang.mp4 (Facebook) · teaser-doc.mp4 (TikTok) · bia-teaser.jpg · teaser.txt · tiktok.md · facebook.md
  facebook/  thumbnail chính
  LICH-DANG.md  lịch đăng cụ thể từ ngày mai (luat/DANG.md mục 5)
Teaser 1,5–2 phút ghép từ bản ngang, KHÔNG lộ twist, cuối có khung « Xem trọn truyện trên YouTube »:
  các đoạn lấy ở <dự án>/teaser.json {"doan": [[giây_đầu, giây_cuối], …]} (Claude / anh chọn sau khi xem video);
  chưa có thì máy đề xuất rồi ghi teaser.json: đoạn mở đầu + các cú hù trải đều (mỗi đoạn ~11 s, kết ngay sau cú hù),
  chỉ lấy trước chương twist (soat.json "twist"; không khai thì trước 75 % video), đoạn cuối là cú hù gần chỗ lật nhất.
Cắt Shorts: mốc treo = 1 s sau mỗi cú hù ("hu": true trong tieng.json) + cuối mỗi chương + cuối mỗi câu lời (dự phòng);
  từ đầu video, mỗi phần lấy mốc treo XA NHẤT trong 60–178 s (ưu tiên cú hù > cuối chương > cuối câu).
  --chi-chia: chỉ in cách chia + đoạn teaser, không cắt · --toi-da=N: chỉ cắt N phần đầu (thử) · --chi-teaser: chỉ làm teaser.
Video: video.mp4 (bản ghép đã qua cổng). Mã hoá bằng card (h264_nvenc), không có thì libx264."""
import datetime, glob, json, os, re, shutil, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
CC = os.path.dirname(os.path.abspath(__file__)); BO = os.path.dirname(CC); FONT = os.path.join(BO, 'fonts', 'Oswald.ttf')
NGAN, DAI = 60.0, 178.0   # Shorts YouTube ≤ 3 phút
TS_MIN, TS_MAX, CUOI = 90.0, 120.0, 4.0   # teaser 1,5–2 phút, khung cuối 4 s
def dai_tep(f):
    try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout)
    except Exception: return 0.0
mm = lambda t: f'{int(t // 60)}:{int(t % 60):02d}'

def moc_treo(P, dv):
    """→ [(giây, độ ưu tiên 3 = sau cú hù / 2 = cuối chương / 1 = cuối câu)] trên thời gian video.mp4"""
    tieng = json.load(open(os.path.join(P, 'tieng.json'), encoding='utf-8')) if os.path.exists(os.path.join(P, 'tieng.json')) else []
    ds, goc = [], 0.0
    for d in sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]'))):
        mf = os.path.join(d, 'giong', 'moc.json')
        if not os.path.exists(mf): continue
        m = json.load(open(mf, encoding='utf-8')); c = int(d[-2:])
        dai = dai_tep(os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
        bd = [0.0 if i == 0 else max(0.0, x['bat_dau'] - (x.get('lang_truoc') or 0) - 0.1) for i, x in enumerate(m)]
        ds += [(goc + x['ket_thuc'] + 0.4, 1) for x in m]
        ds += [(goc + bd[x['canh'] - 1] + x.get('giay', 0) + 1.0, 3) for x in tieng if x.get('chuong') == c and x.get('hu') and 0 < x.get('canh', 0) <= len(m)]
        goc += dai; ds.append((goc, 2))
    k = dv / goc if goc and dv else 1.0
    return sorted((t * k, u) for t, u in ds)

def chia(P, dv):
    moc = moc_treo(P, dv); phan, s = [], 0.0
    while dv - s > NGAN * 0.5:
        if dv - s <= DAI: phan.append((s, dv)); break
        cand = [(t, u) for t, u in moc if NGAN <= t - s <= DAI]
        if not cand: e = s + DAI
        else:
            u_max = max(u for _, u in cand); e = max(t for t, u in cand if u == u_max)
        phan.append((s, e)); s = e
    if phan and dv - phan[-1][1] > 0.5:   # đuôi ngắn: gộp vào phần cuối nếu vẫn ≤ DAI, không thì thành phần riêng
        if dv - phan[-1][0] <= DAI: phan[-1] = (phan[-1][0], dv)
        else: phan.append((phan[-1][1], dv))
    return phan

def ma_hoa():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'color=black:s=256x256:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'], capture_output=True)
    return ['-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '23'] if r.returncode == 0 else ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21']

def loc_doc(ten_f, phan_f, co=110):   # dọc 1080×1920: nền mờ (bỏ dải phụ đề) + video ngang giữa + tên truyện trên + PHẦN N ngay dưới hình (ngoài vùng caption TikTok che, ~20 % đáy)
    f = FONT.replace('\\', '/').replace(':', '\\:'); a, b = ten_f.replace('\\', '/').replace(':', '\\:'), phan_f.replace('\\', '/').replace(':', '\\:')
    return (f"[0:v]split[a][b];[a]crop=iw:ih*0.78:0:0,scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=8:2,eq=brightness=-0.18,scale=1080:1920[nen];"
            f"[b]scale=1080:-2[vd];[nen][vd]overlay=0:(H-h)/2,"
            f"drawtext=fontfile='{f}':textfile='{a}':fontsize=88:fontcolor=0xF2E8D5:borderw=5:bordercolor=black:x=(w-tw)/2:y=420,"
            f"drawtext=fontfile='{f}':textfile='{b}':fontsize={co}:fontcolor=0xF2E8D5:borderw=6:bordercolor=black:x=(w-tw)/2:y=1300")

def chuong_dau(P, dv):   # {'07': giây bắt đầu chương trên video.mp4}
    goc, ds = 0.0, {}
    for d in sorted(glob.glob(os.path.join(P, 'chuong-[0-9][0-9]'))):
        if not os.path.exists(os.path.join(d, 'giong', 'moc.json')): continue
        ds[d[-2:]] = goc; goc += dai_tep(os.path.join(d, f'xem-chuong-{d[-2:]}.mp4')) or dai_tep(os.path.join(d, 'giong', 'giong.mp3'))
    k = dv / goc if goc and dv else 1.0
    return {c: t * k for c, t in ds.items()}

def doan_teaser(P, dv):
    """→ (các đoạn [(a, b)], nguồn). Có teaser.json thì dùng; không thì đề xuất và ghi ra teaser.json."""
    tj = os.path.join(P, 'teaser.json')
    if os.path.exists(tj):
        d = json.load(open(tj, encoding='utf-8')).get('doan') or []
        return [(float(a), float(b)) for a, b in d if 0 <= a < b <= dv + 0.5], 'teaser.json'
    sj = os.path.join(P, 'soat.json'); tw = json.load(open(sj, encoding='utf-8')).get('twist', []) if os.path.exists(sj) else []
    dc = chuong_dau(P, dv); cat = min([dc[c] for c in tw if c in dc] or [dv * 0.75])
    mo = (0.0, min(25.0, cat)); quy = TS_MAX - CUOI - (mo[1] - mo[0])
    hu, chon = [t for t, u in moc_treo(P, dv) if u == 3 and mo[1] + 8 < t < cat], []
    for t in hu:
        if not chon or t - chon[-1] >= 20: chon.append(t)
    toi = max(1, int(quy // 11.5))
    if len(chon) > toi: chon = [chon[round(i * (len(chon) - 1) / (toi - 1))] for i in range(toi)] if toi > 1 else chon[-1:]
    doan = [mo] + [(max(mo[1], t - 10.0), min(t + 1.5, cat)) for t in chon]
    cau = [t for t, u in moc_treo(P, dv) if u == 1 and mo[1] + 12 < t < cat]
    while sum(b - a for a, b in doan) < TS_MIN - CUOI and cau:   # thiếu cú hù → thêm đoạn kết ở cuối câu, chỗ xa các đoạn đã có nhất
        t = max(cau, key=lambda x: min(abs(x - (a + b) / 2) for a, b in doan)); cau.remove(t)
        if all(t - 12 >= b or t <= a for a, b in doan): doan.append((t - 12.0, t))
    doan = sorted(doan); gop = [doan[0]]
    for a, b in doan[1:]:
        if a <= gop[-1][1] + 0.5: gop[-1] = (gop[-1][0], max(b, gop[-1][1]))
        else: gop.append((a, b))
    json.dump({'doan': [[round(a, 2), round(b, 2)] for a, b in gop], 'ghi_chu': f'máy đề xuất — Claude xem lại rồi sửa: 1,5–2 phút, không lấy gì sau giây {cat:.0f} (chỗ lật), đoạn cuối dừng ở chỗ treo'},
              open(tj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return gop, 'máy đề xuất (đã ghi teaser.json)'

def lam_teaser(P, vid, dv, ten, tf, enc, ra):
    doan, nguon = doan_teaser(P, dv); tong = sum(b - a for a, b in doan) + CUOI
    print(f'teaser {tong:.0f}s ({nguon}): ' + ' · '.join(f'{mm(a)}–{mm(b)}' for a, b in doan))
    if '--chi-chia' in sys.argv or not doan: return
    os.makedirs(ra, exist_ok=True); f = FONT.replace('\\', '/').replace(':', '\\:')
    c1, c2 = os.path.join(ra, '_c1.txt'), os.path.join(ra, '_c2.txt')
    open(c1, 'w', encoding='utf-8').write('XEM TRỌN TRUYỆN TRÊN YOUTUBE'); open(c2, 'w', encoding='utf-8').write('ĐỪNG NGHE MỘT MÌNH')
    e1, e2 = (x.replace('\\', '/').replace(':', '\\:') for x in (c1, c2))
    vao, loc, n = [], [], len(doan)
    for i, (a, b) in enumerate(doan):
        vao += ['-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', vid]; d = b - a
        loc.append(f'[{i}:v]scale=1920:1080,setsar=1,fps=30,format=yuv420p,fade=in:st=0:d=0.2,fade=out:st={max(0, d - 0.25):.2f}:d=0.25[v{i}];'
                   f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=in:st=0:d=0.15,afade=out:st={max(0, d - 0.3):.2f}:d=0.3[a{i}];')
    vao += ['-f', 'lavfi', '-i', f'color=c=0x0b0b10:s=1920x1080:d={CUOI}:r=30', '-f', 'lavfi', '-t', f'{CUOI}', '-i', 'anullsrc=r=48000:cl=stereo']
    loc.append(f"[{n}:v]format=yuv420p,setsar=1,drawtext=fontfile='{f}':textfile='{e1}':fontsize=96:fontcolor=0xF2E8D5:borderw=5:bordercolor=black:x=(w-tw)/2:y=430,"
               f"drawtext=fontfile='{f}':textfile='{e2}':fontsize=64:fontcolor=0xC8202A:x=(w-tw)/2:y=580,fade=in:st=0:d=0.4[v{n}];[{n + 1}:a]anull[a{n}];")
    loc.append(''.join(f'[v{i}][a{i}]' for i in range(n + 1)) + f'concat=n={n + 1}:v=1:a=1[v][a]')
    ng = os.path.join(ra, 'teaser-ngang.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *vao, '-filter_complex', ''.join(loc), '-map', '[v]', '-map', '[a]', *enc, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', ng], check=True)
    pf = os.path.join(ra, '_duoi.txt'); open(pf, 'w', encoding='utf-8').write('XEM TRỌN TRÊN YOUTUBE')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ng, '-filter_complex', loc_doc(tf, pf, 76), *enc, '-c:a', 'copy', '-r', '30', '-movflags', '+faststart', os.path.join(ra, 'teaser-doc.mp4')], check=True)
    hu = [t for t, u in moc_treo(P, dv) if u == 3]; tb, goc = None, 0.0   # bìa: khung ngay trước cú hù đầu tiên nằm trong teaser
    for a, b in doan:
        h = [t for t in hu if a <= t - 1.0 <= b]
        if h and tb is None: tb = goc + (h[0] - 1.2 - a)
        goc += b - a
    tb = max(0.0, tb if tb is not None else (doan[0][1] - doan[0][0]) * 0.6)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{tb:.2f}', '-i', os.path.join(ra, 'teaser-doc.mp4'), '-frames:v', '1', os.path.join(ra, 'bia-teaser.jpg')], check=True)
    json.dump({'doan': [[round(a, 2), round(b, 2)] for a, b in doan], 'dai': round(dai_tep(ng), 2), 'bia_ms': int(tb * 1000)}, open(os.path.join(ra, 'teaser.json'), 'w', encoding='utf-8'), indent=1)
    open(os.path.join(ra, 'teaser.txt'), 'w', encoding='utf-8').write(f'teaser {dai_tep(ng):.1f}s · nguồn: {nguon}\n' + ''.join(f'  {mm(a)}–{mm(b)} ({b - a:.0f}s)\n' for a, b in doan) + f'  + khung « Xem trọn truyện trên YouTube » {CUOI:.0f}s\n')
    for x in (c1, c2, pf): os.remove(x)
    print('  xong teaser-ngang.mp4 · teaser-doc.mp4 · bia-teaser.jpg')

def lam(P):
    A = sys.argv; toi_da = next((int(x.split('=')[1]) for x in A if x.startswith('--toi-da=')), None)
    RA = next((x.split('=', 1)[1] for x in A if x.startswith('--ra=')), os.path.join(P, 'dang'))
    vid = os.path.join(P, 'video.mp4'); dv = dai_tep(vid)
    if not dv: sys.exit('chưa có video.mp4 (bản ghép)')
    phan = chia(P, dv)
    print(f'video {mm(dv)} → {len(phan)} phần Shorts:'); [print(f'  phần {i + 1}: {mm(a)}–{mm(b)} ({b - a:.0f}s)') for i, (a, b) in enumerate(phan)]
    yt, fb, sh, ts = (os.path.join(RA, x) for x in ('youtube', 'facebook', 'shorts', 'teaser'))
    dy = open(os.path.join(P, 'dang-youtube.md'), encoding='utf-8').read() if os.path.exists(os.path.join(P, 'dang-youtube.md')) else ''
    m = re.search(r'^#\s+(.+)$', dy, re.M); ten = (m.group(1).split('|')[-1].strip() if m and '|' in m.group(1) else os.path.basename(P)).upper()
    enc = ma_hoa()
    if '--chi-chia' in A: lam_teaser(P, vid, dv, ten, None, enc, ts); return
    for d in (yt, fb, sh, ts): os.makedirs(d, exist_ok=True)
    tf = os.path.join(sh, '_ten.txt'); open(tf, 'w', encoding='utf-8').write(ten)
    lam_teaser(P, vid, dv, ten, tf, enc, ts)
    th = sorted(glob.glob(os.path.join(P, 'thumb-[0-9]*.jpg'))); srt = os.path.join(P, 'video.srt')
    for f in th: shutil.copy(f, yt)
    if th: shutil.copy(th[0], os.path.join(fb, 'thumbnail.jpg'))
    if os.path.exists(srt): shutil.copy(srt, yt)
    for src, dst in (('dang-youtube.md', os.path.join(yt, 'youtube.md')), ('dang-facebook.md', os.path.join(ts, 'facebook.md')), ('dang-tiktok.md', os.path.join(ts, 'tiktok.md')), ('dang-shorts.md', os.path.join(sh, 'shorts.md'))):
        if os.path.exists(os.path.join(P, src)): shutil.copy(os.path.join(P, src), dst)
    if '--chi-teaser' in A: os.remove(tf); return
    bao = []; bia_js = []
    for i, (a, b) in enumerate(phan[:toi_da] if toi_da else phan):
        pf = os.path.join(sh, f'_phan-{i + 1}.txt'); open(pf, 'w', encoding='utf-8').write(f'PHẦN {i + 1}')
        ra = os.path.join(sh, f'phan-{i + 1:02d}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', vid, '-filter_complex', loc_doc(tf, pf), *enc, '-c:a', 'aac', '-b:a', '160k', '-r', '30', '-movflags', '+faststart', ra], check=True)
        hu = [t for t, u in moc_treo(P, dv) if u == 3 and a <= t - 1.0 <= b]
        tb = (hu[0] - 1.2) if hu else a + (b - a) * 0.4   # bìa: khung ngay trước cú hù đầu của phần (đáng sợ nhất), không có thì 40 %
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{tb:.2f}', '-i', vid, '-frames:v', '1', '-filter_complex', loc_doc(tf, pf), os.path.join(sh, f'bia-{i + 1:02d}.jpg')], check=True)
        os.remove(pf); bia_js.append({'phan': i + 1, 'tu': round(a, 2), 'den': round(b, 2), 'bia_ms': int(max(0, tb - a) * 1000)}); bao.append(f'phần {i + 1}: {mm(a)}–{mm(b)} ({b - a:.0f}s)'); print('  xong', os.path.basename(ra))
    os.remove(tf)
    open(os.path.join(sh, 'cac-phan.txt'), 'w', encoding='utf-8').write('\n'.join(bao) + '\n')
    json.dump(bia_js, open(os.path.join(sh, 'cac-phan.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # lịch đăng (luat/DANG.md mục 5)
    n0 = datetime.date.today() + datetime.timedelta(days=1); L = ['# Lịch đăng · ' + ten, '', '| Ngày | Giờ | Nền tảng | Đăng |', '|---|---|---|---|']
    L += [f'| {n0:%d/%m} | 20:00 | YouTube | video.mp4 · thumbnail + 3 tiêu đề vào Thử nghiệm và so sánh · video.srt |',
          f'| {n0:%d/%m} | 20:30 | Facebook | teaser-ngang.mp4 · thumbnail · link YouTube trong mô tả + bình luận ghim |',
          f'| {n0:%d/%m} | 21:00 | TikTok | teaser-doc.mp4 · caption teaser · nhãn AI |']
    for i in range(len(bao)):
        d = n0 + datetime.timedelta(days=i + 1); L.append(f'| {d:%d/%m} | 12:00 | YouTube Shorts | phan-{i + 1:02d}.mp4 (máy đã tải riêng tư — anh bật công khai) |')
    L += ['', 'Ghim bình luận ngay khi đăng · trả lời bình luận 1 giờ đầu · 7 ngày sau: tải CSV giữ chân YouTube → giu_chan.py · ghi so-lieu-dang.md (luat/DANG.md mục 6).']
    open(os.path.join(RA, 'LICH-DANG.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'gói đăng: {RA}')

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: sys.exit(__doc__)
    lam(a[0].rstrip('/\\'))
