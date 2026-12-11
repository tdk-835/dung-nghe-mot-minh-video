# BẢNG MÀU KÊNH VÀ LUẬT DÙNG — BẮT BUỘC (phiên bản 2.0, anh chốt 2026-12-12)

Đây là **tờ duy nhất** nói về màu. Chỗ nào khác (HINH.md, CLAUDE.md, SKILL.md, NHAN-VAT.md) chỉ trỏ về đây; khác nhau thì tờ này đúng.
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
| **Cây, tre, lá ban đêm** | **tối và ngả lam**, sáng kém người đứng cạnh; chỉ mép lá hứng trăng mới sáng | xanh lá tươi / dạ quang ban đêm (anh bắt 2026-12-12: tre ch02 chói hơn người) |
| **Nhà, gỗ, đò** | nâu gỗ ấm (`#3B2C1F`–`#54402A`), có vân | gỗ xám như đá |
| **Người sống — da** | **trung tính hơi ấm**, không xám xanh (giá trị chốt: xem mục 8) | da xám xanh giống ma |
| **Người sống — áo** | theo kiểu vai (NHAN-VAT.md), **sáng hơn nền sau lưng ít nhất một bậc**; đêm có **viền trăng** mảnh ở mép người phía nguồn sáng | áo cùng độ sáng với nền (người chìm — anh bắt 2026-12-12) |
| **Ma** | lạnh: xám xanh nhợt / thân tối `#3B2427`, tóc `#030100`, tay `#6C4747`; một con ma một bộ áo từ đầu tới cuối | ma ấm như người; áo trắng sáng loá |
| **Nguồn sáng** | vàng cam mềm (`#FFC27A` quầng, `#FFCF7A` lửa), chỉ quanh nguồn sáng thật | quầng cháy trắng, ánh sáng không có nguồn |
| **Đồ tâm linh** | đỏ rút màu (`#8A3A32` nhang, `#8A4A44` giấy đỏ, `#6B3F39` khăn thờ), vàng mã `#AD925B` | đỏ tươi trên đồ thường |
| **Phụ đề** | trắng lạnh `#DDE5E9` trên nền đen mờ, ≤ 2 dòng, không tên người nói | chữ khác ở 180 px đáy |

## 4. Tương phản bắt buộc (soi bằng mắt mỗi cảnh)
1. **Chủ thể sáng nhất khung** (người chính, hoặc vật manh mối) — mắt người xem rơi đúng chỗ đó đầu tiên.
2. **Người tách nền**: thu nhỏ khung bằng ảnh điện thoại vẫn thấy rõ dáng người. Không thấy → nâng áo một bậc / thêm viền trăng / đặt nguồn sáng sau lưng.
3. **Không gì chói hơn người** ở cảnh thường: cây, nước, trăng, đèn không được kéo mắt ra mép khung.
4. **Ma ≠ người**: cảnh có cả người lẫn ma (kể cả ma mờ phía sau) thì nhìn màu da là phân biệt được.

## 5. Hook và twist
- **Hook (chương 00)**: tông `am`, nhưng phải có **một điểm sáng rõ** ngay khung đầu (mặt nước loáng trăng, đèn trên đò, đèn dầu) để mắt có chỗ bám; không mở bằng khung tối đục chỉ có lưng người (anh bắt 2026-12-12).
- **Twist**: tông `am`, vũng sáng ấm đặt ngay trên mặt / tay / vật bị lật. Twist lộ mặt ma thì mặt ma là chỗ sáng (lạnh) rõ nhất khung.

## 6. Ảnh bìa
Nền đen 60–65 %, đỏ tươi 2–7 % (chỉ chữ dòng 2 `#C01E24` và một điểm nhấn), trắng lạnh 2–5 %; nhân vật nửa trái, chữ nửa phải, 2–3 dòng × 1–2 từ, dòng 1 `#DDE5E9`. Đỏ tươi **chỉ** được dùng ở ảnh bìa, không bao giờ trong video.

