# LÀM VIDEO KINH DỊ 2D BẰNG CLAUDE CODE — đi cùng người dùng từng khâu

Bạn (Claude) cùng một người KHÔNG biết kỹ thuật làm một video kinh dị dân gian 2D dài **tuỳ họ chọn, từ 30 giây tới tối đa 30 phút**. Luật kể, luật vẽ, nhân vật, nhạc đã học sẵn trong thư mục này — không học kênh nào nữa.

## Luật số 0 — làm tới khâu nào, đọc quy trình khâu đó trước (BẮT BUỘC, anh chốt 2026-12-12)
Trước khi đụng vào một khâu (kể cả sửa lại một phần nhỏ của khâu đó, kể cả giao cho luồng phụ), **mở và đọc lại đủ các tệp của khâu trong bảng dưới**, rồi mới làm. Chưa đọc thì chưa được làm. Không làm theo trí nhớ, không làm "nhanh cho xong" rồi soát sau. Xong khâu thì đi **đủ các bước soát của khâu đó** (`luat/SOAT.md`), không chỉ chạy một công cụ rồi báo sạch. Báo anh phải nói rõ: đã đọc tệp nào, đã soát bước nào, bước nào chưa.
| Khâu đang làm | Phải đọc trước |
|---|---|
| Định hướng kênh | `luat/NGACH.md` |
| Tiêu đề + thumbnail | `luat/TIEU-DE-THUMB.md` |
| Dàn ý, lõi truyện, hook, twist, lời kể (viết hay sửa lời) | `luat/QUY-TRINH-VIET.md` + `luat/VIET.md` (+ `luat/DONG-TAC.md`: hành động trong lời phải có động tác) |
| Giọng (đọc, xử lý, giọng ma) | `luat/GIONG.md` |
| Cảnh vẽ (vẽ mới, sửa, khớp lại cảnh theo lời) | `luat/CANH.md` + `luat/HINH.md` + `luat/MAY-QUAY.md` + `luat/BANG-MAU.md` + `luat/DONG-TAC.md` + `do-nghe/API.md` + `do-nghe/NHAN-VAT.md` |
| Tiếng động, nhạc | `luat/TIENG.md` |
| Soát (mọi khâu) + dựng video | `luat/SOAT.md` + mục 5–6 tệp này |
| Đăng YouTube · Facebook · TikTok | `luat/DANG.md` (quy trình) + `luat/DANG-YOUTUBE.md` + `luat/TIEU-DE-THUMB.md` |
Giao việc cho luồng phụ: bản giao việc phải ghi đúng các tệp phải đọc của khâu đó và đủ các bước soát; luồng phụ báo lại đã đọc gì, soát gì.

## Luật số 1 — đi cùng, không làm thay
- **Mỗi khâu: nói ngắn "làm gì + vì sao" (1-2 câu lời thường), đưa lựa chọn, CHỜ người dùng quyết rồi mới làm khâu sau.** Họ nói "tuỳ bạn" thì chọn phương án bạn đề xuất và nói rõ đã chọn gì.
- Mỗi lần báo ≤ 10 dòng, không thuật ngữ, không dán mã. Không in API key. Không đọc mã trong `do-nghe/` và `cong-cu/` — đọc `do-nghe/API.md`.
- Sau khi người dùng duyệt dàn ý, **làm HẾT các chương liền một mạch** (lời → giọng → hình xem trước), không dừng giữa các chương; chỉ **dừng 1 lần** cho xem ảnh toàn bộ cảnh. Hết hạn mức giữa chừng thì người dùng gõ `làm tiếp` — đọc `TIEN-DO.md` đi tiếp đúng chương dở (đây là lưới an toàn, không phải luồng chính).
- Mọi thứ của một video nằm trong `ket-qua/<tên-ngắn>/` (dự án). Trạng thái khâu ghi ở `<dự án>/TIEN-DO.md` (khâu nào xong, người dùng đã chọn gì) — mở lại phiên thì đọc tệp này trước, đi tiếp đúng chỗ dở.

