# BỘ VẼ — cách gọi (đọc tờ này, KHÔNG đọc mã các tệp .js trong thư mục này)

Khung 1920 × 1080. Biến vẽ chung là `ctx`. Mỗi cảnh tự vẽ đủ nền → người → ma → không khí. Ví dụ đủ một chuyện: `vi-du/canh-mau.js`.

## Tệp của một dự án `ket-qua/<tên>/`
| Tệp | Là gì |
|---|---|
| `bo-canh.js` | **Bộ cảnh dùng chung**: nhân vật (khai 1 lần) + nơi chốn có tham số (góc, đèn, giờ, `them()` vẽ thêm). Nạp TRƯỚC mọi tệp cảnh. Mẫu: `vi-du/bo-canh-mau.js` |
| `chuong-0N/canh.js` | Cảnh của chương N: `window.CANH = [ { ve(t, u) { … } }, … ]` — số cảnh = số câu trong `chuong-0N/loi.md`. Gọi lại tên trong `bo-canh.js`, **không khai lại** (trùng tên `const` là lỗi). Mẫu: `vi-du/canh-mau.js` |
| `thumb.js` | `window.THUMB = [ { ve() { … }, chu: ['DÒNG 1', 'DÒNG 2'] }, { … } ]` — 2 bản; chữ tự đặt trái trên → chừa trống góc đó. Mẫu: `vi-du/thumb-mau.js` |

Trong `ve(t, u)`: `t` = giây từ đầu cảnh · `u` = 0..1 tiến độ cảnh · `this._m.loiTu` = giây câu bắt đầu đọc · `this._m.dai` = độ dài cảnh · `this._m.lang` = giây im trước câu (cảnh đã hiện trong lúc im — đặt cái đáng sợ nhất vào đây).
Phụ đề tự vẽ ở đáy → giữ ~180 px đáy không có chữ khác. Khung 1920 × 1080.

**Dùng lại cảnh (chuyện dài):** mỗi nơi viết 1 hàm trong `bo-canh.js`, chương sau gọi lại với góc / đèn / giờ khác (`gianTho(t, { goc: 'gan', tat: true })`). Cùng nơi phải đổi góc — không lặp đúng một hình.

## Ánh sáng — LUÔN có, mỗi cảnh 1 nguồn
`kdSang(khoa, () => { …vẽ nền, đồ, người… }, src)` — vẽ mọi thứ bên trong vào lớp riêng, nhuộm tối rồi cộng vùng sáng của nguồn.
- `khoa`: `'denDau'` (phòng tối 1 đèn dầu, src.den) · `'denPin'` (tối + 1 nón đèn pin, src.pin) · `'dem'` (trăng lạnh, src.trang, có thể thêm src.den) · `'denXe'` (đèn pha) · `'trua'` (nắng gắt nhợt) · `'suong'` · `'nau'` (hồi tưởng)
- `src`: `{ den: [[x, y, r]], pin: [x, y, gócRad, dài, rộng], trang: [x, y], t, tong: 'reu'|'oliu'|'do'|'xam'|'lam', xam: 0.4, toi: 0..1 }`
- Đèn dầu thật tự vẽ ở chỗ `den` (khoá denDau / dem). Ma, chữ, khói sáng vẽ SAU `kdSang`.
- Kết cảnh: `kdSuong(t, y, 0.25)` (ngoài trời / sương) rồi `kdToi(0.75)` (viền tối).
- **Màu kênh (tông `am`, anh chốt 2026-12-10)**: cảnh gắn `{ tong: 'am', nang: 0, ve(t,u){ … } }` và gọi ở CUỐI `ve()`, sau mọi lớp vẽ:
  `mauAm([[x, y, bánKính, độĐậm], …], { tam: [x, y], tram: 0.34, vien: 0.62 })` — bóng ngả xám than/rêu, viền tối, mỗi nguồn sáng (đèn bão, đèn dầu, cửa sổ) một vũng vàng cam mềm (độ đậm 0,18–0,42, bán kính 160–760). Lớp `toMau` cũ không chạm cảnh tông `am`. Không thêm `kdToi` (mauAm đã phủ viền).

## Người — nhân vật đầu tròn kinh dị
> **Kênh "Đừng Nghe Một Mình" KHÔNG dùng `kdNguoi`** — dùng `nguoi()` + `vai()`: đọc `do-nghe/NHAN-VAT.md`. Mục này chỉ giữ cho gói cũ.

`kdNguoi(t, x, y, s, o)` — chân tại (x, y). `s`: 1.0 xa · 1.5–2.3 vừa · 3.4–5 cận (người to, chân ra ngoài khung).
- `o.mat`: `'binh'` (tái, lo) · `'so'` (mắt tròn trắng) · `'kinhHai'` (mắt trợn, đồng tử chấm) · `'buon'`
- `o.tay`: `'buong'` · `'om'` (ôm ngực) · `'cheMieng'` (1 tay bịt miệng) · `'cheMieng2'` (2 tay) · `'chi'` (chỉ) · `'cam'` (cầm vật) · `'lui'` (giơ tay chắn) · `'cheMat'` (ôm mặt)
- `o.dang`: `'dung'` · `'di'` (+ `phase`, cho chân bước: `phase: t * 7`) · `'ngoiXom'` (co rúm) · `'ngoi'` (ngồi bệt)
- `o.view`: `'3q'` · `'front'` · `'back'` (quay lưng) · `o.flip` (quay sang trái) · `o.nhin: [x, y]` (−1..1, hướng mắt)
- `o.toc`: `'ngan'` · `'dai'` (nữ tóc dài) · `'bui'` (bà búi tóc) · `'hoi'` (ông hói) · `o.ao`: `'thun'` · `'baBa'` (áo bà ba trơn) · `'tang'` (áo tang trắng) · `o.aoMau` · `o.khanTang: true`
- `o.bong`: hướng ánh sáng trên người — `'trai'` / `'phai'` (đèn bên đó) · `'duoi'` (đèn cầm thấp dưới cằm — rợn nhất) · `'tren'` (trăng / đèn trần)
- `o.noi`: 0..1 miệng mở (nói) · `o.bust: true` = chỉ đầu + vai (cận mặt) · `o.vat: (x, y) => kdDenPinVat(x, y, 0, 0.42)` vật ở tay khi `tay: 'cam'`
- Cận mặt: `kdNguoi(t, 1000, 520 + 230 * 5, 5, { …, bust: true, mat: 'kinhHai', bong: 'duoi' })` (đầu tâm ≈ y − 230·s).
- Bóng người in tường (vẽ TRƯỚC người, trong kdSang): `kdBongTuong(t, (tt) => kdNguoi(tt, x, y, s, o), { x, y, k: 1.25, dx: -140, a: 0.6 })`
- Một đèn hắt lên người (tuỳ chọn, rợn hơn): `kdDenNguoi(() => kdNguoi(t, x, y, s, o), [xĐèn, yĐèn], [x, y - 150 * s], { rong: 60 })`

