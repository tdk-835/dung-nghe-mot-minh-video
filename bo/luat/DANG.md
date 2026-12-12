# QUY TRÌNH ĐĂNG — YouTube · Facebook · TikTok (anh chốt 2026-12-12)
Đọc cùng: `luat/TIEU-DE-THUMB.md` (khuôn tiêu đề + thumbnail) · `luat/DANG-YOUTUBE.md` (mẫu tệp YouTube) · `luat/SOAT.md` tầng 7 (cổng đăng).
**Ai đăng:** máy tự đăng trọn bộ qua API (`cong-cu/dang_api.py`, `luat/DANG-API.md`) — YouTube **riêng tư**, Facebook **chưa đăng** / Reels **nháp**, TikTok **chỉ mình tôi**; **anh tự bấm công khai**. Chỉ đăng khi anh bảo đăng tập đó; chưa qua cổng thì máy không đăng.

## 0 · Thứ tự
1. Qua cổng đăng (SOAT.md tầng 7): `soat_hay` + anh xem liền mạch (`soat-hay-anh.md` → `Kết luận: ĐĂNG`).
2. **Chọn lời** (mục 1) → anh chọn tiêu đề / thumbnail.
3. Viết `dang-youtube.md`, `dang-facebook.md`, `dang-tiktok.md` (mục 2–4).
4. `python cong-cu/goi_dang.py <dự án>` → gói `dang/` (cắt phần TikTok dọc, bìa, phụ đề, chép thumbnail).
5. `python cong-cu/soat_dang.py <dự án>` phải QUA → gửi anh gói + lịch đăng (mục 5).
5b. Anh bảo đăng → `python cong-cu/dang_api.py <dự án> --thu` (in thử) → `python cong-cu/dang_api.py <dự án>` (đăng riêng tư cả 3) → báo anh link Studio / Business Suite; anh tự công khai theo lịch.
6. Sau đăng: mục 6.

## 1 · Chọn lời — tiêu đề + thumbnail + móc (làm một lần, dùng cho cả 3 nền tảng)
**Tiêu đề:** viết **6 bản** (2 bản mỗi khuôn A / B / C trong TIEU-DE-THUMB.md), chấm mỗi bản 6 điểm, mỗi điểm 1:
| # | Điểm |
|---|---|
| 1 | IN HOA, ≤ 70 ký tự, đuôi `\| Tên series` |
| 2 | Móc (điều lạ / điều cấm) nằm trong 45 ký tự đầu (điện thoại chỉ hiện chừng ấy) |
| 3 | Chủ đề rộng, chữ ai cũng biết (đò đêm, đám ma, ma da…) |
| 4 | Không lộ twist, không hứa sai (« có thật 100 % », « SỐC », « ! ») |
| 5 | Khớp đúng thứ người xem thấy ở giây 0–5 của video |
| 6 | Khác hẳn tiêu đề 3 video gần nhất của kênh |
In bảng 6 bản + điểm, đề xuất **3 bản cao nhất** cho « Thử nghiệm và so sánh »; **anh chọn**. Ghi vào `<dự án>/chon-loi.md`.
**Thumbnail:** 2–3 bản theo TIEU-DE-THUMB.md (`xuat.js --thumb`), chấm: đọc được ở 168 px (`soat-thumb-nho.jpg`) · chữ ≤ 5 từ, **bổ sung** tiêu đề chứ không lặp lại · khoanh đỏ đúng chi tiết có thật trong video · chủ thể sáng gấp đôi nền. Anh chọn bản chính.
**Câu móc chung (1 câu ≤ 90 ký tự)** — câu dùng mở đầu mô tả YouTube, dòng đầu Facebook, chữ trên phần 1 TikTok. Ghi vào `chon-loi.md`.

## 2 · YouTube — video ngang đủ truyện
Mẫu `luat/DANG-YOUTUBE.md`. Thêm: tải `video.srt` (phụ đề tiếng Việt, máy tạo từ lời — đúng chữ hơn phụ đề tự động) · 3 tiêu đề + 2–3 thumbnail vào « Thử nghiệm và so sánh » · màn hình kết thúc trỏ video cùng series · thêm vào danh sách phát series.

