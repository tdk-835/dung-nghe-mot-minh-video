"""Thử giọng thật trước khi chốt (TỐN CREDIT GenMax — hỏi anh trước, mỗi mẫu ≈ độ dài câu × 0,7 credit):
  python cong-cu/thu_giong.py <thư mục ra> "<câu thử khó nhất của vai, 12–15 chữ, có thể gắn thẻ [softly] …>" <mã giọng 1> <mã giọng 2> <mã giọng 3> [--toc 0.92] [--model eleven_v3]
→ <thư mục ra>/<mã giọng>.mp3. Mẫu đã có thì không gửi lại. Gửi anh nghe, anh chốt giọng nào thì ghi vào bang-giong.json."""
import json, os, sys, time, urllib.request, urllib.error
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import khoa
A = sys.argv[1:]
def lay(k, md):
    if k in A: i = A.index(k); v = A[i + 1]; del A[i:i + 2]; return v
    return md
TOC, MODEL = float(lay("--toc", "0.92")), lay("--model", "eleven_v3")
if len(A) < 3: sys.exit(__doc__)
RA, CAU, MA = A[0], A[1], A[2:]; os.makedirs(RA, exist_ok=True)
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
