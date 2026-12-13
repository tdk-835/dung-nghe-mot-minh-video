# LUẬT VẼ — 2D kinh dị dân gian, nhân vật đầu tròn (học sẵn; cách gọi hàm ở `do-nghe/API.md`)

**Máy quay, góc, nhịp cắt, che khuất: theo `luat/MAY-QUAY.md` — luật đó đè lên mọi chỗ dưới đây.**
**Bảng màu bắt buộc**: theo `luat/BANG-MAU.md` (số đo máy ở `luat/BANG-MAU.json`). Ô tối dưới 25/255 không còn là lỗi (bảng màu cần vùng đen sâu); chỉ sửa khi người hay vật chính bị chìm mất.

## 9 luật mỗi cảnh
1. **MỘT nguồn sáng thật** (đèn dầu · đèn pin · trăng · nến) — đêm nhưng nhìn rõ nền, người, mặt; chủ thể sáng nhất khung. Không để mảng đen kịt lớn (anh thấy u ám là khó chịu). Bộ dựng tự nâng vùng tối (`DN_NANG` 0,85 trong `khung.html`, nền đêm sáng hơn trong `kenh.js`); chỉ cảnh lặng ngay trước cú hù mới được tối hẳn: `CANH[i].nang = 0.2`. Màu theo `luat/BANG-MAU.md`.
2. **Người sợ theo lời**: câu bình thường → `mat: 'binh'` (tái, lo); có điềm → `'so'`; câu đáng sợ nhất → `'kinhHai'`. Đổi tay + dáng theo câu: ôm ngực, bịt miệng, lùi lại giơ tay, co rúm, ngoái nhìn. Không ai đứng như hình dán.
3. **Ánh đèn trên người** (`bong`): đèn ở phía nào thì `bong` phía đó; đèn cầm thấp → `'duoi'` (mặt sáng từ cằm lên — rợn nhất). Có tường thì in **bóng người lên tường** (`kdBongTuong`), to hơn người.
4. **Ma lộ mặt TỪ TỪ** (anh chốt 2026-12-11, chi tiết ở mục "Quy trình ma lộ mặt" dưới đây): đầu truyện chưa thấy ma (chỉ tiếng, dấu vết) → một PHẦN (bàn tay, tóc, bóng, khe cửa, sương) → cả người nhưng mặt che / nhoè → **twist lộ rõ mặt và giữ lộ tới hết**. Không bao giờ cho ma đứng rõ giữa cảnh ở lần đầu, không lùi bậc.
5. **Dấu vết lời nói tới thì VẼ ra và cho nó chuyển động**: dấu tay hiện dần, vệt nước bò, giọt rơi, khói trôi ngang, vàng mã bay.
6. **Có ít nhất 1 cảnh cận trung mặt** ở câu sợ nhất hoặc câu kết; mắt + mồ hôi đọc được. Người vẫn ngang tầm mắt, cao 1/2-2/3 khung ở cảnh thường.
7. **Mỗi nơi 4 góc cố định** (Wide cao · Side 90° · TopDown · qua vai / khe cửa) — xem `MAY-QUAY.md`. Cận chỉ cho manh mối, ≤ ~6 lần / chương. Câu ví von không vẽ. Cỡ cảnh (toàn / trung / cận / đặc tả), 5 kiểu máy, một khung ≤ 2 lần / chương: bảng trong `luat/MAY-QUAY.md`.
8. **Nhân vật cử động theo lời** (xem `do-nghe/NHAN-VAT.md` mục "Cử động"): lời nói ai đi / tới / bỏ đi → `dnDi` đi thật trong khung; lời nói giơ tay, chỉ, nhặt, giật, ôm → `dnTay` đổi tay đúng lúc chữ đó vang lên (giây trong cảnh ≈ `this._m.loiTu` + vị trí chữ); ngoảnh lại, quay sang → `dnQuay`. Mỗi cảnh có người nên có ít nhất MỘT cử động ngoài thở / chớp. Thở, chớp, nhép miệng theo thoại là tự có.
9. **Máy đứng yên là chính** (70-80 %); chuyển động nằm ở người, đèn lay, sương, nước, khói. Không lia, không zoom ra, không zoom mượt vào chi tiết. Zoom chậm 100→106 % chỉ cho đoạn tâm lý, ≤ 20 % số cảnh; giật 118 % + rung chỉ ở cú hù.

