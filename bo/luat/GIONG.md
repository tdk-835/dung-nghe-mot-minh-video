# LUẬT GIỌNG — cách đọc, cao độ, ngắt nghỉ, tiếng ma (anh chốt 2026-12-10)

Giữ luật kênh: **mỗi người một giọng** (bang-giong.json, thoại là dòng `[thoại: Tên]` riêng). Người kể đọc phần kể, nhân vật đọc thoại của mình.

## 1 · Chọn giọng — thu thật, không chấm trên chữ
- Mỗi vai thử 3 giọng: `python cong-cu/thu_giong.py <dự án>/thu-giong/<vai> "<câu khó nhất của vai>" <mã1> <mã2> <mã3> --loai ke|thoai|gia|ma --bang <dự án>/bang-giong.json` (**TỐN CREDIT, hỏi anh trước**). Đọc xong máy tự đo từng mẫu: cao độ (Hz), chữ / giây, độ to, tốc nên đặt, và cảnh báo mẫu nào gần cao độ một vai đã chốt (< 12 %). Gửi anh nghe **kèm bảng đo**.
- Anh chốt giọng nào thì ghi vào `bang-giong.json` cả `"hz"` đo được và `"toc"` = tốc nên. Vai già / ốm thêm `"gia": true`.
- Hai vai nói cùng một chương phải cách nhau **≥ 12 % cao độ**, hoặc khác hẳn chất giọng (khàn / trong) và anh nghe chốt không lẫn.
- Tốc chuẩn (chữ / giây): giọng kể 2,6–3,1 · thoại 2,6–3,2 · người già, người ốm, ma 2,2–2,9.
- Tốc người kể 0,90–1,10 (kênh: 0,92). Cảm giác chậm đến từ **ngắt nghỉ**, không phải đọc chậm. **Không bao giờ đọc to để dọa.**
- Suốt truyện mỗi vai một mã giọng; các chương chỉ lệch tốc / cao độ ≤ ±10 %. Đổi giọng người kể giữa chừng thì phải đọc lại cả truyện.
- **Giọng kể mặc định của kênh: Dg Nguyễn** `JnYgWPGqZl8gyvnE7Mdm` — nam miền Bắc trầm, đo mẫu hook ≈ 93 Hz, tốc 0,92, chất "rợn" theo mục 4b. Anh chốt lại 2026-12-14 sau khi nghe mẫu cùng đoạn hook so với Tuan Anh (Deep & Powerful, Storyteller) và Quang Manh, chọn Dg Nguyễn trầm nhất. Truyện mới lấy giọng này làm mặc định, không thu mẫu chọn lại giọng kể trừ khi anh bảo.

## 2 · Cao độ theo loại đoạn
Giọng thật mỗi người một cao độ gốc → KHÔNG ép về số Hz tuyệt đối (giọng 87 Hz kéo lên 120 Hz là méo). Áp **độ lệch** so với gốc, lấy từ bảng chuẩn (chuẩn 121 Hz):

| Loại đoạn (`# đoạn: …`) | Lệch | Nghỉ sau câu | Cách đọc / thẻ gợi ý |
|---|---|---|---|
| hook | -0,3 nửa cung | 0,8 s | chậm nhất, nhỏ, sát tai; `[softly]` |
| quá khứ | 0 | 0,9 s | rõ, đều; `[calm]` |
| nghi lễ | 0 | 0,8 s | đều nhất, câu ngắn từng động tác |
| luật | -2 | 1,2 s | trầm nhất, câu luật ≤ 12 chữ; `[deep voice] [slowly]` |
| hồi hộp | -0,15 | 0,6 s | cụm ngắn nhanh rồi im; `[nervous]`, dùng "…" |
| phát hiện | -0,15 | 0,9 s | suy luận đọc liền, im 3,5–4,5 s trước câu twist, 3–4 s sau; `[whispers]` |
| cao trào | -1,1 | 0,6 s | trầm, gấp; `[deep voice] [intense]` |
| đổi điểm nhìn | 0 | 1,2 s | chậm, nhiều cảm xúc, tắt nhạc; `[slowly]` |
| kết | 0 | 1,5 s | buồn, chậm; `[sad] [slowly]`, 3–5 s sau mỗi hệ quả |

