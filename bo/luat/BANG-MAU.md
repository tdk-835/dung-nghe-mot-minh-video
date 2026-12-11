# BẢNG MÀU KÊNH VÀ LUẬT DÙNG — BẮT BUỘC (phiên bản 2.0, anh chốt 2026-12-12)

Đây là **tờ duy nhất** nói về màu — **một quy tắc, bắt buộc cho mọi video, không ngoại lệ**. Chỗ nào khác (HINH.md, CLAUDE.md, SKILL.md, NHAN-VAT.md, SOAT.md) chỉ trỏ về đây; khác nhau thì tờ này đúng.
**Ba lớp giữ luật**: (1) máy vẽ tự làm phần màu (da, viền trăng, tre đêm, quầng đèn — không cần nhớ); (2) `soat_loi.js` chặn lỗi đo được (mục 7 bước 4) — còn lỗi là không được dựng; (3) soát bằng mắt **8 ô màu** (mục 7 bước 5) trên mọi cảnh — chưa qua thì `kiem_soat.py` không cho gửi video.
Số đo máy đọc ở `luat/BANG-MAU.json`; mã áp màu ở `do-nghe/bang-mau.js` (lớp màu mỗi khung) và `do-nghe/nguoi-kenh.js` (màu người).
Anh: "a muốn video phải màu thật đẹp".

## 1. Đích: video trông thế nào
- **Đêm nhưng nhìn rõ.** Nền đêm xanh lam thẫm có chiều sâu, nhưng người, mặt, đồ vật chính đọc được ngay trên màn hình điện thoại.
- **Một mắt nhìn, ba lớp tách nhau**: nền (tối, lạnh, ít bão hoà) → người sống (sáng hơn nền, ấm hơn nền) → điểm nhấn (nguồn sáng ấm, đồ tâm linh đỏ).
- **Ma khác người ngay từ màu**: người sống ấm, ma lạnh. Người xem phải cảm được "cái này không phải người" trước khi thấy mặt.
- **Màu đẹp = ít màu, đúng chỗ.** Không neon, không chói, không nhuộm cả khung một màu.

## 2. Tông cảnh
| Tông | Dùng khi | Cách gọi |
|---|---|---|
| `tu_nhien` (**mặc định**) | mọi cảnh, trừ hook + twist | không ghi gì, hoặc `tong: 'tu_nhien'`; không đặt `nang: 0` |
| `am` | **chỉ** hook (chương 00) và đoạn twist (lật sự kiện, lật lý do, câu cuối) | `tong: 'am'` + `mauAm([[x,y,bán kính,độ đậm],…])` cuối `ve()` — mỗi nguồn sáng thật một vũng ấm |

**Bỏ hẳn** `lanh_toi`, `lanh_sang`, `trung_tinh`, `sepia`, `do_tram` (anh chê đau mắt 2026-12-11). Hồi tưởng không nhuộm sepia: dùng `tu_nhien` + ánh sáng ban ngày / sương. `soat_loi.js` chặn mọi tông khác hai tông trên.

