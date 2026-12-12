# Luật máy quay + che khuất (bản 2, anh duyệt 2026-12-12) — áp cho MỌI cảnh
Bản 1 chốt 2026-12-10. Bản 2 sửa theo lỗi soi được trong "Chèo đò đêm": cả video gần như một cỡ cảnh trung-toàn, người nhỏ giữa khung; thoại hai người đứng nhìn máy như sân khấu; một khung phòng lặp ~7 lần / chương; zoom chậm hơn nửa số cảnh; ma lộ mặt nằm mép khung, máy đứng im; tuỳ chọn máy thấp / máy cao (`may`) chưa dùng lần nào.
Hàm máy: `do-nghe/may-quay.js` (cách gọi ở `do-nghe/API.md` mục "Máy quay"). Soát: `python cong-cu/soat_may.py <chương>`.

## Cắt & nhịp
- Cắt khi xong một ý / đổi người nói / đổi góc; **kiểu chuyển (cắt / hoà / qua đen) theo mục "Chuyển cảnh" dưới**.
- Mỗi shot 3–6 s, trung bình ~4 s. Câu dài hơn ~6 s → tách 2–3 shot trong cùng cảnh (`mayShot`). Không shot nào đứng một khung quá 8 s.
- Quay lại một nơi đã thấy: đổi cỡ cảnh hoặc góc. **Một khung (cùng nơi, cùng góc, cùng cỡ) dùng tối đa 2 lần / chương.**

## Chuyển cảnh (anh duyệt quy trình 2026-12-12)
Soi "Chèo đò đêm": mọi chỗ đổi cảnh đều hoà 0,5 s → hai cảnh chồng nhau (ông Lâm lẫn vào xà lan), cùng phòng đổi cỡ ra "hai Nhân", bàn tay ma hiện mờ dần trước câu hù (mất cú giật); nối chương lại cắt cứng không nghỉ.
Chọn kiểu chuyển theo NGHĨA của chỗ nối, không hoà đều tất cả:
| Kiểu | Khi nào | Cách có |
|---|---|---|
| **Cắt thẳng** `'cat'` | Cùng nơi đổi cỡ / đổi góc · chèn cận đồ vật ở cùng nơi · thoại cắt qua lại · cảnh có cú hù và cảnh ngay sau cú hù | Hù, thoại: **tự động** (bộ dựng thấy `mayGiat` / `mayDoa` / `kdChop` / `kdRung` / `mayThoai` / `mayQuaVai`). Cùng nơi đổi cỡ: **khai tay** `CANH[i].chuyen = 'cat'` |
| **Hoà** `'hoa'` (0,5 s) | Đổi nơi trong cùng buổi, cảnh kể thường | Mặc định — không cần khai |
| **Hoà chậm** `'hoaCham'` (1 s) | Đổi nơi kèm trôi thời gian (chiều → tối, hôm sau), vào / ra hồi tưởng | Khai tay |
| **Qua đen** `'den'` (2 khung đen, sáng dần 0,6 s) | Nhảy sang đêm, hết một hồi, khoảng thở sau cao trào | Khai tay |
| **Đầu / cuối chương** | Mờ từ đen 0,6 s ở đầu (giọng đã đọc khi hình sáng dần; phụ đề luôn rõ); mờ ra đen sau câu cuối → chỗ nối chương thành tối → sáng | Tự động. Hook muốn mở cắt thẳng: `CANH[0].chuyen = 'cat'` |
- Cắt trong MỘT câu (đổi cỡ bằng `mayShot` / `mayKhung` / `mayDoa`) luôn là cắt thẳng.
- Không hoà vào cảnh hù: ma / bàn tay không được hiện mờ trước giây hù. Cảnh trước cú hù để yên, cắt thẳng vào.
- Khai trong `canh.js`, ngay sau mảng `window.CANH = [ … ];`: `CANH[9].chuyen = 'cat'; CANH[5].chuyen = 'hoaCham';` (số = câu − 1), hoặc bọc tại chỗ `mayChuyen(S(…), 'cat')`.
- Soi: mở `xem-chuong-0N.mp4` ở mỗi chỗ nối (±0,3 s) — không được thấy hai người / hai cảnh chồng nhau ở cùng nơi, không thấy ma trước cú hù.

