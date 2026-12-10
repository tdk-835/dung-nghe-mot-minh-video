"""Xử lý giọng sau khi đọc (chạy SAU doc_giong.py, trên máy, KHÔNG tốn credit) — theo luat/GIONG.md:
  python cong-cu/xu_ly_giong.py <thư mục chương>
1. Cao độ theo loại đoạn: đo cao độ gốc của người kể (trung vị cả chương), mỗi câu kể nắn về gốc + độ lệch của loại đoạn
   (hook -0,3 · luật -2 · cao trào -1,1 nửa cung …), giữ formant, tối đa ±10 %. Loại đoạn đặt trong loi.md bằng dòng "# đoạn: <loại>".
2. Khoảng ngắt theo loại đoạn + "[lặng N]" + dòng "# nghỉ sau: N" (đặt ngay TRƯỚC câu, im N giây sau câu đó). Báo tổng lặng (≤ 22 %).
3. Tiếng ma: vai có "ma": true trong bang-giong.json → lọc dưới 300 Hz, vang nhẹ, lệch tai trái, nhỏ hơn 2 dB.
   Dòng "# hiệu ứng: điện thoại" trước câu → câu đó đi qua lọc điện thoại (lần ma gọi cuối).
4. Câu ghép tay (vd tiếng guốc thật + lời): đặt sẵn giong/cau-NN.thay.wav → dùng nguyên, không nắn.
→ ghi lại giong/giong.mp3 (stereo 48 kHz, -16 LUFS) + moc.json. Câu gốc cau-NN.wav không bị sửa: chạy lại bao nhiêu lần cũng được."""
import json, os, re, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong
FF, FP = duong.ffmpeg(), duong.ffprobe()
if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/xu_ly_giong.py <thư mục chương>")
CHG = sys.argv[1]; RA = os.path.join(CHG, "giong"); XL = os.path.join(RA, "_xl"); os.makedirs(XL, exist_ok=True)
if not os.path.exists(os.path.join(RA, "moc.json")): sys.exit("Chưa đọc giọng — chạy doc_giong.py trước")

# loại đoạn: (lệch nửa cung so với gốc, giây nghỉ sau câu) — số lấy từ bảng B1 quy trình (Hz chuẩn 121)
DOAN = {"hook": (-0.3, 0.8), "qua khu": (0.0, 0.9), "nghi le": (0.0, 0.8), "luat": (-2.0, 1.2), "hoi hop": (-0.15, 0.6),
        "phat hien": (-0.15, 0.9), "cao trao": (-1.1, 0.6), "doi diem nhin": (0.0, 1.2), "ket": (0.0, 1.5)}
SAU_MA = 3.2   # sau tiếng ma gọi: 3–3,5 s
bo_dau = lambda s: re.sub(r"[̀-ͯ]", "", __import__("unicodedata").normalize("NFD", s.lower())).replace("đ", "d").strip()

BG = os.path.join(os.path.dirname(os.path.abspath(CHG.rstrip("/\\"))), "bang-giong.json")
MA = {k.strip().lower() for k, v in json.load(open(BG, encoding="utf-8")).items() if v.get("ma") is True} if os.path.exists(BG) else set()

# đọc loi.md đúng cách doc_giong đọc (để khớp số câu), kèm loại đoạn / nghỉ / hiệu ứng
cau, doan, nghi_sau, hieu_ung = [], "qua khu", None, None
for l in open(os.path.join(CHG, "loi.md"), encoding="utf-8").read().splitlines():
    t = l.strip()
    if not t: continue
    if t.startswith("#"):
        m = re.match(r"#\s*đoạn\s*:\s*(.+)", t)
        if m:
            doan = bo_dau(m.group(1))
            if doan not in DOAN: sys.exit(f"Loại đoạn lạ '{m.group(1)}' — dùng: {', '.join(DOAN)}")
        m = re.match(r"#\s*nghỉ sau\s*:\s*([\d.,]+)", t)
        if m: nghi_sau = float(m.group(1).replace(",", "."))
        if re.match(r"#\s*hiệu ứng\s*:\s*điện thoại", t): hieu_ung = "dien thoai"
        continue
    if t.startswith(">") or re.match(r"^\[lặng\s+[\d.,]+\]\s*$", t): continue
    m = re.match(r"^\[thoại:\s*([^\]]+)\]", t); ten = m.group(1).strip().lower() if m else ""
    cau.append({"doan": doan, "ten": ten, "nghi": nghi_sau, "hu": hieu_ung}); nghi_sau = hieu_ung = None