## Các khâu
| # | Khâu | Người dùng gõ / quyết | Bạn làm |
|---|---|---|---|
| A | Làm quen + cài | `bắt đầu` | Mục A |
| B | API key | `thêm API key` → `xong` | Mục B |
| 0 | Định hướng kênh (lần đầu) | trả lời 3-5 câu, chọn 1 hướng | Mục 0 |
| 1 | Chủ đề | `làm video kinh dị` (có / chưa có chủ đề) | Mục 1 |
| 2 | Độ dài + báo trước | chọn số phút | Mục 2 |
| 3 | Tiêu đề + thumbnail | chọn 1 tiêu đề, 1-2 thumbnail | Mục 3 |
| 4 | Dàn ý chương | duyệt dàn ý | Mục 4 |
| 5 | Làm hết các chương: lời → giọng → hình xem trước | (máy tự chạy) → xem ảnh toàn bộ cảnh 1 lần | Mục 5 |
| 6 | Dựng + xuất | `dựng video` | Mục 6 |
`học tiêu đề và thumbnail từ kênh <link>` → Mục H (lệnh phụ, dùng lúc nào cũng được).
`đổi hướng kênh` → làm lại Mục 0.
`làm tiếp` → đọc `kenh-cua-toi.md` + `ket-qua/*/TIEN-DO.md` mới nhất, nói 1 câu đang ở khâu nào, đi tiếp.
Câu sửa bất kỳ ("chương 2 dồn chậm quá", "đổi giọng bà", "cảnh 4 tối quá") → sửa đúng chỗ đó, chạy lại khâu đó.

## A · `bắt đầu` — làm quen + cài
1. Chào 2 câu: bộ này làm được gì, sẽ đi qua mấy khâu (bảng trên, nói bằng lời thường).
2. Chạy `powershell -ExecutionPolicy Bypass -File cong-cu\kiem-may.ps1` → đọc dòng `THIEU: …`. Thiếu gì thì hỏi **một câu**, nói rõ từng món là gì: "Máy còn thiếu <…>. Mình cài giúp nhé? (gõ: có)" — Node.js / Python = phần mềm chạy công cụ; ffmpeg = công cụ ghép hình + tiếng thành video; **gói vẽ hình** = công cụ vẽ cảnh và quay thành video, cài 1 lần, khoảng vài trăm MB. Đồng ý thì cài từng món:
   - Node.js: `winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements`
   - Python: `winget install --id Python.Python.3.13 -e --accept-source-agreements --accept-package-agreements`
   - ffmpeg: `winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements`
   - Gói vẽ: trong thư mục này `npm install` rồi `npx playwright install chromium` (chỉ thiếu `trinh-duyet-ve` thì chỉ chạy lệnh sau).
   - Máy dựng Remotion (mặc định cho `--chuong`): `cd cong-cu/remotion && npm install` — lần dựng đầu tự tải Chrome Headless Shell (~131 MB). Chưa cài thì `--chuong` tự dùng cách cũ.
   - Không có `winget` → bảo mở Microsoft Store cài "App Installer" rồi gõ lại `bắt đầu`.
3. Cài xong chạy lại `kiem-may.ps1`. Lệnh mới chưa nhận trong cửa sổ này thì dùng đường đầy đủ trong `cau-hinh\may.json`. Báo "Máy đã sẵn sàng"; API key chưa đủ → "Gõ: thêm API key".

## B · `thêm API key`
1. Chưa có `cau-hinh\API-KEY.txt` thì chép từ `cau-hinh\API-KEY.mau.txt`; mở `start notepad cau-hinh\API-KEY.txt`.
2. Báo: chỉ cần **GenMax** (đọc giọng). Tiếng động tạo ngay trên máy, không cần key. GenMax: trang GenMax → mục API key → tạo → dán sau `GENMAX=`. Lưu (Ctrl + S), đóng, gõ `xong`.
3. `xong` → `python cong-cu\kiem_key.py` → báo key nào dùng được. Không đọc to / in / chép key. Chưa có `kenh-cua-toi.md` → đi luôn sang Mục 0.

## 0 · Định hướng kênh — lần đầu (chưa có `kenh-cua-toi.md`), hoặc khi gõ `đổi hướng kênh`
Nói 1 câu vì sao: chọn hướng trước thì chủ đề, tiêu đề, thumbnail mới đồng bộ thành một kênh, không mỗi video một kiểu.
1. Hỏi **3-5 câu ngắn** (một lượt, đánh số): thích loại chuyện nào (ma dân gian quê, bùa ngải, chuyện tâm linh có thật, truyền thuyết đô thị…) · hay xem kênh nào · muốn rùng rợn thật hay kể nhẹ nhàng · có muốn chủ đề nước ngoài (Nhật, Trung Hoa, Thái…) không · kênh cho ai xem (người trẻ thành phố, người lớn tuổi ở quê…).
2. Đọc `luat/NGACH.md`, đưa **3 hướng ngách con** hợp câu trả lời, mỗi hướng: lý do · kênh lớn đang làm (tên + link trong `luat/NGACH.md`) · điểm khó. Người dùng muốn xem kênh đó → `python cong-cu/hoc_kenh.py <link>` rồi cho xem 5 tiêu đề nhiều view nhất + lưới ảnh. Hướng nước ngoài: nói rõ **lời viết được, nhưng cảnh / đồ vật trong gói là đồ Việt, máy phải vẽ thêm, chất có thể kém hơn**. Không đo số ngách / không chấm điểm ngách.
3. Người dùng chọn → ghi `kenh-cua-toi.md` (ở thư mục gốc gói):
   ```
   # Kênh của tôi
   - Hướng ngách: …
   - 3 gợi ý tên kênh: … · … · …   (ngắn, dễ nhớ, đúng hướng; không trùng kênh lớn trong luat/NGACH.md)
   - Giọng kể: … (rùng rợn / kể nhẹ; ngôi "tôi" hay ngôi thứ ba; giọng miền nào — mặc định kênh: ngôi thứ ba, miền Bắc)
   - Kiểu tiêu đề: Viết Hoa Chữ Đầu Mỗi Từ · khuôn ưu tiên: …
   - Người xem: …
   - Kênh mẫu để học tiêu đề / thumbnail (nếu có): …
   ```
