# NHÂN VẬT CỦA KÊNH — cách gọi (đọc tờ này, KHÔNG đọc mã `nguoi-kenh.js`)

Kênh "Đừng Nghe Một Mình" dùng **`nguoi()` + dàn diễn viên `vai()`**, không dùng `kdNguoi` (đầu tròn, bản gói cũ).
18 vai × 14 dáng × 4 góc (chính diện, 3/4, nghiêng, sau lưng) đã soát. Góc mặc định là 3/4; chọn góc theo bảng "Góc nhân vật" trong `luat/MAY-QUAY.md` (chính diện để dành cho ma / thứ bất thường). Bảng duyệt: `<thư mục kênh>/kenh/bang-nhan-vat/`.

## Gọi một nhân vật
```js
nguoi(t, x, y, s, vai('THANH_NIEN_NU', { mat: 'so', goc: 'nghieng', dang: 'di', phase: t * 6.5 }))
```
- `(x, y)` = giữa hai bàn chân. `s`: 1 → người lớn cao 330 px · 1,8–2,4 toàn thân vừa khung · 5–8 cận (chân tràn khung).
- Tên nhân vật nằm trong LỜI, không nằm trong hình: truyện mới chỉ đổi tên, vẫn gọi đúng mã vai.
- Vai thêm / đè (đổi màu áo, tóc…) khai ở `<thư mục kênh>/kenh/nhan-vat.js` trong `const DAN = { … }`, rồi vẽ lại bảng (mục "Kiểm hình").

## 18 vai gốc
| Mã | Là ai | Ghi chú |
|---|---|---|
| `BE_TRAI` · `BE_GAI` | bé ~7 tuổi | bé gái tóc bím, váy |
| `THIEU_NIEN_NAM` · `THIEU_NIEN_NU` | học sinh 15 | nữ mặc áo dài trắng, tóc buộc đuôi ngựa |
| `THANH_NIEN_NAM` · `THANH_NIEN_NU` | ~25 tuổi | nữ tóc dài, đồ ngủ kẻ ô |
| `TRUNG_NIEN_NAM` · `TRUNG_NIEN_NU` | ~45 tuổi | nữ áo bà ba, tóc ngang vai |
| `ONG_GIA` · `BA_GIA` | ~70 tuổi | ông hói râu dê · bà búi tóc, đeo kính |
| `NHA_SU` · `CHU_TIEU` · `NI_CO` | tu sĩ | mặc định chắp tay; cà sa có dải vàng (chỉ khi đứng) |
| `THAY_PHAP` | thầy pháp | khăn đóng, áo dài đen viền gấu đỏ |
| `BA_DONG` | bà đồng | khăn vấn, áo dài đỏ viền gấu vàng, cầm nhang |
| `THAY_CUNG_GIA` | thầy cúng già | khăn đóng, cầm nhang |
| `BAC_SI` | bác sĩ trực đêm | áo blouse trắng ngà, kính, ống nghe quàng cổ (`ongNghe: true`, có ở 4 góc) |
| `NONG_DAN` | người làm ruộng | nón lá, chân trần |

