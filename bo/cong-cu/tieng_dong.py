# -*- coding: utf-8 -*-
"""Tạo tiếng động RIÊNG cho chuyện này (ElevenLabs Sound Effects; API key trong cau-hinh/API-KEY.txt — không in key).
  python cong-cu/tieng_dong.py <thư mục dự án>
Đọc <dự án>/tieng.json (Claude viết, 3-5 tiếng / chương, ít mà đúng lúc):
  [ {"ten": "go-cua", "mo_ta": "<mô tả TIẾNG ANH, cụ thể, không nhạc>", "chuong": 1, "canh": 2, "giay": 0.6, "dai": 3, "am": 0.5}, … ]
  chuong = số chương · canh = số cảnh trong chương (tính từ 1) · giay = giây tính từ đầu cảnh · dai = độ dài tiếng (0.5-10 giây) · am = độ to so với giọng (0.2-0.9)
  Tiếng "hu" (cú hù) thêm "hu": true → nhạc tự tắt 0,3 giây ngay trước nó rồi nhỏ lại 4 giây sau.
→ <dự án>/tieng/<ten>.mp3 (đã có thì bỏ qua — muốn tạo lại tiếng nào thì xoá tệp đó)"""
import json, os, sys, urllib.request, urllib.error
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import khoa
KEY = khoa.can("ELEVENLABS", "tạo tiếng động")
if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/tieng_dong.py <thư mục dự án>")
DS = json.load(open(os.path.join(sys.argv[1], "tieng.json"), encoding="utf-8"))
RA = os.path.join(sys.argv[1], "tieng"); os.makedirs(RA, exist_ok=True)
for x in DS:
    out = os.path.join(RA, x["ten"] + ".mp3")
    if os.path.exists(out): print(f"  có sẵn · {x['ten']}"); continue
    body = {"text": x["mo_ta"], "duration_seconds": max(0.5, min(10.0, float(x.get("dai", 2)))), "prompt_influence": 0.6}
    r = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", data=json.dumps(body).encode(), method="POST",
                               headers={"xi-api-key": KEY, "Content-Type": "application/json", "User-Agent": "video-kinh-di/2.0"})
    try:
        open(out, "wb").write(urllib.request.urlopen(r, timeout=120).read())
        print(f"  tạo · {x['ten']} · chương {x.get('chuong', 1)} cảnh {x['canh']} + {x.get('giay', 0)} giây · {x['mo_ta'][:60]}")
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs báo lỗi {e.code} ở tiếng '{x['ten']}' — hết credit hoặc API key chưa bật quyền Sound Effects thì dừng, đừng chạy lặp")
print(f"→ tieng/ · {len(DS)} tiếng (bước ghép tự trộn theo tieng.json)")