## 3. Màu từng lớp
| Lớp | Luật | Cấm |
|---|---|---|
| **Trời, nước đêm** | lam thẫm (`#0E1626` trời, `#121A1E` nước), có trăng hoặc nguồn sáng làm điểm sáng nhất | đen kịt mất chi tiết cả mảng lớn |
| **Cây, tre, lá ban đêm** | **tối và ngả lam** (`#33474C` thân, `#28393F` lá — `kdTre` tự đổi khi cảnh đêm), sáng kém người đứng cạnh; chỉ mép lá hứng trăng mới sáng | xanh lá tươi / dạ quang ban đêm (anh bắt 2026-12-12: tre ch02 chói hơn người) |
| **Nhà, gỗ, đò** | nâu gỗ ấm (`#3B2C1F`–`#54402A`), có vân | gỗ xám như đá |
| **Người sống — da** | **trung tính hơi ấm** (`#C9BDAD`); đêm dưới trăng / đèn máy tự đổi sang ấm hơn (`#D6BB9C`) để da không xám đi — số đủ ở mục 8 | da xám xanh giống ma |
| **Người sống — áo** | theo kiểu vai (NHAN-VAT.md), **sáng hơn nền sau lưng ít nhất một bậc**; đêm có **viền trăng** mảnh ở mép người phía nguồn sáng (máy tự vẽ). **Mỗi vai chính một họ màu áo riêng** — trong một cảnh không có hai vai cùng xám / cùng xanh; màu riêng từng phim đè trong `bo-canh.js` (`AO_PHIM`, mẫu: `cheo-do-dem`) | áo cùng độ sáng với nền (người chìm — anh bắt 2026-12-12); cả dàn cùng một tông xám xanh (anh bắt 2026-12-12) |
| **Ma** | lạnh: da xám xanh nhợt `#A9B3B7` (máy không bao giờ đổi da ma sang ấm, không vẽ viền trăng cho ma) / thân tối `#3B2427`, tóc `#030100`, tay `#6C4747`; một con ma một bộ áo từ đầu tới cuối | ma ấm như người; áo trắng sáng loá |
| **Nguồn sáng** | vàng cam mềm (`#FFC27A` quầng, `#FFCF7A` lửa), chỉ quanh nguồn sáng thật; cảnh đêm máy thêm quầng ấm `#FFA854` quanh đèn khai trong `kdSang(…, { den })` **chỉ khi thấy lõi đèn** | quầng cháy trắng, ánh sáng không có nguồn, quầng cam quanh mặt người (máy từng nhận nhầm da ấm là đèn) |
| **Nước đêm có trăng** | vệt trăng loáng trên mặt nước `#E8EEF8` (`loangTrang(t, x, yMặtNước)`) dưới trăng | vệt loáng ở cảnh không có trăng |
| **Đồ tâm linh** | đỏ rút màu (`#8A3A32` nhang, `#8A4A44` giấy đỏ, `#6B3F39` khăn thờ), vàng mã `#AD925B` | đỏ tươi trên đồ thường |
| **Phụ đề** | trắng lạnh `#DDE5E9` trên nền đen mờ, ≤ 2 dòng, không tên người nói | chữ khác ở 180 px đáy |

## 4. Tương phản bắt buộc (soi bằng mắt mỗi cảnh)
1. **Chủ thể sáng nhất khung** (người chính, hoặc vật manh mối) — mắt người xem rơi đúng chỗ đó đầu tiên.
2. **Người tách nền**: thu nhỏ khung bằng ảnh điện thoại vẫn thấy rõ dáng người. Không thấy → nâng áo một bậc / thêm viền trăng / đặt nguồn sáng sau lưng.
3. **Không gì chói hơn người** ở cảnh thường: cây, nước, trăng, đèn không được kéo mắt ra mép khung.
4. **Ma ≠ người**: cảnh có cả người lẫn ma (kể cả ma mờ phía sau) thì nhìn màu da là phân biệt được.

## 5. Ba loại cảnh: thường · hook · twist
| | Cảnh thường | Hook (chương 00) | Twist |
|---|---|---|---|
| Tông | `tu_nhien` (không ghi gì) | `am` + `mauAm` | `am` + `mauAm` (hoặc để máy tự `mauAmTuDong`) |
| Độ sáng khung (`soat_loi`) | 0,15–0,55; máy kéo về đích ≈ 0,38 | 0,10–0,35 | 0,10–0,35 |
| Độ đậm màu | ngày ≈ 0,34 (tươi hơn một bậc) · đêm ≈ 0,30 | máy giữ theo tông `am` | như hook |
| Điểm sáng | nguồn sáng thật của cảnh (trăng, đèn) | **bắt buộc một điểm sáng rõ ở khung đầu**: vệt trăng loáng nước `loangTrang(t, x, yMặtNước)` + vũng trăng lạnh `mauAm(den, { lanh: [[x, y, r, 0.22]] })`; đèn trên đò chỉ khi truyện có đèn | vũng ấm ngay trên mặt / tay / vật bị lật; lộ mặt ma thì mặt ma (lạnh) sáng rõ nhất |
| Đèn | quầng ấm tự thêm ở đèn thật (đêm) | vũng ấm do `mauAm` đặt tay | vũng ấm chỉ ở đèn thật; cảnh không có đèn máy nâng vùng tối thêm nhưng **không vượt 0,35** |
| Người | da ấm, viền trăng lạnh (ngoài trời) / viền ấm theo đèn (trong nhà), áo riêng từng vai | như thường, người vẫn tách nền | như thường; ma giữ lạnh |

