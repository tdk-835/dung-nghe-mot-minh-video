# -*- coding: utf-8 -*-
"""BỘ LỖI MẪU — thử xem các máy soát còn bắt đủ lỗi không (luat/SOAT.md mục 10). 0 credit, chạy ~1 phút:
  python cong-cu/thu_soat.py [--giu]
Dựng một dự án thử trong thư mục tạm, CÀI SẴN lỗi đã biết, chạy từng máy soát, đòi máy bắt đủ 100 %:
  soat_lien.js   · vai đổi áo giữa hai cảnh cùng chương · ma đổi áo · vai không có trong VAI.md · ghi cử động dnTay vào dong.json
  soat_loi.js    · đầu bị cắt CHỈ ở lúc 20 % · người lòi khung CHỈ ở lúc 60–70 % (hai lỗi này chỉ máy đo dày mới thấy) · hai người cùng tầm cao lệch
  soat_ky_thuat  · khung đen 2 s giữa chương · đứng hình 10 s · chớp sáng > 3 lần / giây · im hẳn 3 s · độ to sai · phụ đề khác loi.md
  soat_video     · một mảng nhảy chỗ (0:02) · một khung chớp rồi mất (0:06) → có trong tờ khac- · có tờ cử động dong-
  doi_chieu      · hai người soát kết luận lệch một ô → chưa khớp · cùng mô hình → chưa khớp · khớp → qua
  rủi ro         · soát lần sau cảnh không đổi → người 2 mở ít ô hơn, vẫn đủ dong- / khac- · thiếu một ô rủi ro → chưa khớp
  kiem_soat      · chưa soát mắt → không cho gửi · --dang chương lẻ → chặn
  soat_hay       · 30 giây đầu không có cú hù · bảng hỏi anh chưa trả lời → chưa được đăng
  soat_dang      · tiêu đề > 100 ký tự · mốc đầu không phải 0:00 · mốc lệch chương thật · thiếu thumbnail · tạo video.srt
  animatic.js    · ra video dài bằng giọng
  mức tập        · chưa khai twist → chặn · twist chưa có animatic DUYỆT → chặn · chưa xem 8 ô mẫu → chặn · mức nhẹ một người soát → qua
  giu_chan       · tìm đúng cảnh người xem bỏ đi (CSV giả rơi ở cảnh 6)
  dang_api       · chưa qua cổng thì không đăng · chạy thử in đủ 4 nền tảng ở chế độ riêng tư, mã không có chữ 'public'
  goi_dang       · cắt Shorts dọc + bìa + teaser ngang/dọc + lịch · soat_dang bắt: Facebook có link / thiếu hashtag · số mục Shorts ≠ số phần · teaser ngắn · thiếu chon-loi.md
Qua hết → ghi cong-cu/.thu-soat-qua.txt; kiem_soat.py đòi tệp này mới hơn mọi máy soát (sửa máy soát nào thì chạy lại bộ này).
Lỗi mới anh bắt được mà máy đo được → thêm một lỗi cài vào đây (cảnh mới trong CANH_THU hoặc đoạn mới trong video thử)."""
import glob, json, os, re, shutil, subprocess, sys, tempfile
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
CC = os.path.dirname(os.path.abspath(__file__)); BO = os.path.dirname(CC)
KENH = next((d for d in [os.environ.get('DN_KENH', ''), r'C:\Claude\Đừng Nghe Một Mình'] if d and os.path.exists(os.path.join(d, 'kenh', 'nhan-vat.js'))), None)
GOC = tempfile.mkdtemp(prefix='thu-soat-'); P = os.path.join(GOC, 'ket-qua', 'thu'); D = os.path.join(P, 'chuong-01'); os.makedirs(os.path.join(D, 'giong'))
if KENH: os.makedirs(os.path.join(GOC, 'kenh')); shutil.copy(os.path.join(KENH, 'kenh', 'nhan-vat.js'), os.path.join(GOC, 'kenh'))
FPS, W, H, N_CAU, DAI = 30, 640, 360, 8, 4.0; TONG = N_CAU * DAI
def chay(*a): return subprocess.run(list(a), capture_output=True, text=True, encoding='utf-8', errors='replace', cwd=BO, env=dict(os.environ, PYTHONIOENCODING='utf-8'))
def doc(f): return open(f, encoding='utf-8').read() if os.path.exists(f) else ''