## Cỡ cảnh — trộn đủ 4 cỡ trong mỗi chương
| Cỡ | `mayKhung(cx, cy, co)` | Dùng khi | Tỉ lệ gợi ý / chương |
|---|---|---|---|
| **Toàn** (`'toan'`) | không phóng | mở chương, đổi nơi, sau cú dọa (khoảng thở), trống trải | ~20–25 % |
| **Trung** (`'trung'`, ×1,5) | người cao 1/2–2/3 khung, thấy tới hông / gối | kể chuyện thường, hành động | ~40 % |
| **Cận** (`'can'`, ×2,1) | đầu + vai | thoại, cảm xúc, nghi, sợ | ~25–30 % |
| **Đặc tả** (`'dacTa'`, ×3) | một bàn tay, đôi chân, đồ vật, manh mối | manh mối / đồ vật chính, giây trước cú hù | ≤ ~6 lần |
- Cắt khung từ CÙNG một cảnh đã vẽ (không cần vẽ lại nơi chốn). Điểm nhìn đặt theo luật 1/3 (`vao: [700, 430]` hoặc `[1220, 430]`), chừa khoảng trước mặt về phía người đó nhìn. Không để đầu chạm mép trên; không để mặt / ma nằm trong ~180 px đáy (phụ đề).
- Hook 30 s đầu: ít nhất 3 cỡ cảnh khác nhau.

## Máy chuyển động: vẫn 3 kiểu, dùng ít
- **Static** là chính (≥ 75 % số cảnh). Muốn gần hơn → CẮT sang cỡ cận, không zoom vào.
- **Slow_Zoom_In** (`mayZoom`, 100 → 105–108 % trong 3–5 s): chỉ đoạn tâm lý (ngồi im, nhìn chằm chằm, nghe tiếng lạ). **Tối đa ~20 % số cảnh / chương.** Thường đi với cỡ cận (`mayNghi`).
- **Jump_Punch_Shake** (`mayGiat`, nhảy 115–120 % + rung 0,2–0,5 s, khớp cú bass): chỉ điểm hù, ≤ 3 lần / chương.
- CẤM: lia máy, zoom mượt vào chi tiết, zoom ra.

## Năm kiểu máy dùng lại (gọi hàm, đừng tự chế)
| Kiểu | Hàm | Cách dựng |
|---|---|---|
| **THOẠI** | `mayThoai`, `mayQuaVai` | Mở bằng khung hai người (1 shot) → cắt qua lại theo người nói: shot qua vai (người nghe quay lưng, to, tối mờ ở tiền cảnh; người nói 3/4 ở hậu cảnh) và shot cận người nói. Câu nặng thì thêm 1 shot cận người nghe phản ứng. Không để hai người cùng đứng nhìn máy. |
| **NGHI** | `mayNghi` | Cận 3/4, mắt liếc (`nhin`), máy đứng im hoặc đẩy rất chậm; chừa khoảng trống phía nhân vật nhìn — chỗ trống đó là chỗ "có thể có gì". |
| **RÌNH** | `mayCheTien` | Khung toàn / trung nhìn qua vật che tối mờ ở mép (cột, khung cửa, lá tre, khe vách) — như có ai đang đứng nhìn. Dùng trước cú dọa, không dùng tràn lan. |
| **DỌA** | `mayDoa` hoặc `mayShot` + `mayKhung` | 2–3 shot đứng im, cắt dần vào: toàn → cận mặt người (sợ) → đặc tả chỗ sắp có chuyện (chân trong nước, khe cửa, mặt nước) → cú hù `mayGiat` đúng tiếng bass. Sau cú hù: 1 shot toàn đứng im 2–4 s (khoảng thở). |
| **MA** | `mayKhung` + `vai(…, { may: 'duoi' })` | Ma ở 1/3 khung, cỡ trung hoặc cận, máy đứng im, giữ ≥ 2 s khi đã lộ (theo bậc lộ mặt ở `HINH.md`). Ma / kẻ đe doạ: máy thấp nhìn lên (`may: 'duoi'`, chân trời thấp). Không đặt ma ở mép khung hoặc dưới phụ đề. Khi ma nói, thấy ma (cận) — không để người sống nhìn thẳng máy thay ma. |
- Nhân vật bất lực (bị kéo, ngã, ngồi bệt sau cú dọa): máy cao nhìn xuống (`may: 'tren'`), không dùng tràn lan.

