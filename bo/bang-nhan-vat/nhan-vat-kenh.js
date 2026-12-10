// DÀN DIỄN VIÊN CỦA KÊNH "Đừng Nghe Một Mình" — 18 vai gốc nằm trong bộ vẽ (DAN_GOC), đã theo bảng màu kênh (<skill>/bo/luat/BANG-MAU.json).
// Ở đây chỉ THÊM vai mới hoặc ĐÈ vai cũ, và chỉ dùng màu có trong bảng màu. Rồi chạy:
//   node <skill>/bo/cong-cu/bang_nhan_vat.js "<thư mục kênh>"   → vẽ lại bảng để duyệt
// Truyện mới chỉ đổi TÊN trong lời; hình gọi theo mã vai: nguoi(t, x, y, s, vai('THANH_NIEN_NU', { mat: 'so' }))
// Bản trước khi đổi màu: kenh/bang-nhan-vat/nhan-vat-truoc-bang-mau.js
const DAN = {
  THAM:    { ten: 'cô gái quê (áo bà ba trắng)', gioi: 'nu', tuoi: 'tre', toc: 'dai', ao: 'baBa', aoMau: '#DEDCD4', quanMau: '#141B20', tocMau: '#1E2128', net: 7 },   // truyện bến đò: cô Thắm hồi còn sống (lúc là ma: bo-canh.js đổi sang thân #3B2427)
  HAI_LUC: { ten: 'ông chủ vựa già', gioi: 'nam', tuoi: 'gia', toc: 'hoi', ao: 'somi', aoMau: '#5E6366', quanMau: '#141B20', tocMau: '#798286', rau: 'lun', net: 5 },  // truyện bến đò: ông Hai Lực bây giờ (người có uy)
};
