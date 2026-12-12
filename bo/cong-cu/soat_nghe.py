# -*- coding: utf-8 -*-
"""MÁY NGHE GIỌNG (luat/SOAT.md 2.6) — nghe lại giọng đã đọc, so từng chữ với lời. Chạy trên máy (faster-whisper, card đồ hoạ), 0 credit:
  python cong-cu/soat_nghe.py <dự án> [01 03 …]
Cắt giong/giong.mp3 theo từng câu của giong/moc.json, máy nghe ra chữ (tiếng Việt), so với chữ câu đó (bỏ thẻ [..], dấu câu):
  LỖI       câu nghe ra khác hẳn lời (giống < 50 %) — đọc thiếu / đọc nhầm câu / giọng hỏng → đọc lại câu đó
  CẦN NGHE  câu có chữ lệch: [lời → máy nghe]; lệch chỉ ở dấu thanh (« sang » / « sáng ») đánh dấu SAI DẤU? — mở nghe đúng câu đó
Ra <chương>/soat-nghe.txt (dòng 2 « QUA » / « MÁY BẮT … »). Nghe xong từng câu CẦN NGHE thì ghi kết luận vào <chương>/soat-nghe-da-nghe.txt
(« câu 12: đúng, máy nghe nhầm tên riêng » · « câu 15: sai dấu — đọc lại »). kiem_soat.py đòi soat-nghe.txt mới hơn giong.mp3, không LỖI,
có CẦN NGHE thì soat-nghe-da-nghe.txt mới hơn nó.
Cài một lần (hỏi anh trước — tải ~3 GB): pip install faster-whisper nvidia-cublas-cu12 nvidia-cudnn-cu12 · máy nghe tải lần đầu: large-v3.
Đổi máy nghe: đặt DN_NGHE=medium (nhẹ hơn, kém hơn)."""
import difflib, glob, json, os, re, subprocess, sys, unicodedata
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
args = [a for a in sys.argv[1:] if not a.startswith('--')]
if not args: sys.exit(__doc__)
P = args[0].rstrip('/\\')
chuong = [x[-2:] for x in args[1:]] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
try:
    import faster_whisper
except ImportError:
    sys.exit('CHƯA CÀI máy nghe: pip install faster-whisper nvidia-cublas-cu12 nvidia-cudnn-cu12 (hỏi anh trước — tải ~3 GB)')
for k in ('nvidia.cublas', 'nvidia.cudnn'):   # thư viện CUDA cài bằng pip: thêm vào đường tìm DLL trên Windows
    try:
        m = __import__(k, fromlist=['x']); b = os.path.join(list(m.__path__)[0], 'bin')
        if os.path.isdir(b): os.add_dll_directory(b); os.environ['PATH'] = b + os.pathsep + os.environ['PATH']
    except Exception: pass

SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']
_NF = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'luat', 'NGUONG.json')
NGHE_TREN = float(json.load(open(_NF, encoding='utf-8')).get('nghe_can_nghe', 1.01)) if os.path.exists(_NF) else 1.01
def doc_so(n):
    """số nguyên → chữ (đủ dùng cho giờ, tuổi, năm)."""
    n = int(n)
    if n < 10: return SO[n]
    if n < 20: return 'mười' + ('' if n == 10 else ' ' + ('lăm' if n % 10 == 5 else SO[n % 10]))
    if n < 100:
        c, d = divmod(n, 10); return SO[c] + ' mươi' + ('' if d == 0 else ' ' + ('mốt' if d == 1 else 'tư' if d == 4 else 'lăm' if d == 5 else SO[d]))
    if n < 1000:
        t, r = divmod(n, 100); return SO[t] + ' trăm' + ('' if r == 0 else (' linh ' + SO[r] if r < 10 else ' ' + doc_so(r)))
    if n < 10000:
        h, r = divmod(n, 1000); return SO[h] + ' nghìn' + ('' if r == 0 else (' không trăm ' + doc_so(r) if r < 100 else ' ' + doc_so(r)))
    return str(n)
