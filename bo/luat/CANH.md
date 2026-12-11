# LUẬT CẢNH — vùng miền, quy trình thiết kế cảnh, kỹ thuật vẽ

Áp cho mọi nơi chốn (nhà, phòng, bếp, sân, chợ, bến, đường, đình chùa, nghĩa địa). Anh chốt toàn bộ 2026-12-12. Mẫu chuẩn: gian thờ bản 10 (`TC.gianThoBac` trong `do-nghe/tu-canh.js`).

Anh: "cảnh thiếu rất nhiều đồ… chỉ là tranh, tạo cảm giác rất xấu"; "e phải tìm hiểu nhà có gì các thứ chứ".
Đích: người xem nhìn một giây là biết **ở đâu, năm nào, nhà ai, giàu hay nghèo**. Cảnh phải có người sống ở đó thì ma xuất hiện mới rợn.

## 1. Vùng miền — bắt buộc trước khi vẽ (anh dặn 2026-12-12)
Anh: "vẽ cảnh tuỳ vào truyện theo vùng miền — cảnh nhà, cảnh phòng, cảnh chợ các thứ phải theo vùng miền".
1. Trước khi vẽ: đọc truyện, chốt **vùng** (bảng dưới) + **thời** (trước 1975 / bao cấp 1975–1990 / 1990–2010 / nay) + **giàu nghèo**. Ghi một dòng đầu tờ thiết kế, ví dụ: `Bắc bộ đồng bằng · bao cấp · nghèo`.
2. Mọi nơi chốn (nhà, phòng, bếp, sân, chợ, bến, đường, đình chùa, nghĩa địa) **chỉ lấy đồ trong tủ cảnh của đúng vùng đó**. Không lẫn vùng: không bàn thờ Ông Địa – Thần Tài hay xuồng ba lá trong nhà quê Bắc; không nhà sàn ở đồng bằng; không mái lá dừa nước ở Bắc; không áo bông khăn len ở miền Tây.
3. Vùng chỉ là kiểu chung (Bắc / Trung / Nam, quê / phố, núi / biển). Không gắn tên làng, xã, địa danh có thật (luật sàn).
4. Truyện không nói rõ vùng → hỏi anh, không tự chọn.
Người trong cảnh cũng mặc theo miền / dân tộc: `TU_DO` nhóm `mien`, `dantoc` (`do-nghe/NHAN-VAT.md` mục "Tủ đồ").
5. Soát trước khi gửi có thêm ô **"đúng vùng"**: mỗi món trong cảnh có trong tủ cảnh vùng đó.

## 2. Lỗi cảnh anh đã bắt (2026-12-12) — soát trước khi gửi
- **Đèn dầu** phải ra cây đèn thật cỡ ~30 cm (cao ≈ 1/5 người đứng): bầu dầu, cổ đồng, bóng thông phong, ngọn lửa cam nhỏ. Không dùng đèn mẫu của `'denDau'` (thành cục loá, "đèn quá to"); trong nhà dùng `kdSang('dem', …, { den })` rồi tự vẽ đèn SAU `kdSang`, `window.DN_DIEM_AM = false`. Soát ảnh SAU khâu màu.
- **Đồ nhỏ** phóng to phải ra đúng hình thật (dép từng bị vẽ thành "hai con sên").
- **Đồ sát vách** tính chân theo phối cảnh, chạm sàn (chậu cây từng lơ lửng 45 px).

## 3. Quy trình thiết kế cảnh (anh chốt 2026-12-12)

### Bước 1 — Đọc chuyện, liệt kê nơi chốn
Với mỗi nơi chốn trong truyện, ghi một dòng:
- nơi (gian thờ, buồng, bếp, bến, sông…) · vùng miền · thời kỳ · giờ (ngày / đêm / sáng sớm) · mùa
- chủ nhà là ai, làm nghề gì, giàu hay nghèo (ông lái đò nghèo, nhà cũ)
- chuyện gì xảy ra ở đây: ai đứng đâu, **ma nấp chỗ nào**, vật manh mối nào phải thấy rõ

### Bước 2 — Tìm hiểu nơi thật có gì
Lập danh sách đồ thật của đúng loại nhà / nơi đó (xem mục "Tủ cảnh theo vùng" dưới). Thêm **đồ của nghề** chủ nhà (lái đò: mái chèo, lưới, đèn bão, áo tơi) và **dấu thời gian** (lịch tờ, đồng hồ quả lắc, ám khói, vôi bong, mạng nhện). Ít nhất 12 món cho một phòng.

