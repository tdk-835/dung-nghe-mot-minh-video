# Làm video kinh dị 2D bằng Claude Code — bắt đầu

Cần: máy Windows + **Claude Code** (gói Pro là đủ; video dài thì chia vài buổi). Phần còn lại Claude tự kiểm và cài giúp.

Mở thư mục này trong Claude Code, rồi gõ:

| # | Gõ | Claude làm cùng bạn |
|---|---|---|
| 1 | `bắt đầu` | Giới thiệu các khâu, kiểm máy, cài phần còn thiếu (hỏi bạn trước khi cài) |
| 2 | `thêm API key` | Mở tệp để bạn dán API key GenMax (đọc giọng) và ElevenLabs (tiếng động). Khi tạo key ElevenLabs, bật quyền **Text to Speech + Sound Effects** (thêm User: Read, Voices: Read). Dán xong gõ `xong` |
| 2b | (tự động lần đầu) | **Định hướng kênh**: Claude hỏi 3-5 câu (thích loại chuyện nào, kênh hay xem, rùng rợn hay kể nhẹ, có làm chuyện nước ngoài không, kênh cho ai xem) → đưa 3 hướng kèm kênh lớn đang làm → chốt vào `kenh-cua-toi.md` (hướng, 3 gợi ý tên kênh, giọng kể, kiểu tiêu đề, người xem). Muốn làm lại: gõ `đổi hướng kênh` |
| 3 | `làm video kinh dị` (hoặc `làm video kinh dị về <chủ đề>`) | Gợi ý chủ đề kèm lý do, cùng bạn chọn → hỏi độ dài (30 giây tới 30 phút) và báo trước tốn gì, mất bao lâu → tiêu đề + 2 thumbnail → dàn ý chương. Bạn duyệt dàn ý xong, Claude làm hết các chương (lời → giọng → ảnh các cảnh) rồi dừng 1 lần cho bạn xem |
| 4 | `dựng video` | Tiếng động, dựng hình, ghép thành video trong `ket-qua/<tên>/video.mp4` + tệp `dang-youtube.md` (mô tả, mốc chương, hashtag, tag, bình luận ghim) |

Muốn tiêu đề / thumbnail giống một kênh bạn thích: gõ `học tiêu đề và thumbnail từ kênh <link kênh>` (lúc nào cũng được).

Ở mỗi khâu Claude nói vì sao làm vậy và chờ bạn quyết. Không ưng chỗ nào thì nói thẳng ("chương 2 dồn chậm quá", "cảnh 3 tối quá") — Claude sửa đúng chỗ đó.

Bị ngắt giữa chừng (hết hạn mức gói Claude, tắt máy…) cũng không sao: mở lại thư mục, gõ `làm tiếp` — Claude đọc tiến độ và đi tiếp đúng chỗ.