# ------------------------------------------------------------------ dự án thử
open(os.path.join(P, 'bo-canh.js'), 'w', encoding='utf-8').write("const S = (ve) => ({ ve(t, u) { ve.call(this, t, u); } });\nconst NEN = () => { ctx.fillStyle = '#5a6a5a'; ctx.fillRect(-50, -50, 2020, 1180); };\n")
open(os.path.join(P, 'VAI.md'), 'w', encoding='utf-8').write('# Vai\n- THANH_NIEN_NAM — Nhân\n- ONG_GIA — ông\n- THANH_NIEN_NU — ma\n')
CANH_THU = [
    "S(function (t, u) { NEN(); nguoi(t, 700, 950, 1.6, vai('THANH_NIEN_NAM', { aoMau: '#3A4E6E' })); nguoi(t, 1250, 950, 1.6, vai('ONG_GIA', {})); })",
    "S(function (t, u) { NEN(); nguoi(t, 900, 950, 1.6, vai('THANH_NIEN_NAM', Object.assign({ aoMau: '#7E6244' }, dnTay(t, 1.0, 'buong', 'chapTay', 0.6)))); })",   # đổi áo giữa cảnh + cử động
    "S(function (t, u) { NEN(); nguoi(t, 900, 950, 1.6, vai('THANH_NIEN_NU', { daMau: '#A9B3B7', aoMau: '#DDE5E9' })); })",
    "S(function (t, u) { NEN(); nguoi(t, 900, 950, 1.6, vai('THANH_NIEN_NU', { daMau: '#A9B3B7', aoMau: '#8A4A44' })); nguoi(t, 1400, 950, 1.6, vai('BA_GIA', {})); })",   # ma đổi áo + vai lạ
    "S(function (t, u) { NEN(); nguoi(t, 900, u < 0.25 ? 260 : 950, 1.6, vai('THANH_NIEN_NAM', { aoMau: '#3A4E6E' })); })",   # đầu cắt chỉ lúc 10–20 %
    "S(function (t, u) { NEN(); nguoi(t, u > 0.55 && u < 0.75 ? 1950 : 900, 950, 1.6, vai('THANH_NIEN_NAM', { aoMau: '#3A4E6E' })); })",   # lòi khung chỉ lúc 60–70 %
    "S(function (t, u) { NEN(); nguoi(t, 600, 950, 1.3, vai('THANH_NIEN_NAM', { aoMau: '#3A4E6E' })); nguoi(t, 1300, 950, 2.1, vai('ONG_GIA', {})); })",   # cùng tầm cao lệch
    "S(function (t, u) { NEN(); nguoi(t, 900, 950, 1.6, vai('ONG_GIA', {})); })",
]
open(os.path.join(D, 'canh.js'), 'w', encoding='utf-8').write('window.CANH = [\n  ' + ',\n  '.join(CANH_THU) + '\n];\nwindow.CANH.forEach(c => { c.tong = "tu_nhien"; });\n')
moc = [{'text': f'Câu thử số {i + 1}.', 'bat_dau': i * DAI + 0.3, 'ket_thuc': i * DAI + 3.6, 'lang_truoc': 0.2} for i in range(N_CAU)]
json.dump(moc, open(os.path.join(D, 'giong', 'moc.json'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(D, 'loi.md'), 'w', encoding='utf-8').write('\n'.join(m['text'] if i != 2 else 'Câu này khác giọng.' for i, m in enumerate(moc)) + '\n')   # câu 3 lệch lời
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'sine=f=220:d={TONG}', '-ar', '48000', os.path.join(D, 'giong', 'giong.mp3')], check=True)

