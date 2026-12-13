# -*- coding: utf-8 -*-
"""Đọc giọng từng câu của kịch bản qua GenMax (API key trong cau-hinh/API-KEY.txt — không in key).
Giọng tiếng Anh có sẵn đọc tiếng Việt, kể cả vai nhân vật. Người kể: Dg Nguyễn (trầm), tốc 0,92. Đọc xong chạy tiếp xu_ly_giong.py (luat/GIONG.md).
  python cong-cu/doc_giong.py <thư mục chương>      (vd ket-qua/do-khuya/chuong-02 — đọc <chương>/loi.md)
Lời chương: mỗi dòng 1 câu = 1 cảnh. "[thoại: bà] Cháu ơi…" = nhân vật nói. "[lặng 3]" = im lời 3 giây trước câu sau (đặt 1 lần, ngay trước câu đáng sợ nhất).
Bỏ qua dòng trống, dòng bắt đầu bằng # hoặc >. VIẾT SỐ BẰNG CHỮ.
→ <chương>/giong/giong.mp3 + moc.json [{i, ai, giong, text, bat_dau, ket_thuc, lang_truoc}] (cảnh i chạy theo mốc này). Câu đã đọc rồi (cau-XX.mp3 còn đó) thì không đọc lại."""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import khoa, duong
if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/doc_giong.py <thư mục chương>")
CHG = sys.argv[1]; KB = os.path.join(CHG, "loi.md")
if not os.path.exists(KB): sys.exit(f"Chưa có {KB}")
RA = os.path.join(CHG, "giong"); os.makedirs(RA, exist_ok=True)
KEY = khoa.can("GENMAX", "đọc giọng")   # chỉ dùng GenMax
FF = duong.ffmpeg(); FP = duong.ffprobe()


class BaoTri(Exception): pass


BASE = "https://api.genmax.io"
GIONG = {   # vai: (mã giọng thư viện, tốc, tên) — giọng miền Bắc thật (thư viện giọng, GenMax đọc được)
    "người kể": ("JnYgWPGqZl8gyvnE7Mdm", 0.92, "Dg Nguyễn"),   # giọng kể mặc định, nam miền Bắc trầm ≈93Hz, anh chốt 2026-12-14 (luat/GIONG.md)
    "bà": ("LD1UihCXvSlUL4h8DOmk", 0.9, "Nguyễn Nhung"),
    "ông": ("ekOUbc6LmXiQZnLcHOoL", 0.9, "Nguyễn T Mạnh"),
    "nữ": ("558B1EcdabtcSdleer40", 0.92, "Mai Thảo"),
    "nam": ("Tr84Gom1NKJwoYZT55td", 0.95, "Thế Minh"),
    "trẻ con": ("TX3LPaxmHKxFdv7VOQHJ", 1.0, "Liam"),
}


# BẢNG GIỌNG của video (khâu 4): <dự án>/bang-giong.json — MỖI NHÂN VẬT 1 GIỌNG RIÊNG, không dùng chung
#   {"người kể": {"ma": "<mã giọng>", "toc": 0.85, "ten": "Tuấn Anh"}, "Hòa": {"ma": "…", "toc": 0.95, "ten": "Thế Minh"}, …}
#   có bảng thì mọi [thoại: X] phải có X trong bảng (không phân biệt hoa thường); 2 nhân vật trùng mã giọng → dừng.
BG = os.path.join(os.path.dirname(os.path.abspath(CHG.rstrip("/\\"))), "bang-giong.json")
BANG = {k.strip().lower(): v for k, v in json.load(open(BG, encoding="utf-8")).items()} if os.path.exists(BG) else None
if BANG:   # vai ma: "ma": true là cờ tiếng ma (xu_ly_giong) → mã giọng nằm ở "giong" (luat/GIONG.md mục 4)
    for k, v in BANG.items():
        if v.get("ma") is True:
            if not v.get("giong"): sys.exit(f"bang-giong.json: vai ma '{k}' có \"ma\": true nhưng thiếu \"giong\": \"<mã giọng>\"")
            v["ma"] = v["giong"]
if BANG:
    _ma = {}
    for k, v in BANG.items():
        if v["ma"] in _ma: sys.exit(f"bang-giong.json: '{k}' và '{_ma[v['ma']]}' dùng chung một giọng — mỗi nhân vật phải 1 giọng riêng")
        _ma[v["ma"]] = k
    if "người kể" not in BANG: sys.exit("bang-giong.json thiếu dòng 'người kể'")