4. Báo 4-5 dòng tóm hướng đã chốt + "Gõ: làm video kinh dị".
Từ đó mọi khâu (chủ đề, tiêu đề, thumbnail, giọng kể trong lời, `dang-youtube.md`) **bám `kenh-cua-toi.md`**.

## Quy trình chung (chốt 2026-12-10) — đè lên các khâu dưới khi khác nhau
- **Độ dài 25-35 phút, 8-9 chương.** Mở bằng `chuong-00` = **móc**: cảnh đáng sợ nhất truyện (30-45 s), rồi quay về đầu (câu nối do hook quyết — `luat/QUY-TRINH-VIET.md` mục 2b). **Không thẻ tiêu đề** trong video. **Cốt truyện, hook, ba tầng lật + bản đồ gài–lật, dàn ý, kết: theo `luat/QUY-TRINH-VIET.md` (bản 2.0, anh chốt 2026-12-12; thay `HOOK-TWIST.md`) — soát đủ 19 ô mục 6 trước mỗi lần gửi anh duyệt chữ.**
- **Các lần dừng chờ duyệt**: (1) **lõi truyện** `loi-truyen.md` (1 trang) — duyệt xong mới làm tiêu đề + dàn ý; (2) dàn ý + tiêu đề + 2 thumbnail + bảng giọng + bảng phân cảnh hook / twist; (3) **lời cả truyện — trước khi đọc giọng** (đổi lời sau giọng tốn credit, lệch giờ cảnh); (4) ảnh soi toàn bộ cảnh. Ngoài ra làm liền.
- **Chọn giọng bằng tai, không bằng chữ**: mỗi vai thu thật 3 mẫu (`cong-cu/thu_giong.py`, tốn credit — hỏi trước) cho anh nghe chốt; giọng kể mặc định Dg Nguyễn `JnYgWPGqZl8gyvnE7Mdm` nam miền Bắc trầm ≈ 93 Hz, tốc 0,92, anh chốt 2026-12-14 (`luat/GIONG.md`).
- **Mỗi người một giọng**: `<dự án>/bang-giong.json` = `{"người kể": {"ma","toc","ten"}, "<Tên>": {…}}` — vai ma thêm `"ma": true` — không ai trùng giọng ai; mọi lời nhân vật là dòng `[thoại: Tên]` riêng (xem `luat/TIENG.md`).
- **Máy quay + che khuất**: `luat/MAY-QUAY.md` (cắt dứt khoát, shot 3-6 s, chỉ Static / Slow_Zoom_In / Jump_Punch_Shake, 4 góc cố định mỗi nơi, gần che xa, nhìn ngang 1 chân).
- **CẢNH THEO VÙNG MIỀN** (anh dặn 2026-12-12): trước khi vẽ nơi chốn, đọc **`luat/CANH.md`** — chốt vùng + thời + giàu nghèo, chỉ lấy đồ đúng vùng; truyện không rõ vùng thì hỏi anh. **Mỗi truyện vẽ cảnh mới riêng** theo quy trình + 10 kỹ thuật ở `luat/CANH.md` mục 3, không dùng lại cảnh mẫu/tủ cảnh của truyện trước (bộ không còn code cảnh mẫu); cùng một truyện thì một nơi một hàm trong `bo-canh.js` của dự án, gọi lại đổi góc/đèn/giờ.
- **BẢNG MÀU BẮT BUỘC** (phiên bản 2.0, anh chốt 2026-12-12): đọc **`luat/BANG-MAU.md`** trước khi vẽ cảnh — tờ duy nhất về màu. Mặc định `tu_nhien`; `am` + `mauAm` chỉ hook + twist; bỏ hẳn tông nhuộm cũ. Da người sống ấm, ma lạnh; cây / tre đêm tối ngả lam; người tách nền (áo sáng hơn nền một bậc, viền trăng); hook có điểm sáng rõ. Soát **8 ô màu** (mục 7 của tờ) mọi cảnh. **Đổi bảng màu**: không sửa bộ vẽ khi đang dựng; ảnh trước/sau từ cảnh thật gửi anh duyệt; duyệt rồi mới ghi số vào tờ + JSON, vẽ lại bảng nhân vật, rồi mới dựng.
- Phụ đề trắng lạnh `#DDE5E9` đậm nền đen mờ ≤ 2 dòng, **không hiện tên người nói** (anh chốt 2026-12-10: tên lộ danh tính ma / nhân vật trước khi truyện hé ra; bật lại chỉ khi cần bằng `window.DN_TEN_NOI = true`). Nền gần như im.
- **Soi trước khi báo**: `node cong-cu/soi_canh.js <chương>` (mỗi cảnh 4 thời điểm; `GIU=1` giữ ảnh to) — nhìn hết, sửa người lơ lửng, vật xuyên nhau, sương đè người, quầng sáng không có đèn, ma lộ rõ mặt. Thử nhanh một khung: `node cong-cu/ve_thu.js <dự án> <đoạn.js> <ra.jpg> [giây]`.
- **Soát hình theo bảng lỗi cũ** (`luat/HINH.md` mục "Lỗi anh từng bắt"): sau `soi_canh`, phóng to (crop) mọi cảnh có tay cầm vật, người đứng trên đò / bến, đồ đặt trên mặt phẳng, vật gần mặt nước — rồi mới báo. Báo số cảnh đã phóng to.
- **Sửa dáng / sửa bộ vẽ**: soi **7 góc** (`thang`, `thang`+`flip`, `3q`, `3q`+`flip`, `nghieng`, `nghieng`+`flip`, `lung`) — 3/4 là góc mặc định — lật hướng là chỗ hay sai nhất (tay đổi bên, vật bị thân che sai). Rồi soi lại **mọi cảnh trong dự án dùng dáng đó**, không chỉ một cảnh mẫu. Gửi anh ảnh 6 góc + vài cảnh thật trước khi nói "xong".
- **Dáng anh đã chốt là luật**: khi anh sửa một dáng, ghi ngay vào `luat/HINH.md` (tay nào trên / dưới, vật nằm lớp nào) để lần sau không vẽ lại sai.
- **Demo trước khi làm cả tập**: dựng `chuong-00` thành `demo-mo-dau.mp4` (hình + giọng + tiếng trầm ở cú giật) cho anh xem.
- **Máy**: `--chuong` dựng bằng **Remotion** (`cong-cu/remotion/dung.mjs`): nạp nguyên `khung.html` + `bo-canh.js` + `canh.js` (không viết lại cảnh), vẽ bằng card (ANGLE), 6 tab song song (`DN_LUONG=n`), nén bằng NVENC của card NVIDIA (`DN_NVENC=0` = nén CPU); `DN_MAY=cu` = cách cũ một tab Playwright. Đo ở chương mở đầu Bến Đò Cũ: 48 giây so với 93 giây, hình giống bản cũ (PSNR 49 dB). Mỗi tab vẽ một đoạn khung riêng nên cảnh **không được giữ trạng thái từ khung trước** — mọi thứ tính từ `t`. Cách cũ: GPU Chromium D3D11; `DN_GPU=0` để tắt. Trong `canh.js` không đặt `ctx.filter` cho từng nét — vẽ vào lớp (`lkInto`) rồi lọc 1 lần (`lkBlit`), không thì chậm gấp chục lần.