## Tuỳ chọn hay dùng (`vai(ma, { … })`)
- `goc`: `'thang'` · `'3q'` (3/4 — góc mặc định) · `'nghieng'` · `'lung'` · hoặc số radian (0 = thẳng, π/2 = nghiêng, π = lưng) cho máy xoay dần. `flip: true` = quay sang trái.
- `dang` (14 dáng): `dung` · `di` (+`phase`) · `chay` (+`phase`) · `vaiDung` (vái đứng, tay chắp) · `ngoiGhe` · `ngoiBet` · `ngoiXom` (ôm gối) · `quy` (ngồi trên gót) · `quyKhan` (quỳ chắp tay khấn) · `quyLay` (lạy sát đất; `lay: 0..1` để diễn từ chắp tay tới cúi hẳn) · `quyThang` · `quyMotGoi` · `ngoiThien` · `nam` (nằm ngửa; `namCo` = nằm co).
- `mat`: `binh` · `so` · `kinhHai` · `buon` · `nghi` · `gian` · `cuoi` · `nham` · `noi: 0..1` (miệng mở khi nói) · `nhin: [x, y]` (−1..1) · `nghieng` (rad, nghiêng đầu) · `nuocMat: true`.
- `tay` (đứng / đi): `buong` (mặc định — chỉ đổi khi lời nói đúng hành động) · `chapTay` · `om` · `cheMieng` · `cheMat` · `chi` · `gio` · `vuon` · `cam` · `cheo` · `tui` · `lacChuong` · **`nang`** (nâng chén / đưa tay ra giữa vừa phải, khuỷu gập — cụng chén) · **`dua`** (đưa đồ ngang bụng — trao phong bì, giấy) · **`huong`** (hai tay cầm nén hương trước ngực, đứng thẳng — thắp hương; không phải tay chắp, vật `vat` vẫn hiện). **`cheo`** = chèo đò (tay phải trên vắt ngực, tay trái dưới bị sào che; chỉ góc `nghieng` (± `flip`) và `lung`); sào vẽ qua `o.sao` — chép `bo/mau/cheo-sao.js` vào `bo-canh.js` là tự có. Dáng ngồi / quỳ / lạy tự chọn tay riêng — đừng truyền `tay` cho các dáng đó.
- `vat(x, y)` vật ở tay phải màn hình · `vatTrai(x, y)`. Vật có sẵn: `VAT.chuong` · `VAT.bua` · `VAT.trangHat` · `VAT.den` · `VAT.dienThoai` · `VAT.nhang` · `VAT.kiemGo`.
- `bong`: `'trai'` · `'phai'` · `'tren'` · `'duoi'` (đèn hắt từ dưới cằm — rợn nhất).
- `may`: `'ngang'` (mặc định) · `'tren'` (máy cao nhìn xuống) · `'duoi'` (máy thấp nhìn lên).

## Ngồi ghế — gọi ghế HAI lần
```js
const h = (NV2_TUOI[vai('ONG_GIA').tuoi] || NV2_TUOI.tre).h;
gheGo(x, y, s, goc, undefined, h);               // 1. ghế (chân xa + mặt ghế) — TRƯỚC người
nguoi(t, x, y, s, vai('ONG_GIA', { dang: 'ngoiGhe', goc }));
gheGo(x, y, s, goc, undefined, h, 'truoc');      // 2. hai chân ghế gần máy — SAU người
```
Ghế đẩu không tựa (cố ý). Thiếu lượt 2 thì nhìn từ sau người như ngồi lơ lửng trước ghế.

## Màu theo bảng màu kênh (bắt buộc, `luat/BANG-MAU.md`)
- Da: người sống trung tính hơi ấm, ma lạnh — giá trị đã chốt ở `luat/BANG-MAU.md` mục 8 (sẵn trong `NV2_DA` / `DAN_GOC`). Không dùng `da: 'sang'/'tai'…` cũ. Áo sáng hơn nền sau lưng ít nhất một bậc.
- Kiểu vai → màu áo: nhân vật chính `#58626F` (`THANH_NIEN_NAM`) · bạn đồng hành trẻ `#303D58` (`THANH_NIEN_NU`, trẻ con) · người có uy `#5E6366` (`TRUNG_NIEN_NAM`, `THAY_CUNG_GIA`) · người sắp mất `#443E38` (`ONG_GIA`) · mẹ `#43405A` (`TRUNG_NIEN_NU`) · hàng xóm có bí mật `#2B3F44` (`BA_GIA`) · chú bác `#4E5746` (`NONG_DAN`) · đồng phục `#828C95` (`THIEU_NIEN_NAM`, `BAC_SI`) · tu sĩ nâu sepia · áo đỏ (bà đồng, gấu thầy pháp) `#8A4A44`.
- Truyện mới đổi vai sang kiểu khác (ví dụ ông già là người có uy) thì đè màu trong `kenh/nhan-vat.js`, chỉ lấy màu trong bảng.
- **Mỗi vai chính một họ màu áo riêng** (anh bắt 2026-12-12: cả dàn cùng xám xanh, ngồi chung bàn không phân biệt được). Màu riêng một phim đè trong `bo-canh.js` của phim bằng `AO_PHIM` + bọc `vai()` (mẫu và bảng áo đã duyệt: `luat/BANG-MAU.md` mục 8); ống tay áo vẽ tay trong `canh.js` phải đổi cùng màu. Không sửa màu gốc trong `DAN_GOC` cho riêng một phim.
- Ma: thân `#3B2427`, tóc `#030100`, tay `#6C4747`, không áo trắng sáng, không lọc trắng xám.