def giong_cua(ten):   # (mã, tốc, tên giọng) cho người nói `ten` ("" = người kể)
    if BANG:
        k = (ten or "người kể").strip().lower()
        if k not in BANG: sys.exit(f"Nhân vật '{ten}' chưa có trong bang-giong.json — thêm 1 giọng riêng cho vai này")
        v = BANG[k]; return v["ma"], float(v.get("toc", 0.92)), v.get("ten", v["ma"])
    return GIONG[chon(ten) if ten else "người kể"]


def chon(ai):
    a = ai.lower()
    for k, ks in [("bà", ["bạn hàng", "bà đồng", "bà", "mẹ", "má", "dì", "cô ba"]), ("ông", ["ông", "bố", "ba ", "cha", "thầy", "chú"]), ("nữ", ["cô", "chị", "em gái", "nữ", "ma nữ", "vợ"]),
                  ("trẻ con", ["bé", "trẻ", "cháu", "con nít", "thằng"])]:
        if any(w in a for w in ks): return k
    return "nam"


def req(method, path, body=None):
    r = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body else None, method=method,
                               headers={"xi-api-key": KEY, "Content-Type": "application/json", "User-Agent": "video-kinh-di/2.0"})
    with urllib.request.urlopen(r, timeout=120) as resp: return json.loads(resp.read() or b"{}")


LUOT = os.path.join(RA, "_luot.json")   # mã lượt đã gửi theo câu → chạy lại thì hỏi tiếp, KHÔNG gửi trùng (gửi trùng = mất credit 2 lần)


def gui(text, vid, toc):
    ke = vid == giong_cua("")[0]; st = 0.3 if ke else 0.35   # người kể: nhấn nhá mạnh hơn cho rợn
    body = {"text": text, "model_id": "eleven_v4", "provider": "elevenlabs", "language_code": "vi", "voice_settings": {"stability": st, "similarity_boost": 0.85 if ke else 0.8, "style": 0.35 if ke else 0.0, "speed": toc}}
    for k in range(5):   # gửi bị từ chối (401 / 429 / 5xx) = lượt CHƯA được tạo → gửi lại an toàn
        try: js = req("POST", f"/v1/text-to-speech/{vid}", body); break
        except urllib.error.HTTPError as e:
            if e.code == 503 and b"maintenance" in (e.read() or b""): raise BaoTri()
            if e.code in (400, 402, 403, 422): sys.exit(f"GenMax không nhận câu này (mã {e.code}) — hết credit hoặc câu có ký tự lạ: {text[:60]}")
            if k == 4: sys.exit(f"GenMax đang bận / lỗi (mã {e.code}) — chờ vài phút rồi chạy lại")
            time.sleep(15)
    jid = js.get("id") or js.get("history_id") or js.get("job_id") or (js.get("data") or {}).get("id")
    if not jid: sys.exit(f"GenMax không nhận câu này: {str(js)[:160]}")
    return jid


def cho(jid, out, han):
    """hỏi tới khi xong rồi tải về out · True = xong · False = quá hạn (lượt vẫn giữ, chạy lại hỏi tiếp)"""
    loi = 0
    while time.time() < han:
        try: h = req("GET", f"/v1/history/{jid}"); loi = 0
        except urllib.error.HTTPError as e:   # GenMax đôi khi báo 401 / 5xx tạm lúc đang đọc → hỏi lại
            loi += 1
            if loi > 30: sys.exit(f"GenMax không trả kết quả (mã {e.code}) — chạy lại sau ít phút (câu đã gửi được giữ, không tốn lại)")
            time.sleep(6); continue
        h = h.get("data", h)
        if h.get("status") == "completed":
            rq = urllib.request.Request((h.get("result") or {}).get("audio_url"), headers={"User-Agent": "video-kinh-di/2.0"})
            open(out, "wb").write(urllib.request.urlopen(rq, timeout=120).read()); return True
        if h.get("status") in ("failed", "error"): return None
        time.sleep(4)
    return False


