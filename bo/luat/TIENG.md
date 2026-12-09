# LUẬT TIẾNG — ít mà đúng lúc (học sẵn từ các kênh kinh dị 2D lớn)

- Nhạc nền có sẵn: `ke` (kể đều, rợn nhẹ — mặc định) · `cang` (trầm tối, cho chuyện dồn dập). Bước dựng tự trộn nhỏ dưới giọng + tiếng đêm rất nhỏ.
- **3-5 tiếng động riêng mỗi chương**, mỗi tiếng gắn với một VẬT trên hình hoặc một chữ trong lời (tiếng gõ đúng 3 lần nếu lời nói "ba tiếng", tiếng nước nhỏ giọt, tiếng dép, cửa gỗ kẽo kẹt, gió lùa). Tạo trên máy (không tốn credit), chọn `loai`: `go` gõ cửa · `tim` tim đập · `buoc` bước chân · `giot` giọt nước · `dap` cửa đập · `gio` gió lùa · `keo` cửa kẽo kẹt · `u` ù trầm dồn căng · `hu` cú hù. `so` = số lần, `cach` = giây giữa 2 lần.
- **Cú hù**: một tiếng đập trầm, đặt đúng lúc hình hiện (lệch ≤ 0,1 giây), thêm `"hu": true` → nhạc tự tắt 0,3 giây ngay trước rồi nhỏ lại 4 giây sau.
- Trong khoảng `[lặng]` trước câu sợ nhất: cho 3-4 tiếng đều nhau cách 0,8-1 giây (tim đập trầm hoặc tiếng gõ), rồi im hẳn, rồi mới đến câu / cú hù.
- Tiếng đè lên giọng thì `am` ≤ 0.4. Tiếng hù 0.7-0.9.

Ví dụ `<dự án>/tieng.json` (`chuong` = số chương, `canh` = cảnh trong chương):
```json
[ {"ten": "nuoc-nho", "loai": "giot", "so": 5, "cach": 1.1, "chuong": 1, "canh": 4, "giay": 0.3, "dai": 6, "am": 0.35},
  {"ten": "tim", "loai": "tim", "so": 4, "cach": 0.95, "chuong": 1, "canh": 5, "giay": 0.1, "dai": 4, "am": 0.6},
  {"ten": "hu", "loai": "hu", "chuong": 1, "canh": 5, "giay": 3.2, "dai": 2, "am": 0.8, "hu": true} ]
```