## Tủ đồ (anh chốt 2026-12-12)
- `TU_DO` trong `do-nghe/nguoi-kenh.js`: 54 bộ đồ dùng lại cho mọi tập. Gọi `vai('MA', TU_DO.TEN)` (đè lên áo của vai).
- Xem bảng: `node cong-cu/bang_quan_ao.js "<thư mục kênh>"` → `kenh/bang-nhan-vat/tu-do-1..13.png` (đứng / ngồi) + `tu-do-di-1..10.png` (dáng đi). Vai mới cần đồ gì thì tra bảng này trước, không tự chế.
- **Đồ tang đúng tục**: con trai áo sô + mũ rơm + dây chuối + gậy (tang cha gậy tre, tang mẹ gậy vông); con gái / con dâu áo sô + khăn sô, không gậy; cháu khăn trắng; chắt khăn vàng; khách viếng mặc đồ tối. Vải sô `#C7C1B2`. **Không dùng áo dài trắng làm đồ tang** (trông như áo cưới).
- **Đồ cưới**: truyền thống = áo dài gấm (`aoGam`) + khăn vấn (cô dâu, đỏ trầm `#8A4A44`) / khăn đóng (chú rể); hiện đại = `vayCuoi` / vest. **Váy cưới chỉ đứng / đi, không cho ngồi** (vẽ ngồi xấu, anh đã bỏ).
- **Áo dài / áo thụng khi ngồi: KHÔNG vẽ tà** (anh thử nhiều kiểu, chê xấu, chốt bỏ). Tua gấu áo sô / áo tơi ngắn vừa, không vẽ tua khi ngồi / quỳ.
- **Gái quê xưa**: tóc gọn trong khăn mỏ quạ, không xõa.
- **Theo miền và dân tộc** (anh duyệt 2026-12-12, fe94f31) — nhóm `'mien'` và `'dantoc'`:
  - Ngày thường theo miền: `BAC_NU_NGAY`, `BAC_NAM_NGAY`, `TRUNG_NU_NGAY`, `TRUNG_NAM_NGAY`, `NAM_NU_NGAY`, `NAM_NAM_NGAY`.
  - Đồ xưa / ngày hội: `BAC_NU_HOI`, `BAC_NAM_XUA`, `TRUNG_NU`, `TRUNG_NAM_XUA`, `NAM_NU`, `NAM_NAM`.
  - Dân tộc: `HMONG_NU`, `HMONG_NAM`, `THAI_NU`, `TAY_NU`, `TAY_NGUYEN_NU`, `TAY_NGUYEN_NAM`, `KHMER_NU`, `KHMER_NAM`.
  - Luật chọn: truyện đặt ở miền nào thì người ở nhà / đi chợ mặc bộ `_NGAY` của miền đó; đồ xưa / ngày hội chỉ cho truyện thời xưa hoặc ngày lễ; nhân vật dân tộc mặc đúng bộ dân tộc của mình. Vùng của truyện chốt theo `luat/CANH.md` mục 1.
  - Mũ cối dân dụng: `muSao: false` (không nhầm bộ đội).

- **Đứng yên và khi thoại** (anh duyệt 2026-12-12, thay luật cũ): đứng yên không giao `tay` thì cụ già chắp tay sau lưng, người khác buông tay; đứng lâu tự dồn trọng tâm. Người nói tự có cử chỉ (4 kiểu xoay vòng), gật đầu, miệng đổi hình theo tiếng; người nghe gật nhẹ và nhìn về phía người nói — tự động qua `DN_THOAI`, không cần ghi trong `canh.js`. Tắt cử chỉ: `tay: 'buong'` hoặc `o.nhin` cố định. **Không còn tay đút túi áo.**
- **Bổ sung** (anh duyệt 2026-12-12, e0df49c): người nghe quay **cả đầu** về phía người nói (không liếc xéo). Cử chỉ nói: khuỷu khép sát sườn, cẳng tay lên ngang ngực; **không vẽ tay ôm ngực**. Đứng lâu: chân nghỉ chùng gối. **Ngồi ghế: gối thấp hơn hông, cẳng chân thẳng đứng** (thay dáng ngồi ghế cũ). Miệng nói vẽ trên râu.

