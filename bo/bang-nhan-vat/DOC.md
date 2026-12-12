# Bảng nhân vật của kênh (màu theo bảng màu kênh, anh chốt 2026-12-10)

- Vẽ lại 2026-12-12 theo bộ vẽ mới (6 sửa nhân vật + miệng theo chữ), thêm HANG_XOM_NU (Chèo đò đêm ch4) và HAI_LUC bản anh duyệt; `nhan-vat-kenh.js` có HANG_XOM_NU trước `kenh/nhan-vat.js` (đưa vào kênh sau khi Chèo đò đêm dựng xong).
- `dan-dien-vien.jpg`: cả 20 vai (18 vai gốc + THAM, HAI_LUC của truyện bến đò), da `#B2BDC2`, áo theo kiểu vai (`luat/BANG-MAU.json`, `do-nghe/NHAN-VAT.md`).
- `<MÃ>.jpg`: từng vai ở 4 góc. `tu-the-<MÃ>.jpg`: 14 dáng × 4 góc.
- `nhan-vat-kenh.js`: bản `kenh/nhan-vat.js` của kênh lúc vẽ bảng này.
- Vẽ lại sau khi đổi vai hay bộ vẽ: `node cong-cu/bang_nhan_vat.js "<thư mục kênh>"` và `node cong-cu/bang_tu_the.js "<thư mục kênh>" <MÃ>`, rồi chép đè vào đây. Bảng màu cũ không lưu.
