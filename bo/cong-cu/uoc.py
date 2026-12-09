# -*- coding: utf-8 -*-
"""Báo TRƯỚC cho người dùng: video <phút> phút tốn gì, mất bao lâu (ước — hệ số đo từ các lượt làm thật, mỗi máy / mỗi chuyện lệch ±30 %).
  python cong-cu/uoc.py <phút>        (0.5 – 30)"""
import math, sys
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
try: p = float(sys.argv[1].replace(",", "."))
except Exception: sys.exit("dùng: python cong-cu/uoc.py <số phút>, ví dụ 10")
if not 0.4 <= p <= 30: sys.exit("Độ dài từ 0,5 tới 30 phút")
chuong = 1 if p <= 2 else math.ceil(p / 4)          # chương 3-5 phút
chu = p * 140                                       # giọng kể chậm, có lặng: ~140 chữ / phút
ky_tu = chu * 4.3
canh = math.ceil(p * 12)                            # ~1 cảnh / 5 giây
tieng = 4 * chuong + 1
may_phut = p * 6 + 2                                # máy dựng ~6 phút / phút video
luot = 4 + 2 * chuong                               # làm quen · chủ đề · tiêu đề + thumbnail · dàn ý · (lời + hình) mỗi chương · ghép
def so(x): return f"{x:,.0f}".replace(",", ".")
print(f"Video khoảng {p:g} phút → {chuong} chương, khoảng {canh} cảnh, {so(chu)} chữ lời")
print(f"- Giọng: khoảng {so(ky_tu * 0.8)} credit GenMax (hoặc ~{so(ky_tu)} credit ElevenLabs nếu GenMax bảo trì)")
print(f"- Tiếng động: {tieng} tiếng ElevenLabs, khoảng {so(tieng * 100)} credit")
print(f"- Máy dựng hình: khoảng {so(may_phut)} phút (máy chạy, bạn không phải ngồi canh)")
print(f"- Claude: khoảng {luot} lượt làm việc. Máy làm liền các chương; gói Pro có thể hết hạn mức giữa chừng (khoảng sau {math.ceil(chuong / 2) and 2} chương) — chờ hạn mức mới rồi gõ `làm tiếp`, máy đi tiếp đúng chỗ; gói Max thường chạy liền một mạch.")
print("(Số ước từ các lượt làm thật — mỗi chuyện / mỗi máy lệch khoảng ±30 %)")
print(f"- Thời gian bạn ngồi cùng Claude: khoảng {so(20 + chuong * 15)} phút (chủ yếu xem và duyệt từng khâu)")