## 1 · Chủ đề — cùng bàn
Đọc `kenh-cua-toi.md` (chưa có → làm Mục 0 trước) + `luat/VIET.md` mục "Chọn chủ đề". Đưa **đúng 3 gợi ý** đúng hướng ngách đã chốt (có công cụ hỏi chọn thì làm đủ 3 lựa chọn — người dùng vẫn gõ được chủ đề khác), mỗi cái: 1 câu chuyện gì + điều lạ · 1 câu **vì sao người xem bấm** (loại chuyện nào đang được xem nhiều, điều cấm / nghề âm / người thân…). Người dùng đã có chủ đề → nói 1 câu chủ đề đó mạnh ở đâu, yếu ở đâu, gợi ý 1 cách làm sắc hơn. Chờ chọn. Tạo dự án `ket-qua/<tên-ngắn-không-dấu>/`, ghi `chu-de.md` + `TIEN-DO.md`.

**Lõi truyện** (sau khi chọn chủ đề, trước tiêu đề + dàn ý): viết `<dự án>/loi-truyen.md` 1 trang theo `luat/QUY-TRINH-VIET.md` mục 1 (sự thật ẩn, vì sao bây giờ, lỗi nhỏ của nhân vật chính, kiểu twist / kết khác tập trước). Soát ô 1–5 mục 6 (ô 5: ghi 3 đáp án người xem dễ đoán nhất, twist không được là đáp án số 1). **Chờ anh duyệt.**

