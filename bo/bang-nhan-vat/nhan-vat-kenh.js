// DÀN DIỄN VIÊN CỦA KÊNH "Đừng Nghe Một Mình" — 18 vai gốc nằm trong bộ vẽ (DAN_GOC), đã theo bảng màu kênh (<skill>/bo/luat/BANG-MAU.json).
// Ở đây chỉ THÊM vai mới hoặc ĐÈ vai cũ, và chỉ dùng màu có trong bảng màu. Rồi chạy:
//   node <skill>/bo/cong-cu/bang_nhan_vat.js "<thư mục kênh>"   → vẽ lại bảng để duyệt
// Truyện mới chỉ đổi TÊN trong lời; hình gọi theo mã vai: nguoi(t, x, y, s, vai('THANH_NIEN_NU', { mat: 'so' }))
// Bản trước khi đổi màu: kenh/bang-nhan-vat/nhan-vat-truoc-bang-mau.js
const DAN = {
  THAM:    { mt: { khuon: 'traiXoan', rong: -0.5, matTo: 1.08, matKieu: 'tron', muiKieu: 'nut', miengKieu: 'day', mieng: -0.5, moi: 0.8, mayCao: 0.3 }, ten: 'cô gái quê (áo bà ba trắng)', gioi: 'nu', tuoi: 'tre', toc: 'dai', ao: 'baBa', aoMau: '#DEDCD4', quanMau: '#141B20', tocMau: '#1E2128', net: 7 },   // truyện bến đò: cô Thắm hồi còn sống (lúc là ma: bo-canh.js đổi sang thân #3B2427)
  HAI_LUC: { mt: { khuon: 'vuong', rong: 1, matTo: 0.88, matKieu: 'cup', matHip: 0.5, mui: 1.4, muiTo: 1.4, nep: 1, goMa: 1, mieng: 0.5 }, ten: 'ông chủ vựa già', gioi: 'nam', tuoi: 'gia', toc: 'hoi', ao: 'somi', aoMau: '#5E6366', quanMau: '#141B20', tocMau: '#798286', rau: 'lun', net: 5 },  // truyện bến đò: ông Hai Lực bây giờ (người có uy)
  BAN_NHAN: { mt: { khuon: 'dai', rong: -0.4, may: 0.6, mayXech: 0.5, mui: 0.6, mieng: 0.2 }, ten: 'bạn Nhân ~27', gioi: 'nam', tuoi: 'tre', toc: 'nam', ao: 'thun', tocMau: '#514034', aoMau: '#303D58', quanMau: '#141B20', net: 3 },   // truyện bến đò: bạn Nhân ở quán — KHÁC Nhân (tóc đen ngắn, áo khoác xám)
  NGUOI_LANG: { mt: { khuon: 'vuong', rong: 0.8, matTo: 0.9, matKieu: 'hip', may: 0.8, goMa: 1, mui: 0.8, muiTo: 1.3, mieng: 0.6 }, ten: 'người làng', gioi: 'nam', tuoi: 'trung', toc: 'ngan', ao: 'somi', tocMau: '#090D11', aoMau: '#2B3F44', quanMau: '#3A3324', rau: 'lun', net: 7 },   // quần chúng / người chạy báo tin, dùng được trong nhà
  TRUONG_THON: { mt: { khuon: 'dai', rong: 0.6, matTo: 0.9, matKieu: 'cup', may: 1, mayCao: -0.5, mui: 1, nep: 0.6, ruoi: [8, 6], mieng: 0.4 }, ten: 'trưởng thôn ~55', gioi: 'nam', tuoi: 'trung', toc: 'ngan', ao: 'somi', tocMau: '#2E3338', aoMau: '#828C95', quanMau: '#141B20', net: 5 },
};
