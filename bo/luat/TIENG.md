# LUẬT TIẾNG — ít mà đúng lúc (học sẵn từ các kênh kinh dị 2D lớn)

- **Nền thở theo cảnh (anh chốt 2026-12-12)**: nhạc 0,09 + tiếng đêm 0,055 (bước dựng tự đặt), nền nơi chốn `am` 0,12 — giọng vẫn là chính nhưng nền là nửa nỗi sợ: thường thấp hơn giọng 24–26 dB, đoạn dồn trước hù dâng dần, im hẳn 1–2 giây trước cú hù rồi mới nổ. Cũ 0,07/0,04 và 28–30 dB cố định nghe hiền, đoạn lặng thành trống.
- **Mỗi người một giọng**: người kể một giọng, mỗi nhân vật một giọng riêng khai trong `<dự án>/bang-giong.json` (`doc_giong.py` dừng nếu 2 người trùng giọng). Lời nhân vật luôn là dòng `[thoại: Tên] …` riêng — không để người kể đọc hộ kiểu `cô gọi: đò ơi` (`doc_giong.py` chặn câu người kể có `:` + lời hay ngoặc kép).
- **Cú giật máy = cú bass**: mỗi Jump_Punch_Shake có 1 tiếng trầm đúng giây đó.
- Nhạc nền có sẵn: `ke` (kể đều, rợn nhẹ — mặc định) · `cang` (trầm tối, cho chuyện dồn dập). Bước dựng tự trộn nhỏ dưới giọng + tiếng đêm rất nhỏ.
- **Loại mới (2026-12-12)**: `rung` điện thoại rung trên bàn (2 hồi/cuộc, cach ≈ 2) · `chuong` chuông đồng "boong" ngân · `ho` ho khan · `but` ngòi bút sột soạt. `toe` rơi tõm xuống nước · `vung` vùng vẫy đập nước. Nền nơi chốn: `song` sông đêm · `dem` gió đêm ngoài trời · `tre` gió lùa bụi tre · `quan` trong nhà/quán (đêm 0,12 · ngày 0,08) · `cho` chợ ban ngày lao xao · `lang` làng ban ngày gió nhẹ.
- **3-5 tiếng động riêng mỗi chương**, mỗi tiếng gắn với một VẬT trên hình hoặc một chữ trong lời (tiếng gõ đúng 3 lần nếu lời nói "ba tiếng", tiếng nước nhỏ giọt, tiếng dép, cửa gỗ kẽo kẹt, gió lùa). Tạo trên máy (không tốn credit), chọn `loai`: `go` gõ cửa · `tim` tim đập · `buoc` bước chân · `giot` giọt nước · `dap` cửa đập · `gio` gió lùa · `keo` cửa kẽo kẹt · `u` ù trầm dồn căng · `cheo` sào gỗ khua nước · `song` sông đêm vỗ mạn · `hu` cú hù. `so` = số lần, `cach` = giây giữa 2 lần.
- **Tiếng nước (anh chốt 2026-12-10)**: cảnh trên sông / bến có tiếng `song` rất nhỏ (âm 0,05) phủ cả cảnh; cảnh có người chèo thêm `cheo` — tiếng SÀO GỖ khua nước (rào nước + bõm trầm + nước nhỏ khỏi sào), KHÔNG tiếng ngân kim loại, nhỏ (âm 0,14) chỉ lẫn sau giọng. Không tự gõ tay: chạy `node cong-cu/tieng_nuoc.js <dự án>` (tự dò cảnh, ghi tieng.json) rồi `python cong-cu/tieng_dong.py <dự án>`.
- **Cú hù**: một tiếng đập trầm, đặt đúng lúc hình hiện (lệch ≤ 0,1 giây), thêm `"hu": true` → nhạc tự tắt 0,3 giây ngay trước rồi nhỏ lại 4 giây sau.
- Trong khoảng `[lặng]` trước câu sợ nhất: cho 3-4 tiếng đều nhau cách 0,8-1 giây (tim đập trầm hoặc tiếng gõ), rồi im hẳn, rồi mới đến câu / cú hù.
- Tiếng đè lên giọng thì `am` ≤ 0.4. Tiếng hù 0.7-0.9.