## Đúng lời
Mỗi cảnh hỏi: lời này ở ĐÂU · LÚC NÀO (trưa / đêm / sáng) · AI ở đó · đang làm gì → hình đúng như vậy. Lời "trưa" thì khoá `'trua'`, lời "sáng ra" thì `'suong'`.

## Chữ trên hình
Phụ đề tự vẽ ở đáy: chữ trắng đậm trên nền đen mờ, tối đa 2 dòng, câu thoại có nhãn TÊN người nói. Không thêm chữ khác ở 180 px đáy. **Không thẻ tiêu đề, không chữ tên tập trong video** — mở là vào chuyện luôn.

## Nhân vật
Kênh này dùng `nguoi()` + `vai()` theo `do-nghe/NHAN-VAT.md` (không dùng `kdNguoi`). Khai vai 1 lần trong `kenh/nhan-vat.js` rồi dùng lại → cùng một người ở mọi cảnh.

**Quần áo**: chỉ dùng bộ trong tủ đồ `TU_DO` (`do-nghe/NHAN-VAT.md` mục "Tủ đồ"). Đồ tang đúng tục (áo sô, không áo dài trắng); váy cưới không ngồi; áo dài / áo thụng ngồi không vẽ tà; gái quê xưa tóc trong khăn mỏ quạ. **Chọn đồ theo cảnh** (ngày đặc biệt → đồ ngày; đang làm → đồ nghề; truyện bình thường → đồ ngày thường của miền; dân tộc → đồ dân tộc; truyện xưa → đồ xưa của miền): mục "Chọn trang phục theo cảnh" trong `do-nghe/NHAN-VAT.md`. **Tay khi đứng yên / khi thoại**: không giao `tay` thì cụ chắp tay sau lưng, người khác buông; người nói tự có cử chỉ, người nghe gật và nhìn người nói (tự động qua `DN_THOAI`); tắt bằng `tay: 'buong'` hoặc `o.nhin` cố định. Không vẽ tay đút túi. Người nghe quay cả đầu về người nói; tay nói khép khuỷu, cẳng tay ngang ngực, không ôm ngực; ngồi ghế gối thấp hơn hông, cẳng chân thẳng đứng; miệng vẽ trên râu.

### Bảng màu kênh
Theo **`luat/BANG-MAU.md`** (tờ duy nhất về màu, phiên bản 2.0, anh chốt 2026-12-12): tông `tu_nhien` mặc định, `am` chỉ hook + twist; da người sống ấm, ma lạnh; cây đêm tối ngả lam; người tách nền (viền trăng); 8 ô soát màu; quy trình đổi màu. Bảng tông cũ (lanh_toi, do_tram, sepia…) đã bỏ.

### Góc nhìn (anh chốt 2026-12-10)
- **Chọn góc theo bảng "Góc nhân vật" trong `luat/MAY-QUAY.md`**: 3/4 trước là góc mặc định của người sống; chính diện để dành cho ma / thứ bất thường; sau lưng khi sắp phát hiện; nghiêng khi đối mặt hoặc đi ngang. Chèo đò không dùng 3/4.

