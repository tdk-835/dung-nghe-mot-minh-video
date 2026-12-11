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

## Máy quay — `do-nghe/may-quay.js` (luật: `luat/MAY-QUAY.md`)
Thay hẳn mục "Máy quay chậm (mọi cảnh nên có)" cũ: máy đứng yên là chính, zoom chậm ≤ 20 % số cảnh.
Gọi sau `ctx.save()` ở đầu `ve()`, vẽ cảnh, rồi `ctx.restore()` trước `kdToi` / `mauAm`. Đèn khai trong `kdSang(…, { den })` tự quy đổi đúng chỗ cho khâu màu khi khung bị cắt / phóng.
| Hàm | Làm gì |
|---|---|
| `mayKhung(cx, cy, co, { vao })` | Cắt cỡ cảnh từ cùng cảnh đã vẽ. `co`: `'toan'` · `'trung'` (×1,5) · `'can'` (×2,1) · `'dacTa'` (×3) · số. `(cx, cy)` = điểm cần nhìn (giữa mặt, đồ vật) trong toạ độ cảnh; `vao` = chỗ điểm đó nằm trên màn hình (mặc định `[960, 460]`; 1/3: `[700, 430]` / `[1220, 430]`). Tự chặn lộ mép cảnh. |
| `mayShot(t, [0, 2.1, 4])` | Số shot đang chạy (0, 1, 2…) theo giây trong cảnh → tách một câu dài thành nhiều shot. |
| `mayThoai(t, { A: [x, y], B: [x, y], luot: [[0, 'hai'], [2, 'A'], [4, 'B']], co: 'trung' })` | Thoại cắt qua lại: A, B = giữa mặt hai người; người nói đặt ở 1/3 phía mình. Trả về `'hai'` / `'A'` / `'B'`. |
| `mayQuaVai(t, maVai, 'trai' \| 'phai', { s: 4.6, x, toi: 0.5, vai: {…} })` | Người quay lưng to, tối, mờ ở tiền cảnh. Vẽ SAU `ctx.restore()`. Không dùng cho người đang chèo. |
| `mayNghi(t, dai, cx, cy, { co: 'can', max: 1.06 })` | Cận + đẩy rất chậm — đoạn tâm lý. |
| `mayDoa(t, { cx, cy, tg, cat: [t2, t3], buoc: ['toan', 'trung', 'can'] })` | Cắt dần vào 2–3 shot đứng im, giật đúng `tg`. Trả về số shot để cảnh quyết vẽ gì ở shot nào. |
| `mayCheTien('trai' \| 'phai', { kieu: 'cot' \| 'la' \| 'khe', rong: 260 })` | Vật che tối mờ ở mép khung (rình). Vẽ ở toạ độ màn hình, sau cảnh, trước `kdToi`. |
| `mayZoom(t, t0, dai, max, fx, fy)` · `mayGiat(t, tg, fx, fy, k = 1.18, rung = 0.4)` | Slow_Zoom_In · Jump_Punch_Shake (trước đây nằm trong `bo-canh.js` từng dự án, nay có sẵn). |
| `mayDiem(x, y)` | Điểm cảnh → toạ độ màn hình (để khai `window.DN_LOI_DEN` khi cảnh bị cắt khung). |
| `mayChuyen(canh, 'cat' \| 'hoa' \| 'hoaCham' \| 'den')` · hoặc `CANH[i].chuyen = …` | Kiểu chuyển vào cảnh đó (mặc định `'hoa'` 0,5 s; hù / thoại tự cắt thẳng; đầu chương mờ từ đen 0,6 s). Luật: `luat/MAY-QUAY.md` mục "Chuyển cảnh". |
- Máy thấp / máy cao cho người: `vai(…, { may: 'duoi' })` (ma, kẻ đe doạ — nhìn lên) · `{ may: 'tren' }` (người bất lực — nhìn xuống).
- Ví dụ shot dọa: `const sh = mayShot(t, [0, 1.8, 3.4]); ctx.save(); if (sh === 1) mayKhung(xMat, yMat, 'can', { vao: [1150, 420] }); if (sh === 2) mayKhung(xChan, yChan, 'dacTa'); …vẽ…; ctx.restore(); if (sh === 0) mayCheTien('trai'); kdToi(0.5);`
- Soát: `python cong-cu/soat_may.py <chương>` (% zoom, số cú giật, số lần cắt cỡ, nghi khung lặp > 2 cảnh — mở lại bằng mắt).
