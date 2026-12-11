# LUẬT TIẾNG — ít mà đúng lúc (học sẵn từ các kênh kinh dị 2D lớn)

- **Nền gần như im**: nhạc 0,07 + tiếng đêm 0,04 (bước dựng tự đặt) — giọng là chính.
- **Mỗi người một giọng**: người kể một giọng, mỗi nhân vật một giọng riêng khai trong `<dự án>/bang-giong.json` (`doc_giong.py` dừng nếu 2 người trùng giọng). Lời nhân vật luôn là dòng `[thoại: Tên] …` riêng — không để người kể đọc hộ kiểu `cô gọi: đò ơi` (`doc_giong.py` chặn câu người kể có `:` + lời hay ngoặc kép).
- **Cú giật máy = cú bass**: mỗi Jump_Punch_Shake có 1 tiếng trầm đúng giây đó.
- Nhạc nền có sẵn: `ke` (kể đều, rợn nhẹ — mặc định) · `cang` (trầm tối, cho chuyện dồn dập). Bước dựng tự trộn nhỏ dưới giọng + tiếng đêm rất nhỏ.
- **Loại mới (2026-12-12)**: `rung` điện thoại rung trên bàn (2 hồi/cuộc, cach ≈ 2) · `chuong` chuông đồng "boong" ngân · `ho` ho khan · `but` ngòi bút sột soạt. Nền nơi chốn: `song` sông đêm · `dem` côn trùng đêm ngoài đồng/làng · `tre` gió lùa bụi tre · `quan` trong nhà/quán đêm (phòng lặng + dế xa).
- **3-5 tiếng động riêng mỗi chương**, mỗi tiếng gắn với một VẬT trên hình hoặc một chữ trong lời (tiếng gõ đúng 3 lần nếu lời nói "ba tiếng", tiếng nước nhỏ giọt, tiếng dép, cửa gỗ kẽo kẹt, gió lùa). Tạo trên máy (không tốn credit), chọn `loai`: `go` gõ cửa · `tim` tim đập · `buoc` bước chân · `giot` giọt nước · `dap` cửa đập · `gio` gió lùa · `keo` cửa kẽo kẹt · `u` ù trầm dồn căng · `cheo` sào gỗ khua nước · `song` sông đêm vỗ mạn · `hu` cú hù. `so` = số lần, `cach` = giây giữa 2 lần.
- **Tiếng nước (anh chốt 2026-12-10)**: cảnh trên sông / bến có tiếng `song` rất nhỏ (âm 0,05) phủ cả cảnh; cảnh có người chèo thêm `cheo` — tiếng SÀO GỖ khua nước (rào nước + bõm trầm + nước nhỏ khỏi sào), KHÔNG tiếng ngân kim loại, nhỏ (âm 0,14) chỉ lẫn sau giọng. Không tự gõ tay: chạy `node cong-cu/tieng_nuoc.js <dự án>` (tự dò cảnh, ghi tieng.json) rồi `python cong-cu/tieng_dong.py <dự án>`.
- **Cú hù**: một tiếng đập trầm, đặt đúng lúc hình hiện (lệch ≤ 0,1 giây), thêm `"hu": true` → nhạc tự tắt 0,3 giây ngay trước rồi nhỏ lại 4 giây sau.
- Trong khoảng `[lặng]` trước câu sợ nhất: cho 3-4 tiếng đều nhau cách 0,8-1 giây (tim đập trầm hoặc tiếng gõ), rồi im hẳn, rồi mới đến câu / cú hù.
- Tiếng đè lên giọng thì `am` ≤ 0.4. Tiếng hù 0.7-0.9.

Ví dụ `<dự án>/tieng.json` (`chuong` = số chương, `canh` = cảnh trong chương):
```json
[ {"ten": "nuoc-nho", "loai": "giot", "so": 5, "cach": 1.1, "chuong": 1, "canh": 4, "giay": 0.3, "dai": 6, "am": 0.35},
  {"ten": "tim", "loai": "tim", "so": 4, "cach": 0.95, "chuong": 1, "canh": 5, "giay": 0.1, "dai": 4, "am": 0.6},
  {"ten": "hu", "loai": "hu", "chuong": 1, "canh": 5, "giay": 3.2, "dai": 2, "am": 0.8, "hu": true} ]
```