### Dáng (anh chốt 2026-12-10)
- **Ngồi = chỉ `ngoiGhe`, luôn có ghế gỗ** (`gheGo` trước người + `gheGo(..., 'truoc')` sau người, xem `do-nghe/NHAN-VAT.md`). **Không dùng `ngoiBet`** (ngồi bệt duỗi chân). Ngồi cạnh giường thì đặt ghế trên sàn trước giường, chân chạm sàn, không đặt ghế lên mặt giường. Không để người ngồi giữa không khí.
- Ngoại lệ: người ngồi bệt dưới đất / trên ván trong cảnh ướt lạnh, sợ hãi, kiệt sức (vd. ông Lực vừa lội sông lên) dùng **`ngoiXom` (ngồi bó gối)**, không đặt ghế giữa bến hoang.
- Các dáng khác (đứng, đi, chạy, vái, quỳ, lạy, nằm) dùng bình thường.
- **Trên đò ai cũng đứng**, không ai ngồi ghế trên đò (bộ cảnh dự án đổi `ngoiGhe` thành đứng khi nơi là đò / sông).

### Chèo đò (anh chốt 2026-12-10)
- Luôn dùng `tay: 'cheo'` + mẫu `bo/mau/cheo-sao.js` (chép vào `bo-canh.js`). Không dùng `tay: 'cam'` + `vat: maiCheo` để chèo.
- **Tay PHẢI luôn ở trên** vắt chéo ngực, **tay TRÁI luôn ở dưới** ngang hông và **bị sào che**. Quay hướng nào (`flip`, `thang`, `nghieng`, `lung`) cũng KHÔNG đổi tay — đổi hướng chỉ đổi tay nào gần máy, không đổi tay nào ở trên.
- Sào là **một đường thẳng** đi qua hai bàn tay, không gãy khúc, không khúc cụt. Nhìn nghiêng / sau lưng: thân che phần sào phía sau.
- **Nghiêng quay ngược (`flip`)**: KHÔNG vẽ ống tay trái chéo trên thân (nét thừa, trông như hai tay một bên) — chỉ bàn tay trái ló ra ở hông, sào đè lên bàn tay đó qua cổ tay y như hướng thường. Mã chốt: `bo/do-nghe/nguoi-kenh.js` ở commit "Chốt dáng chèo" (2026-12-10).
- Anh chỉ lỗi chỗ nào thì sửa đúng chỗ đó; trước khi gửi, đặt ảnh mới cạnh ảnh anh chốt để so, không đổi thêm gì khác.
- **Góc chèo: nghiêng (`nghieng`, có thể `flip`), chính diện (`thang`), sau lưng (`lung`)**. Không có góc 3/4.
- Sào **cắt ở mặt nước**, không bao giờ thấy sào dưới nước.

## Soát lỗi bắt buộc (anh chốt 2026-12-10)
Mọi chương, trước khi dựng video: chạy `node cong-cu/soat_loi.js <chương>` tới khi máy không bắt lỗi nào, rồi soi bằng mắt HẾT các ô trong `soat-nguoi.jpg` theo bảng dưới. Chưa qua thì không dựng. Qua rồi dựng video chương đó và gửi anh xem lần cuối. Lỗi mới anh bắt → thêm vào bảng dưới ngay.