### Bước 3 — Viết tờ thiết kế BA TẦNG (gửi anh kèm ảnh)
| Tầng | Là gì | Ví dụ gian thờ |
|---|---|---|
| **Xa** (vách hậu) | đồ chính của nơi đó, đặt giữa hoặc theo luật nhà thật; chỗ tối cho ma | tủ thờ giữa gian, hoành phi, câu đối; đồ thờ trên tủ; cửa buồng rèm vén, trong tối đen |
| **Giữa** | chỗ người đứng / ngồi + nguồn sáng + đồ sinh hoạt | bàn gỗ 2 ghế dựa, giỏ ủ ấm, chén, đèn dầu; góc đồ nghề lái đò |
| **Gần** (sát máy, tối, bị cắt mép khung) | tạo chiều sâu, khung nhìn | cánh cửa + cột hiên bên trái, góc chõng tre dưới phải |
| **Ánh sáng** | MỘT nguồn thật (đèn dầu, lửa bếp, trăng qua cửa); góc xa chìm tối; quầng vàng cam, không trắng | đèn dầu trên bàn |
| **Chỗ ma** | góc tối / sau rèm / ngoài cửa sổ — để sẵn từ đầu | cửa buồng tối |
| **Dấu đời sống** | bừa một chút, cũ, ám, vết | vôi bong, ám khói, mạng nhện, nền gạch mòn |

### Bước 4 — Phối cảnh và tỉ lệ
- Phòng trong: phối cảnh một điểm tụ (trần, hai vách bên, nền chạy về một điểm), không vẽ phẳng như phông.
- Người tiền cảnh s ≈ 2,2 (cao ~660 px); đồ đặt đúng tỉ lệ người đứng cạnh (bàn ~0,75 m, tủ thờ ~1 m, chum ~0,7 m).
- Mọi đồ phải **chạm sàn / treo đinh / đặt trên mặt bàn** có bóng đổ — không lơ lửng (bảng "Lỗi anh từng bắt", HINH.md).
- Đồ không che mặt người, không đè lên vật manh mối.

### Bước 5 — Vẽ vào tủ cảnh, mỗi nơi 2–3 góc máy
Mỗi nơi là một hàm có tham số (góc toàn / góc giường / góc cửa, đèn bật / tắt, ngày / đêm). Chương sau gọi lại, đổi góc; không lặp đúng một hình.

### Bước 6 — Soát trước khi gửi
1. Mở ảnh 1920×1080 bằng mắt, phóng to chỗ đèn, chỗ đồ chạm sàn, chỗ chồng lớp.
2. Đo máy: 0 % điểm trắng loá (> 245) quanh đèn; đỏ tươi chỉ trên đồ thờ.
3. 8 ô màu của `luat/BANG-MAU.md` (chủ thể sáng nhất, người tách nền, không gì chói hơn người…).
4. Không chữ Hán / dấu tôn giáo khác lạc chỗ; đồ thờ sạch, ngay ngắn (không bôi xấu bàn thờ).
5. Đèn dầu phải ra **cây đèn thật** cỡ ~30 cm (cao ≈ 1/5 người đứng): bầu dầu, cổ đồng, bóng thông phong, ngọn lửa cam nhỏ. Trong nhà dùng `kdSang('dem', …, { den })` + tự vẽ đèn SAU kdSang, đặt `window.DN_DIEM_AM = false`; không dùng đèn mẫu của `'denDau'` (thành cục loá; anh "rất khó chịu", "đèn quá to", 2026-12-12). Soát ảnh SAU khâu màu.
6. **Đúng vùng** (mục 1): không món nào lạc vùng / lạc thời.
7. Đồ nhỏ phải ra đúng hình thật khi phóng to (dép từng bị vẽ thành "hai con sên"); đồ sát vách bên phải tính chân theo phối cảnh (chậu cây từng lơ lửng 45 px).