## Chọn trang phục theo cảnh (anh chốt 2026-12-12)
Anh: "khi đi làm chọn đúng đồ nghề, ngày gì như cưới, đám ma chọn đúng đồ ngày; ở nhà mặc đồ bình thường, không phải chọn đồ nghề đồ ngày; với các ngày phải tuân thủ mặc đúng đồ".
Mỗi cảnh, trước khi gọi `vai()`, xác định nhân vật đang **ở đâu / làm gì / ngày gì**, rồi chọn đồ theo thứ tự ưu tiên:
Anh (bổ sung): "chuyện bình thường ko phải truyện kiểu ngày xưa hoặc dịp gì ngày gì thì chọn trang phục ngày thường xem truyện ở miền nào thì chọn quần áo ngày thường cho chuyện đấy, còn truyện về dân tộc thì chọn quần áo cho dân tộc đấy".
1. **Ngày đặc biệt — bắt buộc, thắng mọi luật**: đám ma → bộ `TU_DO` nhóm `'tang'` đúng vai vế (con trai tang cha / mẹ, con gái / dâu, cháu, chắt, khách viếng); đám cưới → nhóm `'cuoi'`; Tết, giỗ, lễ, đi chùa → nhóm `'le'`. Bác sĩ đi đám ma bố vẫn mặc đồ tang.
2. **Đang làm nghề** → đồ nghề, nhóm `'nghe'` (bác sĩ / y tá ở viện, công an / bộ đội làm nhiệm vụ, giáo viên / học sinh ở trường, nông dân ra đồng, lái đò trên sông, bán hàng ở chợ, công nhân, xe ôm). Hết giờ làm về nhà thì thay đồ ngày thường.
3. **Truyện bình thường** (không thời xưa, không dịp gì) → đồ **ngày thường của miền nơi truyện xảy ra**: `BAC_NU_NGAY` / `BAC_NAM_NGAY`, `TRUNG_NU_NGAY` / `TRUNG_NAM_NGAY`, `NAM_NU_NGAY` / `NAM_NAM_NGAY`. Chỉ lúc đi ngủ mới dùng đồ thường của vai (`vai('MA')` không truyền `TU_DO`).
4. **Truyện về dân tộc** → nhân vật dân tộc mặc đồ dân tộc đó (`HMONG_*`, `THAI_NU`, `TAY_NU`, `TAY_NGUYEN_*`, `KHMER_*`), không mặc đồ Kinh.
5. **Truyện thời xưa** → nhóm `'xua'` + đồ xưa của miền (`BAC_NU_HOI`, `BAC_NAM_XUA`, `TRUNG_NU`, `TRUNG_NAM_XUA`, `NAM_NU`, `NAM_NAM`); dịp đặc biệt thời xưa vẫn theo ý 1.
Cùng một nhân vật đổi đồ giữa các cảnh phải có lý do trong truyện (đi làm về, đi đám, sang ngày khác); trong một cảnh liên tục không được tự đổi đồ.