## 3 · Facebook — video gốc lên Trang (không dán link YouTube: Facebook hạ tiếp cận link ngoài)
`<dự án>/dang-facebook.md`:
```
# <Tiêu đề — dùng lại tiêu đề YouTube đã chọn, có thể bỏ đuôi | series>

## Mô tả
<dòng 1 = câu móc chung (≤ 125 ký tự — phần hiện trước « Xem thêm »)>
<dòng 2: một câu móc nữa, không lộ kết>

<2–3 câu tóm, không lộ kết>

#truyenma #chuyenma #<chủ đề>   (3–5 hashtag)

## Bình luận ghim
<câu rủ kể chuyện ma quê mình>
```
Gói: `dang/facebook/` có thumbnail chính + `video.vi_VN.srt` (Facebook nhận phụ đề theo tên này). Video: đăng `video.mp4` (ngang). **Reels:** đăng lại các phần TikTok (cùng tệp dọc) lên Reels của Trang, cách 1 ngày.

## 4 · TikTok — chuỗi « Phần 1…N » dọc 1080×1920
Máy cắt truyện thành các phần **1–3 phút**, **kết ở chỗ treo** (ngay sau một cú hù hoặc cuối chương), dọc: video ngang ở giữa, nền mờ, **tên truyện** trên đầu, **PHẦN N** to dưới; bìa mỗi phần `bia-NN.jpg`.
`<dự án>/dang-tiktok.md` — mỗi phần một mục:
```
## Phần 1
<câu móc ≤ 150 ký tự — phần hiện trên màn hình; phần 1 dùng câu móc chung>
#truyenma #kechuyenma #<chủ đề> #phan1   (3–6 hashtag)
```
Số mục `## Phần N` phải bằng số phần máy cắt (`dang/tiktok/phan-NN.mp4`). Phần sau: móc bằng điều phần trước bỏ lửng (« Tiếng gọi thứ hai không phải của cô gái… »), không tóm lại. Không đưa link YouTube vào caption (chỉ để trong tiểu sử).
**Nhãn AI:** giọng kể là giọng AI giống người thật → bật « Nội dung do AI tạo » trên TikTok. YouTube / Facebook: đọc câu hỏi nội dung tổng hợp khi đăng (DANG-YOUTUBE.md). Luật nền tảng hay đổi — anh kiểm lại lúc đăng.

## 5 · Lịch đăng (giờ Việt Nam, khán giả truyện ma xem nhiều 19–22 h)
| Ngày | Việc |
|---|---|
| N (20:00) | YouTube bản đủ · TikTok phần 1 (21:00) |
| N+1 | Facebook video đủ (20:00) · TikTok phần 2 |
| N+2 … | TikTok mỗi ngày 1 phần (20:00–21:00) · Reels Facebook cách ngày |
Anh chuyển công khai đúng giờ trong lịch (YouTube có thể « Lên lịch » ngay trong Studio). Bình luận ghim mọi nền tảng ngay khi công khai; trả lời bình luận trong 1 giờ đầu. Máy in lịch cụ thể vào `dang/LICH-DANG.md`.

## 6 · Sau đăng
- 7 ngày: tải CSV giữ chân YouTube → `giu_chan.py` (SOAT.md mục 13).
- Ghi vào `<dự án>/so-lieu-dang.md` mỗi nền tảng: lượt xem 7 ngày, % xem hết (TikTok: « xem hết video »), bình luận, lượt theo dõi mới; TikTok ghi từng phần — **phần nào rơi người nhiều nhất** → bài học cắt / móc cho tập sau.
- Tiêu đề / thumbnail thắng ở « Thử nghiệm và so sánh » → ghi vào `chon-loi.md` dòng `THẮNG:` (học cho khuôn tiêu đề kênh).