### Bước 6b — KỸ THUẬT VẼ để ra cảnh như gian thờ bản 10 (lỗi anh bắt → cách làm)
| # | Việc | Cách làm | Lỗi nếu bỏ |
|---|---|---|---|
| 1 | Phòng có chiều sâu | Một điểm tụ `V`; vách hậu `BX0..BX1, BY0..BY1`; mọi đồ đặt bằng `P(x, y, k)`; chân đồ sát vách bên lấy y sàn theo phối cảnh (`c6NenY`) | đồ lơ lửng, "chỉ là tranh" |
| 2 | Đồ là khối, không là mảng | Mỗi đồ to (tủ, bàn, chõng) vẽ đủ mặt trên + mặt trước + mặt bên theo phối cảnh (`m5Khoi`); gỗ có vân, mắt gỗ, viền sáng mép trên, mặt quay về đèn sáng hơn | "nét vẽ còn đơn giản" |
| 3 | Đồ nhỏ ra hình thật | Phóng to từng món: dép có lòng bàn chân + quai; giỏ ủ ấm đan theo hàng; chiếu cói có sọc; nón có vòng + nan | dép "con sên" |
| 4 | Bóng | Bóng gầm dưới mọi đồ chạm sàn; bóng người + đồ đổ lên vách về phía xa đèn; bóng tiếp đất dưới chân | đồ dán lên, người trôi |
| 5 | Một nguồn sáng | `kdSang('dem', …, { den: [[x, y, r]] })`, r ≈ 500–600; tối dần ra xa đèn (`c6AnhDen`), góc xa chìm; **đèn tự vẽ SAU kdSang** (`m8DenDau`, k ≈ 0,7 ≈ 30 cm), `DN_DIEM_AM = false`; không dùng đèn mẫu `'denDau'` | đèn loá, "đèn quá to" |
| 6 | Người khớp cảnh | Vẽ người qua `m7Nguoi`: tối phía xa đèn, ấm phía gần đèn (nhân cam nhạt, cắt đúng dáng), chừa vùng chân | người như dán, bạc như ma |
| 7 | Ba tầng | Tầng gần sát máy phải là đồ thật nhìn ra được (cánh cửa có pa-nô, cột tròn, góc chõng), tối nhưng có mép bắt sáng | mảng đen vô nghĩa |
| 8 | Chữ trên hoành phi / câu đối | Chữ Quốc ngữ thật (vd "Đức Lưu Quang"), không nét giả trông như chữ Hán | chữ lạ, sai tục |
| 9 | Chỗ ma | Để sẵn một khoảng tối có khung (cửa buồng, rèm), không đặt đồ che | twist không có chỗ |
| 10 | Độ sáng sau khâu màu | Đo ảnh ra: V trung bình ≥ 0,15 (đáy `soat_loi`), trắng > 245 = 0 %. Thiếu sáng thì nới quầng đèn / bớt lớp làm tối, KHÔNG tăng sáng cả khung | cảnh đen kịt hoặc bạc |

**Tủ hàm vẽ: `do-nghe/tu-canh.js`** (nạp sẵn trong khung dựng, chỉ lộ `window.TC`, không đè hàm nào của bộ):
- Cảnh mẫu: `TC.gianThoBac(t, { nguoi: [{ vai, x, y, s, ngoi }], truocNguoi, sauNguoi, hoanhPhi })`: gian thờ Bắc bộ đêm, đèn dầu trên bàn trà, chừa cửa buồng tối cho ma. Chỗ người đã thử: ngồi ghế x 605 y 985 s 2,2; đứng x 1300 y 1010 s 2,25.
- Hàm lẻ: `TC.khoi` (khối phối cảnh), `tuTho`, `banTra`, `sanGach`, `vachHau`, `vachBen`, `cot`, `cuaBuong`, `dep`, `chau`, `phich`, `chong`, `nonTreo`, `chum`, `tranhGa`, `hoanhPhi`, `denDau`, `nguoiKhop`, `bongSan`, `bongNguoiVach`.
- Video sau: cùng vùng thì gọi cảnh mẫu / ghép hàm lẻ; khác vùng thì vẽ cảnh mới theo kỹ thuật 1–10, thêm vào `tu-canh.js` thành cảnh mẫu mới (vd `TC.nhaMienTay`), gửi anh duyệt.

### Bước 7 — Gửi anh
Ảnh trước / sau (cảnh thật trong video ↔ bản mới) + tờ ba tầng. Anh duyệt mới đưa vào bộ cảnh.

## TỦ CẢNH THEO VÙNG

### Bắc bộ đồng bằng — nhà quê ven sông (nghèo, cũ) — đã vẽ thử: gian thờ
| Phòng | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Gian thờ (gian giữa)** | tủ thờ / sập thờ giữa gian, hoành phi, câu đối, bát hương, ảnh thờ, đèn thờ, lọ hoa, đĩa quả, chén nước, ống hương; bàn ghế tiếp khách, ấm chén | lịch tờ, đồng hồ quả lắc, chum lu góc, đồ nghề chủ nhà, cửa buồng rèm vải |
| **Buồng ngủ** | giường / phản, chiếu, màn (mùng) treo 4 góc, gối, chăn bông; cửa sổ song gỗ; đèn dầu đầu giường | rương / hòm gỗ, dây phơi quần áo trong buồng, nón lá, thùng gạo, quang gánh dựng góc, quạt nan |
| **Bếp** | bếp kiềng / bếp đất 3 ông đầu rau, nồi đất, ấm ám khói, ống thổi lửa, củi, rơm | chạn bát tre, gác bếp treo ngô / bắp, rổ rá treo vách, chum tương, vại cà, khói |
| **Hiên / sân** | cột hiên, chõng tre, cửa bức bàn, sân gạch / đất | cây cau, lu nước mưa, giàn mướp, chó nằm, phơi lưới |
| **Bến sông** | bờ đất có lối xuống, bậc / ván bến, cọc buộc đò, đò khác | cỏ bờ, cây gáo / bần, lưới vó, nhà ven sông xa có ánh đèn |

