# LUẬT SOÁT TRƯỚC KHI GỬI — BẮT BUỘC (anh chốt 2026-12-11)

Anh: "m check lại rồi mới gửi, t sai thì m đừng có gửi" · "lần trước m check gì mà vẫn sai đc" · "m có quy trình check ko đấy".
Lỗi lọt ở video "Chèo đò đêm" vì chỉ soát **cảnh vừa sửa** + vài khung lẻ + máy soát. Tệp này là luật: **chưa đi hết các bước thì KHÔNG gửi, KHÔNG nói "đã check"**.

## CỔNG BẮT BUỘC — không có ngoại lệ
Trước khi gửi anh **bất kỳ** video nào (chương, hook, bản ghép, bản điện thoại): chạy
`python cong-cu/kiem_soat.py <dự án> [chương …]` — **thoát mã 1 = KHÔNG ĐƯỢC GỬI**, kể cả khi anh giục.
Máy kiểm: soat_loi sạch · đã chạy `soat_video.py` sau lần dựng cuối · `chuong-NN/soat-video/da-mo.txt` ghi tên **từng tờ** đã mở bằng mắt (kèm lỗi tìm được) · bản ghép mới hơn mọi chương.
**Máy tự chặn**: hook `cong-cu/chan_gui.py` (PreToolUse · SendUserFile, trong `~/.claude/settings.json`) chạy cổng này mỗi lần gửi video trong `ket-qua/` — gửi chương thì kiểm chương đó, gửi bản dài thì kiểm mọi chương + bản ghép; hook lỗi cũng chặn. Không gỡ, không lách hook.
Chỉ ghi một tờ vào `da-mo.txt` **sau khi đã thật sự mở tờ đó** (Read ảnh) — ghi khống là nói dối anh.
Anh giục gửi mà cổng chưa qua → nói thật còn thiếu bước nào, bao lâu xong; không gửi bản chưa soát.

## Luật gốc
1. **Soát đủ, không soát mẫu.** Mỗi lần gửi: mở **mọi cảnh** của **mọi chương** sẽ gửi, từ **video thật** đã dựng (không phải ảnh thử).
2. **Sửa một chỗ → soát lại cả truyện.** Sửa một câu lời thì đọc lại toàn bộ lời; sửa một món đồ / một vai thì tìm mọi cảnh và mọi câu có món đó / vai đó.
3. **Báo bằng con số.** Báo anh: số chương, số tờ, số ô đã mở, lỗi tìm được, lỗi đã sửa. Không có con số = chưa soát.
4. **Thấy lỗi thì sửa xong, dựng lại, soát lại chương đó, rồi mới gửi.** Không gửi bản "để anh xem trước".
5. **Không chắc thì nói không chắc.** Cái gì chưa mở, chưa nghe, chưa đọc thì nói rõ là chưa.

## Các bước (theo thứ tự)
| Bước | Làm gì | Qua khi |
|---|---|---|
| 1. Máy soát | `node cong-cu/soat_loi.js <dự án>/chuong-0N` cho **mọi** chương | Mọi chương in "Máy không bắt lỗi nào" |
| 2. Soát truyện | Đọc lại **toàn bộ** `loi.md` theo thứ tự, đi đủ **19 ô mục 6 `luat/QUY-TRINH-VIET.md`** (lõi · gài–lật · nhịp · logic) | 19 ô đều qua; chỗ vướng đã sửa / báo anh |
| 3. Soát hình từng người | Mở `<chương>/soat-nguoi.jpg` mọi chương, đối chiếu bảng "Lỗi anh từng bắt" (`luat/HINH.md`) | Mở hết các ô, ô nghi đã cắt ảnh to |
| 3b. Soát màu | Đi 8 ô màu của `luat/BANG-MAU.md` mục 7 trên tờ soát mọi cảnh | Mọi cảnh qua 8 ô; cảnh vướng đã sửa |
| 3c. Soát máy quay | `python cong-cu/soat_may.py <chương>` (luật `luat/MAY-QUAY.md`) | QUA: zoom ≤ 20 % số cảnh, giật ≤ 3, một khung ≤ 2 lần / chương; nghi khung lặp thì mở lại bằng mắt |
| 3d. Soi chỗ nối | Mở `xem-chuong-0N.mp4` ở mỗi chỗ nối cảnh (±0,3 s), luật `luat/MAY-QUAY.md` mục "Chuyển cảnh" | Không thấy hai người / hai cảnh chồng nhau ở cùng nơi; không thấy ma trước cú hù |
| 4. Soát động tác | Liệt kê mọi hành động (cảnh, ai, làm gì), đối chiếu `luat/DONG-TAC.md` | Không còn động tác ngoài bảng |
| 5. Soát video thật | `python cong-cu/soat_video.py <dự án>` (mỗi cảnh 2 lúc, 12 ô/tờ → `chuong-NN/soat-video/to-XX.jpg`), mở **hết mọi tờ**, ghi từng tờ đã mở + lỗi vào `soat-video/da-mo.txt` | Đã mở đủ số ô máy in ra ("TỔNG N ô") |
| 5b. Soát giọng | `python cong-cu/soat_giong.py <dự án> chuong-0N` mọi chương (luật `luat/GIONG.md` mục 4b) | Không còn LỖI; cảnh báo đã báo anh |
| 6. Nghe | Nghe lại mọi câu vừa đọc lại giọng, khớp chữ phụ đề | Giọng đúng chữ, đúng người nói |
| 7. Ghi + cổng | `TIEN-DO.md`: ngày, số ô đã mở mỗi bước, lỗi tìm / đã sửa; rồi `python cong-cu/kiem_soat.py <dự án>` | Có dòng ghi cho lần gửi này **và** kiem_soat.py qua (mã 0) |

Lỗi anh bắt mới → thêm ngay một dòng vào bảng "Lỗi anh từng bắt" (`luat/HINH.md`), và vào `soat_loi.js` nếu máy đo được.

## Soát truyện (bước 2) — 19 ô
Theo mục 6 `luat/QUY-TRINH-VIET.md` (anh chốt 2026-12-12; 9 ô logic cũ + 12 ô HOOK-TWIST cũ đã gộp vào đó, logic là ô 16–19). Ghi thêm cho ô 18 (người, trang phục, cảnh):
- **Người**: tuổi, ngoại hình, cách gọi khớp hình ("cụ" thì tóc bạc, mặt già; "chống gậy" thì gậy trong tay); một nhân vật chỉ một tên gọi trong phụ đề. **Trang phục**: mỗi cảnh, đồ của từng người khớp nơi chốn và ngày trong lời kể (chốt truyện ở miền nào; ngày đám / cưới / Tết mặc đúng đồ ngày; đang làm thì đồ nghề; truyện bình thường thì đồ `_NGAY` của đúng miền, chỉ đi ngủ mới mặc đồ thường của vai; nhân vật dân tộc mặc đồ dân tộc mình; truyện xưa đồ xưa của miền; đổi đồ giữa cảnh phải có lý do) — `do-nghe/NHAN-VAT.md` mục "Chọn trang phục theo cảnh". **Cảnh đúng vùng**: nhà, phòng, chợ, bến khớp vùng + thời của truyện, không món nào lạc vùng (`luat/CANH.md`).

## Mẫu báo anh
> Soát xong N chương: máy sạch N/N · truyện 19/19 ô (vướng: …) · màu 8 ô: X cảnh soi, Y cảnh sửa · soát người X ô · video thật Y tờ / Z ô đã mở · lỗi tìm được: … · đã sửa và dựng lại chương: … · chưa làm: … (nếu có).