## Trộn B (anh chốt 2026-12-12) — `xuat.js --ghep` tự làm, tieng.json chỉ khai
| Lớp | Lúc có lời | Lúc ngưng lời | Cách khai |
|---|---|---|---|
| Giọng | mốc 0 dB | — | cả bài −14 LUFS, đỉnh −1,5 dB |
| Nền nơi chốn | −26…−30 dB | −17…−20 dB | `"nen": true`, `giay: -0.5` (vào trước hình), `dai` = cảnh + 1 s (gối cảnh sau), `am` 0,09 (trong nhà ban ngày 0,06) |
| Nhạc `ke`/`cang` | −22…−24 dB | ≈ −16 dB | nhac.json |
| Tiếng theo động tác (chèo, bước) | −12…−15 dB | −10 dB | `am` 0,14–0,3 |
| Tiếng của truyện (gõ, chuông, rung) | đặt vào KHOẢNG HỞ giữa câu | −6…−10 dB | đè giọng thì `am` ≤ 0,4 |
| Cú hù | đỉnh trên giọng 3–6 dB | — | `"hu": true`, `am` 0,7–0,9 |

1. **Nền đổi theo nơi chốn**: cảnh sông/bến do `tieng_nuoc.js` tự gắn `song` liền cả cảnh (cảnh chèn cận nằm giữa hai cảnh sông cũng tính là sông); cảnh khác khai tay `dem`/`tre`/`quan`. Chương đã có nền thì tiếng đêm chung (`nen-dem`) tự tắt trong chương đó.
2. **Im thật trước cú hù**: mọi lớp trừ giọng tắt dần 0,25 s → im 0,9 s → hù → im tiếp 1 s rồi trở lại dần 1,5 s; nhạc nhỏ 40 % trong 4 s sau hù.
3. **Tiếng động nén nhẹ theo giọng** (ratio 3, cũ 6) — nên đặt tiếng vào khoảng hở chứ không trông vào nén.
4. **Trái–phải**: `"ben"` −1…1 theo vật trên khung (x < 700 → −0,3…−0,6; x > 1220 → +0,3…+0,6). Nền tự nới rộng hai tai (Haas 14 ms); giọng giữa.
5. **Chia dải**: nhạc khoét 3 kHz −4 dB, cắt < 40 Hz; nền cắt < 80 Hz; tiếng động cắt < 60 Hz (trừ `tim`/`u`/`dap`/`hu`).
6. **Vang theo không gian**: `"vang": "song"` (thoáng, vang ít) · `"nha"` (nhà gỗ/gạch, vang ngắn) · `"dai"` (giếng, miếu, gầm cầu).
7. **Nền liền**: một mục nền cho cả cảnh (tối đa 90 s), không cắt khúc 10 s. **Nền lấy từ tệp chung trên git** `tai-nguyen/nen/<loai>.mp3` (60 s, lặp liền) — `tieng_dong.py` cắt từ đó; thêm/đổi nền: sửa `LIEN` rồi `python cong-cu/tao_nen.py --lai`, nghe, đẩy git.
8. **Soát cuối**: xuat.js in LRA (đích 8–12 LU); soat_ky_thuat −14 LUFS / đỉnh ≤ −1,5; nghe cả tai nghe và loa điện thoại.

Mẫu: `{"ten":"c0b-guoc-4a","loai":"go","so":1,"chuong":0,"canh":4,"giay":0.3,"dai":1.2,"am":0.42,"ben":-0.25,"vang":"song"}` · `{"ten":"c0b-quan-10","loai":"quan","nen":true,"chuong":0,"canh":10,"giay":-0.5,"dai":8.2,"am":0.09}`
