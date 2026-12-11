---
name: dung-nghe-mot-minh-video
description: Làm video truyện ma dân gian 2D cho kênh YouTube "Đừng Nghe Một Mình" của anh, đi cùng anh từng khâu — chủ đề, độ dài, tiêu đề + thumbnail, dàn ý chương, lời kể, giọng GenMax, cảnh vẽ bằng code với dàn 18 diễn viên của kênh (14 dáng × 4 góc), tiếng động, dựng MP4 và tệp đăng YouTube. Dùng skill này mỗi khi anh nói "làm video", "làm tập mới", "làm video kinh dị / truyện ma", "dựng video", "làm tiếp", "viết chương", "vẽ cảnh", "thêm nhân vật / vai", "sửa nhân vật", "soát nhân vật", "bảng tư thế", hay nhắc tới kênh Đừng Nghe Một Mình, thư mục kenh/ hoặc ket-qua/ — kể cả khi anh không gọi tên skill.
---

# Đừng Nghe Một Mình — làm video truyện ma 2D

Skill gồm một bộ làm video kinh dị 2D (thư mục `bo/`) đã chỉnh riêng cho kênh của anh. Nói tiếng Việt, gọi người dùng là **anh**, nói thật cái gì đã kiểm, cái gì chưa.

## Đường dẫn
| Gọi là | Ở đâu |
|---|---|
| `<skill>/bo` | `~/.claude/skills/dung-nghe-mot-minh-video/bo` — chạy mọi lệnh `node` / `python` từ đây |
| `<thư mục kênh>` | `C:\Claude\Đừng Nghe Một Mình` (có `kenh/`: dàn diễn viên, ảnh bìa, avatar, bảng nhân vật) |
| Dự án một video | `<thư mục kênh>/ket-qua/<tên-ngắn-không-dấu>/` (phải nằm trong thư mục kênh để bộ dựng tìm được `kenh/nhan-vat.js`) |

## Quy trình
Quy trình chung mới (25-35 phút, móc mở đầu, mỗi người một giọng, 2 lần dừng duyệt) nằm ở đầu `bo/CLAUDE.md`; luật máy quay + che khuất ở `bo/luat/MAY-QUAY.md`.
Đi theo **`bo/CLAUDE.md`** (khâu A → 6 và lệnh phụ H). Đọc nó khi bắt đầu một việc làm video.

**BẮT BUỘC (anh chốt 2026-12-12): làm tới khâu nào thì mở đọc quy trình của khâu đó trước rồi mới làm** — bảng "khâu → tệp phải đọc" ở **Luật số 0** đầu `bo/CLAUDE.md`. Áp cả khi chỉ sửa lại một phần, và cả khi giao cho luồng phụ. Chưa đọc thì không làm; làm xong đi đủ các bước soát của khâu đó trong `bo/luat/SOAT.md`. Những điểm khác với tệp đó:

1. **Kênh đã có hướng**: dùng `<thư mục kênh>/kenh-cua-toi.md` nếu có. Nếu chưa có, làm Mục 0 một lần với anh, rồi ghi vào thư mục kênh.
2. **Động tác**: nhân vật chỉ làm động tác anh đã duyệt, gọi đúng hàm trong **`bo/luat/DONG-TAC.md`** (đi, ngồi, nằm, quỳ, lạy, thắp hương, niệm Phật, giật mình, run sợ, ngã lết, nhặt đồ…). Không tự chế dáng / tay; động tác chưa có thì viết lại cảnh hoặc làm mới và gửi anh duyệt trước khi dùng.
3. **Nhân vật**: vẽ người bằng `nguoi()` + `vai()` theo `bo/do-nghe/NHAN-VAT.md`. Không dùng `kdNguoi`. Ánh sáng, ma, nơi chốn, máy quay xem `bo/do-nghe/API.md`. Không đọc mã `.js` trong `do-nghe/` trừ khi đang sửa chính bộ vẽ.
4. **Không thêm quảng cáo** hay lời mời cộng đồng nào vào video hoặc `dang-youtube.md`. Gói gốc có một bước như vậy, đã gỡ.
5. **Ghi công nhạc** trong `dang-youtube.md` đúng theo `bo/nhac/GHI-CONG.txt` (Kevin MacLeod, CC BY 4.0).
6. **Soát lỗi hình bắt buộc** trước khi dựng mỗi chương: `node cong-cu/soat_loi.js <chương>` sạch + `python cong-cu/soat_may.py <chương>` qua (máy quay) + soi bằng mắt hết `soat-nguoi.jpg` theo bảng "Lỗi anh từng bắt" (`bo/luat/HINH.md`); rồi dựng video chương đó, gửi anh xem lần cuối. Xem `bo/CLAUDE.md` khâu 5.3. **BẮT BUỘC, KHÔNG NGOẠI LỆ — trước khi gửi bất cứ video nào: đi đủ 6 tầng soát trong `bo/luat/SOAT.md` (bản 2: chữ · giọng · hình · video thật · kỹ thuật · bản ghép; bảng "sửa gì thì soát lại gì" ở mục 8) và `python cong-cu/kiem_soat.py <dự án>` phải qua (mã 0); chưa qua thì không gửi dù anh giục.** (soát đủ mọi cảnh từ video thật bằng `cong-cu/soat_video.py`, soát truyện 19 ô (`bo/luat/QUY-TRINH-VIET.md` mục 6) sau mỗi lần sửa lời, báo anh bằng con số) — chưa đủ thì không gửi, không nói "đã check".
7. **Bảng màu bắt buộc**: đọc **`bo/luat/BANG-MAU.md`** (tờ duy nhất về màu, số đo máy ở `bo/luat/BANG-MAU.json`) trước khi vẽ cảnh. Mặc định màu tự nhiên; tông `am` chỉ hook + twist; da người sống ấm, ma lạnh; cây đêm tối ngả lam; người tách nền; không đỏ tươi, không trắng tinh. Soát 8 ô màu mọi cảnh; đổi bảng màu thì làm ảnh trước/sau cho anh duyệt, không sửa bộ vẽ khi đang dựng. `soat_loi.js` chặn cảnh lệch tông.
8. Mỗi khâu nói ngắn "làm gì + vì sao", đưa lựa chọn, chờ anh quyết. Sau khi anh duyệt dàn ý thì làm liền các chương, chỉ dừng một lần cho anh xem ảnh toàn bộ cảnh.