Ví dụ `<dự án>/tieng.json` (`chuong` = số chương, `canh` = cảnh trong chương):
```json
[ {"ten": "nuoc-nho", "loai": "giot", "so": 5, "cach": 1.1, "chuong": 1, "canh": 4, "giay": 0.3, "dai": 6, "am": 0.35},
  {"ten": "tim", "loai": "tim", "so": 4, "cach": 0.95, "chuong": 1, "canh": 5, "giay": 0.1, "dai": 4, "am": 0.6},
  {"ten": "hu", "loai": "hu", "chuong": 1, "canh": 5, "giay": 3.2, "dai": 2, "am": 0.8, "hu": true} ]
```

## Trộn B (anh chốt 2026-12-12) — `xuat.js --ghep` tự làm, tieng.json chỉ khai
| Lớp | Lúc có lời | Lúc ngưng lời | Cách khai |
|---|---|---|---|
| Giọng | mốc 0 dB | — | cả bài −14 LUFS, đỉnh −1,5 dB |
| Nền nơi chốn | −24…−26 dB | −15…−18 dB | `"nen": true`, `giay: -0.5` (vào trước hình), `dai` = cảnh + 1 s (gối cảnh sau), `am` 0,12 (trong nhà ban ngày 0,08); đoạn dồn 9–3 s trước hù máy tự dâng nền ×1,4 rồi tắt sớm |
| Nhạc `ke`/`cang` | −22…−24 dB | ≈ −16 dB | nhac.json |
| Tiếng theo động tác (chèo, bước) | −12…−15 dB | −10 dB | `am` 0,14–0,3 |
| Tiếng của truyện (gõ, chuông, rung) | đặt vào KHOẢNG HỞ giữa câu | −6…−10 dB | đè giọng thì `am` ≤ 0,4 |
| Cú hù | đỉnh trên giọng 3–6 dB | — | `"hu": true`, `am` 0,7–0,9 |

1. **Nền đổi theo nơi chốn**: cảnh sông/bến do `tieng_nuoc.js` tự gắn `song` liền cả cảnh (cảnh chèn cận nằm giữa hai cảnh sông cũng tính là sông); cảnh khác khai tay `dem`/`tre`/`quan`. Chương đã có nền thì tiếng đêm chung (`nen-dem`) tự tắt trong chương đó.
2. **Im thật trước cú hù**: mọi lớp trừ giọng tắt dần 0,25 s → im hẳn 1,2 s (luật 1–2 s, anh chốt 2026-12-12; cũ 0,9 s) → hù → im tiếp 1 s rồi trở lại dần 1,5 s; nhạc nhỏ 40 % trong 4 s sau hù.
3. **Tiếng động nén nhẹ theo giọng** (ratio 3, cũ 6) — nên đặt tiếng vào khoảng hở chứ không trông vào nén.
4. **Trái–phải**: `"ben"` −1…1 theo vật trên khung (x < 700 → −0,3…−0,6; x > 1220 → +0,3…+0,6). Nền tự nới rộng hai tai (Haas 14 ms); giọng giữa.
5. **Chia dải**: nhạc khoét 3 kHz −4 dB, cắt < 40 Hz; nền cắt < 80 Hz; tiếng động cắt < 60 Hz (trừ `tim`/`u`/`dap`/`hu`).
6. **Vang theo không gian**: `"vang": "song"` (thoáng, vang ít) · `"nha"` (nhà gỗ/gạch, vang ngắn) · `"dai"` (giếng, miếu, gầm cầu).
7. **Nền liền**: một mục nền cho cả cảnh (tối đa 90 s), không cắt khúc 10 s. **Nền lấy từ tệp chung trên git** `tai-nguyen/nen/<loai>.mp3` (60 s, lặp liền) — `tieng_dong.py` cắt từ đó; thêm/đổi nền: sửa `LIEN` rồi `python cong-cu/tao_nen.py --lai`, nghe, đẩy git.
8. **Soát cuối**: xuat.js in LRA (đích 8–12 LU); soat_ky_thuat −14 LUFS / đỉnh ≤ −1,5; nghe cả tai nghe và loa điện thoại.