- **Hook**: không mở bằng khung tối đục chỉ có lưng người (anh bắt 2026-12-12).
- **Twist**: tối hơn cảnh thường là đúng ý, nhưng không tối bệt — mắt phải thấy ngay chỗ bị lật.

## 6. Ảnh bìa
Nền đen 60–65 %, đỏ tươi 2–7 % (chỉ chữ dòng 2 `#C01E24` và một điểm nhấn), trắng lạnh 2–5 %; nhân vật nửa trái, chữ nửa phải, 2–3 dòng × 1–2 từ, dòng 1 `#DDE5E9`. Đỏ tươi **chỉ** được dùng ở ảnh bìa, không bao giờ trong video.

## 7. Quy trình dùng bảng màu
**Khi viết `canh.js`**
1. Mỗi cảnh: chọn tông theo mục 2 (mặc định không ghi gì). Cảnh hook / twist mới ghi `tong: 'am'` + `mauAm`.
2. Mỗi cảnh một nguồn sáng thật; đặt `bong` của người theo phía nguồn sáng.
3. Lấy màu chỉ từ tờ này + `BANG-MAU.json`. Màu mới chưa có trong bảng → không tự chế: hỏi anh.

**Khi soát (trước khi dựng, và trong bước 5 của `luat/SOAT.md`)**
4. `node cong-cu/soat_loi.js <chương>` sạch. Máy chặn: tông lạ · độ sáng ngoài 0,15–0,55 (thường) / 0,10–0,35 (hook, twist) · đỏ tươi > 0,3 % · trắng tinh > 1 % · **hai vai sống khác nhau trong một cảnh mặc áo gần cùng màu** (ΔE < 12; đổi `AO_PHIM`; đám đông cố ý cùng đồng phục thì ghi `cungAo: 'lý do'` vào cảnh — máy chuyển thành CẦN KIỂM) · **chương 00 cảnh 1 không có điểm sáng rõ dưới chân trời** (< 1000 điểm sáng; soát cả khung đầu tiên, 40 %, 90 %) · **ống tay áo / áo vẽ tay trong `canh.js` không đúng màu áo một vai đã vẽ trong chương** (sửa màu áo thì sửa cả ống tay áo) · **da lạnh cũ `#B2BDC2` / `#B7BBBE` ghi thẳng trong `canh.js` / `bo-canh.js`** — tay, mặt vẽ tay của người sống dùng `DA_SONG()` (ngày `#C9BDAD`, đêm `#D6BB9C`), ma dùng `#A9B3B7`. **Đo trên khung thật (anh chốt 2026-12-12 — "phải chuẩn")**: (1) áo của người vẽ không có trong bảng màu áo (tủ đồ `TU_DO` + dàn diễn viên + `BANG-MAU.json` `nhan_vat.vai` / `ao_mau_phim_<phim>`; màu áo mới phải anh duyệt rồi ghi vào JSON) · (2) `daMau` lạ (người sống để máy tự tô da; ma `#A9B3B7`, tay ma `#6C4747`) · (3) **người chìm vào nền**: màu trong viền người và nền sát bên cách nhau ΔE Lab < 5 (người cao ≥ ~1500 ô đo, phần thấy được ≥ 50 %; cố ý cho chìm thì cảnh ghi `chimNen: 'lý do'` — máy chuyển thành CẦN KIỂM) · (4) **sàn / đất / nước sáng ngang hoặc hơn người** trên > 8 % khung (nửa dưới khung, cảnh thường) · (5) mảng chói trắng L* > 85 ngoài người > 5 % khung · (6) **mảng đen kịt** > 25 % khung.
**Cổng dựng**: `xuat.js --chuong` **từ chối dựng** khi `soat-loi.txt` không sạch, không soát đủ mọi cảnh, hoặc cũ hơn bất kỳ tệp vẽ / luật nào (`canh.js`, `bo-canh.js`, `kenh/nhan-vat.js`, `do-nghe/*.js`, `soat_loi.js`, `BANG-MAU.json`, `khung.html`). Cổng gửi (`chan_gui.py` → `kiem_soat.py`) chặn gửi video khi `soat_loi.js` chưa sạch. Không có cách vượt.
5. Mở tờ soát, đi **8 ô màu** cho mọi cảnh: (a) chủ thể sáng nhất · (b) người tách nền · (c) không gì chói hơn người · (d) ma ≠ người · (e) cây / tre đêm tối và ngả lam · (f) đỏ chỉ trên đồ tâm linh · (g) mỗi vai một họ màu áo, không hai vai cùng xám / cùng xanh · (h) đúng loại cảnh mục 5 (hook có điểm sáng ở khung đầu, twist vũng ấm chỉ ở đèn thật, cảnh thường màu tự nhiên). Ghi số cảnh vướng vào `TIEN-DO.md`.
6. Báo anh bằng con số: "màu: X cảnh đã soi, Y cảnh sửa".