## 3 · Ngắt nghỉ
- Câu thường 0,6–1,2 s · sau câu gài manh mối 3–4,5 s · trước phát hiện / twist 2,5–4,5 s · sau twist 3–4 s · trước tiếng ma gọi ≥ 5 s · sau tiếng ma 3–3,5 s · sau câu chốt cuối ≈ 5 s.
- Ghi trong `loi.md`: `[lặng N]` = im N s TRƯỚC câu sau · `# nghỉ sau: N` (đặt ngay trước câu) = im N s SAU câu đó.
- **Tổng lặng ≤ 22 %** thời lượng chương (`xu_ly_giong.py` báo, quá thì thoát lỗi). Nghỉ ≥ 3 s phải có tiếng động hoặc hình chuyển động lấp vào (`tieng.json`).

## 4 · Tiếng ma
- Vai ma đánh dấu `"ma": true` trong `bang-giong.json`, **mã giọng để ở `"giong"`** (vd `"Thắm": {"ma": true, "giong": "<mã>", "toc": 0.88}`; thiếu `"giong"` thì `doc_giong` dừng, không gửi `true` sang GenMax). Câu gọi của ma **thu 1 lần**, dùng lại cho mọi lần gọi (chép `cau-NN.mp3` sang chương sau, cùng câu) — người xem quen tiếng, nghe lại là sợ.
- Xử lý (máy tự làm): **chọn 1 trong 3 kiểu giọng ma** cho từng vai ma trong `bang-giong.json`: `"kieu_ma": "A"` / `"B"` / `"C"` (bỏ trống = A). Mọi kiểu đều lệch tai trái, nhỏ hơn giọng kể 2 dB.
  - **A · Thì thầm sát tai** (mặc định, anh chọn 2026-12-12 cho Chèo đò đêm): hạ 1 nửa cung, chậm 0,9, chồng giọng trầm khàn thấp 5 nửa cung (−7 dB) + lớp hơi thở gió (trên 2,5 kHz, trễ 30 ms), vang ngắn. Hợp ma đứng ngay sau lưng, gọi sát gáy.
  - **B · Dưới nước**: hạ 2 nửa cung, chậm 0,88, đục (lọc trên 2,2 kHz), chao nhẹ, vọng dài. Hợp ma chết đuối, gọi từ sông / giếng / ao.
  - **C · Vọng ngược**: tiếng vọng dâng lên TRƯỚC chữ rồi chữ mới bật ra, giọng bóng đôi. Hợp ma gọi từ xa, từ bóng tối, câu lật twist. Câu dài thêm khoảng 2 giây, nhớ tính vào nhịp.
  - Khi viết truyện mới: làm mẫu cả 3 kiểu từ câu ma đầu tiên (không tốn credit) cho anh nghe chọn, rồi ghi `kieu_ma` vào bảng giọng.
- Lần gọi cuối đổi hiệu ứng: dòng `# hiệu ứng: điện thoại` ngay trước câu.

