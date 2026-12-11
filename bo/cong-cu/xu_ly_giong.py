"""Xử lý giọng sau khi đọc (chạy SAU doc_giong.py, trên máy, KHÔNG tốn credit) — theo luat/GIONG.md:
  python cong-cu/xu_ly_giong.py <thư mục chương>
1. Cao độ theo loại đoạn: đo cao độ gốc của người kể (trung vị cả chương), mỗi câu kể nắn về gốc + độ lệch của loại đoạn
   (hook -0,3 · luật -2 · cao trào -1,1 nửa cung …), giữ formant, tối đa ±10 %. Loại đoạn đặt trong loi.md bằng dòng "# đoạn: <loại>".
2. Khoảng ngắt theo loại đoạn + "[lặng N]" + dòng "# nghỉ sau: N" (đặt ngay TRƯỚC câu, im N giây sau câu đó). Báo tổng lặng (≤ 22 %).
3. Tiếng ma: vai có "ma": true trong bang-giong.json → kiểu giọng ma A / B / C theo "kieu_ma" của vai (mặc định A), lệch tai trái, nhỏ hơn 2 dB.
   Dòng "# hiệu ứng: điện thoại" trước câu → câu đó đi qua lọc điện thoại (lần ma gọi cuối).
   Độ to tiếng ma ĐO SAU khi lọc rồi bù cho ra ≈ 2 dB dưới giọng kể (lọc 300 Hz làm mất 8–10 dB).
3b. Thoại người sống nói nhanh hơn 3,2 chữ/giây → tự kéo chậm (rubberband, giữ cao độ, chậm tối đa 15 %).
   Muốn chậm hơn (người già, người ốm, lời thú tội): dòng "# chậm: 0,8" ngay trước câu.
   "[lặng N]" trong loi.md đè số lặng doc_giong ghi sẵn trong moc.json (sửa lặng không cần đọc lại giọng).
3c. Chất giọng kể "rợn" (mặc định kênh, anh chọn 12/2026): hạ giọng thêm ~2 nửa cung, chậm 8 %, bớt sáng, thêm một lớp
   giọng trầm rất nhỏ dưới đáy (-15 dB, thấp 1 quãng tám) và tiếng vọng dài. Tắt: "chat": "goc" ở vai "người kể" trong bang-giong.json.
   Tiếng vọng được ngân vào khoảng nghỉ sau câu (không cắt cụt), nên khoảng nghỉ không đổi.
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
_bg = json.load(open(BG, encoding="utf-8")) if os.path.exists(BG) else {}
MA = {k.strip().lower() for k, v in _bg.items() if v.get("ma") is True}
# giọng ma kiểu A "thì thầm sát tai" (anh chọn 2026-12-12): hạ 1 nửa cung, chậm 0,9, kèm giọng trầm khàn -5 nửa cung + hơi thở gió, vang ngắn
MA_A = ("aformat=channel_layouts=mono,asplit=3[mx][my][mz];[mx]rubberband=pitch=0.94:tempo=0.9[mm];"
        "[my]rubberband=pitch=0.71:tempo=0.9,volume=0.45[ml];[mz]rubberband=pitch=0.94:tempo=0.9,highpass=f=2500,volume=0.7,adelay=30[ma];"
        "[mm][ml][ma]amix=inputs=3:normalize=0,highpass=f=120,aecho=0.8:0.5:40|90:0.3|0.2")
# 3 kiểu giọng ma (luat/GIONG.md mục 4) — chọn theo vai trong bang-giong.json: "kieu_ma": "A" | "B" | "C" (bỏ trống = A)
MA_KIEU = {
    "A": MA_A,   # thì thầm sát tai: ma ở ngay sau gáy
    "B": ("aformat=channel_layouts=mono,rubberband=pitch=0.89:tempo=0.88,lowpass=f=2200,flanger=delay=3:depth=4:speed=0.3,"
          "apad=pad_dur=1.2,aecho=0.8:0.8:250|520|900:0.45|0.3|0.2"),   # dưới nước: đục, vọng dài, gọi từ lòng sông
    "C": ("aformat=channel_layouts=mono,rubberband=pitch=0.92:tempo=0.9,adelay=1200,apad=pad_dur=1,asplit[mp][mq];"
          "[mq]areverse,aecho=0.8:0.9:300|600|900:0.5|0.35|0.2,areverse,volume=0.7[mr];"
          "[mp]chorus=0.6:0.9:50|60:0.4|0.32:0.25|0.4:2|2.3[mc];[mc][mr]amix=inputs=2:normalize=0,highpass=f=150"),   # vọng ngược: tiếng vọng tới trước chữ, giọng bóng đôi
}
KIEU_MA = {k.strip().lower(): str(v.get("kieu_ma", "A")).strip().upper() for k, v in _bg.items() if v.get("ma") is True}
for _k, _v in KIEU_MA.items():
    if _v not in MA_KIEU: sys.exit(f"bang-giong.json: vai ma '{_k}' có \"kieu_ma\": \"{_v}\" — chỉ được A, B hoặc C")
CHAT = str(next((v.get("chat", "ron") for k, v in _bg.items() if k.strip().lower() == "người kể"), "ron")).strip().lower()
# chất "rợn" (bản 3 anh chọn): hạ giọng × 0,89, chậm 0,92, ấm dưới / bớt sáng, lớp trầm đáy, vọng ngân vào khoảng nghỉ
RON_CAO, RON_CHAM, RON_NGAN = 0.89, 0.92, 0.6
RON_MAU = "equalizer=f=180:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1.5:g=-3,lowpass=f=7000"
RON_DAY = "rubberband=pitch=0.5:formant=shifted,lowpass=f=1200,volume=-15dB"
RON_VONG = "aecho=0.8:0.6:60|130:0.25|0.15,aecho=0.8:0.7:90|210|380:0.3|0.2|0.12"

# đọc loi.md đúng cách doc_giong đọc (để khớp số câu), kèm loại đoạn / nghỉ / hiệu ứng
cau, doan, nghi_sau, hieu_ung, lang_loi, cham = [], "qua khu", None, None, None, None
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
        m = re.match(r"#\s*chậm\s*:\s*([\d.,]+)", t)
        if m: cham = float(m.group(1).replace(",", "."))
        continue
    m = re.match(r"^\[lặng\s+([\d.,]+)\]\s*$", t)
    if m: lang_loi = float(m.group(1).replace(",", ".")); continue
    if t.startswith(">"): continue
    m = re.match(r"^\[thoại:\s*([^\]]+)\]", t); ten = m.group(1).strip().lower() if m else ""
    loi = re.sub(r"^\[thoại:[^\]]*\]\s*", "", t)
    cau.append({"doan": doan, "ten": ten, "nghi": nghi_sau, "hu": hieu_ung, "lang": lang_loi, "cham": cham, "chu": len(loi.split())})
    nghi_sau = hieu_ung = lang_loi = cham = None

if len(cau) > 5 and not re.search(r"^#\s*đoạn\s*:", open(os.path.join(CHG, "loi.md"), encoding="utf-8").read(), re.M):
    print("⚠ loi.md chưa có dòng '# đoạn: …' nào — cả chương sẽ đọc MỘT nhịp 'quá khứ' (nghỉ 0,9 s đều đều, không hạ giọng ở luật / cao trào / kết). Gắn theo luat/GIONG.md mục 2.")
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


def lufs(f):   # độ to (LUFS) một tệp — ebur128 của ffmpeg
    r = subprocess.run([FF, "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.findall(r"I:\s*(-?[\d.]+)\s*LUFS", r); return float(m[-1]) if m else None


MA_DUOI = 2.0      # tiếng ma nhỏ hơn giọng kể 2 dB — đo trên câu ĐÃ XỬ LÝ (sau lọc + lệch tai + nắn cao độ), bù ở lượt 2
THOAI_MAX = 3.2    # thoại nhanh hơn 3,2 chữ/giây thì kéo chậm lại (giọng kể kênh ≈ 2,9) …
THOAI_CHAM = 0.85  # … nhưng chậm nhiều nhất 15 % cho khỏi méo; cần chậm hơn thì đặt "# chậm: N" trước câu


ST = "aformat=sample_rates=48000:channel_layouts=stereo"
do = {}
for i, c in enumerate(cau):
    if not c["ten"] and not os.path.exists(os.path.join(RA, f"cau-{i + 1:02d}.thay.wav")):
        hz, n = cao_do(os.path.join(RA, f"cau-{i + 1:02d}.wav"))
        if n >= 60: do[i] = hz
GOC = float(np.median(list(do.values()))) if do else 0
CAU_MA = []   # câu ma: bù độ to ở lượt 2, sau khi có hết câu kể đã xử lý
print(f"cao độ gốc người kể: {GOC:.1f} Hz (đo {len(do)} câu) · chất giọng kể: {CHAT}")
parts, t, lang = [], 0.4, 0.4
ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "0.4", os.path.join(XL, "dau.wav")); parts.append(os.path.join(XL, "dau.wav"))
ngh = lambda i, c, la_ma: c["nghi"] if c["nghi"] is not None else (SAU_MA if la_ma else DOAN[c["doan"]][1])
for i, (c, m) in enumerate(zip(cau, moc)):
    ngan_sau = 0.0   # giây tiếng vọng đã ngân vào khoảng nghỉ sau câu (nằm trong tệp câu)
    goc, ra = os.path.join(RA, f"cau-{i + 1:02d}.wav"), os.path.join(XL, f"{i + 1:02d}.wav")
    thay = os.path.join(RA, f"cau-{i + 1:02d}.thay.wav"); la_ma = c["ten"] in MA
    if os.path.exists(thay): ff("-i", thay, "-af", ST, ra); note = "ghép tay"
    elif la_ma or c["hu"]:
        loc = MA_KIEU[KIEU_MA[c["ten"]]] if la_ma else "anull"
        if c["hu"]: loc += ",highpass=f=400,lowpass=f=3200,acrusher=bits=10:mix=0.25"
        if c["cham"]: loc += f",rubberband=tempo={c['cham']:.3f}"
        ff("-i", goc, "-af", f"{loc},aformat=channel_layouts=stereo,pan=stereo|c0=1.0*c0|c1=0.45*c1,aformat=sample_rates=48000", ra)
        if la_ma: CAU_MA.append(i)
        note = "tiếng ma" + (" qua điện thoại" if c["hu"] else "") if la_ma else "lọc điện thoại"
    elif i in do and GOC:
        dich = GOC * 2 ** (DOAN[c["doan"]][0] / 12); r = max(0.9, min(1.1, dich / do[i]))
        if CHAT == "ron":
            ngan = min(RON_NGAN, ngh(i, c, la_ma)); r2 = r * RON_CAO
            ff("-i", goc, "-filter_complex",
               f"[0]aresample=48000,aformat=channel_layouts=mono,rubberband=pitch={r2:.4f}:tempo={RON_CHAM}:formant=preserved,{RON_MAU},apad=pad_dur={ngan:.2f},asplit[x][y];"
               f"[y]{RON_DAY}[z];[x][z]amix=inputs=2:normalize=0,{RON_VONG},{ST}", ra)
            L0, L1 = lufs(goc), lufs(ra)   # bộ vọng (aecho) làm nhỏ ~8–10 dB → bù về đúng độ to câu gốc
            if L0 is not None and L1 is not None and abs(L0 - L1) > 0.1:
                tam = ra[:-4] + ".tam.wav"; ff("-i", ra, "-af", f"volume={L0 - L1:.2f}dB", tam); os.replace(tam, ra)
            ngan_sau = ngan; note = f"{do[i]:.0f}→{do[i] * r2:.0f} Hz rợn ({c['doan']})"
        else:
            ff("-i", goc, "-af", f"rubberband=pitch={r:.4f}:formant=preserved,{ST}", ra); note = f"{do[i]:.0f}→{do[i] * r:.0f} Hz ({c['doan']})"
    elif c["ten"]:   # thoại người sống: nói nhanh quá thì kéo chậm (rubberband giữ cao độ)
        tp = c["cham"]
        if tp is None:
            ch_s = c["chu"] / max(0.3, dai(goc)); tp = max(THOAI_CHAM, THOAI_MAX / ch_s) if ch_s > THOAI_MAX else 1.0
        if tp < 0.995: ff("-i", goc, "-af", f"rubberband=tempo={tp:.3f},{ST}", ra); note = f"thoại chậm {tp:.2f}"
        else: ff("-i", goc, "-af", ST, ra); note = "giữ nguyên"
    else: ff("-i", goc, "-af", ST, ra); note = "giữ nguyên"
    lg = c["lang"] if c["lang"] is not None else (m.get("lang_truoc", 0) or 0); m["lang_truoc"] = lg
    if lg and i: g0 = os.path.join(XL, f"l{i + 1:02d}.wav"); ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{lg:.2f}", g0); parts.append(g0); t += lg; lang += lg
    d = dai(ra) - ngan_sau; m.update(bat_dau=round(t, 2), ket_thuc=round(t + d, 2)); parts.append(ra)
    g = ngh(i, c, la_ma); g_con = max(0.0, g - ngan_sau)
    if g_con > 0.005: gf = os.path.join(XL, f"g{i + 1:02d}.wav"); ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{g_con:.2f}", gf); parts.append(gf)
    t += d + g; lang += g
    print(f"  câu {i + 1} · {note} · nghỉ {g:g} s")
# lượt 2: tiếng ma = giọng kể (đã xử lý) − MA_DUOI dB
if CAU_MA:
    _ke = [lufs(os.path.join(XL, f"{i + 1:02d}.wav")) for i, c in enumerate(cau) if not c["ten"] and not os.path.exists(os.path.join(RA, f"cau-{i + 1:02d}.thay.wav"))]
    _ke = [x for x in _ke if x is not None]; KE = float(np.median(_ke)) if _ke else None
    for i in CAU_MA:
        ra = os.path.join(XL, f"{i + 1:02d}.wav"); L = lufs(ra)
        if KE is None or L is None: continue
        bu = max(-6.0, min(14.0, KE - MA_DUOI - L)); tam = ra[:-4] + ".tam.wav"
        ff("-i", ra, "-af", f"volume={bu:.2f}dB", tam); os.replace(tam, ra)
        print(f"  câu {i + 1} · tiếng ma bù {bu:+.1f} dB → {L + bu:.1f} LUFS (giọng kể {KE:.1f})")
lst = os.path.join(XL, "ghep.txt"); open(lst, "w", encoding="utf-8").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
# chuẩn độ to TUYẾN TÍNH (cả chương cùng một mức tăng): loudnorm một lượt là bộ tự cân, kéo câu nhỏ lên → tiếng ma, câu hook thì thầm to bằng câu thường
noi = os.path.join(XL, "noi.wav"); ff("-f", "concat", "-safe", "0", "-i", lst, "-ar", "48000", "-ac", "2", noi)
_L = lufs(noi); _g = (-16.0 - _L) if _L is not None else 0.0
ff("-i", noi, "-af", f"volume={_g:.2f}dB,alimiter=limit=0.84:attack=3:release=50:level=false", "-ar", "48000", "-ac", "2", "-b:a", "192k", os.path.join(RA, "giong.mp3"))
json.dump(moc, open(os.path.join(RA, "moc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
pt = 100 * lang / t
print(f"→ giong.mp3 · {t:.1f} giây · lặng {pt:.0f} %" + ("  ⚠ quá 22 % — bớt nghỉ" if pt > 22 else " (≤ 22 %)"))
if pt > 22: sys.exit(1)
