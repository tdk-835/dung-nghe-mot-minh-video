# LUẬT VẼ — 2D kinh dị dân gian, nhân vật đầu tròn (học sẵn; cách gọi hàm ở `do-nghe/API.md`)

**Máy quay, góc, nhịp cắt, che khuất: theo `luat/MAY-QUAY.md` — luật đó đè lên mọi chỗ dưới đây.**
**Không ô nào tối dưới 25/255**: `--xem` tự đo, báo ⚠ thì phải sửa.

## 9 luật mỗi cảnh
1. **Rợn mà KHÔNG u ám + MỘT nguồn sáng thật** (đèn dầu · đèn pin · trăng · nến) — đêm nhưng nhìn rõ nền, người, mặt; chủ thể sáng nhất khung. Không để mảng đen kịt lớn (anh thấy u ám là khó chịu). Bộ dựng tự nâng vùng tối (`DN_NANG` 0,85 trong `khung.html`, nền đêm sáng hơn trong `kenh.js`); chỉ cảnh lặng ngay trước cú hù mới được tối hẳn: `CANH[i].nang = 0.2`. Mỗi chuyện **một tông** (`tong: 'reu'` đêm quê, `'lam'` đêm lạnh, `'do'` hồi tưởng xấu).
2. **Người sợ theo lời**: câu bình thường → `mat: 'binh'` (tái, lo); có điềm → `'so'`; câu đáng sợ nhất → `'kinhHai'`. Đổi tay + dáng theo câu: ôm ngực, bịt miệng, lùi lại giơ tay, co rúm, ngoái nhìn. Không ai đứng như hình dán.
3. **Ánh đèn trên người** (`bong`): đèn ở phía nào thì `bong` phía đó; đèn cầm thấp → `'duoi'` (mặt sáng từ cằm lên — rợn nhất). Có tường thì in **bóng người lên tường** (`kdBongTuong`), to hơn người.
4. **Ma GỢI trước, hiện sau**: tiếng → một PHẦN (khe cửa, bóng nước, sau chấn song, mờ trong sương, chập chờn) → hiện rõ nhiều nhất 1-3 giây đúng câu đáng sợ → biến. Không bao giờ cho ma đứng rõ giữa cảnh ở lần đầu.
5. **Dấu vết lời nói tới thì VẼ ra và cho nó chuyển động**: dấu tay hiện dần, vệt nước bò, giọt rơi, khói trôi ngang, vàng mã bay.
6. **Có ít nhất 1 cảnh cận trung mặt** ở câu sợ nhất hoặc câu kết; mắt + mồ hôi đọc được. Người vẫn ngang tầm mắt, cao 1/2-2/3 khung ở cảnh thường.
7. **Mỗi nơi 4 góc cố định** (Wide cao · Side 90° · TopDown · qua vai / khe cửa) — xem `MAY-QUAY.md`. Cận chỉ cho manh mối, ≤ ~6 lần / chương. Câu ví von không vẽ.
8. **Nhân vật cử động theo lời** (xem `do-nghe/NHAN-VAT.md` mục "Cử động"): lời nói ai đi / tới / bỏ đi → `dnDi` đi thật trong khung; lời nói giơ tay, chỉ, nhặt, giật, ôm → `dnTay` đổi tay đúng lúc chữ đó vang lên (giây trong cảnh ≈ `this._m.loiTu` + vị trí chữ); ngoảnh lại, quay sang → `dnQuay`. Mỗi cảnh có người nên có ít nhất MỘT cử động ngoài thở / chớp. Thở, chớp, nhép miệng theo thoại là tự có.
9. **Máy đứng yên là chính** (70-80 %); chuyển động nằm ở người, đèn lay, sương, nước, khói. Không lia, không zoom ra, không zoom mượt vào chi tiết. Zoom chậm 100→106 % chỉ cho đoạn tâm lý; giật 118 % + rung chỉ ở cú hù.

## Đúng lời
Mỗi cảnh hỏi: lời này ở ĐÂU · LÚC NÀO (trưa / đêm / sáng) · AI ở đó · đang làm gì → hình đúng như vậy. Lời "trưa" thì khoá `'trua'`, lời "sáng ra" thì `'suong'`.

## Chữ trên hình
Phụ đề tự vẽ ở đáy: chữ trắng đậm trên nền đen mờ, tối đa 2 dòng, câu thoại có nhãn TÊN người nói. Không thêm chữ khác ở 180 px đáy. **Không thẻ tiêu đề, không chữ tên tập trong video** — mở là vào chuyện luôn.

## Nhân vật
Kênh này dùng `nguoi()` + `vai()` theo `do-nghe/NHAN-VAT.md` (không dùng `kdNguoi`). Khai vai 1 lần trong `kenh/nhan-vat.js` rồi dùng lại → cùng một người ở mọi cảnh.

### Độ sáng (anh chốt 2026-12-10)
- **Cảnh sáng, bật tông (màu đậm, tươi); nhân vật giữ vẻ u ám** nhưng đọc rõ mặt. Không để cảnh tối, xám xịt. Bộ vẽ đã tự làm (`do-nghe/kenh.js`, mục ĐỘ SÁNG KÊNH): nền sáng hơn, `tong` sáng lên, màu bão hoà thêm (`xam` âm), đèn phụ nhẹ theo từng người (`nguoiSang` 0.3, tắt bằng `{ nguoiSang: false }`). Rợn đến từ chuyện, tiếng, ma — không từ bóng tối.

### Góc nhìn (anh chốt 2026-12-10)
- **Góc chính: chính diện (`thang`), nghiêng (`nghieng`), sau lưng (`lung`)**, thêm `flip` để quay hướng kia. Góc 3/4 (`'3q'`) **vẫn giữ trong bộ vẽ, không xoá**, nhưng chỉ dùng khi anh yêu cầu. Người đang đi thì nghiêng; đứng nói, ngồi thì chính diện.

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
| **Tay thừa / tay rời / tay bị cắt** (ma vẫy tay mà tay đứt khúc, tay như mọc thêm khi chèo) | Phóng to mọi cảnh có tay cầm vật / vẫy / đưa đồ: tay liền vai, đúng số tay, không cắt ngang. |
| **Thấy vật dưới nước** (mái chèo, sào, chân) | Mọi thứ dưới mặt nước phải bị cắt hoặc mờ hẳn. |
| **Đổi tay khi đổi hướng** | Dáng đã chốt (chèo, chắp tay) giữ đúng tay ở mọi góc — xem 6 góc cả `flip`. |
| **Vật bị che sai lớp** (sào xuyên người, tay trước/sau sai) | Vật người cầm nằm giữa thân và bàn tay; tay nào bị che theo dáng đã chốt. |

## Đồ vật then chốt
- Guốc gỗ: dùng mẫu đã chốt `bo/mau/guoc.js`.
- Vật xuất hiện nhiều lần (vd. chiếc guốc) phải nhìn ra ngay là vật gì: vẽ góc chéo từ trên thấy rõ hình dạng (guốc: đế hình bàn chân, mũi tròn, eo thon, đế gỗ dày có gót kê, quai vải bản to vắt ngang). Tránh góc nghiêng thẳng làm vật thành hình hộp có quai xách.

## Ma
- Ma không bao giờ rõ mặt: luôn tóc xõa che kín mặt hoặc quay lưng/nhòe. Không dùng mặt nạ trắng lộ mắt miệng.
