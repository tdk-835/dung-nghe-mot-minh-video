# Soát máy quay một chương (chỉ đọc, không sửa gì): python cong-cu/soat_may.py <thư mục chương>
#   1. Đếm trong canh.js: số cảnh, % cảnh zoom chậm (mayZoom), số cú giật (mayGiat), số cảnh có cắt cỡ / nhiều shot.
#   2. Nếu có hinh.mp4 (hoặc xem-*.mp4) + giong/moc.json: lấy 2 khung mỗi cảnh, tìm khung giống nhau → báo khung dùng > 2 lần.
# Ngưỡng theo luat/MAY-QUAY.md. Mã thoát 0 = qua, 1 = có chỗ vượt ngưỡng.
import sys, os, re, json, subprocess, glob, io
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
try:
    from PIL import Image
except ImportError:
    Image = None

def chay(chuong):
    canh = os.path.join(chuong, 'canh.js'); loi = os.path.join(chuong, 'loi.md')
    if not os.path.exists(canh): print('không thấy', canh); return 2
    src = open(canh, encoding='utf8').read()
    src = re.sub(r'//[^\n]*', '', src); src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)   # bỏ chú thích
    n = sum(1 for d in open(loi, encoding='utf8') if re.sub(r'\[[^\]]*\]', '', d).strip() and not d.startswith('#'))   # dòng chỉ có thẻ ([lặng 5]) không phải câu if os.path.exists(loi) else 0
    dem = lambda w: len(re.findall(r'\b' + w + r'\s*\(', src))
    zoom, giat = dem('mayZoom') + dem('mayNghi'), dem('mayGiat') + dem('mayDoa')
    cat = dem('mayKhung') + dem('mayThoai') + dem('mayDoa') + dem('mayNghi') + dem('mayShot') + dem('mayQuaVai') + len(re.findall(r'\bloiCuoi\s*\(', src))
    loi_ra = []
    print(f'== {os.path.basename(os.path.normpath(chuong))}: {n} cảnh (câu trong loi.md)')
    if n:
        pz = 100 * zoom / n
        print(f'  zoom chậm: {zoom} lần ≈ {pz:.0f} % số cảnh (ngưỡng ≤ 20 %)');
        if pz > 20: loi_ra.append(f'zoom chậm {pz:.0f} % > 20 %')
    print(f'  cú giật: {giat} (ngưỡng ≤ 3)');
    if giat > 3: loi_ra.append(f'{giat} cú giật > 3')
    print(f'  cắt cỡ / tách shot / qua vai: {cat} lần gọi')
    if n and cat < max(3, n // 5): loi_ra.append(f'ít cắt cỡ cảnh ({cat} lần gọi cho {n} cảnh) — dễ thành một cỡ cảnh cả chương')

    vid = os.path.join(chuong, 'hinh.mp4'); vs = glob.glob(os.path.join(chuong, 'xem-*.mp4'))
    vid = vid if os.path.exists(vid) else ([v for v in vs if 'nho' not in v] or [None])[0]
    moc = os.path.join(chuong, 'giong', 'moc.json')
    if Image and vid and os.path.exists(moc):
        M = json.load(open(moc, encoding='utf-8-sig'))
        dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid]).decode().strip())
        bd = [0 if i == 0 else max(0, m['bat_dau'] - (m.get('lang_truoc') or 0) - 0.1) for i, m in enumerate(M)]
        kt = [bd[i + 1] if i + 1 < len(M) else dur for i in range(len(M))]
        anh = []   # (cảnh, giây, vector)
        for i in range(len(M)):
            for f in (0.3, 0.8):
                tt = bd[i] + f * (kt[i] - bd[i])
                b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{tt:.2f}', '-i', vid, '-frames:v', '1', '-vf', 'scale=48:27,format=gray', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
                if b:
                    a = list(Image.open(io.BytesIO(b)).crop((0, 0, 48, 21)).getdata())   # bỏ dải phụ đề
                    tb = sum(a) / len(a); dl = (sum((x - tb) ** 2 for x in a) / len(a)) ** 0.5 or 1
                    anh.append((i + 1, tt, [(x - tb) / dl for x in a], tb))   # chuẩn hoá độ sáng: cảnh tối không bị gộp nhầm
        nhom = []   # gộp khung cùng bố cục: khác biệt bố cục < 0,53 và độ sáng lệch < 15 (đã thử trên Chèo đò đêm C5, C7)
        for c, tt, v, tb in anh:
            for g in nhom:
                if any(abs(tb - tb2) < 15 and sum(abs(x - y) for x, y in zip(v, v2)) / len(v) < 0.53 for v2, tb2 in g['v']): g['canh'].add(c); g['v'].append((v, tb)); break
            else: nhom.append({'v': [(v, tb)], 'canh': {c}, 't': tt})
        lap = [g for g in nhom if len(g['canh']) > 2]
        # người đã mở bằng mắt thấy khác bố cục: <chương>/soat-may-da-xem.txt, mỗi dòng « cảnh 1,6,9: <vì sao khác> », mới hơn video
        dx = os.path.join(chuong, 'soat-may-da-xem.txt')
        if lap and os.path.exists(dx) and os.path.getmtime(dx) > os.path.getmtime(vid):
            da = [set(map(int, re.findall(r'\d+', m.group(1)))) for m in re.finditer(r'^\s*cảnh\s*([\d,\s]+):\s*\S', open(dx, encoding='utf-8').read(), re.M)]
            bo = [g for g in lap if any(g['canh'] <= s for s in da)]
            for g in bo: print(f'    cảnh {sorted(g["canh"])} — người đã xem: khác bố cục (soat-may-da-xem.txt)')
            lap = [g for g in lap if g not in bo]
        print(f'  nghi khung lặp (> 2 cảnh cùng bố cục — mở lại bằng mắt): {len(lap)} nhóm')
        for g in lap:
            print(f'    cảnh {sorted(g["canh"])} — cùng bố cục (giây ~{g["t"]:.0f})'); loi_ra.append(f'khung lặp ở cảnh {sorted(g["canh"])}')
    else:
        print('  (chưa có video + moc.json hoặc thiếu Pillow → bỏ qua soát khung lặp)')
    print('  QUA' if not loi_ra else '  CHƯA QUA: ' + ' · '.join(loi_ra))
    return 1 if loi_ra else 0

if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__ or 'dùng: python cong-cu/soat_may.py <thư mục chương>'); sys.exit(2)
    sys.exit(max(chay(c) for c in sys.argv[1:]))