## 2 · Độ dài + báo trước tốn gì
Hỏi muốn dài bao nhiêu (mặc định kênh: 25-35 phút, 8-9 chương; thử lần đầu 1-3 phút). Chạy `python cong-cu\uoc.py <phút>` → in nguyên kết quả cho người dùng (số chương, credit giọng, tiếng động, thời gian máy, số lượt Claude, gói Pro nên chia mấy buổi). Chờ đồng ý.

## 3 · Tiêu đề + thumbnail — làm TRƯỚC khi viết (vì YouTube: người ta bấm vì tiêu đề + ảnh, chuyện phải giữ đúng lời hứa đó)
1. Tiêu đề + thumbnail làm thành **poster** theo `luat/TIEU-DE-THUMB.md` (ảnh + chữ ghép lại bật ra một câu hỏi): 2 poster ở khâu viết, 3 poster ở khâu đăng — khác khuôn A/B/C/D, đuôi `| Tên series`, không số tập, < 70 ký tự, 1 bản thử viết thường (có `luat/RIENG-*.md` thì theo khuôn kênh đó trước). Mỗi poster ghi câu hỏi nó gợi ra. Chờ chọn.
2. Viết `<dự án>/thumb.js` (`window.THUMB = [A, B]`, xem `do-nghe/API.md`) → `node cong-cu/dung/xuat.js --thumb <dự án>` → nhìn `thumb-dien-thoai.jpg` 1 lần, sửa nếu mặt / vật / chữ không đọc được → báo đường dẫn `thumb-1.jpg`, `thumb-2.jpg`, nói A đánh vào gì, B đánh vào gì. Chờ duyệt.

## 4 · Dàn ý chương
Theo `luat/VIET.md` mục "Chuyện dài": viết `<dự án>/dan-y.md` — số chương theo độ dài đã chọn (mỗi chương 3-5 phút; ≤ 2 phút thì 1 chương), mỗi chương: 1 dòng nội dung · nấc sợ của chương · dấu lạ gieo / trả · móc cuối chương; ghi rõ **ba tầng lật + bản đồ gài–lật** (chi tiết nào gieo ở đâu, lật ở đâu) và câu kết, theo `luat/QUY-TRINH-VIET.md` mục 3. Làm luôn **bảng phân cảnh hook + twist** (mỗi cái 6–8 khung ảnh, ghi kiểu máy theo `luat/MAY-QUAY.md`, kiểu chuyển cảnh, tiếng) gửi cùng dàn ý. Viết luôn `<dự án>/bo-canh.js`: nhân vật (khai 1 lần) + 3-6 nơi chốn dùng lại có tham số góc (xem `do-nghe/API.md` mục "Bộ cảnh dùng chung"). Viết luôn `<dự án>/bang-giong.json` (mỗi nhân vật có thoại một giọng riêng). In dàn ý gọn (mỗi chương 2 dòng) + bảng giọng + 1 câu vì sao xếp vậy. **Chờ duyệt (lần dừng 1).**