## Thiết kế nhân vật kinh dị (anh duyệt 2026-12-12)
Phim ma sống nhờ **mặt người sợ** và **bóng dáng trong đêm**. Vai mới hoặc sửa vai: làm đủ 7 bước theo thứ tự; mỗi bước vẽ bảng thử, gửi anh duyệt rồi mới làm bước sau.
1. **Mắt to chỉ lúc sợ.** Bình thường mắt hiền. `mat: 'lo' | 'so' | 'kinhHai'` tự mở to (1,05 / 1,3 / 1,45 lần), con ngươi co, lộ lòng trắng. Người xem sợ vì thấy mắt **đổi** — đừng để mắt to suốt. Đầu người lớn to hơn thật 15 % (`DN_DAU_TO`, trẻ con 5 %) cho mặt đọc được ở cảnh rộng.
2. **Mặt sợ 3 bậc, lên dần theo truyện.** `lo`: mày chụm lên giữa, miệng trễ · `so`: mắt to, quầng thâm, mồ hôi, mặt tái nhẹ, môi nhạt · `kinhHai`: trợn, tái rõ, quầng đậm, miệng há méo lệch. Tái chỉnh tay `tai: 0..0,28` — quá 0,3 người sống đọc thành ma, cấm.
3. **Dáng riêng từng vai** (`than: { h, vai, eo, bung, gu }` trong `DAN_GOC`). Soi bóng đen cả dàn: không hai vai trùng bóng. Hai vai cùng tuổi đứng chung một truyện (ông Lâm – ông Lực) phải khác ít nhất 2 trong 3: dáng (`than`), tóc (hói / húi / dài), râu — màu áo không đủ. Cổ người lớn ngắn, chân cổ loe ra vai; không cổ dài vai mỏng. Già gù/còng (`gu`), trung niên bụng (`bung`), thanh niên gầy cao, nông dân vai rộng, thầy pháp gầy khô. Chèo không gù (giữ dáng chèo đã chốt); lạy, nằm không gù.
4. **Bàn tay có ngón, đủ to.** 4 ngón tách đầu, dài gầy, hơi xòe + ngón cái; không vẽ tay cục. Bàn tay người lớn ≈ mặt từ cằm tới chân tóc (`banTay` phóng 1,22 — anh duyệt 2026-12-12); cẳng tay có bắp phồng giữa, khuỷu thắt, nhỏ dần về cổ tay — không vẽ tay ống. Tay chắp giữ dáng đã chốt.
5. **Quần áo kể hoàn cảnh** (`cu: 0..1`): nghèo, làm ruộng, người già trong làng → áo bạc, ố, vá, nhàu (`cu` 0,5–1); địa chủ, người thành phố, bác sĩ, sư → áo mới (`cu` 0). Chọn đồ vẫn theo 5 ưu tiên ở mục "Chọn trang phục"; `cu` chỉ làm cũ đi.
6. **Ánh sáng làm phần rợn.** Đêm có nguồn sáng (`KD_NGUON`) máy tự phủ bóng gắt nửa mặt phía khuất đèn; ban ngày không có. Mép bóng CONG theo khối mặt (trán → lõm vào hốc mắt → gò má lồi ra sáng → quai hàm), mềm ~5 px — cấm mép thẳng dọc chia đôi mặt như mặt nạ (anh duyệt 2026-12-12). Tắt: `bongGat: 0`; ép: `bongGat: 0..0,38`.
7. **Con ma thiết kế sau cùng** — có người sống chuẩn rồi mới làm con ma "sai" so với người: cổ hơi dài, đứng im bất thường, tóc che mặt, tỉ lệ lệch một chút.

**Tay khi nói (anh chê "gãy tay", "tay ngắn tay dài"):** góc 3/4 / nghiêng chỉ tay GẦN máy làm cử chỉ — tay mở ra chìa về người nghe, khuỷu gập nhẹ, lòng tay ngang bụng, tay kia buông; chính diện hai tay mở đều. Cấm cẳng tay giơ ngang cằm với khuỷu dính ngực, cấm tay xa chống nạnh, cấm một tay đưa thẳng về phía máy (bị kéo dài).

**Soát trước khi gửi:** bảng bóng đen cả dàn · bảng 4 bậc mặt (cận + rộng) · bảng ngày/đêm · vẽ lại 46 bảng (`bang_nhan_vat.js`, `bang_tu_the.js`) + video `soi_dong_tac.js`, `soi_buoc.js` · `soat_loi.js` trên một chương có cận mặt — người chìm nền thì giảm độ đậm, không nới ngưỡng.

## Luật đã chốt — không đổi
- **Tay chắp** (vái, khấn, tu sĩ): dáng đã duyệt, không sửa. Khi chắp tay thì không cầm vật — bộ vẽ tự bỏ `vat`.
- Nằm: không cầm vật, tay buông. Nằm không gù, không khom (máy tự bỏ), đầu sát gối có vệt lún dưới gáy, một gối co nhẹ — không nằm thẳng đơ như tấm ván; cần nằm thẳng (xác, quan tài) thì `namThang: true`, không gối thì `goi: false`. Nhìn từ `lung` vẫn thấy nghiêng mặt (cố ý). `nam` + `thang` = nhìn từ trên xuống.
- Áo dài / áo the / cà sa dài phủ đùi khi ngồi / quỳ, ngắn lại khi chạy; xẻ tà lộ quần khi đi. Áo dài che bước chân.
- `quyLay` nhìn từ sau = khối lưng tròn + mông (màu quần, nếu áo ngắn) + đế chân (đầu khuất). `quyThang` nhìn thẳng = người thấp thẳng lưng.

