// VÍ DỤ bo-canh.js của một dự án: nhân vật + nơi chốn DÙNG LẠI ở mọi chương (khai 1 lần). canh.js từng chương và thumb.js gọi lại — KHÔNG khai lại các tên này.
const TOI = { toc: 'ngan', ao: 'thun', aoMau: '#5c655f' };                     // người kể — giữ nguyên mọi cảnh
const BA = { toc: 'bui', ao: 'baBa', aoMau: '#4a3e4c' };
const may = (u, fx, fy, k = 0.06) => { const z = 1 + k * u; ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };   // máy đẩy chậm
const phong = () => { vnTuong('go', -600, -500, 3120, 760, { mau: '#5a4632' }); vnSan('go', 760); };
// nơi chốn có tham số: cùng nơi, đổi góc / giờ / đèn theo chương → không phải viết lại, mà không lặp hình
function gianTho(t, o = {}) {   // gian thờ nhà có tang · o.goc: 'toan' | 'gan' · o.den: [x, y, r] · o.tat: đèn tắt (chỉ trăng)
  const den = o.den || [820, 900, 700], tat = !!o.tat;
  kdSang(tat ? 'dem' : 'denDau', () => { phong(); if (o.goc !== 'gan') kdBanTho(t, 1450, 760, 460, 0.9, { anh: 'mo' }); kdHom(o.goc === 'gan' ? 900 : 1180, 900, o.goc === 'gan' ? 1.5 : 1.1, {}); if (o.them) o.them(); },
    tat ? { trang: [1470, 300], tong: 'reu', xam: 0.5, toi: 0.3 } : { den: [den], t, tong: 'reu', xam: 0.4 });
}