| **Chợ quê Bắc** | lều chợ cột tre mái rạ / lá, sạp tre thấp, quang gánh, thúng mủng, nón lá, mẹt rau, rổ cá | phiên chợ sáng sương, gốc đa đầu chợ, xe đạp thồ (bao cấp), áo bông / khăn len mùa đông |
| **Ngõ / làng** | luỹ tre, ngõ gạch nghiêng, cổng tre / cổng gạch có mái, giếng làng, ao, rơm phơi | đình làng mái cong, cây đa, bờ rào dâm bụt |

### Trung du – miền núi phía Bắc
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Nhà** | nhà sàn gỗ, mái cọ / lá, cầu thang lên sàn, sàn tre / ván, bếp lửa giữa nhà sàn, gác bếp ám khói (thịt treo, ngô giống) | chum rượu cần, khung cửi, gùi, ống nứa đựng nước, chó nằm gầm sàn, trâu dưới gầm (nhà cũ) |
| **Chợ phiên** | dốc đất, lều bạt, ngựa thồ, gùi, váy áo thổ cẩm, chảo thắng cố | sương núi, ruộng bậc thang xa |

### Bắc Trung bộ (vùng gió Lào, bão) – Huế
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Nhà quê** | nhà thấp, mái ngói / tranh đè đá – tre chống bão, vách đất, sân cát trắng, hàng rào | giếng, cồn cát, phi lao, nồi nước chè xanh |
| **Nhà rường Huế** | khung gỗ chạm, mái ngói âm dương, bình phong trước sân, hiên rộng, bàn thờ gian giữa, sập gụ | am thờ ngoài sân, chậu kiểng, cây mít, ao sen |
| **Chợ / bến** | chợ ven sông, đò, nón bài thơ, gánh hàng | cầu gỗ, tháp chuông chùa xa |

### Nam Trung bộ – ven biển
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Nhà làng chài** | nhà mái thấp lợp tôn / ngói đè bao cát chống bão, sân cát, lưới phơi, thúng chai (thuyền thúng), nò, giỏ cá | phi lao, mộ cát, miếu nhỏ thờ cá Ông, đèn măng-sông |
| **Chợ cá / bến** | bãi cát, ghe, thúng chai, rổ cá, đá lạnh, nón lá | sóng, gió, mùi tanh (tiếng động) |

### Tây Nguyên
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Buôn làng** | nhà dài / nhà rông mái cao, đất đỏ bazan, cầu thang khắc, cồng chiêng, ché rượu | rẫy cà phê, gùi, bếp lửa giữa nhà, rừng già |

### Nam bộ – miền Tây sông nước
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Nhà** | nhà ba gian mái lá dừa nước / tôn, vách lá / ván, nền đất, bộ ván gỗ (bộ ván) thay giường giữa nhà, võng, tủ thờ + bàn thờ giữa, **bàn thờ Ông Thiên** (trụ trước sân), **bàn thờ Ông Địa – Thần Tài** góc nhà | lu / khạp nước lớn, cây dừa, bụi chuối, cầu ao, mùng treo, đèn hột vịt |
| **Bến / sông** | xuồng ba lá, ghe, cầu khỉ / cầu dừa, bần, dừa nước, lục bình trôi | bến nước sau nhà, đăng đó |
| **Chợ nổi** | ghe chở hàng, cây bẹo treo hàng, xuồng nhỏ len giữa | nón lá, áo bà ba, khăn rằn |

### Đô thị (phố lớn Bắc / Nam kiểu chung, không tên phố thật)
| Nơi | Đồ phải có | Đồ thêm cho thật |
|---|---|---|
| **Nhà ống / tập thể** | nhà ống hẹp sâu, cầu thang sắt / gỗ, ban thờ trên cao, cửa xếp; khu tập thể: chuồng cọp, hành lang chung | dây điện chằng chịt, xe máy dựng trong nhà, ti vi, quạt cây |
| **Hẻm / ngõ phố** | hẻm hẹp, đèn đường vàng, quán cóc, xe máy | tiếng rao, hàng rong |