## Lỗi anh từng bắt — soát từng cảnh trước khi gửi
| Lỗi | Soát thế nào |
|---|---|
| Người / đồ **lơ lửng** (đứng trên đò mà chân không chạm sàn, bát hương bay trên thuyền) | Chân / đáy đồ phải chạm đúng mặt sàn, mặt ván. Đặt `y` bằng mép sàn đò, không ước chừng. |
| **Sai tỉ lệ** (guốc to bằng nửa người, bến trơ trọi giữa hồ) | So vật với người đứng cạnh; bến phải nối vào bờ. |
| **Bến đò lơ lửng giữa sông** (chỉ có ván + chân cọc cao, không bờ — anh bắt lại 2026-12-10) | `kdBen` (bộ vẽ, `do-nghe/kenh.js`) nay tự vẽ bờ đất + khóm tre ở một đầu (`bo: 'phai' \| 'trai'`), cọc lộ ngắn cắm xuống nước có gợn. Đặt bến sao cho **thấy được bờ trong khung**; nhìn cảnh có bến phải thấy đầu ván chạm bờ. |
| **Tay thừa / tay rời / tay bị cắt** (ma vẫy tay mà tay đứt khúc, tay như mọc thêm khi chèo) | Phóng to mọi cảnh có tay cầm vật / vẫy / đưa đồ: tay liền vai, đúng số tay, không cắt ngang. |
| **Thấy vật dưới nước** (mái chèo, sào, chân) | Mọi thứ dưới mặt nước phải bị cắt hoặc mờ hẳn. |
| **Đổi tay khi đổi hướng** | Dáng đã chốt (chèo, chắp tay) giữ đúng tay ở mọi góc — xem 6 góc cả `flip`. |
| **Vật bị che sai lớp** (sào xuyên người, tay trước/sau sai) | Vật người cầm nằm giữa thân và bàn tay; tay nào bị che theo dáng đã chốt. |
| **Nhân vật chưa rợn** (mắt nhỏ, lúc sợ như lúc thường; ai cũng một khuôn dáng; tay cục; áo mới tinh; không bóng) — anh bắt 2026-12-12 | Theo 7 bước `do-nghe/NHAN-VAT.md` mục "Thiết kế nhân vật kinh dị" |
| **Tay nói như gãy / tay ngắn tay dài** (cẳng tay giơ ngang cằm, khuỷu dính ngực; tay xa chống nạnh) — anh bắt 2026-12-12 | 3/4: chỉ tay gần máy mở ra chìa về người nghe, khuỷu gập nhẹ, tay kia buông; chính diện hai tay mở đều |
| **Hai nhân vật trông như một người** (bạn Nhân ở quán và ông Lực; người làng đội nón đóng nhiều vai — anh bắt 2026-12-10) | Mở `VAI.md` của dự án: mỗi nhân vật một mã vai riêng. Soát mỗi cảnh: mã vai đúng nhân vật trong lời; quần chúng chỉ đứng xa / mờ / quay lưng. |
| **Đội nón trong nhà** | Cảnh trong nhà (nhà, giường, vựa, quán): không ai có nón lá. |
| **Mảng đỏ lạ** (gối đỏ đầu giường — thật ra là khăn bàn thờ vẽ lạc chỗ) | Đỏ chỉ cho guốc đỏ và ma. Soát mọi mảng đỏ trong khung: là gì, có đúng chỗ không. Gối, chăn, phong bì: màu trung tính. |
| **Chú thích `//` nuốt mất lệnh** (sàn nhà không vẽ, khăn bàn thờ lơ lửng, thiếu `ctx.restore()`) | Không chèn `//` giữa dòng JS có lệnh phía sau; ghi chú giữa dòng dùng `/* … */`. Sửa xong dựng thử, nhìn đúng chỗ. |
| **Bác sĩ không ra bác sĩ** (áo xám, không ống nghe) | Áo blouse trắng ngà + ống nghe quàng cổ thấy được ở góc đang dùng. |
| **Nằm chéo khó hiểu** (`namCo` + 3/4 ở bến) | Ngã quỵ: nằm ngửa ngang sát đất có bóng đổ, hoặc ngồi ôm gối. |
| **Đồ trôi trước bụng / tay vươn thẳng cứng** (tờ giấy hình chữ nhật lơ lửng, cụng chén tay thẳng đơ) | Phóng to bàn tay: vật đi theo tay, ngón cái đè mép vật; cụng chén khuỷu còn gập, chén ở giữa hai người. |
| **Miệng nói / hoảng há to đen ngòm, răng trắng** (anh chửi 2026-12-11) | Miệng mở chỉ là hình tròn nhỏ chữ "o" màu nâu đỏ, không răng, không cong như cười (đã sửa trong nguoi-kenh.js). |
| **Thắp hương cúi gập** (`vaiDung`), rồi **thắp hương không chắp tay** (anh bắt lại ở chương 2) | Đứng thẳng, hai tay CHẮP cầm nén hương trước ngực, đầu cúi nhẹ; không cúi gập người. |
| **Tay giơ / chỉ vô cớ, khoanh tay gượng** | Mỗi tay không buông phải có chữ trong lời ứng với nó; còn lại `buong` (hoặc nhích nhẹ khi nói). |
| **Đứng trên đò như đứng dưới nước** (máy thấp, sau chân chỉ có sông) | Sau chân thấy mạn xa + sàn ván; trước gối là mạn gần. |

