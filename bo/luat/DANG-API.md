# ĐĂNG TỰ ĐỘNG QUA API (anh chốt 2026-12-12)
Máy tự đăng trọn bộ lên 3 nền tảng (YouTube bản đủ + Shorts · Facebook teaser · TikTok teaser), **tất cả ở chế độ riêng tư** — anh xem lại rồi tự bấm công khai. Claude **không bao giờ** bấm công khai.
| Nền tảng | Máy đăng | Trạng thái sau khi đăng | Anh làm |
|---|---|---|---|
| YouTube | video.mp4 · tiêu đề · mô tả + hashtag · tag · **thumbnail ngang** · phụ đề video.srt · danh sách phát | **Riêng tư** | YouTube Studio → Chế độ hiển thị → Công khai / Lên lịch · thêm 3 tiêu đề vào « Thử nghiệm và so sánh » |
| YouTube Shorts | các phần dọc dang/shorts/ (dang-shorts.md) · tiêu đề = móc phần đó + « Phần N » · mô tả có link bản đủ + #Shorts | **Riêng tư** | YouTube Studio → Nội dung → Shorts → Chế độ hiển thị (tối đa 4 Short / lần chạy — hạn mức API ngày) |
| Facebook | **teaser ngang** 1,5–2 phút · tiêu đề · mô tả + máy thêm link bản đủ YouTube · **thumbnail ngang** | **Chưa đăng** | Meta Business Suite → Nội dung → Đăng / Lên lịch · ghim bình luận có link |
| TikTok | **teaser dọc** · caption (dang-tiktok.md « ## Teaser ») · bìa = khung trước cú hù đầu · nhãn AI | **Chỉ mình tôi** | TikTok → bài → Quyền riêng tư → Mọi người (sửa bìa thì sửa ở đây) |

## Lệnh
```
python cong-cu/dang_api.py <dự án> --thu          # chạy thử: in đủ những gì sẽ đăng, không tải
python cong-cu/dang_api.py <dự án>                # đăng cả 4 (riêng tư): YouTube → Shorts → Facebook teaser → TikTok teaser
python cong-cu/dang_api.py <dự án> --youtube      # chỉ 1 nền tảng (--shorts, --facebook, --tiktok)
```
- Chạy `goi_dang.py` trước (teaser `dang/teaser/` + Shorts `dang/shorts/` + `cac-phan.json` giờ khung bìa). Facebook teaser cần video YouTube đã đăng (để có link).
- **Cổng:** máy tự chạy `kiem_soat.py --dang` — chưa qua thì không đăng gì.
- **Không đăng trùng:** đã đăng gì ghi ở `<dự án>/dang/DA-DANG.json`; đứt mạng / Shorts hết hạn mức / TikTok hết lượt trong ngày → chạy lại, máy chỉ đăng phần còn thiếu. `--lai` = đăng lại từ đầu.
- Thumbnail YouTube / Facebook lấy theo dòng `Thumbnail: thumb-N.jpg` trong `chon-loi.md` (không có thì thumb-1.jpg).
- Khoá và mã quyền nằm ở `%USERPROFILE%\.dn-dang\` (ngoài git). **Claude không nhập khoá thay anh, không in khoá ra.**

## Cài một lần (anh làm, em hướng dẫn từng bước khi anh làm)
### 1 · YouTube (~15 phút)
1. console.cloud.google.com → tạo dự án « Dung Nghe Mot Minh ».
2. Thư viện API → bật **YouTube Data API v3**.
3. Màn hình xin quyền OAuth → Bên ngoài · thêm email kênh vào « Người dùng thử ».
4. Thông tin xác thực → Tạo **OAuth client ID** loại **Ứng dụng máy tính** → Tải JSON → lưu thành `%USERPROFILE%\.dn-dang\youtube-client.json`.
5. `python cong-cu/dang_api.py cai youtube` → trình duyệt mở → đăng nhập kênh → Cho phép.
6. (Tuỳ) mã danh sách phát series → điền `danh_sach_phat` trong `.dn-dang\cau-hinh.json`.
- Kênh phải **xác minh số điện thoại** (youtube.com/verify) mới đặt được thumbnail riêng.
- **Dự án chưa qua xét duyệt (audit) của YouTube: video tải lên bị KHOÁ riêng tư**, anh không chuyển công khai được. Gửi đơn « YouTube API Services – Audit and Quota Extension » (miễn phí, chờ vài ngày – vài tuần). Trong lúc chờ: video vẫn lên đủ, nhưng anh phải tải tay bản công khai — hoặc dùng bản máy đăng để xem trước.
- Ở chế độ « Thử nghiệm », quyền hết hạn sau 7 ngày → chạy lại bước 5. Chuyển dự án sang « Đang phát hành » để quyền không hết hạn.
### 2 · Facebook (~15 phút)
1. developers.facebook.com → Tạo ứng dụng (loại Doanh nghiệp).
2. Graph API Explorer → chọn ứng dụng → xin quyền `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `publish_video` → lấy mã người dùng → đổi sang mã dài hạn → `GET /me/accounts` lấy **mã Trang dài hạn** (không hết hạn).
3. Điền `page_id` (số của **Trang**, không phải số của app) và `page_token` (mã Trang, hoặc mã người dùng dài hạn — máy tự đổi sang mã Trang khi đăng) vào `%USERPROFILE%\.dn-dang\cau-hinh.json` (anh tự dán, em không dán khoá).
4. `python cong-cu/dang_api.py cai facebook` → máy báo tên Trang là được.
### 3 · TikTok (~20 phút, dùng **Sandbox** — không cần TikTok duyệt)
1. developers.tiktok.com → tạo app → tab **Sandbox** (không dùng Production: Production bắt duyệt mới chạy).
2. Sandbox: thêm **Login Kit** + **Content Posting API** (bật **Direct Post**) · scope `user.info.basic`, `video.publish` · Redirect URI (Web) `https://example.com/tiktok` · điền mô tả, icon, 3 URL (Sandbox nhận URL mẫu) → **Apply changes**.
3. **Target Users** → Add account → đăng nhập tài khoản TikTok của kênh (chỉ tài khoản trong danh sách này cấp quyền được).
4. Anh chép Client key / Client secret **của Sandbox** + redirect_uri vào `cau-hinh.json` (Claude không chép khoá).
5. Chạy `python cong-cu/dang_api.py cai tiktok` **trong tab Terminal** (lệnh chờ anh dán địa chỉ) → cho phép → trang example.com hiện ra → chép cả địa chỉ → dán vào Terminal.
- Máy chỉ đăng **SELF_ONLY** (chỉ mình tôi). Có giới hạn số bài / ngày → máy dừng, mai chạy lại.
- TikTok không nhận ảnh bìa riêng qua API: máy chọn đúng khung trùng `bia-NN.jpg`; anh sửa bìa trong TikTok sau nếu muốn.
- Mã quyền TikTok tự làm mới (refresh token ~1 năm); hết hạn thì chạy lại bước 5.

## Luật
- Chỉ đăng khi anh bảo đăng tập đó (mỗi tập một lần hỏi). Cổng chưa qua → không đăng.
- Không bao giờ đặt công khai / lên lịch công khai bằng máy. Mã nguồn không có chữ `public` (bộ lỗi mẫu kiểm).
- Luật nền tảng hay đổi — lỗi API lạ thì dừng, báo anh nguyên văn lỗi, không thử cách khác để lách.