Mẫu: `{"ten":"c0b-guoc-4a","loai":"go","so":1,"chuong":0,"canh":4,"giay":0.3,"dai":1.2,"am":0.42,"ben":-0.25,"vang":"song"}` · `{"ten":"c0b-quan-10","loai":"quan","nen":true,"chuong":0,"canh":10,"giay":-0.5,"dai":8.2,"am":0.12}`

## Quy trình làm tiếng một truyện (anh chốt 2026-12-12) — làm sau khi cảnh đã chốt, trước khi trộn
1. **Đọc trước (Luật số 0)**: tờ này, `GIONG.md` mục nén, `SOAT.md` phần tiếng; `cong-cu/tieng_dong.py`, `tieng_nuoc.js`, `tao_nen.py`, phần trộn trong `dung/xuat.js`.
2. **Đi từng cảnh (spotting)** — mỗi chương đọc `loi.md`, `giong/moc.json`, `canh.js`, `soat-canh.md`; ghi cho mỗi cảnh: NƠI (sông/bến · trong nhà đêm/ngày · sân/đường làng · chợ · bờ tre), VẬT phát tiếng + giây (lấy từ mốc trong canh.js: `m.loiTu`, `loiCuoi(m,f)`, mốc giật), chữ trong lời gọi tiếng.
   Mốc: bd[0]=0, bd[i]=bat_dau−lang_truoc−0,1; cảnh dài L = bd[i+1]−bd[i]; `giay` tính từ đầu cảnh.
   Nhiều chương: mỗi chương một luồng phụ CHỈ ĐỌC (mẫu giao việc `luat/TIENG-DE-XUAT.md`), ghép bằng `python cong-cu/ghep_tieng.py <dự án> <N> <thư mục đề xuất>`, ghi đề xuất `chNN.json` + `chNN.md`; MỘT luồng duy nhất ghi `tieng.json`.
3. **Khai tieng.json** (ghi tệp tạm rồi đổi tên): tiếng riêng 3–5/chương (chương dài được hơn), hù lệch hình ≤ 0,1 s, "ba tiếng" đúng 3, [lặng] trước câu sợ nhất 3–4 nhịp rồi im; `ben`, `vang` theo hình; nền tay (`dem`/`tre`/`quan`/`cho`/`lang`, tên `c<N>b-…`) cho MỌI cảnh không ở sông. Cảnh sông khai tay (máy dò sót) dùng `loai: song`, `nen: true`, tên `c<N>b-song-…`.
4. **Gắn nước tự động**: `node cong-cu/tieng_nuoc.js <dự án> <chương…>` — nền sông + chèo cho cảnh sông (cảnh kẹp giữa hai cảnh sông cũng tính, trừ cảnh đã có nền tay). Chỉ xoá/ghi mục máy (`c<N>-song/cheo-…`).
5. **Tạo tiếng**: cảnh đổi độ dài thì XOÁ tệp cũ trong `tieng/` của chương đó trước (tên trùng sẽ bị bỏ qua) → `python cong-cu/tieng_dong.py <dự án>`. Nền cắt từ `tai-nguyen/nen/*.mp3` (trên git).
6. **Máy soát tiếng (bắt buộc, trước khi trộn)**: `python cong-cu/soat_tieng.py <dự án>` → `soat-tieng.txt` phải ĐẠT (không mục trỏ cảnh không có, không thiếu/cũ tệp, mọi cảnh có nền, hù am đúng, không tiếng kêu trong 1,2 s im trước hù); đọc hết mục CẦN XEM; nó ghi luôn chương nào CẦN TRỘN LẠI TIẾNG.
   **Trộn + soát**: `xuat.js --ghep <dự án> --chi NN` — không được còn dòng "⚠ bỏ tiếng"/"⚠ thiếu tiếng"; −14 LUFS, đỉnh ≤ −1,5; nền ở khoảng lặng thấp hơn giọng 15–18 dB (đo RMS 2 s trong khoảng lặng); lúc có lời nền thấp hơn giọng 24–26 dB, lời vẫn rõ trên loa điện thoại; nghe tai nghe + loa điện thoại. Gửi anh mẫu nghe trước khi áp cả truyện.
