// BẢNG NHÂN VẬT CỦA KÊNH "Đừng Nghe Một Mình" — khai 1 lần, mọi tập gọi lại: dnNguoi(t, x, y, s, nv('TOI', { goc: 'thang', mat: 'so' }))
// Thêm / sửa nhân vật: sửa tệp này rồi chạy  node <skill>/bo/cong-cu/bang_nhan_vat.js <thư mục kênh>  → kenh/bang-nhan-vat/<MÃ>.png để duyệt.
// Trường: ten · gioi 'nam'|'nu' · tuoi 'tre'|'gia' · da 'tai'|'vang'|'xam'|'gia' · toc 'ngan'|'dai'|'buoc'|'bui'|'hoi'
//         tocMau · ao 'soMi'|'ngu'|'khoac'|'thun'|'tang' · aoMau · quanMau · giayMau · tayAo 'ngan' · cao (1 = chuẩn) · kinh true · khom 0..0.3
const NV = {
  TOI:  { ten: 'Tôi — người kể (nam, 27)', gioi: 'nam', da: 'tai', toc: 'ngan', ao: 'khoac', aoMau: '#3a4048', quanMau: '#262a31', ghiChu: 'shipper đêm, áo khoác tối' },
  LAN:  { ten: 'Lan — nữ chính (24)', gioi: 'nu', da: 'vang', toc: 'dai', ao: 'ngu', aoMau: '#56677a', quanMau: '#4a5a6c', ghiChu: 'đồ ngủ kẻ ô xanh xám, ở trọ một mình' },
  CHU:  { ten: 'Bà chủ trọ (60)', gioi: 'nu', tuoi: 'gia', da: 'gia', toc: 'bui', tocMau: '#6e6a68', ao: 'thun', aoMau: '#5a4a52', quanMau: '#2e2a2e', cao: 0.94 },
  BACSI:{ ten: 'Bác sĩ trực đêm (40)', gioi: 'nam', da: 'xam', toc: 'ngan', ao: 'soMi', aoMau: '#c9ccd0', quanMau: '#2f3640', kinh: true },
};