## Ma — GỢI trước, hiện sau, không bao giờ rõ ngay lần đầu
`kdMa(t, x, y, s, o)` — vẽ SAU kdSang. `o.kieu`:
- `'nu'` — ma méo: cổ dài, đầu gãy, tay quá gối, tóc che mặt (`mat: 'khe'` = 1 mắt lộ qua khe tóc)
- `'aoMua'` (người trùm áo mưa, mặt chìm trong mũ) · `'bong'` (bóng đen, `mat: 'sang'` 2 mắt sáng) · `'gia'` (bà già tóc rối)
- `'matMo'` (cận mặt ma nhoè, cú hù 0,7–3 s) · `'matHoc'` (mặt ma lộ rõ — dùng từ câu twist tới hết, không dùng trước twist; xem "Quy trình ma lộ mặt" trong `luat/HINH.md`)
- `o.a` (độ hiện 0..1) · `o.troi` (lơ lửng px) · `o.chop: true` (chập chờn) · `o.cui` (cúi 0..1) · `o.nhin`
`kdGoi(t, kieu, () => kdMa(…), o)` — cách gợi: `'mo'` (nhoè, o.mo, o.a) · `'loMep'` (chỉ lộ trong o.khung [x, y, w, h] — sau khung cửa) · `'sauSong'` (sau chấn song) · `'phanChieu'` (in dưới nước, o.yGuong) · `'chop'` (thấy o.thay giây mỗi o.chu giây)
`kdTayMa(t, x, y, s, gócRad, { ra: 0..1 })` — bàn tay ma thò dần ra · `kdKhungTrong(t, 'guong'|'kinh'|'dienThoai'|'tv'|'loNhin', x, y, w, h, () => …)` — ma chỉ thấy qua khung trong khung.

## Dấu vết — lời nói có thì VẼ ra, cho chuyển động
`kdDauTay(x, y, s, { goc, hien: 0..1, t })` (dấu bàn tay ướt) · `kdVetNuoc([x1, y1, x2, y2, …], rộng, { k: 0..1, t })` (vệt nước bò) · `kdGiot(t, x, y, { roi, chu })` · `kdVangMa(t, x, y, { n })` · `kdNhang(t, x, y, k, { gio })` (khói nhang; `gio: 1` khói trôi ngang = điềm)

## Nơi chốn (ghép theo chuyện, không dựng sẵn)
- Trời / xa: `vnTroi('dem', yChânTrời)` · `kdTrangTron(x, y, r)` · `vnXa('cay'|'nui'|'pho', y, { lop: 2, dem: true })`
- Tường / sàn: `vnTuong('go'|'gach'|'xiMang'|'van'|'son', x0, y0, x1, y1, { mau })` · `vnSan('go'|'gach'|'beTong'|'datDo'|'co', yTop)` · `vnCua(x, y, w, h)` · `vnCuaSo(x, y, w, h, { ngoai: 'dem' })`
- Đồ tang / thờ: `kdBanTho(t, x, y, w, k, { anh: 'mo' })` (kính trọng — không bôi xấu) · `kdDiAnh` · `kdVongHoa(x, y, k, { chu })` · `kdHom(x, y, s, { nap })` · `kdHomTren(x, y, s, { ve: (cx, cy) => kdDauTay(…) })` · `kdMo(x, y, k, { kieu: 'dat'|'xay' })` · `kdXeTang(x, y, s)`
- Quê / sông: `kdSong(t, yTop, { dem: true, trang: x })` · `kdDo(t, x, y, k, { den: true, mui: true })` · `kdBen(x, y, w, k, { sap })` · `kdLucBinh` · `kdTre(x, y, k)` · `kdCayDa(x, y, k)` · `kdCaoSu(yChan)` · `kdCau(x, y, w, k, { ten })`
- Nguồn sáng vật: `kdDenDau(x, y, k, t)` · `kdDenPinVat(x, y, góc, k)` · `vnLua(x, y, k, t)` (nến / lửa)
- Hiệu ứng (tối đa 1 lần / video, đúng cú hù): `kdRung(t, t0)` · `kdChop(t, t0)` · `kdNhuom('#8a0a0a', 0.25)`
- Bóng dưới chân: `vnBong(x, y, 46 * s, 9 * s, 0.4)`

## Máy quay chậm (mọi cảnh nên có)
```js
ve(t, u) { ctx.save(); const z = 1 + 0.06 * u, fx = 1000, fy = 500; ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  kdSang(…); kdMa(…); ctx.restore(); kdToi(0.75); }
```
