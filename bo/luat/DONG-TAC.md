# ĐỘNG TÁC ĐÃ DUYỆT — BẮT BUỘC (anh chốt 2026-12-10)

Nhân vật trong video **chỉ được làm những động tác trong bảng này**, gọi **đúng hàm đã chốt**.
**KHÔNG** tự ghép dáng, **KHÔNG** đổi `dang` / `tay` giật cục kiểu `t < 2 ? 'dung' : 'ngoiGhe'`, **KHÔNG** tự chế tay mới.
Cách gọi chi tiết: `do-nghe/NHAN-VAT.md` mục "Cử động". Soi lại từng động tác: `cong-cu/soi_*.js`.

## Bảng tra: lời kể nói gì → gọi gì
| Lời kể / hành động | Gọi đúng cái này |
|---|---|
| đi vào, đi ra, đi ngang, đi lại gần / xa máy | `dnDi(t, x0, x1, t0, t1, { y0, y1, s0, s1 })` |
| đứng yên, thở, chớp mắt, nhép miệng | tự có — `dang: 'dung'` (tay `buong`) |
| ngồi xuống ghế / đứng dậy khỏi ghế | `dnDoiDang(t, t0, 'dung', 'ngoiGhe')` + ghế gọi 2 lần (NHAN-VAT.md "Ngồi ghế") |
| ngồi bệt, ngồi xổm ôm gối | `dnChuoi(t, [[0,'dung'],[t1,'ngoiXom',0.8],[t2,'ngoiBet',0.9]])` — luôn qua `ngoiXom` |
| nằm xuống, nằm ngửa | `dnChuoi(t, [[0,'dung'],[t1,'ngoiXom',0.8],[t2,'ngoiBet',0.9],[t3,'namNgua',1.3]])` |
| quỳ, quỳ khấn | `dnChuoi(t, [[0,'dung'],[t1,'quyKhan',1.6]])` — hạ từng gối |
| lạy (sau khi quỳ khấn) | `dnLay(t, t0, { lan: 3 })` — theo mẫu `quyKhan` / `quyLay` |
| thắp hương, vái hương | `{ dang: 'dung', vat: VAT.nhang }` + `dnVai(t, t0, { lan: 3, kieu: 'huong' })` |
| chắp tay vái (không hương) | `dnVai(t, t0, { lan: 3, kieu: 'chap' })` |
| niệm Phật, tụng kinh | `dnNiem(t)` |
| giật mình, hoảng | `dnGiatMinh(t, t0, { s })` → vẽ ở `x + g.dx` (tay PHẢI bịt miệng) |
| sợ run, co rúm | `dnRun(t)` (khoanh tay ôm mình) |
| ngã ngồi, lết lùi | `dnNgaLui(t, t0, { s })` → vẽ ở `x + n.dx` |
| cúi nhặt đồ | `dnNhat(t, t0)`; `if (n.coVat) n.vat = VAT.den` (tay PHẢI nhặt, xách thả dọc người) |
| giơ tay chỉ, cầm đồ, che mặt, che miệng, nâng chén, đưa đồ | `dnTay(t, t0, 'buong', '<tay>')` — đổi tay mượt 0,6 giây |
| quay đầu, quay người | `goc: dnQuay(t, t0, '<góc cũ>', '<góc mới>')` |
| chèo đò | `tay: 'cheo'` (chỉ góc `nghieng` ± `flip` và `lung`; dáng chèo đã chốt) |
| chống nạnh | `Object.assign(o, dnTay(t, t0, 'buong', 'chongNanh'))` — thẳng, 3/4, sau lưng; KHÔNG nghiêng |
| gật đầu, gật gù | `Object.assign(o, dnGat(t, t0, { lan: 2 }))` — mọi góc |
| lắc đầu | `Object.assign(o, dnLac(t, t0, { lan: 3 }))` — thẳng, 3/4; biên độ ≤ 0,3 (quá thì mặt trượt khỏi đầu) |
| ho, ho sù sụ | `Object.assign(o, dnHo(t, t0, { lan: 4, gia }))` — tay PHẢI bịt miệng (`cheMieng`); người nằm `{ nam: true }` |
| bóp chân người nằm | `Object.assign(o, { dang: 'ngoiGhe' }, dnBop(t, t0, { het }))`, ghế ở chân giường — CHỈ nghiêng |
| lau sàn, lau vũng nước | `Object.assign(o, { vatTrai: VAT.gie }, dnLau(t, t0, { het }))` — quỳ ngồi lên gót, chà giẻ; CHỈ nghiêng |
| đút cháo, bón cháo | người đút `Object.assign(o, { dang: 'ngoiGhe', vat: VAT.batChao, vatTrai: VAT.thia }, dnDut(t, t0, { lan: 2 }))`; người nằm `dnDutNhan(t, t0, { lan: 2 })` — CHỈ nghiêng |
| đóng cửa | `veDongCua(t, t0, x, SAN, s, o, { tay: 'phai' \| 'trai' })` — vẽ luôn khung, cánh cửa, người; CHỈ nghiêng |
| ôm mặt khóc (đứng / mọi dáng ngồi), vai rung | `Object.assign(o, dnOmMat(t, t0, { het }))` — tay `cheMat`; dáng ngồi nhận tay bình thường |
| phẩy tay, xua tay rồi quay đi | `const p = dnPhay(t, t0, { lan: 2 })` → `Object.assign(o, p)`; quay đi sau `t0 + p.xong` bằng `dnQuay` / `dnDi` |
| người nằm giơ tay chỉ | `Object.assign(oNam, dnNamChi(t, t0, { het, tayP, huong }))` — dùng khoá `tayNam` (người nằm bỏ qua `tay`); mặc định chỉ về phía đầu giường, `huong: 'chan'` chỉ chéo về phía chân giường (đặt theo chỗ cửa sổ) |
| người dưới nước vùng vẫy, sặc, chìm dần | `veVungVay(t, t0, x, yMatNuoc, s, o, { chim: 0..1 })` — tự cắt phần dưới nước, vòng sóng, nước toé |
| tay ma bám mạn đò / mép ván | `veTayBamMan(t, t0, x, yMepMan, s, { lat, day })` — `day` = khoảng mép → mặt nước (không vẽ dưới nước); da `#A9B3B7` |

## Lời kể có hành động KHÔNG có trong bảng
1. Viết lại câu / cảnh để dùng động tác có sẵn (ưu tiên — không làm chậm video), **hoặc**
2. Dừng, báo anh: "Câu X cần động tác Y chưa có." Làm động tác mới theo đúng quy trình: chép bản cũ → làm hàm `dn…` trong `do-nghe/kenh.js` (đường êm bậc 5) → soi 60 khung/giây ở cả góc nghiêng + 3/4 (bố cục sáng, không để hình ở đáy khung) → gửi video anh duyệt → anh "chốt" mới thêm một dòng vào bảng này + NHAN-VAT.md + git.
**Không bao giờ** tự chế động tác rồi dùng luôn trong video khi anh chưa duyệt.

## Luật vẽ đi kèm (lỗi anh đã bắt)
- Tay phía xa máy luôn khuất sau chân / thân phía gần.
- Đứng dậy từ ngồi xổm: gối còn co thì chân vẽ trước vạt áo, không để áo che hết chân.
- Tay đúng bên: bịt miệng, nhặt đồ = tay PHẢI; bàn tay phải gắn đúng cánh tay đó.
- Nén hương không chạm / cắm vào mặt khi vái; lạy nhìn đỉnh đầu vẫn còn tóc.
- Tay chắp, dáng chèo, dáng đi đã chốt — không sửa.
