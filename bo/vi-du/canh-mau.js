// VÍ DỤ canh.js của MỘT chương (6 câu) — dùng TOI, BA, may, phong, gianTho khai trong bo-canh-mau.js (chuyện mẫu, không dùng lại — chuyện của bạn phải mới):
//  1 Đêm thứ hai canh linh cữu ông nội, cả nhà ngủ hết, chỉ còn tôi với ngọn đèn dầu.
//  2 [thoại: bà] Đèn mà tắt thì đừng thắp lại, nghe con.
//  3 Gần ba giờ sáng, khói nhang bỗng nằm ngang, trôi về phía cửa buồng.
//  4 [lặng 3] Ngọn đèn tắt phụt.
//  5 Trong bóng tối, có ai gõ lên nắp hòm, ba tiếng, cách đều.
//  6 Sáng ra, trên nắp hòm còn in một bàn tay ướt, nhỏ như tay đứa trẻ.
window.CANH = [
  { ve(t, u) {   // 1 · toàn cảnh: linh cữu + bàn thờ, tôi ngồi bệt cạnh đèn dầu, bóng tôi in to trên tường
    ctx.save(); may(u, 900, 620);
    const o = Object.assign({}, TOI, { dang: 'ngoi', nhin: [1, -0.2], bong: 'phai' });
    kdSang('denDau', () => { phong(); kdBanTho(t, 1450, 760, 460, 0.9, { anh: 'mo' }); kdHom(1180, 900, 1.1, {});
      kdBongTuong(t, (tt) => kdNguoi(tt, 560, 930, 1.9, o), { x: 560, y: 930, k: 1.3, dx: -160, a: 0.6 }); kdNguoi(t, 560, 930, 1.9, o); }, { den: [[820, 900, 700]], t, tong: 'reu', xam: 0.4 });
    ctx.restore(); kdToi(0.75);
  } },
  { ve(t, u) {   // 2 · lời dặn của bà: trung cảnh, đèn dưới cằm, miệng mở theo câu
    const m = this._m, noi = t > m.loiTu ? 0.3 + 0.5 * Math.abs(Math.sin(t * 9)) : 0;
    ctx.save(); may(u, 960, 420, 0.05);
    kdSang('denDau', () => { vnTuong('go', -600, -500, 3120, 1200, { mau: '#4e3c2c' }); kdNguoi(t, 960, 1260, 3.2, Object.assign({}, BA, { mat: 'binh', nhin: [0.3, 0], bong: 'duoi', noi })); },
      { den: [[1060, 1000, 650]], t, tong: 'reu', xam: 0.4 });
    ctx.restore(); kdToi(0.8);
  } },
  { ve(t, u) {   // 3 · điềm lạ: cận bát nhang, khói nằm ngang trôi về cửa (vật chứng chuyển động)
    ctx.save(); may(u, 900, 560, 0.08);
    kdSang('denDau', () => { vnTuong('go', -600, -500, 3120, 820, { mau: '#4e3c2c' }); vBx(-600, 820, 3120, 400, '#3a2a1c', 0); kdNhang(t, 900, 800, 2.2, { gio: 1 }); vnCua(1500, 120, 300, 700, { mau: '#3a2a1c' }); },
      { den: [[760, 760, 600]], t, tong: 'reu', xam: 0.4 });
    ctx.restore(); kdToi(0.8);
  } },
  { ve(t, u) {   // 4 · đèn tắt (cú lặng 3 s nằm TRONG cảnh này): còn trăng qua khe cửa, rồi trong khe là 1 mắt nhìn ra
    const m = this._m, tat = t > m.loiTu + 0.25, hien = Math.max(0, Math.min(1, (t - 0.8) / 1.2));
    kdSang(tat ? 'dem' : 'denDau', () => { phong(); vnCua(1300, 140, 340, 620, { mau: '#2a2018' }); kdHom(800, 900, 1.1, {}); },
      tat ? { trang: [1470, 300], tong: 'reu', xam: 0.5, toi: 0.3 } : { den: [[620, 880, 600]], t, tong: 'reu', xam: 0.4 });
    if (!tat) kdGoi(t, 'loMep', () => kdMa(t, 1370, 770, 1.05, { kieu: 'nu', mat: 'khe', a: hien }), { khung: [1300, 140, 150, 620], a: 0.85 });   // ma đứng NGAY sau mép cửa: x ma nằm trong khung lộ
    kdToi(0.85);
  } },
  { ve(t, u) {   // 5 · tối hẳn, chỉ nghe: nắp hòm nhìn từ trên, 3 lần dấu tay hiện theo nhịp gõ
    const go = Math.min(3, Math.floor(t / 0.9));
    kdSang('denPin', () => { vBx(-600, -500, 3120, 2080, '#121216', 0); kdHomTren(960, 560, 1.2, { ve: () => { if (go > 0) kdDauTay(30, -100, 1.6, { goc: 0.15, hien: Math.min(1, go / 3), t }); } }); },
      { pin: [600, 1200, -1.05, 900, 520], tong: 'lam', xam: 0.5 });
    kdToi(0.85);
  } },
  { ve(t, u) {   // 6 · cận mặt tôi buổi sáng xám, nhìn xuống nắp hòm — kết ở vật chứng
    ctx.save(); may(u, 1000, 450, 0.05);
    kdSang('suong', () => { vnTuong('go', -600, -500, 3120, 1200, { mau: '#6a5a4a' }); }, { xam: 0.5 });
    kdNguoi(t, 1060, 500 + 230 * 4.8, 4.8, Object.assign({}, TOI, { bust: true, mat: 'kinhHai', nhin: [-0.4, 0.8], bong: 'trai' }));
    ctx.restore(); kdToi(0.7);
  } },
];