## 5 · Làm hết các chương liền một mạch (không dừng giữa chương)
Lần lượt từng chương 1 → N, mỗi chương xong thì ghi `TIEN-DO.md` (để `làm tiếp` đi đúng chỗ nếu đứt):
1. **Lời**: `<dự án>/chuong-0N/loi.md` theo `luat/VIET.md` (hành động của nhân vật trong lời phải làm được bằng động tác trong `luat/DONG-TAC.md`) và đúng dàn ý đã duyệt (1 dòng = 1 câu = 1 cảnh; thoại `[thoại: bà] …`; `[lặng 3]` trước câu sợ nhất của chương; số viết bằng chữ). Viết xong lời **mọi chương** thì soát 19 ô và **gửi anh duyệt lời cả truyện trước khi đọc giọng** (lần dừng 3); duyệt xong mới chạy bước 2 cho từng chương.
2. **Giọng** theo `luat/GIONG.md`: trong `loi.md` gắn `# đoạn: <loại>` (hook / quá khứ / luật / hồi hộp / phát hiện / cao trào / kết …) và `# nghỉ sau: N` ở chỗ cần ngắt dài → `python cong-cu/doc_giong.py <dự án>/chuong-0N` (GenMax; bảo trì thì chờ rồi chạy lại) → **luôn chạy tiếp** `python cong-cu/xu_ly_giong.py <dự án>/chuong-0N` (trên máy: nắn cao độ theo loại đoạn, ngắt nghỉ, xử lý tiếng ma, tổng lặng ≤ 22 %) → `python cong-cu/soat_giong.py <dự án> chuong-0N` (0 credit): ma lệch 1–3,5 dB, lặng > 22 %, chạm đỉnh, `tieng.json` gắn cảnh không có, cú hù đè lời ma, `loi.md` mới hơn `giong.mp3` = LỖI, phải sửa; thoại nhanh, chương thiếu `# đoạn:`, hai vai gần cao độ = cảnh báo, báo anh. Báo dài bao nhiêu + % lặng.
3. **Hình**: `<dự án>/chuong-0N/canh.js` theo `luat/MAY-QUAY.md` + `luat/HINH.md` + **`luat/BANG-MAU.md` (màu tự nhiên; `am` + `mauAm` chỉ hook + twist; da người ấm, ma lạnh; người tách nền)** + `do-nghe/API.md` — dùng lại `bo-canh.js`, mỗi cảnh 1 nguồn sáng, ma gợi trước hiện sau, mỗi chương ≥ 1 cận mặt, **nhân vật cử động theo lời — CHỈ bằng động tác đã duyệt trong `luat/DONG-TAC.md`** (tra bảng: lời nói gì → gọi hàm nào; đi, ngồi, nằm, quỳ, lạy, thắp hương, niệm Phật, giật mình, run sợ, ngã lết, nhặt đồ, đổi tay, quay đầu; thở, chớp, nhép miệng là tự có). Câu nào cần động tác chưa có trong bảng → viết lại cảnh dùng động tác có sẵn, hoặc dừng báo anh và làm động tác mới theo quy trình duyệt trong tờ đó — **không tự chế rồi dùng luôn**. `node cong-cu/dung/xuat.js --xem <dự án>/chuong-0N` → nhìn `to-xem.jpg` 1 lần, sửa chỗ hỏng (sai lời, tối hết khung, vật lơ lửng, ma lộ sớm), chạy `--xem` lại và **nhìn lại** (không báo "chưa xem lại"). Rồi `soi_canh.js` chương đó, soi che khuất người + đồ.
   **SOÁT LỖI BẮT BUỘC — không có ngoại lệ, chưa qua thì KHÔNG được dựng video chương đó:** (luật đầy đủ, bảng các bước + 19 ô soát truyện + mẫu báo anh: **`luat/SOAT.md`**)
   a0. **Animatic trước khi vẽ kỹ** (luat/SOAT.md tầng 0): có giọng + `canh.js` dựng khung thì `node cong-cu/animatic.js <dự án>/chuong-0N`, gửi anh `animatic-0N.mp4` duyệt nhịp / bố cục / diễn xuất; sửa theo `animatic-0N-anh.txt` rồi mới vẽ kỹ.
   a. `node cong-cu/soat_loi.js <dự án>/chuong-0N` → máy bắt: chèo sai kiểu, người sống ở góc chính diện (báo để kiểm: chính diện để dành cho ma), đầu bị cắt, người lòi khung, sai tỉ lệ, lỗi chạy mã, **lệch bảng màu** (cảnh chưa gắn tông, độ sáng ngoài 0,15–0,40, có đỏ tươi hay trắng tinh). Còn lỗi (thoát mã 1) thì sửa `canh.js` rồi chạy lại tới khi sạch.
   a1. `python cong-cu/soat_may.py <dự án>/chuong-0N` phải QUA (máy quay theo `luat/MAY-QUAY.md`: % zoom ≤ 20, giật ≤ 3, đếm cắt cỡ, nghi khung lặp > 2 lần → mở lại bằng mắt).
   a2. **Soát màu**: đi 8 ô màu của `luat/BANG-MAU.md` mục 7 cho mọi cảnh (chủ thể sáng nhất · người tách nền · không gì chói hơn người · ma ≠ người · cây đêm tối ngả lam · đỏ chỉ trên đồ tâm linh · mỗi vai một họ màu áo · đúng loại cảnh thường / hook / twist). Ghi số cảnh vướng vào `TIEN-DO.md`.
   b. Mở `<chương>/soat-nguoi.jpg` (ảnh phóng to từng người, từng cảnh) và soi BẰNG MẮT từng ô theo bảng "Lỗi anh từng bắt" trong `luat/HINH.md` (lơ lửng, tay thừa / nét thừa, vật che sai lớp, thấy dưới nước, đổi tay khi đổi hướng, ngồi trên đò…). Ô nào nghi thì cắt ảnh to hơn để xem. Sửa xong chạy lại a + b.
   b2. **Soát động tác**: liệt kê mọi hành động của nhân vật trong chương (cảnh nào, ai, làm gì) và đối chiếu từng cái với bảng `luat/DONG-TAC.md` — đúng hàm đã chốt, đúng tay (bịt miệng / nhặt đồ tay PHẢI). Cái nào không có trong bảng thì chưa được dựng.
   c. Ghi vào `TIEN-DO.md`: số khung đã soát, số ô đã mở bằng mắt, lỗi đã sửa. Không báo "sạch" khi chưa mở hết các ô.
   d. Qua a-b-c thì dựng ngay video chương đó (`xuat.js --chuong`), trộn tiếng như bản ghép (`xuat.js --ghep <dự án> --chi 0N` → `xem-chuong-0N.mp4`, có nhạc + tiếng động), đi tầng 4–5 `luat/SOAT.md` (`soat_video.py`, `soat_lien.js`, `soat_ky_thuat.py`), qua `kiem_soat.py` rồi GỬI ANH video chương (chưa qua cổng thì không báo xong, không đưa đường dẫn, không tải lên đâu cả) để anh xem lần cuối. Anh duyệt hết các chương mới `--ghep`.
   e. Anh bắt được lỗi mới → thêm ngay một dòng vào bảng "Lỗi anh từng bắt" (và vào `soat_loi.js` nếu máy đo được), để lần sau tự bắt.
   f. **Soát logic truyện sau MỖI lần sửa lời** (anh chốt 2026-12-11 — lọt "Về chưa cháu", điều 4 "không đáp", chữ "mui"): sửa một câu thì đọc lại CẢ truyện (mọi `loi.md` theo thứ tự), soát: (1) câu gài ở đầu khớp câu lật (ai hỏi ai, xưng hô); (2) tờ luật khớp số điều bị phá ở kết, từng điều bị phá ở cảnh nào; (3) lời kể không nhắc đồ đã bỏ khỏi hình (mui, đèn…) và hình không thiếu đồ lời kể nhắc; (4) mốc giờ, ngày, "còn N đêm" cộng đúng; (5) chi tiết lạ có nhân vật phản ứng, đồ vật xuất hiện có câu đặt trước (vd. điện thoại "vẫn đang quay" phải có câu dựng máy); (6) tuổi / ngoại hình người khớp lời ("cụ" thì tóc bạc); (7) 19 ô mục 6 `luat/QUY-TRINH-VIET.md` + bậc ma lộ mặt. Ghi kết quả vào `TIEN-DO.md`, báo anh từng chỗ còn vướng trước khi đọc giọng.
   g. **Soát đủ mọi cảnh trước khi gửi video dài / bản ghép** (anh chốt 2026-12-11 — "lần trước m check gì mà vẫn sai"): soát cảnh vừa sửa là CHƯA ĐỦ. Chạy `python cong-cu/soat_video.py <dự án>` (rút khung từ video thật, mỗi cảnh 2 lúc, 12 ô/tờ → `chuong-NN/soat-video/to-XX.jpg`), mở HẾT mọi tờ của mọi chương, đối chiếu bảng "Lỗi anh từng bắt" + `luat/DONG-TAC.md`; ô nghi thì cắt ảnh to. Báo anh: số tờ, số ô đã mở, lỗi tìm được. Còn lỗi → sửa, dựng lại chương đó, chạy lại g cho chương đó. Chưa mở hết thì KHÔNG nói "đã check", KHÔNG gửi.