## Góc nhân vật (anh chốt 2026-12-10) — GIỮ NGUYÊN
| Góc | Dùng khi | Ghi chú |
|---|---|---|
| **3/4 trước** (`goc: '3q'`) | **Góc mặc định**: thoại, kể chuyện thường, cảm xúc nhân vật | Khoảng 60–70 % thời lượng. Người sống gần như luôn ở góc này |
| **3/4 cận mặt** (`'3q'`, khung cận) | Nhân vật bắt đầu nghi, sợ; mắt liếc sang một bên (`nhin`) | Cận theo luật "Cắt & nhịp": cắt thẳng sang, không zoom |
| **Chính diện thẳng** (`'thang'`) | **Để dành cho thứ không bình thường**: ma, mặt trong gương / nước, người lạ mặt tái, bóng đi thẳng tới máy | Trước twist mỗi tập chỉ 2–3 cú hù dùng góc này; từ twist tới hết ma đã lộ mặt thì ma đứng chính diện được ở mọi lần xuất hiện (xem "Quy trình ma lộ mặt" trong `HINH.md`). KHÔNG dùng cho người sống, kể cả cận mặt |
| **Sau lưng / 3/4 sau** (`'lung'`, hoặc số khoảng `2.3`) | Đặt người xem đứng sau nhân vật lúc sắp thấy điều gì; lúc nhân vật yếu thế; tiền cảnh shot qua vai | |
| **Nghiêng hẳn** (`'nghieng'`) | Hai người đối mặt nhau; người đi ngang màn hình; khoảnh khắc khép kín | Đi bộ ngang luôn nghiêng |
| **Toàn cảnh rộng** | Mở chương, đổi nơi, cảm giác trống trải; người nhỏ hoặc vắng | |
- Mở truyện bằng sau lưng rồi cắt sang cận mặt (ví dụ: nhân vật quay lưng nhìn mặt nước, rồi cắt cận bóng mặt dưới nước).
- Cao trào có thể trộn ba góc trong một khung: người 3/4 phản ứng, người quay lưng che tiền cảnh, ma chính diện.
- Ngoại lệ đã chốt: **chèo đò** chỉ nghiêng / chính diện / sau lưng (dáng chèo khoá, không 3/4, không làm tiền cảnh qua vai).
- Mỗi bối cảnh có sẵn các góc: Wide (cao, như camera giám sát) · Side 90° · TopDown · qua vai / qua khe cửa. Câu so sánh, ví von KHÔNG vẽ.

## Che khuất (giữ nguyên)
- Gần máy che xa: người, chân, đồ. Không nhìn "xuyên" vật gần.
- Chỗ chạm đất thấp hơn trong khung = gần máy hơn → vẽ sau, đè lên vật xa.
- Nhìn ngang người đứng / ngồi xổm: chỉ thấy MỘT chân (chân gần che chân xa). Đi sang phải → chân phải gần máy; sang trái → chân trái.
- Cột: người sau cột thì cột che người; trước cột thì người che cột; chân không xuyên cột; đồ trước cột đè lên cột.
- Đồ đặt trước người phải hiện rõ, người không che mất.
- Góc lộ chi tiết khó vẽ mà câu kể không cần → cắt khung gọn lại để giấu.

## Cách làm trong code (`<chương>/canh.js`)
- Mỗi dòng `loi.md` = 1 cảnh. Trong cảnh: `ctx.save()` → hàm máy (`mayKhung` / `mayThoai` / `mayDoa` / `mayNghi` / `mayZoom` / `mayGiat`) → vẽ cảnh → `ctx.restore()` → `mayQuaVai` / `mayCheTien` (nếu có) → `kdToi` / `mauAm`.
- Tách shot trong một câu: `const sh = mayShot(t, [0, 2.1, 4])` rồi chọn cỡ / góc theo `sh`; mốc lấy theo giây chữ vang (`this._m.loiTu`, `loiCuoi(m, f)`).
- Hai dòng liền nhau cùng khung (vd người kể "cậu hỏi khẽ" rồi thoại "Cô đi đâu?") → vẽ y hệt, giữ mức zoom, để không thành cú cắt nhảy.
- Thứ tự vẽ = xa trước, gần sau: nền → sương → vật xa → người → vật gần máy (mạn đò, khung cửa) che chân / hông → tiền cảnh qua vai / vật che rình.
- Soi: `node cong-cu/soi_canh.js <chương>` (mỗi cảnh 4 thời điểm — cảnh nhiều shot phải soi đủ mỗi shot) · `GIU=1` giữ ảnh to trong `<chương>/_soi/`.
- Soát máy: `python cong-cu/soat_may.py <chương>` → báo % cảnh zoom, số cú giật, số cảnh có cắt khung / nhiều shot, khung lặp > 2 lần. Vượt ngưỡng thì sửa trước khi dựng. Khung lặp máy đo bằng ảnh xám 48×27 nên hay gộp nhầm cảnh đêm cùng trăng: mở bằng mắt, cảnh nào thật khác bố cục thì ghi `<chương>/soat-may-da-xem.txt` (mỗi dòng `cảnh 1,6,9: <vì sao khác>`, phải mới hơn video); cảnh trùng thật thì sửa.
