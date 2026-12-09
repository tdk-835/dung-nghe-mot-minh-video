# -*- coding: utf-8 -*-
"""HỌC TIÊU ĐỀ + THUMBNAIL từ một kênh: lấy 25 video nhiều view nhất (view thật) → danh sách + lưới thumbnail để Claude nhìn 1 lần, rút khuôn.
  python cong-cu/hoc_kenh.py <link kênh>          (vd https://www.youtube.com/@tenkenh)
→ hoc-kenh/<tên-kênh>/danh-sach.md (hạng · view · tiêu đề · số ký tự) + luoi.jpg (25 thumbnail, xếp theo view)
Hai lượt: view lấy giao diện mặc định (lượt có ép tiếng Việt đọc sai số view), tiêu đề lấy lượt ép tiếng Việt (giao diện mặc định tự dịch tiêu đề Việt sang tiếng Anh)."""
import json, os, re, subprocess, sys, urllib.request
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong
if len(sys.argv) < 2: sys.exit("dùng: python cong-cu/hoc_kenh.py <link kênh YouTube>")
u = sys.argv[1].strip().rstrip("/")
if "/videos" not in u: u += "/videos"
YT = duong.tim("yt-dlp")
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def chay(them):
    r = subprocess.run([YT, "--encoding", "utf-8", "--no-warnings", "--flat-playlist", "--playlist-end", "300", "-J", *them, u], capture_output=True, text=True, encoding="utf-8", errors="replace")
    try: return json.loads(r.stdout)
    except Exception: sys.exit("Không đọc được kênh này — kiểm tra lại link (dạng https://www.youtube.com/@tenkenh)")


a = chay([]); b = chay(["--extractor-args", "youtube:lang=vi"])
tieu = {e.get("id"): e.get("title") for e in (b.get("entries") or [])}
ds = [(e.get("view_count") or 0, e.get("id"), tieu.get(e.get("id")) or e.get("title") or "", e.get("duration") or 0) for e in (a.get("entries") or []) if e.get("id")]
ds = [x for x in ds if x[3] == 0 or x[3] > 70]   # bỏ Shorts
ds.sort(reverse=True); top = ds[:25]
if not top: sys.exit("Kênh không có video dài nào đọc được")
import unicodedata
kd = unicodedata.normalize("NFD", (b.get("channel") or a.get("channel") or "kenh").lower().replace("đ", "d"))
ten = re.sub(r"[^a-z0-9]+", "-", "".join(c for c in kd if unicodedata.category(c) != "Mn")).strip("-") or "kenh"
RA = os.path.join(GOC, "hoc-kenh", ten); os.makedirs(RA, exist_ok=True)
tam = os.path.join(RA, "_anh"); os.makedirs(tam, exist_ok=True)
for k, (v, i, t, d) in enumerate(top, 1):
    try: urllib.request.urlretrieve(f"https://i.ytimg.com/vi/{i}/hqdefault.jpg", os.path.join(tam, f"t{k:02d}.jpg"))
    except Exception: pass
subprocess.run([duong.ffmpeg(), "-v", "error", "-y", "-i", os.path.join(tam, "t%02d.jpg"), "-vf", "crop=480:270:0:45,scale=320:180,tile=5x5:padding=4", "-frames:v", "1", os.path.join(RA, "luoi.jpg")])
dong = [f"# {b.get('channel') or a.get('channel')} — 25 video nhiều view nhất (trên {len(ds)} video dài đọc được)", "", "| # | View | Tiêu đề | Ký tự |", "|---|---|---|---|"]
for k, (v, i, t, d) in enumerate(top, 1): dong.append(f"| {k} | {v:,}".replace(",", ".") + f" | {t} | {len(t)} |")
open(os.path.join(RA, "danh-sach.md"), "w", encoding="utf-8").write("\n".join(dong) + "\n\nLưới thumbnail (xếp theo view, trái → phải, trên → dưới): luoi.jpg\n")
print(f"→ hoc-kenh/{ten}/danh-sach.md + luoi.jpg · {len(top)} video · view cao nhất {top[0][0]:,}".replace(",", "."))