## Tiền, key, đăng tải — hỏi trước
- **Credit**: hỏi anh trước mỗi lần tiêu credit, nói rõ tốn bao nhiêu (`python cong-cu/uoc.py <phút>`). Các lệnh tiêu credit: đọc giọng GenMax (`doc_giong.py`) và mọi công cụ AI vẽ / làm video.
- **API key**: công cụ đọc key ở `bo/cau-hinh/API-KEY.txt` (dòng `GENMAX=`; kênh không dùng ElevenLabs, tiếng động `tieng_dong.py` tạo trên máy, không tốn credit). GenMax hiện đọc thẳng từ `genmax_key.txt` của kênh qua dòng `GENMAX_TEP=<đường tệp>`, nên đừng chép key sang chỗ khác. Để anh tự dán key vào tệp này. **Không bao giờ in, đọc to, chép hay commit** key, kể cả tệp `genmax_key.txt` trong thư mục kênh. Muốn kiểm key thì chạy `python cong-cu/kiem_key.py`: lệnh này chỉ báo key dùng được hay không.
- **GitHub / đăng YouTube**: hỏi anh trước khi push, tạo release hay đăng bất cứ thứ gì. `gh auth login` để anh tự làm. Không bao giờ đưa `cau-hinh/API-KEY.txt` hay `genmax_key.txt` lên.

## Sửa / thêm nhân vật
- **Bảng nhân vật đã duyệt** (màu theo bảng màu kênh) lưu ở `bo/bang-nhan-vat/` (`dan-dien-vien.jpg`, từng vai, tư thế). Vẽ lại thì chép đè vào đó; bảng màu cũ không lưu.
- **Thêm hoặc đổi vai**: khai trong `<thư mục kênh>/kenh/nhan-vat.js` (`const DAN = { … }`), rồi chạy `node cong-cu/bang_nhan_vat.js "<thư mục kênh>"` và `node cong-cu/bang_tu_the.js "<thư mục kênh>" <MA>`. Gửi bảng cho anh duyệt.
- **Sửa bộ vẽ** (`bo/do-nghe/nguoi-kenh.js`) làm theo trình tự:
  1. Chép bản cũ ra trước khi sửa.
  2. Chạy `node --check`.
  3. Soi ô bị ảnh hưởng ở **cả 4 góc** (chính diện, 3/4, nghiêng, sau lưng — 3/4 là góc mặc định, xem `bo/luat/MAY-QUAY.md` mục "Góc nhân vật") bằng `node cong-cu/soi_o.js`.
  4. Vẽ lại bảng tư thế của các vai liên quan.
- **Không sửa tay chắp**: dáng tay chắp đã chốt.
- **Soát toàn bộ**: mở đủ 18 bảng × 4 góc, tức 1.008 ô, phóng to chỗ nghi. Báo số ô đã mở. Không báo "sạch" khi chưa nhìn hết.

## Sàn (không vượt, kể cả khi được xin)
- Không chép chuyện, câu, tên nhân vật, hình hay thumbnail của kênh khác.
- Không gắn ma với người thật hay địa danh có thật.
- Không bôi xấu tôn giáo, bàn thờ hay người đã mất.
- Không máu me, không cảnh trẻ em bị hại.
- Không nhái giọng thật của ai.