## Đã sửa (12/2026)
- 6 sửa nhân vật (anh duyệt 2026-12-12): mép bóng nửa mặt cong mềm · ông Lực vai rộng, bụng, tóc húi muối tiêu (`kenh/nhan-vat.js`) · cổ ngắn dày, tay có bắp · nằm hết gù (lỗi cũ: điều kiện bỏ gù đọc `dang` đã đổi thành `dung`), gối co, đầu lún gối · vành tóc hói ra tóc bạc ôm sọ, hết "tai/sừng" xám · bàn tay to 22 %. Bảng so: `kenh/thu-dong-tac/nhap-nv-*.jpg`.
- `quyMotGoi` + `thang`: gối giơ chĩa về máy (không còn chĩa ngang).
- `ngoiThien` + `nghieng`: bàn chân giấu dưới cẳng, gọn hơn.
- Áo dài lúc ngồi / quỳ: gấu bo tròn theo đùi (hết vạt vuông).
- `quyLay` + `lung` với áo ngắn: thấy mông màu quần dưới lưng áo.

## Kiểm hình (chạy trong `<skill>/bo`)
| Lệnh | Ra gì |
|---|---|
| `node cong-cu/bang_nhan_vat.js "<thư mục kênh>"` | bảng dàn diễn viên `kenh/bang-nhan-vat/dan-dien-vien.png` |
| `node cong-cu/bang_tu_the.js "<thư mục kênh>" <MA>` | 14 dáng × 4 góc của 1 vai → `tu-the-<MA>.png` |
| `node cong-cu/soi_goc.js "<thư mục kênh>" <MA> <góc>` | mọi dáng ở 1 góc (`0`, `3q`, `1.5708`, `2.3`) |
| `node cong-cu/soi_o.js <ảnh.png> '[["MA","dang","goc"], …]'` | tối đa 8 ô phóng to để soi một chỗ nghi |

Sửa `nguoi-kenh.js` xong: chép bản cũ ra trước, sửa, `node --check`, soi đúng các ô bị ảnh hưởng **ở cả 4 góc** (+ `flip`), rồi vẽ lại bảng của mọi vai dùng phần vừa sửa. Báo thật: ô nào đã nhìn lại, ô nào chưa.

## Cử động (nhân vật KHÔNG đứng như hình dán)
- Động tác có sẵn (gật, lắc, ho, chống nạnh, bóp chân, lau sàn, đút cháo, đóng cửa, ôm mặt khóc, phẩy tay, nằm chỉ, vùng vẫy dưới nước, tay ma bám mạn — anh duyệt 2026-12-12): gọi theo bảng `luat/DONG-TAC.md`. Người nằm giơ tay dùng `tayNam`, không phải `tay`.
**Tự có, không phải gọi** (mọi nhân vật trừ khi `song: false`):
- Thở + đung đưa nhẹ khi đứng / ngồi · chớp mắt 3–5,5 giây một lần.
- **Nhép miệng theo giọng**: khi câu `[thoại: …]` đang phát, nhân vật khớp vai người nói (ông → nam già / trung niên · bà → nữ già / trung niên · nữ → nữ trẻ · nam → nam trẻ · trẻ con → bé) tự mấp máy theo độ to giọng. Muốn một người im thì truyền `noi: 0`; muốn mấp máy theo lời kể thì `noi: dnMieng(t)`.
  Anh duyệt 2026-12-12: **hình miệng theo chữ** của câu thoại (tròn: o ô ơ u ư · rộng: a ă â · bè: i y e ê · khép ở đầu tiếng m / b / p), **khép nhanh** ở chỗ ngắt giữa chữ (`dnMiengNhanh`), **gật đúng chữ được nói to** (`dnNhan`), câu hỏi thì cuối câu nghiêng đầu + nhướn mày. Người **sợ mà im** chỉ hé miệng nhỏ, đứng yên — không mấp máy (để người xem không tưởng họ đang nói). Mọi hình vẫn theo luật miệng chữ « o » nâu đỏ, không răng (HINH.md).
- Ma đứng im: truyền `song: false` (bộ cảnh `maTham` đã làm sẵn) — không thở, không chớp, rợn hơn.