## 4b · Số đo giọng (máy giữ — anh duyệt 2026-12-12)
- **Chất giọng kể mặc định "rợn"** (anh chọn 12/2026): `xu_ly_giong` hạ giọng kể × 0,89, chậm 0,92, ấm dưới bớt sáng, lớp trầm đáy −15 dB, tiếng vọng ngân vào khoảng nghỉ, bù độ to bằng câu gốc. Tắt: `"chat": "goc"` ở vai người kể trong `bang-giong.json`. Giọng kể dài thêm khoảng 8–12 % (cảnh canh theo `moc.json` dài theo khi chạy lại `xu_ly_giong`). Câu ghép tay `cau-NN.thay.wav` không bị xử lý.
- Tiếng ma nhỏ hơn giọng kể 2 dB, **đo SAU khi lọc**. `xu_ly_giong` tự bù độ to sau khi lọc (trước đây ma nhỏ hơn 7–10 dB).
- Chuẩn độ to cả chương **tuyến tính, cùng một mức tăng**. Không dùng loudnorm một lượt cho giọng: nó tự kéo câu nhỏ lên, làm tiếng ma và câu hook thì thầm to bằng câu thường.
- Thoại người sống nhanh hơn 3,2 chữ / giây thì máy tự kéo chậm (tối đa 15 %, giữ cao độ). Chậm hơn nữa: dòng `# chậm: 0,8` ngay trước câu (lời người già, người ốm, lời thú tội).
- `[lặng N]` sửa trong `loi.md` là có tác dụng ngay khi chạy lại `xu_ly_giong`, không cần đọc lại giọng.
- Lặng trước tiếng ma gọi ≥ 5 s (với trần lặng 22 % thì 6–7,5 s không vừa).
- **Mọi chương phải gắn `# đoạn:`.** Chương không có dòng nào thì cả chương đọc một nhịp "quá khứ", nghỉ 0,9 s đều đều ("Chèo đò đêm" chương 1–8 bị lỗi này). `xu_ly_giong` giờ báo ⚠.
- Soát: `python cong-cu/soat_giong.py <dự án> chuong-0N` (0 credit). Ma lệch 1–3,5 dB, lặng > 22 %, chạm đỉnh, `tieng.json` gắn cảnh không có, cú hù đè lời ma, `loi.md` mới hơn `giong.mp3` = **LỖI**, phải sửa. Thoại nhanh, chương thiếu `# đoạn:`, hai vai gần cao độ = cảnh báo, báo anh.

## 5 · Câu ghép tay
Câu có tiếng thật chen lời (vd "Cộc. Rồi im. Rồi cộc." = tiếng guốc thật + giọng chỉ đọc "Một chiếc.") → ghép sẵn thành `giong/cau-NN.thay.wav` (48 kHz); máy dùng nguyên, không nắn cao độ. Viết chú thích `#` trong `loi.md`.

## 6 · Mix (khi dựng video)
Tổng -14 LUFS · giọng kể mono giữa · nền THỞ THEO CẢNH: thường thấp hơn giọng 24–26 dB (anh chốt 2026-12-12, thay mức cố định 28–30 dB hơi hiền), đoạn dồn trước hù nền dâng dần, im hẳn 1–2 giây trước cú hù rồi mới nổ; lời vẫn rõ trên loa điện thoại, không im tuyệt đối ngoài cổng im trước hù · nhạc nổi 10–20 s ở 4–5 điểm cao trào, hạ gần im ở cảnh lật kết · tiếng ma / cú hù lệch tai · tiếng động đúng chất liệu, không câm giả, không đè lời kể (xem `luat/TIENG.md`).
- `xuat.js --ghep` nén theo giọng: có lời thì tiếng động thường lùi mạnh, nhạc lùi nhẹ; cú hù không bị nén. Đo thử trên "Chèo đò đêm": giọng to hơn nền trung bình 31 dB (cũ 22).
- Tiếng mỗi chương đệm / cắt cho bằng đúng `hinh.mp4` (cũ: tiếng đi trước hình dồn dần tới 78 ms ở chương 8).
- `tieng.json`: số `"chuong"` là **số thư mục** (`chuong-03` → 3). Bản cũ lấy chương 1 = thư mục đầu tiên, nên dự án có `chuong-00` thì mọi tiếng động lệch lùi một chương — đã sửa.
- Tiếng gắn vào cảnh không có thì máy **bỏ và báo ⚠** (cũ: dồn hết vào câu cuối chương).

## Trình tự mỗi chương
`doc_giong.py` (tốn credit) → `xu_ly_giong.py` (trên máy) → `soat_giong.py` (0 credit, phải sạch) → dựng hình. **Chạy lại doc_giong thì phải chạy lại xu_ly_giong** (doc_giong ghi đè giong.mp3 bản thô).
