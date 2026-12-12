# QUY TRÌNH ĐĂNG — YouTube · YouTube Shorts · Facebook · TikTok (anh chốt 2026-12-12)
Đọc cùng: `luat/TIEU-DE-THUMB.md` (khuôn tiêu đề + thumbnail) · `luat/DANG-YOUTUBE.md` (mẫu tệp YouTube) · `luat/SOAT.md` tầng 7 (cổng đăng).
**Ai đăng:** máy tự đăng trọn bộ qua API (`cong-cu/dang_api.py`, `luat/DANG-API.md`) — YouTube bản đủ + Shorts **riêng tư**, Facebook teaser **chưa đăng**, TikTok teaser **chỉ mình tôi**; **anh tự bấm công khai**. Chỉ đăng khi anh bảo đăng tập đó; chưa qua cổng thì máy không đăng.

## 0 · Thứ tự
1. Qua cổng đăng (SOAT.md tầng 7): `soat_hay` + anh xem liền mạch (`soat-hay-anh.md` → `Kết luận: ĐĂNG`).
2. **Chọn lời** (mục 1) → anh chọn tiêu đề / thumbnail.
3. Viết `dang-youtube.md`, `dang-facebook.md`, `dang-tiktok.md`, `dang-shorts.md` (mục 2–4b).
4. `python cong-cu/goi_dang.py <dự án>` → gói `dang/` (teaser ngang + dọc, Shorts dọc, bìa, phụ đề, chép thumbnail); Claude xem lại teaser (mục 4).
5. `python cong-cu/soat_dang.py <dự án>` phải QUA → gửi anh gói + lịch đăng (mục 5).
5b. Anh bảo đăng → `python cong-cu/dang_api.py <dự án> --thu` (in thử) → `python cong-cu/dang_api.py <dự án>` (đăng riêng tư cả 4) → báo anh link Studio / Business Suite; anh tự công khai theo lịch.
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
**Câu móc chung (1 câu ≤ 90 ký tự)** — câu dùng mở đầu mô tả YouTube, dòng đầu Facebook, caption teaser TikTok, tiêu đề Short phần 1. Ghi vào `chon-loi.md`.

## 2 · YouTube — video ngang đủ truyện
Mẫu `luat/DANG-YOUTUBE.md`. Thêm: tải `video.srt` (phụ đề tiếng Việt, máy tạo từ lời — đúng chữ hơn phụ đề tự động) · 3 tiêu đề + 2–3 thumbnail vào « Thử nghiệm và so sánh » · màn hình kết thúc trỏ video cùng series · thêm vào danh sách phát series.

## 3 · Facebook — TEASER ngang 1,5–2 phút, kéo người xem sang YouTube (anh chốt 2026-12-12)
Facebook **không đăng bản đủ** nữa: đăng `dang/teaser/teaser-ngang.mp4`. Máy tự thêm dòng cuối mô tả « ▶ Xem trọn truyện trên YouTube: <link bản đủ> » (nên đăng YouTube trước), anh ghim thêm bình luận có link.
`<dự án>/dang-facebook.md`:
```
# <Tiêu đề — dùng lại tiêu đề YouTube đã chọn, có thể bỏ đuôi | series>

## Mô tả
<dòng 1 = câu móc chung (≤ 125 ký tự — phần hiện trước « Xem thêm »)>
<dòng 2: một câu móc nữa, không lộ kết>

<1–2 câu nhử: chuyện chưa xong, kết ở YouTube — không tự dán link>

#truyenma #chuyenma #<chủ đề>   (3–5 hashtag)

## Bình luận ghim
Xem trọn truyện: <link YouTube> · <câu rủ kể chuyện ma quê mình>
```

## 4 · TikTok — cùng TEASER, bản dọc 1080×1920
Đăng `dang/teaser/teaser-doc.mp4`: teaser ngang ở giữa, nền mờ, **tên truyện** trên đầu, **XEM TRỌN TRÊN YOUTUBE** dưới, khung cuối 4 s. Bìa = khung ngay trước cú hù đầu tiên trong teaser.
`<dự án>/dang-tiktok.md`:
```
## Teaser
<câu móc ≤ 150 ký tự — hỏi thẳng điều người xem phải sang YouTube mới biết, không lộ kết>
Xem trọn truyện trên YouTube: Đừng Nghe Một Mình
#truyenma #kechuyenma #<chủ đề>   (3–6 hashtag)
```
TikTok không bấm được link trong caption → ghi tên kênh; link để ở tiểu sử.
**Nhãn AI:** giọng kể là giọng AI giống người thật → bật « Nội dung do AI tạo » trên TikTok (máy bật sẵn khi đăng qua API). YouTube / Facebook: đọc câu hỏi nội dung tổng hợp khi đăng (DANG-YOUTUBE.md). Luật nền tảng hay đổi — anh kiểm lại lúc đăng.