**Khi đổi bảng màu (sửa bộ vẽ hay tờ này)**
7. **Không sửa bộ vẽ khi đang có lượt dựng chạy** — máy đọc lại bộ vẽ giữa chừng, video sẽ lẫn màu cũ và mới (lỗi 2026-12-11).
8. Chép bản cũ ra trước; làm **ảnh trước / sau từ cảnh thật** (ít nhất hook, một cảnh đêm có cây, một cảnh có người + ma); gửi anh duyệt. Chưa duyệt thì không dựng.
9. Anh duyệt → ghi số mới vào `BANG-MAU.json` + tờ này (mục 8) + bảng lịch sử; vẽ lại bảng nhân vật (`bang_nhan_vat.js`, `bang_tu_the.js`) và chép vào `bo/bang-nhan-vat/`; rồi mới dựng video.
10. Video đang làm dở: hỏi anh áp màu mới cho video này (dựng lại hết) hay từ video sau.

## 8. Giá trị đã chốt
| Mục | Giá trị | Ở đâu trong mã |
|---|---|---|
| Da người sống (ngày / trong nhà) | `sang #D0C6B8` · `tai`, `vang #C9BDAD` · `ngam`, `gia #C1B3A2` — cũ `#B2BDC2` (xám xanh, bỏ; giữ ở `NV2_DA_CU` làm da ma khi cần) | `NV2_DA` trong `do-nghe/nguoi-kenh.js` |
| Da người sống (đêm) | `sang #DCC4A8` · `tai`, `vang #D6BB9C` · `ngam`, `gia #CDAF90` — máy tự đổi khi `kdSang` là cảnh đêm (`dem`, `denDau`, `denPin`, `denXe`) | `DA_DEM` trong `do-nghe/bang-mau.js` |
| Da ma | `#A9B3B7` (lạnh) / `#6C4747` (che mặt) — không đổi | `maTham` trong `bo-canh.js` từng phim, `daMau` |
| Cây / tre đêm | thân `#33474C`, lá `#28393F` (cũ `#22382a` / `#1a2a20`, xanh lá) | `kdTre` trong `do-nghe/kinh-di.js` |
| Viền trăng | cảnh đêm, người sống không có `daMau`: viền dày `max(2,2; min(5; 3·cỡ người))` px phía nguồn sáng, màu `#D6E2F2` (trăng) hoặc `#FFD49E` (trong nhà, chỉ có đèn), đậm 65 % (`DN_VIEN_TRANG`) | hàm bọc `nguoi()` trong `do-nghe/bang-mau.js` |
| Quầng ấm quanh đèn (đêm) | `#FFA854`, đậm 24 %, bán kính 160–380 px; chỉ khi thấy lõi đèn (≥ 8 điểm sáng ≥ 190, đậm màu ≥ 0,4 trong ô 64 px) | `diemAm`, `loiDen` trong `do-nghe/bang-mau.js` |
| Nến bàn thờ | thêm quầng `#FFA050` bán kính 190, đậm 22 % | `kdBanTho` trong `do-nghe/kinh-di.js` |
| Da người sống vẽ tay (tay cận, ngón tay) | `DA_SONG()` → ngày `#C9BDAD`, đêm `#D6BB9C`; cấm ghi thẳng `#B2BDC2` | `do-nghe/bang-mau.js` (`window.DA_SONG`) |
| Tủ đồ `TU_DO` đổi màu (anh duyệt 2026-12-12) | `XE_OM` áo nâu xám ấm `#625C4E`, mũ `#43405A` (trước xám xanh lạnh, gần màu ma) · `VIENG_TANG` xám than ấm `#3E3A36` (trước đen `#1D252F` chìm nền đêm); cả hai cách mọi áo Chèo đò đêm ΔE ≥ 13 | `do-nghe/nguoi-kenh.js` (`TU_DO`) |
| Đêm trong nhà chỉ có đèn (anh 2026-12-12: đèn bạc, góc tối bị nâng, loá) | máy tự nhận (`kdSang` đêm có `den`, không trăng): đích sáng 0,28 (thay 0,38), kéo sáng ≤ 1,15, chỉ nâng tối khi khung < 0,17; bóng đèn thấy được nhuộm lửa ấm `#FFC27A` sau khâu màu; quầng tự thêm quanh đèn `denDau` chỉ 0,07 (đèn mẫu đã có quầng). Lõi lửa tự vẽ muốn giữ cam: `window.DN_LOI_DEN = [[x, y, r ≤ 40, màu]]` trong `ve()` → vẽ sau khâu màu (màu kẹp ấm, không trắng tinh) | `do-nghe/bang-mau.js` (`toMau`, `bongDen`, `loiDenSau`) |
| Điểm sáng hook | vệt trăng loáng nước `loangTrang` (18 vệt, dài 420, `#E8EEF8`) + vũng trăng lạnh `lanh` (`rgba(185,205,235,0,22)`) | `do-nghe/bang-mau.js`; gọi trong `canh.js` chương 00 |
| Lớp `tu_nhien` | độ sáng đích ≈ 0,38, nâng vùng tối mạnh hơn, đậm màu ngày ≈ 0,34 / đêm ≈ 0,30, phủ ấm `#6e6a5e` 12 % | `do-nghe/bang-mau.js` |
| Lớp `am` tự động | không có đèn thật thì nâng vùng tối 0,68–0,78 nhưng lùi về 0,55 nếu khung sáng quá 0,32 | `mauAmTuDong` trong `do-nghe/bang-mau.js` |
| Áo riêng từng vai — mẫu phim *Chèo đò đêm* | Nhân chàm `#3A4E6E` · ông lái đò nâu vàng `#7E6244` · bà buôn tím mận `#5B3E50` · ông Hai Lực (trẻ + già) nâu đỏ sẫm `#5C4038` · người làng ô liu sẫm `#5E5A2E` · bạn Nhân xanh rêu `#3E5A4A` | `AO_PHIM` trong `ket-qua/cheo-do-dem/bo-canh.js` |
| Mặt sợ (người sống) | tái phủ `#8E9A9C` ≤ 0,28 · bóng gắt multiply `#3A3036` ≤ 0,38 (chỉ đêm có `KD_NGUON`) · lòng trắng `#D8D2C4` · quầng `#5A4A50` ~0,35 · mồ hôi `#D6E2F2` | `dauNguoi` / `_matNV2` trong `do-nghe/nguoi-kenh.js` |