### Diễn viên, nón, tay (anh chốt 2026-12-10, sau khi xem chương 1 "Bến Đò Cũ")
- **Mỗi nhân vật một diễn viên**: một mã vai chỉ cho MỘT nhân vật trong cả video. Mỗi dự án có `VAI.md` (nhân vật → mã vai + vai quần chúng). Thiếu người thì khai vai mới trong `kenh/nhan-vat.js` (kiểu tóc / màu áo khác hẳn), không mượn vai của nhân vật khác, kể cả khi bỏ nón hay đổi màu.
- **Trong nhà không ai đội nón** (nón lá). Khăn vấn / khăn đóng của bà đồng, thầy cúng thì giữ. Bộ cảnh dự án nên tự bỏ `mu: 'nonLa'` trong cảnh trong nhà (mẫu: `trongNha()` trong `ket-qua/cheo-do-dem/bo-canh.js`).
- **Tay mặc định `buong`**. Chỉ `chi` / `gio` / `vuon` khi lời nói đúng hành động đó (chỉ, giơ, với lấy). Không cho tay giơ vô cớ. `om` (khoanh tay) trông gượng — chỉ khi lời nói ôm ngực / co ro. Người đang nói muốn có chút sống thì cho tay nhích nhẹ quanh hông (pha `buong` → `cam` dưới 0,5, mẫu `tayNoi(t)`).
- **Đạo cụ phải nằm trong tay**: cầm vật dùng `vat` của `nguoi()` (vật đi theo bàn tay, ngón cái đè lên mép vật), không vẽ vật trôi trước bụng. Đưa ra giữa vừa phải dùng tay `'nang'` (cụng chén) / `'dua'` (trao đồ); cầm nén hương đứng thẳng dùng `'huong'`. Đồ không đỏ (đỏ chỉ dành cho guốc đỏ và ma).
- **Thắp hương**: đứng thẳng, hai tay CHẮP cầm nén hương trước ngực, đầu cúi nhẹ (anh chốt: "chắp tay thắp hương"). Không dùng `vaiDung` cúi gập cho cảnh thắp hương. Tay chắp (vái, khấn) giữ nguyên dáng đã chốt.
- **Ngã quỵ / nằm dưới đất**: nằm ngửa (`dang: 'nam'`, `goc: '3q'`) sát mặt đất có bóng đổ, hoặc ngồi bệt ôm gối (`ngoiXom`). Không dùng `namCo` + `'3q'` ngoài giường (ra hình nằm chéo khó hiểu).
- **Người đứng trên đò** nhìn máy thấp: sau chân phải thấy lòng đò (mạn xa + sàn ván), trước gối là mạn gần — không để sau chân chỉ có mặt sông.
- **Bác sĩ**: áo blouse trắng ngà + ống nghe quàng cổ (có sẵn ở vai `BAC_SI`).