7. **Thiếu loại tiếng**: thêm vào `LOAI`/`LIEN` trong `tieng_dong.py` (tạo trên máy, không tốn credit), xem phổ + nghe thử; nền mới thêm vào `NEN` của `tao_nen.py`, chạy `tao_nen.py`, rồi đẩy git (tệp nền phải nằm trên git để truyện sau dùng đúng tiếng đã duyệt).

**Cấm trong nền (anh bỏ 2026-12-12, "tít tít váng đầu")**: không dùng tiếng tổng hợp có cao độ đều (dế, chim, côn trùng bằng sóng sin) — nghe ra tiếng bíp điện tử. Nền chỉ là tiếng ồn có lọc (gió, nước, phòng lặng, lao xao). Muốn dế/chim thật thì phải dùng tiếng thu sẵn, anh duyệt trước.

## Nâng cấp kiểu xưởng phim (2026-12-12)
- **Nền nhiều lớp** (`tao_nen.py` bảng CHI_TIET): nền xa + lớp chi tiết gần dâng lên thưa, không đều (nước vỗ, gió giật, lá xào, gió lùa khe cửa). Chỉ dùng tiếng ồn có lọc.
- **Ghép lớp tiếng chính** (`tieng_dong.py`): `hu` = tiếng hù gốc + tiếng trầm rơi 50→28 Hz + đuôi vang tối; `go` = thân gỗ + "thịch" trầm + vỏ + tiếng khô; `dap` = gió ván + trầm + gỗ va + tiếng chát.
- **Nhạc theo cảnh** (`xuat.js`): nền dùng `ke`; từ 2 cảnh trước mỗi cú hù tới 4 s sau hù chuyển sang `cang` (hoà 2,5 s); 6 s trước hù nhạc dâng dần ×1,8 rồi cổng im cắt. Chỉnh tay trong `nhac.json`: `"doan":[{"chuong":N,"canh_tu":a,"canh_den":b,"bai":"ke"|"cang"|"im"}]` (`"im"` = tắt nhạc đoạn đó); `"theo_canh": false` = về một bài cả truyện.
- **Khớp hình trên video thật** (`soat_tieng.py` mục 7): với mỗi cú hù, đọc `hinh.mp4` trong ±1 s, tìm khung đổi mạnh nhất. Lệch > 0,1 s = LỖI, và máy báo luôn số giây cần dời. Hình không đổi = CẦN XEM. `hinh.mp4` cũ hơn `canh.js` = CẦN XEM (dựng lại hình rồi soát).
- **Kho tiếng thật**: `tai-nguyen/tieng-that/<loai>/` (2–4 tệp mỗi loại + `NGUON.txt`). Có tệp thì `tieng_dong.py` dùng tiếng thật, không tự tạo; tiếng lẻ lặp lấy mỗi lần một tệp. Danh sách cần và thứ tự ưu tiên ở `tai-nguyen/tieng-that/CAN.md`. Mỗi tệp anh nghe duyệt trước khi đẩy git. Đổi kho thì xoá `tieng/<ten>.mp3` của loại đó rồi chạy lại `tieng_dong.py`.