### Cách chọn đoạn teaser (khác Shorts: teaser là MỘT video nhử, Shorts là truyện cắt thành phần)
- Dài **90–120 s** (kèm khung cuối 4 s). Chỉ lấy từ bản ngang `video.mp4`, **không lấy gì từ chương twist trở đi** (`soat.json` "twist"; soat_dang bắt lỗi nếu lộ).
- Mở bằng đoạn hook đầu video (~25 s) → 5–7 đoạn ~10–12 s, mỗi đoạn kết ngay sau một cú hù / câu hỏi chưa trả lời, trải đều cả truyện → đoạn cuối là chỗ treo căng nhất trước khi lật → khung « Xem trọn truyện trên YouTube ».
- `goi_dang.py` tự đề xuất theo cú hù (`tieng.json` "hu") rồi ghi `<dự án>/teaser.json`. **Claude xem lại teaser** (lưới khung + nghe) và sửa `teaser.json` nếu đoạn nào nhạt / lộ kết, rồi `goi_dang.py <dự án> --chi-teaser` cắt lại. Gửi anh duyệt teaser cùng gói đăng.

## 4b · YouTube Shorts — truyện cắt thành « Phần 1…N » dọc 1080×1920
Anh chốt 2026-12-12: đăng cả Shorts (khác teaser). Máy cắt truyện thành các phần **1–3 phút (≤ 178 s)**, **kết ở chỗ treo** (ngay sau một cú hù hoặc cuối chương) vào `dang/shorts/phan-NN.mp4`, dọc: video ngang ở giữa, nền mờ, **tên truyện** trên đầu, **PHẦN N** to dưới; bìa `bia-NN.jpg`.
`<dự án>/dang-shorts.md` — mỗi phần một mục:
```
## Phần 1
<câu móc ≤ 90 ký tự — thành tiêu đề Short (máy thêm « | Phần N »); phần 1 dùng câu móc chung>
#truyenma #truyenmacothat   (1–5 hashtag; máy tự thêm #Shorts)
```
Số mục `## Phần N` phải bằng số phần máy cắt. Phần sau: móc bằng điều phần trước bỏ lửng, không tóm lại. Không dán link: máy tự thêm link bản đủ vào mô tả.
Đăng **riêng tư**; YouTube không cho đặt thumbnail riêng cho Shorts qua API → anh chọn khung bìa trong app YouTube nếu muốn. Hạn mức API YouTube chỉ đủ ~4 Shorts / ngày (kèm bản đủ) → máy đăng 4 phần mỗi lần chạy, mai chạy lại lệnh để đăng tiếp (lịch: mỗi ngày 1 Short lúc 12:00).

## 5 · Lịch đăng (giờ Việt Nam, khán giả truyện ma xem nhiều 19–22 h)
| Ngày | Việc |
|---|---|
| N | YouTube bản đủ 20:00 · Facebook teaser 20:30 · TikTok teaser 21:00 (đăng teaser SAU YouTube để có link) |
| N+1 … | YouTube Shorts mỗi ngày 1 phần lúc 12:00 |
Anh chuyển công khai đúng giờ trong lịch (YouTube có thể « Lên lịch » ngay trong Studio). Bình luận ghim mọi nền tảng ngay khi công khai; trả lời bình luận trong 1 giờ đầu. Máy in lịch cụ thể vào `dang/LICH-DANG.md`.

## 6 · Sau đăng
- 7 ngày: tải CSV giữ chân YouTube → `giu_chan.py` (SOAT.md mục 13).
- Ghi vào `<dự án>/so-lieu-dang.md` mỗi nền tảng: lượt xem 7 ngày, % xem hết (TikTok: « xem hết video »), bình luận, lượt theo dõi mới; TikTok ghi từng phần — **phần nào rơi người nhiều nhất** → bài học cắt / móc cho tập sau.
- Tiêu đề / thumbnail thắng ở « Thử nghiệm và so sánh » → ghi vào `chon-loi.md` dòng `THẮNG:` (học cho khuôn tiêu đề kênh).