### Lỗi anh bắt thêm khi xem chương 1–8 "Bến Đò Cũ" (2026-12-10) — soát hết trước khi gửi
**Lời / giọng**
- **Nhắn tin thì không có giọng đọc**: câu là tin nhắn trên điện thoại → cận màn hình hiện chữ, KHÔNG để nhân vật nói thành tiếng, không gán `[thoại]`.
- **Tiếng tượng thanh trong lời thay bằng tiếng thật**: "Cộc. Rồi im. Rồi cộc." → bỏ chữ khỏi giọng đọc, đặt tiếng động thật đúng nhịp (giữ độ dài câu); hình rung / hiện vết khớp từng tiếng.
- **Giọng đúng giới tính, đúng tuổi nhân vật**: nhân vật nữ không bao giờ đọc giọng nam (soát `bang-giong.json` từng câu thoại).
- **Đúng logic truyện**: ai đưa gì cho ai phải đúng lời (ông Lực gửi tiền cho ông Lâm, không phải cho Nhân). Đọc lại câu trước khi chọn người trong cảnh.
- **Dàn ý phải khớp lời mới**: đổi lời thì cập nhật `dan-y.md`, không vẽ theo dàn ý cũ.

**Dáng tay** (phóng to mọi bàn tay trước khi gửi)
- **Tay dài tay ngắn**: hai tay một người phải dài bằng nhau ở mọi góc.
- **Gõ** (cửa, mạn đò, quả cân): thấy rõ nắm tay chạm vào vật, nhịp khớp tiếng. "Chống gậy gõ cửa" = một tay chống gậy xuống đất, tay kia gõ cửa — không lấy gậy gõ.
- **Vẫy gọi** (ma vẫy, người vẫy): bàn tay giơ quá vai, cổ tay gập vẫy vào phía mình — không giơ thẳng tay đơ, không phẩy tay ngang.
- **Chìa / cầm điện thoại, đèn pin, giẻ, phong bì**: vật nằm trong lòng bàn tay, đúng chiều (đèn pin chĩa ra trước, không cầm ngược; màn hình quay đúng phía người xem).
- Tay người bán hàng, người làm việc (bà bán cá…): soát kỹ tay cầm đồ nghề, không rời, không xuyên vật.

**Người, màu, cảnh**
- **Mỗi nhân vật có tên một diễn viên** kể cả vai phụ (trưởng thôn, hai bà hàng xóm là hai người khác nhau) — khai vào bộ vai chung, không khai tạm trong `canh.js`.
- **Người ở xa trên đò** không được sáng áo hơn cảnh; theo đúng màu vai.
- **Cửa ra bến** trong nhà phải là ô cửa mở nhìn thấy sông, không giống cái tủ tối.
- **Ma vẫy ở bến (anh yêu cầu)**: bóng vẫy phải nhìn thấy rõ (trắng hẳn) trong video, không nhạt lẫn vào nền.
- **Cảnh ban ngày** phải sáng ra ban ngày (tông sáng), không để xám như đêm; nếu máy soát chặn thì sửa máy soát / tông chung, không hạ cảnh xuống tông tối.
- **Đỏ trầm** không vượt quá nhiều đích ~31 % trừ chương hù.
- **Cảnh quan trọng không vẽ sơ sài** (tay gõ quả cân vẽ đơn giản bị chê).

**Cách gửi duyệt**
- Bản gửi anh phải có **nhạc nền + tiếng động** khớp cảnh, không chỉ có giọng.
- **Xem liền mạch cả video chạy** (không chỉ ảnh tĩnh) trước khi báo xong.
- Báo tiến độ kèm **bảng trạng thái** từng chương: đã soát / chưa soát / đang sửa / anh đã duyệt.