## Kinh dị — tiếng phải làm SỢ, không chỉ sạch (anh duyệt 2026-12-12)
1. **Chênh to–nhỏ:** 6 s trước mỗi cú hù nhạc lùi còn một nửa; cú hù to hơn bản trộn ×1,5 (`HU_TO` trong `xuat.js`), trần trộn 0,9. Máy in LRA bản trộn và LRA riêng giọng kể: **đích là trộn ≥ giọng**. Đo chương 00 Chèo đò đêm: giọng 6,7, trộn 6,7 → chênh to–nhỏ do giọng quyết; nền, ù, hù không đẩy được (hù chỉ 1 s, LRA đo cửa sổ 3 s). **Giọng thì thầm đoạn dồn (anh chốt 2026-12-12 "Hạ 3 dB"):** máy trộn hạ giọng kể 3 dB (`GIONG_HA` 0,708) suốt đoạn dồn — từ đầu cảnh cách cảnh hù 2 cảnh (ít nhất `DON` 10 s trước hù), xuống trong 2 s, giữ tới 0,5 s sau hù, trả lại trong 2 s. Chỉ trong máy trộn: không đọc lại giọng, không sửa `giong.mp3`. Đo 2026-12-12: chương 00 LRA 6,7 → 7,2 (giọng 6,7); chương 04 4,5 = 4,5 (giọng 4,3 — đoạn dồn ~15 s / 3,5 phút, đo thật thấy giọng nhỏ đi 2,7 dB). LRA cả chương chỉ nhích khi đoạn dồn chiếm phần lớn chương; cú hù vẫn bật lên rõ hơn ở mọi chương.
2. **Lớp gây bất an** (tự động trong `xuat.js`, chỉ tiếng ồn có lọc): ù trầm 28–170 Hz suốt đoạn căng (cùng đoạn nhạc `cang`, mức `DRONE` 0,6) + tiếng xì dâng dần 8 s trước mỗi hù (`RISER` 0,9 — chốt sau trộn thử chương 00; 0,35 cũ gần như không nghe ra, lên theo luỹ thừa 3), cổng im cắt 1,2 s trước hù.
3. **Nhiều kiểu hù:** `"kieu"` trong mục hù: `dap` (đập, tiếng hù gốc ghép lớp) · `no` (nổ trầm) · `rit` (rít rè) · `im` (im bặt). Bỏ trống thì máy chọn theo tên. Hai hù trong một chương không cùng kiểu. **Hù giả** `loai "gia"` (cành gãy / vật rơi khẽ, `am` 0,3–0,4): mỗi chương có hù thì có ít nhất một hù giả trong khoảng hở lời 8–45 s trước hù thật. Hù giả không có cổng im.
4. **Nền dâng rồi tắt sớm (nền thở):** 9–3 s trước cú hù nền nơi chốn + tiếng đêm dâng dần ×1,4 (dồn), rồi tắt dần từ 6 s, im hẳn 3 s trước cú hù ("cả xóm bỗng im"), cổng im toàn lớp 1,2 s; trở lại 1 s sau hù trong 1,5 s.
5. **Tai nhân vật — bóp nghẹt:** tự động 2,5 s sau mỗi hù (ù tai). Khai tay `{"loai":"nghet","chuong","canh","giay","dai","am":0}` cho lúc chìm nước / choáng / ngất. Trong cửa sổ đó mọi lớp trừ giọng kể lọc còn dưới 450 Hz. Mục `nghet` không có tệp.
6. **Dấu tiếng ma:** tiếng báo ma tới (vd. gõ ba tiếng) đánh `"dau_ma": true`. Mọi lần phải cùng `loai`/`so`/`cach` trong cả truyện để người xem học được dấu. Chỉ lần twist / kết được đổi: `"bien_dang": true` (chậm lại, vang `dai`). `soat_tieng.py` báo khi lệch.

Máy soát (`soat_tieng.py` mục 8) báo CẦN XEM: hai hù cùng kiểu · có hù mà chưa có hù giả · dấu tiếng ma lệch. LỖI: `kieu` hù không có.
