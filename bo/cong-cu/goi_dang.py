# -*- coding: utf-8 -*-
"""GÓI ĐĂNG 3 NỀN TẢNG (luat/DANG.md), 0 credit:
  python cong-cu/goi_dang.py <dự án> [--toi-da=N] [--ra=<thư mục>] [--chi-chia]
Làm <dự án>/dang/:
  youtube/   thumb-*.jpg · video.srt · youtube.md (chép dang-youtube.md)
  facebook/  thumbnail chính · video.vi_VN.srt · facebook.md (chép dang-facebook.md)
  tiktok/    phan-NN.mp4 (dọc 1080×1920, 1–3 phút, kết ở chỗ treo) · bia-NN.jpg · tiktok.md (chép dang-tiktok.md) · cac-phan.txt (giờ cắt) · cac-phan.json (giờ khung bìa cho dang_api.py)
  LICH-DANG.md  lịch đăng cụ thể từ ngày mai (luat/DANG.md mục 5)
Cắt phần TikTok: mốc treo = 1 s sau mỗi cú hù ("hu": true trong tieng.json) + cuối mỗi chương + cuối mỗi câu lời (dự phòng);
  từ đầu video, mỗi phần lấy mốc treo XA NHẤT trong 60–180 s (ưu tiên cú hù > cuối chương > cuối câu).
  --chi-chia: chỉ in cách chia, không cắt video · --toi-da=N: chỉ cắt N phần đầu (thử).
Video: video.mp4 (bản ghép đã qua cổng). Mã hoá bằng card (h264_nvenc), không có thì libx264."""
import datetime, glob, json, os, re, shutil, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
CC = os.path.dirname(os.path.abspath(__file__)); BO = os.path.dirname(CC); FONT = os.path.join(BO, 'fonts', 'Oswald.ttf')
NGAN, DAI = 60.0, 180.0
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
    if phan and dv - phan[-1][1] > 0.5: phan[-1] = (phan[-1][0], dv)   # đuôi ngắn gộp vào phần cuối
    return phan

def ma_hoa():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'color=black:s=256x256:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'], capture_output=True)
    return ['-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '23'] if r.returncode == 0 else ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21']

def loc_doc(ten_f, phan_f):   # dọc 1080×1920: nền mờ (bỏ dải phụ đề) + video ngang giữa + tên truyện trên + PHẦN N ngay dưới hình (ngoài vùng caption TikTok che, ~20 % đáy)
    f = FONT.replace('\\', '/').replace(':', '\\:'); a, b = ten_f.replace('\\', '/').replace(':', '\\:'), phan_f.replace('\\', '/').replace(':', '\\:')
    return (f"[0:v]split[a][b];[a]crop=iw:ih*0.78:0:0,scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=8:2,eq=brightness=-0.18,scale=1080:1920[nen];"
            f"[b]scale=1080:-2[vd];[nen][vd]overlay=0:(H-h)/2,"
            f"drawtext=fontfile='{f}':textfile='{a}':fontsize=88:fontcolor=0xF2E8D5:borderw=5:bordercolor=black:x=(w-tw)/2:y=420,"
            f"drawtext=fontfile='{f}':textfile='{b}':fontsize=110:fontcolor=0xF2E8D5:borderw=6:bordercolor=black:x=(w-tw)/2:y=1300")