### Lỗi anh bắt khi soát lại cả 8 chương "Chèo Đò Đêm" (2026-12-11) — soát hết trước khi gửi
| Lỗi | Soát thế nào |
|---|---|
| Đồ cầm tay to quá (guốc to bằng cẳng tay) | Hàm `vat(x, y)` vẽ trong toạ độ của người, đã nhân sẵn cỡ người: **không** nhân thêm cỡ người. Guốc cầm tay = 0,16. |
| Đồ cầm tay như dán lên bàn tay | Ngón cái vẽ đè lên mép vật (`_nguoiNgonCai` trong `nguoi-kenh.js`). |
| Đi mà vẫn cầm đồ chìa ra trước | Đi / chạy có cầm đồ thì tay `xach` (xách dọc thân). |
| Bà đồng đi mà vẫn chắp hương | Bà đồng đứng thì `tay: 'huong'`; đi thì buông tay, bỏ hương. |
| Bàn tay cận như găng tay hoạt hình (từng ngón có viền riêng, nắm tay hình hộp) | Vẽ bàn tay liền khối: dựng mọi mảnh (mu, ngón, ngón cái) **một lần tô đen viền dày**, rồi **một lần tô da không viền**, cuối cùng vài nét kẽ ngón mảnh. Mẫu: `lien6()` chương 6, `namTay` chương 2. |
| Tay chỉ thẳng đơ như thanh gậy | Dáng `chi` đã sửa cho khuỷu gập nhẹ; tay với ai thì dùng `chi`, không dùng `vuon` ngang vai. |
| Người to hơn cả bến (sai tỉ lệ với cảnh) | Chân người đặt đúng mặt ván, cỡ người khớp cỡ bến / đò trong cùng khung (bến `kdBen` k 1,5 → người ≈ 1,0–1,1). |
| Gậy dựng giữa nhà không tựa vào đâu | Đồ dựng nghiêng phải có điểm tựa (mép ghế, tường, bàn). |
| Gậy rời tay / gậy thò quá mặt đất (cụ "chống gậy" mà gậy đứng riêng dưới đất, hoặc đầu gậy xuyên xuống dưới chân — anh bắt 2026-12-11) | Gậy vẽ bằng `vat`/`vatTrai` từ bàn tay xuống **đúng y mặt đất của cảnh** (đổi toạ độ cảnh → toạ độ người như `c8Loc`/`gay6`), không dùng số y cố định trong toạ độ người. Cầm đồ khác bằng tay kia thì gậy vẫn ở tay còn lại. Mọi cảnh lời có "chống gậy" phải thấy gậy trong tay. |
| Cảnh lạc vùng miền; đèn dầu to quá cỡ; dép như "hai con sên"; chậu sát vách lơ lửng (anh bắt 2026-12-12) | Theo `luat/CANH.md`: đồ lấy theo bảng đồ đúng vùng; đèn thật ~30 cm; đồ nhỏ ra hình thật; đồ sát vách chạm sàn theo phối cảnh. |
| Đèn dầu loá trắng, quầng cháy (anh bắt 2026-12-12) | `kdSang('denDau')` đã tự vẽ đèn ở `src.den` — không vẽ thêm `kdDenDau` cùng chỗ (2 đèn chồng → quầng trắng). Mỗi nguồn sáng vẽ một lần; quầng theo `luat/BANG-MAU.md`. |
| Màu: người sống và ma cùng da xám xanh; tre đêm xanh chói hơn người; áo xám / xanh than chìm vào nền đêm; hook tối đục không có điểm sáng (anh bắt 2026-12-12) | Theo `luat/BANG-MAU.md`: da người ấm, ma lạnh; cây đêm tối ngả lam; áo sáng hơn nền một bậc + viền trăng; hook có điểm sáng rõ. Soát 8 ô màu mục 7. |
| Cầm đồ 1 tay: tay dài tay ngắn, tay xa mọc ra từ ngực, đồ treo dưới bàn tay; cầm hương 1 tay bị cụt (anh bắt 2026-12-11) | `cam` nay: khuỷu buông cạnh sườn, bàn tay hạ gần ngang tay buông; nhìn nghiêng tay cầm là tay GẦN máy (`K.camI`); đồ vẽ trong lòng bàn tay. Cầm hương luôn tự chuyển sang `huong` (chắp 2 tay). Soi `soi_o.js` có `{"tay":"cam","vat":"dienThoai"}` đủ 6 góc. |
| Lời gọi "cụ" mà nhân vật tóc đen, mặt trung niên (anh bắt 2026-12-11) | Vai có tuổi trong lời ("cụ", "bà cụ") → `tuoi: 'gia'` + `tocMau: '#a7a3a0'`; soát khớp mọi cảnh có vai đó. |
| Lời kể nhắc đồ đã bỏ khỏi hình ("dưới mui", "ngọn đèn bão" sau khi đò đã trơn — anh bắt 2026-12-11) | Bỏ / đổi một món đồ trong hình thì tìm (`grep`) mọi `loi.md` + chú thích `canh.js` + `bo-canh.js` còn nhắc món đó, sửa lời và đọc lại giọng cùng lượt. |
| Ma đổi màu áo giữa các lần hiện (chương 3 "áo trắng", chương sau áo sẫm — anh bắt 2026-12-11) | Một con ma một bộ áo từ đầu tới cuối, kể cả khi hiện qua camera / điện thoại; lời kể tả áo phải khớp. |