## 9. Lịch sử
| Ngày | Đổi gì | Vì sao |
|---|---|---|
| 2026-12-10 | Bảng 1.0–1.2: tông theo cảnh (lanh_toi mặc định, do_tram 30 %), rồi `am` làm tông chính | đo từ kênh mẫu |
| 2026-12-11 | `tu_nhien` mặc định; `am` chỉ hook + twist; bỏ tông nhuộm cũ | anh: nhuộm cả chương đau mắt |
| 2026-12-12 | 2.0: tờ luật duy nhất; da người sống ấm, ma lạnh; cây đêm tối ngả lam; người tách nền (viền trăng); hook có điểm sáng; quy trình đổi màu | anh: "video phải màu thật đẹp" — soi ch00/ch02 thấy ma–người cùng màu, tre chói, áo chìm, hook đục |
| 2026-12-12 (chiều) | Điền giá trị 2.0 (mục 8); mục 5 thành bảng ba loại cảnh; áo riêng từng vai; quầng ấm chỉ ở đèn thật; tre đêm; da ma giữ lạnh | anh xem ảnh trước/sau lần 1–3 + áo trên cảnh thật Chèo đò đêm, bảo sửa cho hoàn hảo rồi ghi luật |
| 2026-12-12 (tối) | Mặt sợ: tái, bóng gắt nửa mặt đêm, lòng trắng, quầng (mục 8) | anh duyệt bộ nhân vật kinh dị; luồng màu cho số |