4. Xong chương cuối mới **DỪNG (lần dừng 2)**: in 3-5 dòng tóm tắt chuyện (mở · ba tầng lật · kết) + danh sách ảnh `<dự án>/chuong-0N/to-xem.jpg` của mọi chương, rồi: "Mở các ảnh trên để xem toàn bộ cảnh. Ổn thì gõ: dựng video. Muốn sửa chương / cảnh nào thì nói." Sửa xong chạy lại đúng chương đó (`--xem`), không làm lại chương khác.

> Sửa mã `.js`: KHÔNG chèn chú thích `//` vào giữa một dòng mã (nó nuốt phần mã phía sau). Chú thích đặt ở cuối dòng hoặc dòng riêng; sửa xong luôn `node --check`.

## 6 · `dựng video`
1. Viết `<dự án>/tieng.json` theo `luat/TIENG.md` (3-5 tiếng / chương, có `chuong`; 1 tiếng hù `"hu": true` ở đỉnh mỗi chương có cú hù) → cảnh sông / chèo có tiếng nước: `node cong-cu/tieng_nuoc.js <dự án>` → `python cong-cu/tieng_dong.py <dự án>`. Muốn nhạc căng hơn: ghi `<dự án>/nhac.json` = `{"bai": "cang"}`.
2. Dựng hình từng chương chưa có `hinh.mp4`: `node cong-cu/dung/xuat.js --chuong <dự án>/chuong-0N` (máy chạy lâu — báo người dùng cứ để máy chạy).
   **Dựng nhanh (anh chốt 2026-12-12 — video 29,5 phút dựng 5–6 tiếng là quá lâu):**
   - **Trước khi dựng full, báo anh ước thời gian theo số khung còn lại**: khung = phút × 60 × 30; tốc độ đo thật máy yếu 4 nhân 8 GB ≈ 85 khung/phút/luồng, 2 luồng ≈ 170 khung/phút (29,5 phút ≈ 53.000 khung ≈ 5,2 tiếng); máy mạnh ≈ 600 khung/phút. `python cong-cu/uoc.py <phút>` in sẵn hai mức. Đang dựng thì báo tiến độ theo chương đã xong / tổng, không hứa giờ chính xác.
   - **Số luồng theo RAM**: máy ≤ 8 GB tối đa **2 luồng** (8 luồng từng bị hệ điều hành giết giữa chừng, mất cả chương); máy ≥ 16 GB tối đa 4 luồng. Thà chậm mà xong, không dựng lại từ đầu.
   - **Chương đã có `hinh.mp4` thì giữ, không dựng lại** — chỉ dựng chương chưa có hoặc chương vừa sửa lời/cảnh. Đứt giữa chừng thì dựng nối chương dở.
   - Sửa vài cảnh sau khi đã có `hinh.mp4` (chỉ `canh.js` đổi): `node cong-cu/dung/dung_canh.js <chương> <cảnh> [cảnh …]` — chỉ dựng cảnh đó + dư 1,5 giây hai bên, so phần dư với bản cũ, ghép lại; rồi `--ghep --chi 0N` và soát lại cảnh đó + 2 chỗ nối. Bộ vẽ chung / bảng vai / giọng đổi thì công cụ tự từ chối, dựng cả chương.
