// VÍ DỤ thumb.js của dự án — 2 bản (A: mặt người sợ · B: ma / vật lạ). Chữ chu: [...] tự đặt trái trên. Dùng nhân vật khai trong bo-canh.js.
window.THUMB = [
  { chu: ['ĐÈN', 'ĐỪNG TẮT'], ve() {   // A: mặt kinh hãi sát phải + bàn thờ mờ sau, chừa trái trên cho chữ
    kdSang('denDau', () => { vnTuong('go', -600, -500, 3120, 900, { mau: '#4e3c2c' }); kdBanTho(1, 700, 900, 520, 1.0, { anh: 'mo' }); }, { den: [[560, 900, 700]], t: 1, tong: 'reu', xam: 0.4 });
    kdNguoi(1, 1480, 560 + 230 * 5, 5, Object.assign({}, TOI, { bust: true, mat: 'kinhHai', nhin: [-1, 0.2], flip: true, bong: 'duoi' })); kdToi(0.7);
  } },
  { chu: ['ĐÈN', 'ĐỪNG TẮT'], ve() {   // B: khe cửa tối + 1 mắt ma, đèn dầu tắt bốc khói ở tiền cảnh
    kdSang('dem', () => { vnTuong('go', -600, -500, 3120, 900, { mau: '#3e3428' }); vnCua(1150, 120, 420, 800, { mau: '#2a2018' }); }, { trang: [1360, 300], tong: 'reu', xam: 0.5 });
    kdGoi(1, 'loMep', () => kdMa(1, 1240, 900, 1.3, { kieu: 'nu', mat: 'khe' }), { khung: [1150, 120, 210, 800], a: 0.9 }); kdToi(0.7);
  } },
];