# ------------------------------------------------------------------ video thử (cài lỗi kỹ thuật + khung lạ)
xx = np.arange(W)[None, :]; yy = np.arange(H)[:, None]
def khung(k):
    t = k / FPS
    if 9.0 <= t < 11.0: return np.zeros((H, W, 3), np.uint8)                        # khung đen 2 s
    kk = min(k, int(12 * FPS)) if 12.0 <= t < 22.0 else k                            # đứng hình 10 s
    g = 110 + 18 * np.sin(2 * np.pi * (xx + yy * 0.3 + kk) / 160)
    f = np.repeat(g[:, :, None], 3, 2).astype(np.uint8)
    if t < 2.0: f[100:160, 100:160] = 230                                            # mảng nhảy chỗ ở 0:02
    else: f[150:210, 300:360] = 230
    if k == int(6.0 * FPS): f[60:120, 450:510] = 240                                  # một khung chớp rồi mất ở 0:06
    if 24.0 <= t < 25.5 and (k // 3) % 2: f[:] = 245                                 # chớp cả khung 5 lần / giây
    return f
v = os.path.join(D, 'xem-chuong-01.mp4')
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-f', 'lavfi', '-i', f'sine=f=330:d={TONG}', '-filter:a', "volume=0.05,volume=enable='between(t,27,30)':volume=0", '-ar', '48000',
                      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-shortest', v], stdin=subprocess.PIPE)
for k in range(int(TONG * FPS)): p.stdin.write(khung(k).tobytes())
p.stdin.close(); p.wait()

# ------------------------------------------------------------------ chạy máy, đếm lỗi bắt được
KQ = []
def can(ten, dk, goi=''): KQ.append((ten, bool(dk))); print(('  ✓ ' if dk else '  ✗ ') + ten + ('' if dk else f'  {goi}'))
print('soat_lien.js'); r = chay('node', os.path.join(CC, 'soat_lien.js'), P); sl = doc(os.path.join(P, 'soat-lien.txt'))
can('thoát mã 1', r.returncode == 1, r.stderr[-300:]); can('vai đổi áo giữa hai cảnh cùng chương', 'ĐỔI ĐỒ GIỮA CẢNH' in sl); can('ma đổi áo', 'MA ĐỔI ÁO' in sl)
can('vai không có trong VAI.md', 'BA_GIA' in sl and 'VAI.md' in sl)
dj = json.loads(doc(os.path.join(D, 'dong.json')) or '[]'); can('ghi cử động dnTay vào dong.json', any('dnTay' in x['ham'] and x['canh'] == 1 for x in dj), str(dj)[:200])
print('soat_loi.js'); r = chay('node', os.path.join(CC, 'soat_loi.js'), D); so = doc(os.path.join(D, 'soat-loi.txt'))
can('đầu bị cắt chỉ ở lúc 20 % (máy đo dày)', re.search(r'cảnh 5 · [\d ·]*% · .*đầu bị cắt', so), so[:400]); can('người lòi khung chỉ ở lúc 60–70 % (máy đo dày)', re.search(r'cảnh 6 · [\d ·]*% · .*lòi ra ngoài khung', so), so[:400])
can('hai người cùng tầm cao lệch', re.search(r'cảnh 7 · .*cao lệch', so), so[:400])
print('soat_ky_thuat.py'); r = chay(sys.executable, os.path.join(CC, 'soat_ky_thuat.py'), P, '01'); kt = doc(os.path.join(D, 'soat-ky-thuat.txt'))
for ten, chu in [('khung đen 2 s giữa chương', 'khung đen từ 0:09'), ('đứng hình 10 s', 'đứng hình từ 0:1'), ('chớp sáng > 3 lần / giây', 'chớp sáng'), ('im hẳn 3 s', 'im hẳn'), ('độ to sai', 'độ to'), ('phụ đề khác loi.md', 'câu 3: chữ phụ đề')]: can(ten, chu in kt, kt[:500])
print('soat_video.py'); r = chay(sys.executable, os.path.join(CC, 'soat_video.py'), P, '01'); ot = doc(os.path.join(D, 'soat-video', 'o.tsv'))
la = [float(m.group(1)) * 60 + float(m.group(2)) for m in re.finditer(r'(\d+):(\d+\.\d+) LẠ', ot)]
can('mảng nhảy chỗ ở 0:02 vào tờ khac-', any(abs(x - 2.0) < 0.15 for x in la), f'chỗ lạ: {la}'); can('khung chớp rồi mất ở 0:06 vào tờ khac-', any(abs(x - 6.0) < 0.15 for x in la), f'chỗ lạ: {la}')
can('có tờ cử động dong-', glob.glob(os.path.join(D, 'soat-video', 'dong-*.jpg')), r.stdout[-300:])
print('doi_chieu.py'); sv = os.path.join(D, 'soat-video'); o = [d.split('\t')[0] for d in ot.splitlines() if d and not d.startswith('#')]
ghi = lambda ten, ai, ds, lech=False: open(os.path.join(sv, ten), 'w', encoding='utf-8').write(f'# người soát: {ai}\n' + ''.join(f'{x} ok\n' if (i or not lech) else f'{x} lỗi: thử\n' for i, x in enumerate(ds)))
dc = lambda: chay(sys.executable, os.path.join(CC, 'doi_chieu.py'), P, '01')
ghi('da-mo.txt', 'opus', o); ghi('da-mo-2.txt', 'sonnet', o, True); r1 = dc(); ghi('da-mo-2.txt', 'opus', o); r3 = dc(); ghi('da-mo-2.txt', 'sonnet', o); r2 = dc()
can('hai người lệch một ô → chưa khớp', r1.returncode == 1 and 'LỆCH' in r1.stdout, r1.stdout[-300:]); can('hai người cùng mô hình → chưa khớp', r3.returncode == 1 and 'cùng mô hình' in r3.stdout, r3.stdout[-300:])
can('hai người khớp → qua, ghi mốc bam.json', r2.returncode == 0 and os.path.exists(os.path.join(sv, 'bam.json')), r2.stdout[-300:])
print('rủi ro (soát lần sau)'); r = chay(sys.executable, os.path.join(CC, 'soat_video.py'), P, '01'); ot2 = doc(os.path.join(sv, 'o.tsv'))
hang = [d.split('\t') for d in ot2.splitlines() if d and not d.startswith('#')]; rui = [h[0] for h in hang if h[2] == '1']
can('cảnh không đổi → người 2 chỉ phải mở ô rủi ro (ít hơn mọi ô), vẫn có mọi ô dong- / khac-', 0 < len(rui) < len(hang) and all(h[2] == '1' for h in hang if h[0].split('-')[0] in ('dong', 'khac')), f'{len(rui)}/{len(hang)}')
ghi('da-mo.txt', 'opus', [h[0] for h in hang]); ghi('da-mo-2.txt', 'sonnet', rui); r4 = dc(); ghi('da-mo-2.txt', 'sonnet', rui[1:]); r5 = dc()
can('người 2 đủ ô rủi ro → qua', r4.returncode == 0, r4.stdout[-300:]); can('người 2 thiếu một ô rủi ro → chưa khớp', r5.returncode == 1 and 'rủi ro' in r5.stdout, r5.stdout[-300:])
print('kiem_soat.py'); r = chay(sys.executable, os.path.join(CC, 'kiem_soat.py'), P, '01'); can('dự án còn lỗi → không cho gửi', r.returncode == 1 and 'CHƯA ĐƯỢC GỬI' in r.stdout, r.stdout[-300:])
r = chay(sys.executable, os.path.join(CC, 'kiem_soat.py'), P, '01', '--dang'); can('đăng chương lẻ → chặn', r.returncode == 1 and 'không đăng chương lẻ' in r.stdout, r.stdout[-300:])
print('soat_hay.py'); r = chay(sys.executable, os.path.join(CC, 'soat_hay.py'), P); sh = doc(os.path.join(P, 'soat-hay.txt'))
can('30 giây đầu không có cú hù → CẦN XEM', 'chưa có cú hù' in sh, sh[:300])
sys.path.insert(0, CC); from soat_hay import bang_hoi_xong
can('bảng hỏi anh chưa trả lời → chưa được đăng', not bang_hoi_xong(os.path.join(P, 'soat-hay-anh.md'))[0])
print('soat_dang.py'); shutil.copy(os.path.join(D, 'xem-chuong-01.mp4'), os.path.join(P, 'video.mp4'))
open(os.path.join(P, 'dang-youtube.md'), 'w', encoding='utf-8').write('# ' + 'DÀI QUÁ ' * 15 + '| Kênh\n\n## Mô tả\nMô tả thử.\n\n0:05 Mở đầu\n0:12 Chương 1\n0:20 Chương 2\n\n## Tag\nthử\n')
r = chay(sys.executable, os.path.join(CC, 'soat_dang.py'), P); sd = doc(os.path.join(P, 'soat-dang.txt'))
can('tiêu đề > 100 ký tự', 'tiêu đề' in sd and '> 100' in sd, sd[:400]); can('mốc chương đầu không phải 0:00', 'phải là 0:00' in sd, sd[:400]); can('thiếu thumbnail', 'thumb-1.jpg' in sd, sd[:400])
can('mốc chương lệch đầu chương thật', 'lệch' in sd, sd[:400]); can('tạo video.srt từ lời', 'Câu thử số 1.' in doc(os.path.join(P, 'video.srt')), sd[:300])
print('goi_dang.py + Facebook / TikTok')
open(os.path.join(P, 'dang-facebook.md'), 'w', encoding='utf-8').write('# THỬ\n\n## Mô tả\nXem bản đủ ở https://youtu.be/abc\n#truyenma #thu\n')
open(os.path.join(P, 'dang-tiktok.md'), 'w', encoding='utf-8').write('## Teaser\nMóc thử.\n#a #b #c\n')
open(os.path.join(P, 'dang-shorts.md'), 'w', encoding='utf-8').write('## Phần 1\nMóc thử.\n#a #b\n\n## Phần 2\nMóc thử 2.\n#a #b\n')
r = chay(sys.executable, os.path.join(CC, 'goi_dang.py'), P); tt = os.path.join(P, 'dang', 'shorts')
dd = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', os.path.join(tt, 'phan-01.mp4')], capture_output=True, text=True).stdout.strip()
can('cắt phần Shorts dọc 1080×1920 + bìa + teaser ngang/dọc + lịch đăng', dd == '1080,1920' and os.path.exists(os.path.join(P, 'dang', 'teaser', 'teaser-doc.mp4')) and os.path.exists(os.path.join(P, 'dang', 'teaser', 'teaser-ngang.mp4')) and os.path.exists(os.path.join(tt, 'bia-01.jpg')) and os.path.exists(os.path.join(P, 'dang', 'LICH-DANG.md')), r.stdout[-300:] + r.stderr[-300:])
r = chay(sys.executable, os.path.join(CC, 'soat_dang.py'), P); sd = doc(os.path.join(P, 'soat-dang.txt'))
can('Facebook: mô tả có link → lỗi', 'Facebook: mô tả có link' in sd, sd[-400:]); can('Facebook: thiếu hashtag → lỗi', 'Facebook: 2 hashtag' in sd, sd[-400:])
can('Shorts: số mục chữ ≠ số phần cắt → lỗi', 'mục « ## Phần N »' in sd, sd[-400:]); can('teaser ngắn hơn 1,5 phút → lỗi', 'teaser dài' in sd, sd[-400:]); can('thiếu chon-loi.md → lỗi', 'chon-loi.md' in sd, sd[-400:])
print('dang_api.py')
kho = os.path.join(P, '_kho-dang'); ev = dict(os.environ, PYTHONIOENCODING='utf-8', DN_DANG_KHO=kho)
r = subprocess.run([sys.executable, os.path.join(CC, 'dang_api.py'), P], capture_output=True, text=True, encoding='utf-8', errors='replace', cwd=BO, env=ev)
can('đăng tự động: chưa qua cổng → không đăng, không tải gì', r.returncode != 0 and 'CỔNG ĐĂNG CHƯA QUA' in r.stdout and not os.path.exists(os.path.join(P, 'dang', 'DA-DANG.json')), r.stdout[-300:] + r.stderr[-300:])
r = subprocess.run([sys.executable, os.path.join(CC, 'dang_api.py'), P, '--thu'], capture_output=True, text=True, encoding='utf-8', errors='replace', cwd=BO, env=ev)
can('đăng tự động chạy thử: YouTube + Shorts RIÊNG TƯ · Facebook teaser CHƯA ĐĂNG · TikTok CHỈ MÌNH TÔI', all(x in r.stdout for x in ('YouTube · RIÊNG TƯ', 'YouTube Shorts · RIÊNG TƯ', 'Facebook · CHƯA ĐĂNG · TEASER', 'TikTok · CHỈ MÌNH TÔI · TEASER')) and "'public'" not in open(os.path.join(CC, 'dang_api.py'), encoding='utf-8').read(), r.stdout[-400:] + r.stderr[-300:])
print('animatic.js'); r = chay('node', os.path.join(CC, 'animatic.js'), D); am = os.path.join(D, 'animatic-01.mp4')
dl = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', am], capture_output=True, text=True).stdout or 0) if os.path.exists(am) else 0
can('animatic ra video dài bằng giọng (lệch ≤ 0,5 s)', abs(dl - TONG) <= 0.5, r.stdout[-200:] + r.stderr[-200:])

print('cổng mức tập / animatic / mắt anh')
r = chay(sys.executable, os.path.join(CC, 'kiem_soat.py'), P, '01'); can('chưa khai chương twist trong soat.json → chặn', 'chưa khai chương twist' in r.stdout, r.stdout[-300:])
json.dump({'muc': 'du', 'twist': ['01']}, open(os.path.join(P, 'soat.json'), 'w', encoding='utf-8'))
r = chay(sys.executable, os.path.join(CC, 'kiem_soat.py'), P, '01'); can('chương twist chưa có animatic anh DUYỆT → chặn', 'animatic' in r.stdout, r.stdout[-300:])
can('anh chưa xem tờ 8 ô mẫu → chặn', 'anh-mau' in r.stdout, r.stdout[-300:])
json.dump({'muc': 'nhe'}, open(os.path.join(P, 'soat.json'), 'w', encoding='utf-8')); os.remove(os.path.join(sv, 'da-mo-2.txt'))
ghi('da-mo.txt', 'opus', rui); r = dc(); can('mức nhẹ: một người soát, đủ ô rủi ro → qua', r.returncode == 0, r.stdout[-300:])
print('giu_chan.py'); lt = os.path.join(GOC, 'luat'); os.makedirs(lt)
with open(os.path.join(P, 'giu-chan.csv'), 'w', encoding='utf-8') as g:   # rơi mạnh giữa cảnh 6 (20–24 s)
    g.write('Video position (%),Absolute audience retention (%)\n'); [g.write(f'{i},{100 - i * 0.3 - (25 if i >= 74 else 25 * (i - 68) / 6 if i > 68 else 0):.1f}\n') for i in range(101)]
r = subprocess.run([sys.executable, os.path.join(CC, 'giu_chan.py'), P], capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, DN_LUAT=lt, PYTHONIOENCODING='utf-8'))
gc = doc(os.path.join(P, 'giu-chan.txt')); dau = (gc.split('(người xem bỏ đi):\n') + [''])[1].split('\n')[0]
can('giữ chân: cảnh người xem bỏ đi nhiều nhất = cảnh 6', 'cảnh 6 ' in dau, gc[:400] + r.stderr[-300:])

n = sum(1 for _, ok in KQ if ok); print(f'\nBẮT {n}/{len(KQ)}' + (' — ĐỦ' if n == len(KQ) else ' — MÁY SOÁT ĐANG SÓT LỖI, sửa máy trước khi dùng'))
if n == len(KQ): open(os.path.join(CC, '.thu-soat-qua.txt'), 'w', encoding='utf-8').write(f'BẮT {n}/{len(KQ)}\n')
if '--giu' in sys.argv: print('dự án thử:', P)
else: shutil.rmtree(GOC, ignore_errors=True)
sys.exit(0 if n == len(KQ) else 1)
