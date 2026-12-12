# NHÁP 8 ĐỘNG TÁC MỚI — ĐÃ DUYỆT 2026-12-12, CHỜ GỘP (2026-12-12)

**Chưa dùng được trong chương.** Code ở `do-nghe/_nhap-dong-tac.js`. Tệp này chưa nạp trong `khung.html`, chưa chép vào bộ chung, và chưa thêm vào bảng ở `DONG-TAC.md`.
Anh duyệt xong thì gộp theo mục "Gộp" ở cuối. Sau đó mới thêm dòng vào bảng tra `DONG-TAC.md`, `NHAN-VAT.md`, rồi git.

Mọi hàm đều theo kiểu `dnVai` / `dnLay`: trả về các khoá để `Object.assign(o, …)`. Chuyển động dùng đường êm bậc 5, có pha vào và pha ra. Không đổi dáng nào đã chốt.

| Lời kể / hành động | Gọi | Góc dùng được | Không dùng |
|---|---|---|---|
| chống nạnh | `Object.assign(o, dnTay(t, t0, 'buong', 'chongNanh'))` (đứng) | thẳng, 3/4, sau lưng | nghiêng: đọc yếu, khuỷu chĩa vào máy |
| gật đầu, gật gù | `Object.assign(o, dnGat(t, t0, { lan: 2 }))` | mọi góc, đứng / ngồi | — |
| lắc đầu | `Object.assign(o, dnLac(t, t0, { lan: 3 }))` — biên độ 0,24, không quá 0,3, nếu không mặt trượt khỏi đầu (anh bắt) | thẳng, 3/4 (± lật) | nghiêng, sau lưng: bộ vẽ không quay đầu riêng |
| ho, ho sù sụ | `Object.assign(o, dnHo(t, t0, { lan: 4 }))`: tay PHẢI bịt miệng (dáng `cheMieng` đã chốt), người gập theo cơn. Cụ già thêm `gia: true`. Người nằm thêm `nam: true` (không có tay, chỉ đầu giật) | đứng / ngồi: 3/4 (± lật), nghiêng | — |
| bóp chân người nằm | `Object.assign(o, { dang: 'ngoiGhe' }, dnBop(t, t0, { het }))`; ghế ở chân giường (`xGiuong + 250*k + 72`) | chỉ nghiêng (± lật) | 3/4: tay khuất; người thấp (BA_GIA): tay không tới mép giường |
| lau sàn, lau nhà, lau vũng nước | `Object.assign(o, { vatTrai: VAT_NHAP.gie }, dnLau(t, t0, { het }))`: đứng → quỳ hạ từng gối → ngồi lên gót → cúi người, tay phải chà giẻ trên sàn, tay trái đặt đùi; `het` = giây đứng dậy | chỉ nghiêng (± lật), mọi vai kể cả BA_GIA | 3/4: đầu nghiêng lệch, mặt nhìn máy (bản ngồi xổm cũ anh đã bỏ) |
| đút cháo, bón cháo | người đút: `Object.assign(o, { dang: 'ngoiGhe', vat: VAT_NHAP.batChao, vatTrai: VAT_NHAP.thia }, dnDut(t, t0, { lan: 2 }))`, ngồi ghế ở đầu giường. Người nằm: `Object.assign(oNam, dnDutNhan(t, t0, { lan: 2 }))` để hé miệng | chỉ nghiêng | 3/4: thìa đưa về phía máy, không tới miệng |
| đóng cửa | `veDongCua(t, t0, x, SAN, s, o, { tay: 'phai' \| 'trai' })`: vẽ luôn khung tối, cánh cửa và người. Cửa tự đặt theo bàn tay. | nghiêng (± lật), mọi vai kể cả BA_GIA | 3/4: cánh bị thân che |

## Ví dụ
```js
// Ch4 c19 — chị đút cháo cho ông nằm
nguoi(t, xG, SAN - 81*k, k, Object.assign({ dang: 'nam', goc: '3q' }, dnDutNhan(t, 1.0)));
gheGo(xG - 250*k - 62, SAN, k, 'nghieng'); nguoi(t, xG - 250*k - 62, SAN, k, vai('TRUNG_NIEN_NU',
  Object.assign({ goc: 'nghieng', dang: 'ngoiGhe', vat: VAT_NHAP.batChao, vatTrai: VAT_NHAP.thia }, dnDut(t, 1.0))));
// Ch6 c30 — đóng cửa
veDongCua(t, 0.5, 300, SAN, 0.95, vai('THANH_NIEN_NAM', { goc: 'nghieng' }), { tay: 'phai' });
```

## Nhịp (giây)
- Gật: 0,7 s một lần. Lắc: 0,55 s một lần, vào và ra 0,18 s. Ho: vào 0,45 s, mỗi cơn 0,42 s.
- Bóp: vào 0,6 s, mỗi nhịp 0,9 s. Lau: quỳ xuống 1,6 s, ngồi lên gót 0,6 s, mỗi đường giẻ 1,1 s.
- Đút: múc 0,5 s, đưa 0,8 s, giữ 0,5 s, rút 0,7 s.
- Đóng cửa: vươn 0,55 s, đẩy 0,5 s, cánh tự khép 0,35 s, nảy 0,15 s, tay về 0,6 s.

## Chỗ còn nghi (báo anh)
- Lỗi có sẵn của bộ chung, không do động tác mới: ONG_GIA ở `dang: 'nam'` bị ngực và đầu nhô khỏi gối, trông như lơ lửng (độ khom già 0,1 vẫn tính khi nằm). `dnHo({nam:true})` đã đặt khom 0 nên đỡ, nhưng đầu vẫn hơi nổi. `namNgua` của ông già còn tệ hơn.
- Bóp chân chỉ dùng được ở góc nghiêng; người thấp không với tới.
- Chống nạnh ở góc nghiêng đọc yếu.

## Gộp (chỉ làm khi anh duyệt VÀ không còn `xuat.js` nào chạy)
1. Chép bản cũ của `nguoi-kenh.js` và `kenh.js` ra trước.
2. `nguoi-kenh.js`, dòng chọn hướng khuỷu `vP = cuc ? [sx * 0.6, 1, -0.5] : `: chèn ngay sau dòng này đúng một móc
   `(typeof NV2_TAY_KHUYU !== 'undefined' && NV2_TAY_KHUYU[kc]) ? NV2_TAY_KHUYU[kc](i, sx) :`
   Thiếu móc này thì chống nạnh mất khuỷu bè, tay khuất sau hông.
3. Chép các dáng tay mới vào `NV2_TAY`. Thêm `lauA`, `lauB` vào `NV2_TAY_NEO`. Chép các hàm `dn…`, `veDongCua`, `dnViTriTay`, `veCanhCua`, `VAT_NHAP` (đổi thành `VAT.batChao`, `VAT.thia`, `VAT.gie`) vào `kenh.js`.
4. Chạy `node --check`, rồi `cong-cu/soi_o.js` đủ 4 góc, rồi soi lại tờ thử.