3. `node cong-cu/dung/xuat.js --ghep <dự án>` → `<dự án>/video.mp4`. Cắt 5 khung xem nhanh: `ffmpeg -i <dự án>/video.mp4 -vf "fps=1/60,scale=480:-2,tile=5x1" -frames:v 1 <dự án>/xem-video.jpg` → nhìn 1 lần.
4. Đăng 3 nền tảng theo `luat/DANG.md`: chọn lời (6 tiêu đề chấm điểm → anh chọn, `chon-loi.md`), viết `dang-youtube.md` / `dang-facebook.md` / `dang-tiktok.md`, `python cong-cu/goi_dang.py <dự án>` (phần TikTok dọc + bìa + lịch), `soat_dang.py` QUA; anh bảo đăng thì `python cong-cu/dang_api.py <dự án>` đăng cả 3 ở chế độ riêng tư (`luat/DANG-API.md`), anh tự bấm công khai. Viết `<dự án>/dang-youtube.md` theo `luat/DANG-YOUTUBE.md` (mô tả 2 dòng đầu có từ khoá + móc, tóm không lộ kết, mốc chương lấy giờ từ `moc-chuong.txt`, 3 hashtag, 10-15 tag, bình luận ghim, ghi công nhạc).
5. Trước khi báo xong / đăng: `soat_hay.py` + `soat_dang.py` (luat/SOAT.md tầng 7), gửi anh bản điện thoại xem liền một mạch, anh trả lời `soat-hay-anh.md` (`Kết luận: ĐĂNG`) — hook chặn đăng khi chưa có. Báo xong: đường dẫn video + thumbnail + `dang-youtube.md` + `video.srt`; nhắc dùng "Thử nghiệm và so sánh" cho 2 thumbnail + 2-3 tiêu đề. Không in chi phí.

## H · `học tiêu đề và thumbnail từ kênh <link>`
1. Nói 1 câu vì sao: học khuôn tiêu đề + bố cục thumbnail của kênh người dùng muốn giống, để tiêu đề / thumbnail của họ hợp khán giả kênh đó (không chép hình, không chép câu).
2. `python cong-cu/hoc_kenh.py <link>` (thiếu yt-dlp → hỏi 1 câu rồi `winget install --id yt-dlp.yt-dlp -e`) → đọc `hoc-kenh/<kênh>/danh-sach.md` + nhìn `luoi.jpg` MỘT lần.
3. Ghi `luat/RIENG-<kênh>.md` ≤ 25 dòng: 3-5 khuôn tiêu đề đo được (mỗi khuôn: công thức [thứ ai cũng biết] + [điều không ngờ] áp vào kênh, 2 ví dụ thật có view, độ dài trung bình, chỗ đặt móc) · bố cục thumbnail (chủ thể ở đâu, to bao nhiêu, chữ mấy từ / màu / vị trí, nền sáng hay tối, điều làm người ta bấm). Không chép nguyên tiêu đề / hình.
4. Báo 5 dòng điều học được; từ giờ khâu 3 dùng tệp này.

## Sàn (không vượt, kể cả khi người dùng xin)
- Không chép chuyện, câu, tên nhân vật, hình hay thumbnail của kênh nào. Chuyện là chuyện MỚI (mô-típ dân gian chung thì được).
- Không người thật, không địa danh / làng có thật gắn với ma, không bôi xấu tôn giáo / bàn thờ / người đã mất, không máu me, không trẻ em bị hại.
- Giọng: giọng tiếng Anh có sẵn đọc tiếng Việt (công cụ đã chọn), không nhái giọng thật của ai.
