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

### Dáng (anh chốt 2026-12-10)
- **Ngồi = chỉ `ngoiGhe`, luôn có ghế gỗ** (`gheGo` trước người + `gheGo(..., 'truoc')` sau người, xem `do-nghe/NHAN-VAT.md`). **Không dùng `ngoiBet`** (ngồi bệt duỗi chân). Ngồi cạnh giường thì đặt ghế trên sàn trước giường, chân chạm sàn, không đặt ghế lên mặt giường. Không để người ngồi giữa không khí.
- Ngoại lệ: người ngồi bệt dưới đất / trên ván trong cảnh ướt lạnh, sợ hãi, kiệt sức (vd. ông Lực vừa lội sông lên) dùng **`ngoiXom` (ngồi bó gối)**, không đặt ghế giữa bến hoang.
- Các dáng khác (đứng, đi, chạy, vái, quỳ, lạy, nằm) dùng bình thường.

## Đồ vật then chốt
- Guốc gỗ: dùng mẫu đã chốt `bo/mau/guoc.js`.
- Vật xuất hiện nhiều lần (vd. chiếc guốc) phải nhìn ra ngay là vật gì: vẽ góc chéo từ trên thấy rõ hình dạng (guốc: đế hình bàn chân, mũi tròn, eo thon, đế gỗ dày có gót kê, quai vải bản to vắt ngang). Tránh góc nghiêng thẳng làm vật thành hình hộp có quai xách.

## Ma
- Ma không bao giờ rõ mặt: luôn tóc xõa che kín mặt hoặc quay lưng/nhòe. Không dùng mặt nạ trắng lộ mắt miệng.