def lam(P):
    A = sys.argv; toi_da = next((int(x.split('=')[1]) for x in A if x.startswith('--toi-da=')), None)
    RA = next((x.split('=', 1)[1] for x in A if x.startswith('--ra=')), os.path.join(P, 'dang'))
    vid = os.path.join(P, 'video.mp4'); dv = dai_tep(vid)
    if not dv: sys.exit('chưa có video.mp4 (bản ghép)')
    phan = chia(P, dv)
    print(f'video {mm(dv)} → {len(phan)} phần TikTok:'); [print(f'  phần {i + 1}: {mm(a)}–{mm(b)} ({b - a:.0f}s)') for i, (a, b) in enumerate(phan)]
    if '--chi-chia' in A: return
    yt, fb, tt = (os.path.join(RA, x) for x in ('youtube', 'facebook', 'tiktok'))
    for d in (yt, fb, tt): os.makedirs(d, exist_ok=True)
    th = sorted(glob.glob(os.path.join(P, 'thumb-[0-9]*.jpg'))); srt = os.path.join(P, 'video.srt')
    for f in th: shutil.copy(f, yt)
    if th: shutil.copy(th[0], os.path.join(fb, 'thumbnail.jpg'))
    if os.path.exists(srt): shutil.copy(srt, yt); shutil.copy(srt, os.path.join(fb, 'video.vi_VN.srt'))
    for src, dst in (('dang-youtube.md', os.path.join(yt, 'youtube.md')), ('dang-facebook.md', os.path.join(fb, 'facebook.md')), ('dang-tiktok.md', os.path.join(tt, 'tiktok.md'))):
        if os.path.exists(os.path.join(P, src)): shutil.copy(os.path.join(P, src), dst)
    dy = open(os.path.join(P, 'dang-youtube.md'), encoding='utf-8').read() if os.path.exists(os.path.join(P, 'dang-youtube.md')) else ''
    m = re.search(r'^#\s+(.+)$', dy, re.M); ten = (m.group(1).split('|')[-1].strip() if m and '|' in m.group(1) else os.path.basename(P)).upper()
    tf = os.path.join(tt, '_ten.txt'); open(tf, 'w', encoding='utf-8').write(ten)
    enc = ma_hoa(); bao = []; bia_js = []
    for i, (a, b) in enumerate(phan[:toi_da] if toi_da else phan):
        pf = os.path.join(tt, f'_phan-{i + 1}.txt'); open(pf, 'w', encoding='utf-8').write(f'PHẦN {i + 1}')
        ra = os.path.join(tt, f'phan-{i + 1:02d}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', vid, '-filter_complex', loc_doc(tf, pf), *enc, '-c:a', 'aac', '-b:a', '160k', '-r', '30', '-movflags', '+faststart', ra], check=True)
        hu = [t for t, u in moc_treo(P, dv) if u == 3 and a <= t - 1.0 <= b]
        tb = (hu[0] - 1.2) if hu else a + (b - a) * 0.4   # bìa: khung ngay trước cú hù đầu của phần (đáng sợ nhất), không có thì 40 %
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{tb:.2f}', '-i', vid, '-frames:v', '1', '-filter_complex', loc_doc(tf, pf), os.path.join(tt, f'bia-{i + 1:02d}.jpg')], check=True)
        os.remove(pf); bia_js.append({'phan': i + 1, 'tu': round(a, 2), 'den': round(b, 2), 'bia_ms': int(max(0, tb - a) * 1000)}); bao.append(f'phần {i + 1}: {mm(a)}–{mm(b)} ({b - a:.0f}s)'); print('  xong', os.path.basename(ra))
    os.remove(tf)
    open(os.path.join(tt, 'cac-phan.txt'), 'w', encoding='utf-8').write('\n'.join(bao) + '\n')
    json.dump(bia_js, open(os.path.join(tt, 'cac-phan.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)   # bia_ms: TikTok lấy khung này làm bìa (dang_api.py)
    # lịch đăng (luat/DANG.md mục 5)
    n0 = datetime.date.today() + datetime.timedelta(days=1); L = ['# Lịch đăng · ' + ten, '', '| Ngày | Giờ | Nền tảng | Đăng |', '|---|---|---|---|']
    L += [f'| {n0:%d/%m} | 20:00 | YouTube | video.mp4 · youtube.md · thumbnail + 3 tiêu đề vào Thử nghiệm và so sánh · video.srt |', f'| {n0:%d/%m} | 21:00 | TikTok | phan-01.mp4 · bìa bia-01.jpg · caption Phần 1 · bật nhãn AI |',
          f'| {n0 + datetime.timedelta(days=1):%d/%m} | 20:00 | Facebook | video.mp4 · facebook.md · thumbnail.jpg · video.vi_VN.srt |']
    for i in range(1, len(bao)):
        d = n0 + datetime.timedelta(days=i); L.append(f'| {d:%d/%m} | 20:30 | TikTok | phan-{i + 1:02d}.mp4 · bia-{i + 1:02d}.jpg · caption Phần {i + 1} |')
        if i % 2 == 0: L.append(f'| {d:%d/%m} | 21:30 | Facebook Reels | phan-{i - 1:02d}.mp4 |')
    L += ['', 'Ghim bình luận ngay khi đăng · trả lời bình luận 1 giờ đầu · 7 ngày sau: tải CSV giữ chân YouTube → giu_chan.py · ghi so-lieu-dang.md (luat/DANG.md mục 6).']
    open(os.path.join(RA, 'LICH-DANG.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'gói đăng: {RA}')

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: sys.exit(__doc__)
    lam(a[0].rstrip('/\\'))