dong, lang, TEN = [], 0.0, []   # TEN: tên nhân vật đúng như trong [thoại: …], để hiện nhãn phụ đề
for l in open(KB, encoding="utf-8").read().splitlines():
    t = l.strip()
    if not t or t.startswith("#") or t.startswith(">"): continue
    m0 = re.match(r"^\[lặng\s+([\d.,]+)\]\s*$", t)
    if m0: lang += float(m0.group(1).replace(",", ".")); continue
    m = re.match(r"^\[thoại:\s*([^\]]+)\]\s*(.+)$", t)
    ai, txt = (chon(m.group(1)), m.group(2)) if m else ("người kể", t)
    if re.search(r"\d", txt): sys.exit(f"Câu còn chữ số, viết bằng chữ giúp: {txt}")
    if not m and (re.search(r":\s*\S", txt) or re.search(r"[\"“”«»]", txt)):   # mỗi người một giọng: lời nhân vật không được nằm trong câu người kể
        sys.exit(f"Câu người kể đang chứa lời nhân vật (sau dấu : hoặc trong ngoặc kép) — tách ra dòng [thoại: <tên>] riêng: {txt}")
    dong.append((ai, txt, min(lang, 5.0))); TEN.append(m.group(1).strip() if m else ""); lang = 0.0
SR, GAP = 48000, 0.45
parts, moc, t0 = [], [], 0.3


def im(giay, ten):
    f = os.path.join(RA, ten)
    subprocess.run([FF, "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{giay:.2f}", f], check=True); return f


L = json.load(open(LUOT, encoding="utf-8")) if os.path.exists(LUOT) else {}
for i, (ai, txt, lg) in enumerate(dong):   # 1) gửi hết các câu chưa có (mỗi câu 1 lần)
    mp3 = os.path.join(RA, f"cau-{i + 1:02d}.mp3"); k = f"{i + 1}|{txt}"
    if not os.path.exists(mp3) and k not in L:
        vid, toc, ten = giong_cua(TEN[i])
        try: L[k] = gui(txt, vid, toc); json.dump(L, open(LUOT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        except BaoTri: sys.exit("GenMax đang bảo trì — chờ một lúc rồi chạy lại (các câu đã gửi được giữ, không tốn lại)")
han = time.time() + 15 * 60
for i, (ai, txt, lg) in enumerate(dong):   # 2) chờ từng câu
    mp3 = os.path.join(RA, f"cau-{i + 1:02d}.mp3"); k = f"{i + 1}|{txt}"
    if os.path.exists(mp3): continue
    r = cho(L[k], mp3, han)
    if r is None:   # GenMax báo hỏng câu này → bỏ mã, lần chạy sau gửi lại câu đó
        L.pop(k); json.dump(L, open(LUOT, "w", encoding="utf-8"), ensure_ascii=False, indent=1); sys.exit(f"GenMax báo lỗi câu {i + 1} — chạy lại để gửi lại riêng câu đó")
    if r is False: sys.exit("GenMax đang chậm — chờ vài phút rồi chạy lại (các câu đã gửi được giữ, không tốn lại)")
parts.append(im(0.3, "_dau.wav"))
for i, (ai, txt, lg) in enumerate(dong):
    vid, toc, ten = giong_cua(TEN[i])
    mp3 = os.path.join(RA, f"cau-{i + 1:02d}.mp3")
    wv = mp3[:-4] + ".wav"
    subprocess.run([FF, "-v", "error", "-y", "-i", mp3, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", str(SR), "-ac", "1", wv], check=True)
    d = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wv], capture_output=True, text=True).stdout)
    if d < 0.3: sys.exit(f"Câu {i + 1} mất tiếng ({d:.2f} s) — xoá giong/cau-{i + 1:02d}.mp3 rồi chạy lại")
    if lg > 0 and i > 0:
        parts.append(im(lg, f"_lang-{i + 1:02d}.wav")); t0 += lg
    moc.append({"i": i, "ai": ai, "ten": TEN[i], "giong": ten, "text": txt, "bat_dau": round(t0, 2), "ket_thuc": round(t0 + d, 2), "lang_truoc": lg})
    parts += [wv, im(GAP, "_nghi.wav")]; t0 += d + GAP
    print(f"  câu {i + 1} · {ten} · {d:.1f} s{f' · lặng {lg:g} s trước' if lg else ''} · {txt[:60]}")
lst = os.path.join(RA, "_ghep.txt"); open(lst, "w", encoding="utf-8").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run([FF, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-af", "apad=pad_dur=1.5,loudnorm=I=-16:TP=-1.5", "-ar", str(SR), "-b:a", "192k", os.path.join(RA, "giong.mp3")], check=True)
json.dump(moc, open(os.path.join(RA, "moc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"→ {os.path.basename(os.path.normpath(CHG))}/giong/giong.mp3 · {t0 + 1.5:.1f} giây · {len(moc)} câu · moc.json")
