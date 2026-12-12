# -*- coding: utf-8 -*-
"""Báo TRƯỚC cho người dùng: video <phút> phút tốn gì, mất bao lâu (ước — hệ số đo từ các lượt làm thật, mỗi máy / mỗi chuyện lệch ±30 %).
  python cong-cu/uoc.py <phút>        (0.5 – 30)"""
import math, sys
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
try: p = float(sys.argv[1].replace(",", "."))
except Exception: sys.exit("dùng: python cong-cu/uoc.py <số phút>, ví dụ 10")
if not 0.4 <= p <= 30: sys.exit("Độ dài từ 0,5 tới 30 phút")
chuong = 1 if p <= 2 else math.ceil(p / 4)          # chương 3-5 phút
chu = p * 125                                       # chất kể "rợn" dài thêm 8-12% + ngắt nghỉ/lặng: ~125 chữ / phút (đo thật xông đất 3.691 chữ = 29,5 phút; hệ số cũ 140 làm ước 25 phút ra 29 phút)
ky_tu = chu * 4.3
canh = math.ceil(p * 12)                            # ~1 cảnh / 5 giây
tieng = 4 * chuong + 1
khung = p * 60 * 30                                 # 30 khung/giây
may_phut = khung / 170                              # máy yếu 4 nhân 8 GB, 2 luồng: đo thật ~85 khung/phút/luồng
may_manh = khung / 600                              # máy mạnh / có card đồ hoạ: ~600 khung/phút
luot = 4 + 2 * chuong                               # làm quen · chủ đề · tiêu đề + thumbnail · dàn ý · (lời + hình) mỗi chương · ghép
def so(x): return f"{x:,.0f}".replace(",", ".")
print(f"Video khoảng {p:g} phút → {chuong} chương, khoảng {canh} cảnh, {so(chu)} chữ lời")
print(f"- Giọng: khoảng {so(ky_tu * 0.8)} credit GenMax")
print(f"- Tiếng động: {tieng} tiếng, tạo trên máy, không tốn credit")
print(f"- Máy dựng hình: {so(khung)} khung — máy yếu 2 luồng khoảng {so(may_phut)} phút, máy mạnh khoảng {so(may_manh)} phút (máy chạy, bạn không phải ngồi canh; sửa cảnh thì dựng riêng cảnh bằng dung_canh.js, không dựng lại cả chương)")
print(f"- Claude: khoảng {luot} lượt làm việc. Máy làm liền các chương; gói Pro có thể hết hạn mức giữa chừng (khoảng sau {math.ceil(chuong / 2) and 2} chương) — chờ hạn mức mới rồi gõ `làm tiếp`, máy đi tiếp đúng chỗ; gói Max thường chạy liền một mạch.")
print("(Số ước từ các lượt làm thật — mỗi chuyện / mỗi máy lệch khoảng ±30 %)")
print(f"- Thời gian bạn ngồi cùng Claude: khoảng {so(20 + chuong * 15)} phút (chủ yếu xem và duyệt từng khâu)")