moc = json.load(open(os.path.join(RA, "moc.json"), encoding="utf-8"))
if len(moc) != len(cau): sys.exit(f"loi.md có {len(cau)} câu nhưng moc.json có {len(moc)} — đọc lại giọng (doc_giong.py) trước")
dai = lambda f: float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)


def cao_do(f):   # trung vị cao độ (Hz) các khung có tiếng — tự tương quan, đủ cho giọng nói
    x = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(float)
    sr, w, h, ra = 16000, 640, 160, []
    for i in range(0, len(x) - w, h):
        k = x[i:i + w]
        if np.sqrt((k ** 2).mean()) < 500: continue
        k = k - k.mean(); a = np.correlate(k, k, "full")[w - 1:]; lo, hi = sr // 300, sr // 60; j = lo + np.argmax(a[lo:hi])
        if a[j] > 0.45 * a[0]: ra.append(sr / j)
    return (float(np.median(ra)), len(ra)) if ra else (0.0, 0)


def ff(*a): subprocess.run([FF, "-v", "error", "-y", *a], check=True)


ST = "aformat=sample_rates=48000:channel_layouts=stereo"
do = {}
for i, c in enumerate(cau):
    if not c["ten"] and not os.path.exists(os.path.join(RA, f"cau-{i + 1:02d}.thay.wav")):
        hz, n = cao_do(os.path.join(RA, f"cau-{i + 1:02d}.wav"))
        if n >= 60: do[i] = hz
GOC = float(np.median(list(do.values()))) if do else 0
print(f"cao độ gốc người kể: {GOC:.1f} Hz (đo {len(do)} câu)")
parts, t, lang = [], 0.4, 0.4
ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "0.4", os.path.join(XL, "dau.wav")); parts.append(os.path.join(XL, "dau.wav"))
for i, (c, m) in enumerate(zip(cau, moc)):
    goc, ra = os.path.join(RA, f"cau-{i + 1:02d}.wav"), os.path.join(XL, f"{i + 1:02d}.wav")
    thay = os.path.join(RA, f"cau-{i + 1:02d}.thay.wav"); la_ma = c["ten"] in MA
    if os.path.exists(thay): ff("-i", thay, "-af", ST, ra); note = "ghép tay"
    elif la_ma or c["hu"]:
        loc = "highpass=f=300,lowpass=f=7000,aecho=0.8:0.6:60|140:0.25|0.15,volume=-2dB" if la_ma else "anull"
        if c["hu"]: loc += ",highpass=f=400,lowpass=f=3200,acrusher=bits=10:mix=0.25"
        ff("-i", goc, "-af", f"{loc},aformat=channel_layouts=stereo,pan=stereo|c0=1.0*c0|c1=0.45*c1,aformat=sample_rates=48000", ra)
        note = "tiếng ma" + (" qua điện thoại" if c["hu"] else "") if la_ma else "lọc điện thoại"
    elif i in do and GOC:
        dich = GOC * 2 ** (DOAN[c["doan"]][0] / 12); r = max(0.9, min(1.1, dich / do[i]))
        ff("-i", goc, "-af", f"rubberband=pitch={r:.4f}:formant=preserved,{ST}", ra); note = f"{do[i]:.0f}→{do[i] * r:.0f} Hz ({c['doan']})"
    else: ff("-i", goc, "-af", ST, ra); note = "giữ nguyên"
    lg = m.get("lang_truoc", 0) or 0
    if lg and i: g0 = os.path.join(XL, f"l{i + 1:02d}.wav"); ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{lg:.2f}", g0); parts.append(g0); t += lg; lang += lg
    d = dai(ra); m.update(bat_dau=round(t, 2), ket_thuc=round(t + d, 2)); parts.append(ra)
    g = c["nghi"] if c["nghi"] is not None else (SAU_MA if la_ma else DOAN[c["doan"]][1])
    gf = os.path.join(XL, f"g{i + 1:02d}.wav"); ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{g:.2f}", gf); parts.append(gf); t += d + g; lang += g
    print(f"  câu {i + 1} · {note} · nghỉ {g:g} s")
lst = os.path.join(XL, "ghep.txt"); open(lst, "w", encoding="utf-8").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
ff("-f", "concat", "-safe", "0", "-i", lst, "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-ac", "2", "-b:a", "192k", os.path.join(RA, "giong.mp3"))
json.dump(moc, open(os.path.join(RA, "moc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
pt = 100 * lang / t
print(f"→ giong.mp3 · {t:.1f} giây · lặng {pt:.0f} %" + ("  ⚠ quá 22 % — bớt nghỉ" if pt > 22 else " (≤ 22 %)"))
if pt > 22: sys.exit(1)