## Đồ vật then chốt
- Guốc gỗ: dùng mẫu đã chốt `bo/mau/guoc.js`.
- Vật xuất hiện nhiều lần (vd. chiếc guốc) phải nhìn ra ngay là vật gì: vẽ góc chéo từ trên thấy rõ hình dạng (guốc: đế hình bàn chân, mũi tròn, eo thon, đế gỗ dày có gót kê, quai vải bản to vắt ngang). Tránh góc nghiêng thẳng làm vật thành hình hộp có quai xách.

## Quy trình ma lộ mặt (anh chốt 2026-12-11)
Đầu truyện ma **chưa lộ mặt**, lộ **từ từ** theo mạch truyện, tới **twist thì lộ rõ mặt** và **giữ lộ mặt tới hết**. Không bao giờ lùi bậc (đã thấy bậc 2 thì không quay về chỉ nghe tiếng; sau twist không che mặt lại).

| Bậc | Ở đâu | Ma hiện thế nào |
|---|---|---|
| 0 · chưa thấy | Hook, 30 giây đầu, phần cài đặt | Chỉ tiếng (gọi tên, tiếng guốc), dấu vết (dấu chân ướt, nước nhỏ giọt), đồ xê dịch, bóng trên nước. Hook cắt từ cao trào vẫn giữ bậc 0–1: không lộ mặt ở hook |
| 1 · một phần | Thân truyện, các lần ma tác động đầu | Một phần cơ thể: bàn tay, gấu áo, tóc xoã; dáng mờ xa trong sương; quay lưng; qua khe cửa, sau chấn song |
| 2 · cả người, mặt chưa rõ | Gần twist (sau lật 1) | Toàn thân nhưng tóc xoã che mặt hoặc mặt nhoè (`'matMo'`) chập chờn 1–3 giây; hé dần thêm một chi tiết mỗi lần (cằm, một bên mắt qua kẽ tóc) |
| 3 · lộ rõ mặt | Từ câu twist (lật 2) tới hết | Lộ rõ mặt, chính diện (`'matHoc'`), đúng câu lật. Từ đó mọi lần ma xuất hiện đều rõ mặt, tới cảnh kết |

- Mặt lộ rõ vẫn theo sàn của kênh: không máu me, không vết thương ghê, không bôi xấu người đã mất. Mặt tái, ướt, buồn hoặc lạnh là đủ.
- Ghi bậc lộ của từng cảnh có ma vào `dan-y.md` (cột "ma lộ") trước khi vẽ; soát thứ tự bậc chỉ tăng, không giảm.

## Ma
- Trước twist ma không rõ mặt: tóc xõa che kín mặt, quay lưng hoặc nhoè (bậc 0–2 ở mục "Quy trình ma lộ mặt"). Từ twist tới hết thì lộ rõ mặt (bậc 3). Không dùng mặt nạ trắng lộ mắt miệng ở bất kỳ bậc nào.
