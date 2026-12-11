"""Thử giọng thật trước khi chốt (TỐN CREDIT GenMax — hỏi anh trước, mỗi mẫu ≈ độ dài câu × 0,7 credit):
  python cong-cu/thu_giong.py <thư mục ra> "<câu thử khó nhất của vai, 12–15 chữ, có thể gắn thẻ [softly] …>" <mã giọng 1> <mã giọng 2> <mã giọng 3>
         [--toc 0.92] [--model eleven_v3] [--loai ke|thoai|gia|ma] [--bang <dự án>/bang-giong.json]
→ <thư mục ra>/<mã giọng>.mp3. Mẫu đã có thì không gửi lại.
Đọc xong máy TỰ ĐO từng mẫu (0 credit): cao độ (Hz), chữ/giây, độ to, tốc nên đặt để vào khoảng chuẩn của loại vai,
và (có --bang) cảnh báo mẫu nào gần cao độ một vai đã chốt (< 12 %) → dễ lẫn hai người. Bảng đo ghi <thư mục ra>/do.json.
Chỉ đo lại, không gửi gì:  python cong-cu/thu_giong.py <thư mục ra> ["<câu đã thử>"] --chi-do [--loai …] [--bang …]
Gửi anh nghe kèm bảng đo; anh chốt giọng nào thì ghi vào bang-giong.json CẢ "hz" đo được (vd "hz": 113) để vai sau so được."""
import json, os, sys, time, urllib.request, urllib.error
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import do_giong as DG
A = sys.argv[1:]
def lay(k, md):
    if k in A: i = A.index(k); v = A[i + 1]; del A[i:i + 2]; return v
    return md
TOC, MODEL = float(lay("--toc", "0.92")), lay("--model", "eleven_v3")
LOAI, BANGF = lay("--loai", "thoai"), lay("--bang", "")
CHI_DO = "--chi-do" in A
if CHI_DO: A.remove("--chi-do")
KHOANG = {"ke": DG.KE_CHU_S, "thoai": DG.THOAI_CHU_S, "gia": DG.GIA_CHU_S, "ma": DG.GIA_CHU_S}
if LOAI not in KHOANG: sys.exit("--loai phải là: ke, thoai, gia, ma")


def do_het(ra, cau, toc):   # đo mọi mẫu trong thư mục, in bảng, ghi do.json
    bang = json.load(open(BANGF, encoding="utf-8")) if BANGF and os.path.exists(BANGF) else {}
    da = {k: v["hz"] for k, v in bang.items() if isinstance(v, dict) and v.get("hz")}
    cu = json.load(open(os.path.join(ra, "do.json"), encoding="utf-8")) if os.path.exists(os.path.join(ra, "do.json")) else {}
    cau = cau or cu.get("_cau", ""); toc = cu.get("_toc", toc) if CHI_DO else toc
    lo, hi = KHOANG[LOAI]; giua = (lo + hi) / 2; ket = {"_cau": cau, "_toc": toc}
    print(f"\nĐO MẪU (loại vai '{LOAI}': chuẩn {lo}–{hi} chữ/giây) — câu: {cau}")
    print(f"{'mẫu':24s} {'Hz':>5s} {'chữ/s':>6s} {'LUFS':>6s} {'tốc nên':>7s}  ghi chú")
    for f in sorted(x for x in os.listdir(ra) if x.endswith(".mp3")):
        p = os.path.join(ra, f); d = DG.dai(p); hz = DG.cao_do(p); cs = DG.chu_s(cau, d) if cau else 0; L = DG.lufs(p)
        toc_nen = round(max(0.7, min(1.2, toc * giua / cs)), 2) if cs else toc
        ghi = []
        if cs and not lo <= cs <= hi: ghi.append("nhanh quá" if cs > hi else "chậm quá")
        for ten, h in da.items():
            if hz and abs(hz - h) / max(hz, h) < DG.CACH_CAO_DO: ghi.append(f"gần cao độ '{ten}' ({h:.0f} Hz) — dễ lẫn")
        print(f"{f[:-4]:24s} {hz:5.0f} {cs:6.2f} {L if L is not None else float('nan'):6.1f} {toc_nen:7.2f}  {'; '.join(ghi) or 'ổn'}")
        ket[f[:-4]] = {"hz": round(hz), "chu_s": round(cs, 2), "lufs": L, "toc_nen": toc_nen, "ghi": ghi}
    json.dump(ket, open(os.path.join(ra, "do.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"→ {os.path.join(ra, 'do.json')} · chốt giọng nào thì ghi vào bang-giong.json kèm \"hz\" và \"toc\" = tốc nên")


if CHI_DO:
    if not A: sys.exit(__doc__)
    do_het(A[0], A[1] if len(A) > 1 else "", TOC); sys.exit(0)
if len(A) < 3: sys.exit(__doc__)
RA, CAU, MA = A[0], A[1], A[2:]; os.makedirs(RA, exist_ok=True)
import khoa
KEY = khoa.can("GENMAX", "thử giọng"); BASE = "https://api.genmax.io"
def req(m, p, b=None):
    r = urllib.request.Request(BASE + p, data=json.dumps(b).encode() if b else None, method=m, headers={"xi-api-key": KEY, "Content-Type": "application/json", "User-Agent": "video-kinh-di/2.0"})
    with urllib.request.urlopen(r, timeout=120) as s: return json.loads(s.read() or b"{}")
for vid in MA:
    out = os.path.join(RA, f"{vid}.mp3")
    if os.path.exists(out): print(vid, "đã có"); continue
    try: js = req("POST", f"/v1/text-to-speech/{vid}", {"text": CAU, "model_id": MODEL, "provider": "elevenlabs", "language_code": "vi",
                    "voice_settings": {"stability": 0.5 if MODEL == "eleven_v3" else 0.3, "similarity_boost": 0.85, "style": 0.35, "speed": TOC}})
    except urllib.error.HTTPError as e: print(vid, "lỗi", e.code); continue
    jid = js.get("id") or js.get("history_id") or js.get("job_id") or (js.get("data") or {}).get("id")
    for _ in range(90):
        h = req("GET", f"/v1/history/{jid}"); h = h.get("data", h)
        if h.get("status") == "completed":
            open(out, "wb").write(urllib.request.urlopen(urllib.request.Request(h["result"]["audio_url"], headers={"User-Agent": "x"}), timeout=120).read()); print(vid, "xong →", out); break
        if h.get("status") in ("failed", "error"): print(vid, "hỏng"); break
        time.sleep(4)
do_het(RA, CAU, TOC)