## 7. Quy trình dùng bảng màu
**Khi viết `canh.js`**
1. Mỗi cảnh: chọn tông theo mục 2 (mặc định không ghi gì). Cảnh hook / twist mới ghi `tong: 'am'` + `mauAm`.
2. Mỗi cảnh một nguồn sáng thật; đặt `bong` của người theo phía nguồn sáng.
3. Lấy màu chỉ từ tờ này + `BANG-MAU.json`. Màu mới chưa có trong bảng → không tự chế: hỏi anh.

**Khi soát (trước khi dựng, và trong bước 5 của `luat/SOAT.md`)**
4. `node cong-cu/soat_loi.js <chương>` sạch (máy chặn: tông lạ, độ sáng ngoài 0,15–0,40, đỏ tươi > 0,3 %, trắng tinh > 1 %).
5. Mở tờ soát, đi **6 ô màu** cho mọi cảnh: (a) chủ thể sáng nhất · (b) người tách nền · (c) không gì chói hơn người · (d) ma ≠ người · (e) cây / tre đêm tối và ngả lam · (f) đỏ chỉ trên đồ tâm linh. Ghi số cảnh vướng vào `TIEN-DO.md`.
6. Báo anh bằng con số: "màu: X cảnh đã soi, Y cảnh sửa".

**Khi đổi bảng màu (sửa bộ vẽ hay tờ này)**
7. **Không sửa bộ vẽ khi đang có lượt dựng chạy** — máy đọc lại bộ vẽ giữa chừng, video sẽ lẫn màu cũ và mới (lỗi 2026-12-11).
8. Chép bản cũ ra trước; làm **ảnh trước / sau từ cảnh thật** (ít nhất hook, một cảnh đêm có cây, một cảnh có người + ma); gửi anh duyệt. Chưa duyệt thì không dựng.
9. Anh duyệt → ghi số mới vào `BANG-MAU.json` + tờ này (mục 8) + bảng lịch sử; vẽ lại bảng nhân vật (`bang_nhan_vat.js`, `bang_tu_the.js`) và chép vào `bo/bang-nhan-vat/`; rồi mới dựng video.
10. Video đang làm dở: hỏi anh áp màu mới cho video này (dựng lại hết) hay từ video sau.

## 8. Giá trị đã chốt
| Mục | Giá trị | Ở đâu trong mã |
|---|---|---|
| Da người sống | *đang chờ anh duyệt ảnh trước/sau (2026-12-12)* — cũ: `#B2BDC2` (xám xanh, bỏ) | `NV2_DA` trong `do-nghe/nguoi-kenh.js` |
| Cây / tre đêm | *đang chờ duyệt* | hàm vẽ tre / cây trong `do-nghe/` |
| Viền trăng | *đang chờ duyệt* | `do-nghe/nguoi-kenh.js` |
| Điểm sáng hook | *đang chờ duyệt* | `canh.js` chương 00 / `do-nghe/` |
| Lớp `tu_nhien` | độ sáng đích ≈ 0,36, bão hoà ≈ 0,30, phủ ấm `#6e6a5e` 12 % | `do-nghe/bang-mau.js` |

## 9. Lịch sử
| Ngày | Đổi gì | Vì sao |
|---|---|---|
| 2026-12-10 | Bảng 1.0–1.2: tông theo cảnh (lanh_toi mặc định, do_tram 30 %), rồi `am` làm tông chính | đo từ kênh mẫu |
| 2026-12-11 | `tu_nhien` mặc định; `am` chỉ hook + twist; bỏ tông nhuộm cũ | anh: nhuộm cả chương đau mắt |
| 2026-12-12 | 2.0: tờ luật duy nhất; da người sống ấm, ma lạnh; cây đêm tối ngả lam; người tách nền (viền trăng); hook có điểm sáng; quy trình đổi màu | anh: "video phải màu thật đẹp" — soi ch00/ch02 thấy ma–người cùng màu, tre chói, áo chìm, hook đục |