def chuan(s):
    s = re.sub(r'\[[^\]]*\]', ' ', s).lower()
    s = re.sub(r'(\d+)[:h](\d+)', lambda m: f'{m.group(1)} giờ {m.group(2)}', s)
    s = re.sub(r'\d+', lambda m: ' ' + doc_so(m.group(0)) + ' ', s)
    s = ''.join(c if c.isalnum() or c.isspace() else ' ' for c in unicodedata.normalize('NFC', s))
    return s.split()
def bo_dau(w): return ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn').replace('đ', 'd')

def tieng(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)

may = None
def nghe(a):
    global may
    if may is None:
        ten = os.environ.get('DN_NGHE', 'large-v3')
        try: may = faster_whisper.WhisperModel(ten, device='cuda', compute_type='float16')
        except Exception as e: print(f'  (không chạy được trên card đồ hoạ: {str(e)[:80]} — chạy bằng CPU, chậm hơn)'); may = faster_whisper.WhisperModel(ten, device='cpu', compute_type='int8')
    seg, _ = may.transcribe(a, language='vi', beam_size=5, condition_on_previous_text=False, vad_filter=False, temperature=0)
    return ' '.join(s.text.strip() for s in seg)

het = True
for c in chuong:
    d = os.path.join(P, f'chuong-{c}'); mf, gf = os.path.join(d, 'giong', 'moc.json'), os.path.join(d, 'giong', 'giong.mp3')
    if not (os.path.exists(mf) and os.path.exists(gf)): continue
    moc = json.load(open(mf, encoding='utf-8')); A = tieng(gf); LOI, NGHE = [], []
    for i, m in enumerate(moc):
        a0, a1 = max(0, int((m['bat_dau'] - 0.15) * 16000)), min(len(A), int((m['ket_thuc'] + 0.25) * 16000))
        loi, ra = chuan(m.get('text', '')), nghe(A[a0:a1]); ng = chuan(ra)
        if not loi: continue
        sm = difflib.SequenceMatcher(a=loi, b=ng, autojunk=False); giong = sm.ratio()
        lech = [(' '.join(loi[i1:i2]), ' '.join(ng[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal']
        if giong < 0.5: LOI.append(f'câu {i + 1} @{m["bat_dau"]:.1f}s: máy nghe ra khác hẳn lời ({giong:.0%}) — lời «{m.get("text", "")[:70]}» · nghe «{ra[:70]}»')
        elif lech and giong < NGHE_TREN:   # NGHE_TREN: thong_ke_soat.py tự chỉnh khi đủ ≥ 30 câu có kết luận (luat/NGUONG.json); chưa đủ → 1.0 (mọi câu lệch)
            ds = [f'[{x or "∅"} → {y or "∅"}{" · SAI DẤU?" if x and y and bo_dau(x) == bo_dau(y) else ""}]' for x, y in lech]
            NGHE.append(f'câu {i + 1} @{m["bat_dau"]:.1f}s ({giong:.0%}): ' + ' '.join(ds))
    het &= not LOI
    with open(os.path.join(d, 'soat-nghe.txt'), 'w', encoding='utf-8') as g:
        g.write(f'Máy nghe giọng chương {c} · {len(moc)} câu · máy {os.environ.get("DN_NGHE", "large-v3")}\n')
        g.write(('QUA' if not LOI and not NGHE else (f'MÁY BẮT {len(LOI)} LỖI' if LOI else 'QUA phần chặn') + (f' · CẦN NGHE {len(NGHE)} câu' if NGHE else '')) + '\n')
        for x in LOI: g.write('LỖI  ' + x + '\n')
        for x in NGHE: g.write('CẦN NGHE  ' + x + '\n')
    print(f'chương {c}: {len(moc)} câu · LỖI {len(LOI)} · CẦN NGHE {len(NGHE)}'); [print('  LỖI', x) for x in LOI]
sys.exit(0 if het else 1)
