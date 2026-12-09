# LUẬT VẼ — 2D kinh dị dân gian, nhân vật đầu tròn (học sẵn; cách gọi hàm ở `do-nghe/API.md`)

## 8 luật mỗi cảnh
1. **Tối có quy luật + MỘT nguồn sáng thật** (đèn dầu · đèn pin · trăng · nến) — 55-85 % khung gần đen, chủ thể nằm trong vũng sáng. Mỗi chuyện **một tông** (`tong: 'reu'` đêm quê, `'lam'` đêm lạnh, `'do'` hồi tưởng xấu).
2. **Người sợ theo lời**: câu bình thường → `mat: 'binh'` (tái, lo); có điềm → `'so'`; câu đáng sợ nhất → `'kinhHai'`. Đổi tay + dáng theo câu: ôm ngực, bịt miệng, lùi lại giơ tay, co rúm, ngoái nhìn. Không ai đứng như hình dán.
3. **Ánh đèn trên người** (`bong`): đèn ở phía nào thì `bong` phía đó; đèn cầm thấp → `'duoi'` (mặt sáng từ cằm lên — rợn nhất). Có tường thì in **bóng người lên tường** (`kdBongTuong`), to hơn người.
4. **Ma GỢI trước, hiện sau**: tiếng → một PHẦN (khe cửa, bóng nước, sau chấn song, mờ trong sương, chập chờn) → hiện rõ nhiều nhất 1-3 giây đúng câu đáng sợ → biến. Không bao giờ cho ma đứng rõ giữa cảnh ở lần đầu.
5. **Dấu vết lời nói tới thì VẼ ra và cho nó chuyển động**: dấu tay hiện dần, vệt nước bò, giọt rơi, khói trôi ngang, vàng mã bay.
6. **Có ít nhất 1 cảnh cận mặt** (`bust: true`, s ≈ 4-5) ở câu sợ nhất hoặc câu kết; mắt + mồ hôi đọc được.
7. **Mỗi cảnh một góc khác**: toàn · trung · cận mặt · cận vật · từ trên xuống · qua vai. Cùng nơi cũng đổi góc, không lặp nền.
8. **Luôn có chuyển động chậm**: máy đẩy 3-8 % suốt cảnh, đèn lay, sương trôi, khói. Cảnh lặng (trước cú hù) càng ít động càng tốt — chỉ đèn lay / sương.

## Đúng lời
Mỗi cảnh hỏi: lời này ở ĐÂU · LÚC NÀO (trưa / đêm / sáng) · AI ở đó · đang làm gì → hình đúng như vậy. Lời "trưa" thì khoá `'trua'`, lời "sáng ra" thì `'suong'`.

## Chữ trên hình
Phụ đề tự vẽ ở đáy. Không thêm chữ khác ở 180 px đáy. Nhãn tên / giờ (nếu cần) đặt góc trên trái, nhỏ.

## Nhân vật
Dùng đúng nhân vật đầu tròn kinh dị của bộ vẽ (`kdNguoi`). Khai mỗi người 1 lần ở đầu `canh.js` (tóc, áo, màu áo) rồi dùng lại → cùng một người ở mọi cảnh. Ma tóc dài dùng `kdMa({ kieu: 'nu' })`.