**Gọi trong cảnh** (hàm ở `kenh.js`; trong `C({ ng: [...] })` thì x / y / s / o đều được là hàm `(t, u) => …`):
- Đi vào / đi ra / đi ngang: `const d = dnDi(t, x0, x1, t0, t1, { y0, y1, s0, s1 })` → dùng `d.x` (và `d.y`, `d.s` nếu đi xa / lại gần máy), `dang: d.dang, phase: d.phase, diK: d.diK, flip: d.flip, goc: d.goc`. Có tăng/giảm tốc, quay người vào/ra góc nghiêng (đã chốt). Trước t0 đứng ở x0, sau t1 đứng ở x1.
- Đổi tay mượt: `Object.assign(o, dnTay(t, 1.2, 'buong', 'chi'))` → từ giây 1,2 tay buông giơ lên chỉ trong 0,6 giây (mọi dáng tay đứng; không áp cho chắp tay / lạy).
- Quay đầu / quay người dần: `goc: dnQuay(t, 0.4, 'lung', 'thang')`.
- Đổi tư thế mượt (đã chốt): `Object.assign(o, dnDoiDang(t, 2, 'dung', 'ngoiGhe'))` hoặc chuỗi `dnChuoi(t, [[0,'dung'],[1,'ngoiXom',0.8],[1.8,'ngoiBet',0.9],[3,'namNgua',1.3]])` (số thứ 3 = thời gian đổi). Đứng ↔ ngồi bệt / nằm luôn đi qua `ngoiXom`. Quỳ hạ từng gối. Dáng mới `namNgua` (nằm ngửa trên sàn, tay duỗi dọc thân).
- Thắp hương / vái đứng (đã chốt): `Object.assign({ dang: 'dung', vat: VAT.nhang }, dnVai(t, 1, { lan: 3, kieu: 'huong' }))` — nén hương kẹp trong tay chắp đã chốt; `kieu: 'chap'` = chắp tay vái.
- Quỳ khấn → lạy (đã chốt, theo mẫu quyKhan/quyLay): `dnChuoi(t, [[0,'dung'],[0.6,'quyKhan',1.6]])` rồi `dnLay(t, 3.4, { lan: 3 })`.
- Giật mình (đã chốt): `const g = dnGiatMinh(t, 2, { s })` → vẽ ở `x + g.dx`, `Object.assign(o, g)` — nảy người ra sau, tay phải bịt miệng, mắt trợn.
- Run sợ (đã chốt): `Object.assign(o, dnRun(t))` — khoanh tay ôm mình (`tay: 'omMinh'`), run nhẹ.
- Ngã ngồi lết lùi (đã chốt): `const n = dnNgaLui(t, 2, { s })` → `x + n.dx`.
- Cúi nhặt đồ (đã chốt): `const n = dnNhat(t, 2); if (n.coVat) n.vat = VAT.den;` — tay phải nhặt, xong xách thả dọc người (`tay: 'xach'`).
- Niệm Phật (đã chốt): `Object.assign(o, dnNiem(t))` — chắp tay, mắt nhắm, gật nhẹ, môi mấp máy.
- Soi lại: `node cong-cu/soi_dong_tac.js` · `soi_quy.js` · `soi_vai.js` · `soi_di_vao.js` `"<kênh>"` (60 khung/giây, ra `kenh/bang-nhan-vat/`).

```js
['TOI', (t) => dnDi(t, 300, 760, 0.2, 2.4).x, 900, 2.3, (t) => { const d = dnDi(t, 300, 760, 0.2, 2.4); return Object.assign({ dang: d.dang, phase: d.phase }, dnTay(t, 2.6, 'buong', 'cam')); }]
```


## Khuôn mặt riêng từng vai (đã chốt)
Nét kênh: mặt thon dài, cằm và xương hàm rõ, đường cong mềm (không tròn, không vát góc). Mỗi vai có `mt` riêng — bảng `NV2_MAT` trong `do-nghe/nguoi-kenh.js`; vai mới khai trong `kenh/nhan-vat.js` thêm `mt: { ... }` (không khai thì tự sinh theo tên, vẫn khác nhau).
- `khuon`: `luc` (trẻ con) | `vuong` | `dai` | `nhon` | `traiXoan` | `gay` · `rong` bề ngang mặt
- mắt: `matTo`, `matKieu` (`tron` | `hip` | `cup`), `matHip` (mí sụp 0..1), `matXech`, `matCach`
- mày: `may` (dày +/-), `mayCao`, `mayXech` · mũi: `mui` (dài), `muiTo`, `muiKieu: 'nut'` (mũi nhỏ)
- miệng: `mieng` (rộng), `miengKieu: 'day'` (môi dưới), `moi` · khác: `goMa`, `nep` (nếp trán), `tham` (quầng thâm), `ruoi: [x, y]` (nốt ruồi)
- Quầng thâm chỉ vẽ cho trung niên, người già, hoặc vai có `tham`. Nhìn nghiêng: mũi, cằm theo `mui` và `khuon`.
