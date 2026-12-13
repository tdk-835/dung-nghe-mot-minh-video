# Bộ làm video kinh dị 2D bằng Claude Code

Claude Code đi cùng bạn từng khâu để làm một video kinh dị dân gian 2D dài tuỳ bạn chọn (30 giây tới 30 phút): chọn chủ đề, tiêu đề + thumbnail, dàn ý chương, lời, giọng đọc, cảnh vẽ bằng code với nhân vật riêng, nhạc nền, tiếng động. Cách kể, cách vẽ, tiêu đề và thumbnail đã học sẵn từ các kênh kể chuyện ma Việt nhiều view nhất.

**Bắt đầu:** mở `BAT-DAU.md`.

| Tệp / thư mục | Là gì |
|---|---|
| `BAT-DAU.md` | Gõ gì, ra gì |
| `CLAUDE.md` | Luật Claude đọc khi bạn mở thư mục này. Đừng xoá |
| `luat/` | Luật viết, vẽ, tiếng, tiêu đề + thumbnail đã học sẵn |
| `do-nghe/` | Bộ vẽ nhân vật, ánh sáng, ma, nơi chốn |
| `cong-cu/` | Công cụ Claude gọi ở từng bước |
| `nhac/`, `tai-nguyen/` | Nhạc nền (cần ghi công, xem `nhac/GHI-CONG.txt`), tiếng đêm |
| `vi-du/` | Thumbnail mẫu để Claude học cách dùng bộ vẽ (không có cảnh mẫu: mỗi truyện vẽ cảnh mới riêng theo `luat/CANH.md`) |
| `cau-hinh/` | API key của bạn (chỉ nằm trên máy bạn) |

Mỗi video là một thư mục trong `ket-qua/` (Claude tự tạo). API key GenMax là của bạn — chỉ dán vào `cau-hinh/API-KEY.txt`.
