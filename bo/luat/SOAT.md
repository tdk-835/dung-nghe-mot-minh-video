# LUẬT SOÁT — BẢN 4 (anh duyệt 2026-12-12: bản 3 + mức tập trong `soat.json`, animatic BẮT BUỘC chương 00 + twist, mắt anh 8 ô mẫu bắt buộc, vòng giữ chân sau đăng, máy tự chỉnh ngưỡng; bản 3 ở `_loi-cu/SOAT-truoc-ban-4.md`)

Anh: "m check lại rồi mới gửi, t sai thì m đừng có gửi" · "lần trước m check gì mà vẫn sai đc" · "m có quy trình check ko đấy".
Bản 1 có ba chỗ hở. (1) Phần lớn là soi bằng mắt, còn cổng máy chỉ kiểm xem đã làm thủ tục hay chưa. (2) Mỗi cảnh chỉ rút 2 khung, nên lỗi lúc đang cử động bị lọt. (3) Không có phần soát kỹ thuật (độ to, khung đen, khung đứng, chớp sáng, cỡ hình, lệch tiếng) và không soát liền mạch giữa các cảnh.
Bản 2 xếp lại thành **6 tầng soát theo đúng thứ tự làm video**, thêm phần soát kỹ thuật và **bảng "sửa gì thì soát lại gì"**, kèm 3 công cụ mới: `soat_ky_thuat.py` (kỹ thuật), `soat_lien.js` (liền mạch cả truyện), `soat_video.py` bản mới (3 lúc / cảnh + tờ chỗ nối + tờ khung khác thường). Cổng `kiem_soat.py` đòi đủ cả ba.

## 0 · Luật gốc (không đổi)
1. **Soát đủ, không soát mẫu.** Mỗi lần gửi phải mở **mọi cảnh** của **mọi chương** sẽ gửi, lấy từ **video thật** đã dựng, không lấy từ ảnh thử.
2. **Sửa một chỗ thì soát lại theo bảng mục 8**, không chỉ soát chỗ vừa sửa.
3. **Báo bằng con số.** Không có con số tức là chưa soát.
4. **Thấy lỗi thì sửa, dựng lại, soát lại rồi mới gửi.** Không gửi bản "để anh xem trước".
5. **Không chắc thì nói không chắc.** Chưa mở, chưa nghe, chưa đọc thì nói là chưa. **Claude không xem được video đang chạy**: phần "xem liền mạch" thay bằng rút khung dày (tầng 4) + soi chỗ nối. Báo anh rõ là thay như vậy.
6. Lỗi anh bắt mới thì thêm ngay một dòng vào bảng "Lỗi anh từng bắt" (`luat/HINH.md`). Máy đo được thì thêm luôn vào công cụ soát.

**Ký hiệu trong các bảng:** [MÁY] có công cụ · [MẮT] mở ảnh xem · [TAI] nghe.
**Mức lỗi:** **CHẶN** = không được dựng / gửi · **BÁO** = được đi tiếp nhưng phải báo anh · **GHI** = ghi vào `TIEN-DO.md`.

## CỔNG BẮT BUỘC — không có ngoại lệ
Trước khi gửi anh **bất kỳ** video nào (chương, hook, bản ghép, bản điện thoại): chạy
`python cong-cu/kiem_soat.py <dự án> [chương …]`. **Thoát mã 1 = KHÔNG ĐƯỢC GỬI**, kể cả khi anh giục.
Máy kiểm từng chương: chạy lại `soat_loi` + `soat_giong` + `soat_may` (phải sạch) · `soat-ky-thuat.txt` mới hơn video và QUA · `soat_video.py` chạy sau lần dựng cuối (`o.tsv` mới) · `dong.json` mới hơn `canh.js`, có cử động thì có tờ `dong-` · **hai người soát** kết luận TỪNG Ô (`da-mo.txt` + `da-mo-2.txt`), `doi_chieu` KHỚP, không còn ô lỗi · máy nghe (khi đã cài): `soat-nghe.txt` không LỖI, câu CẦN NGHE đã nghe. Cả truyện: `soat-lien.txt` mới hơn mọi `canh.js` / `bo-canh.js`, không còn LỖI, có CẦN KIỂM thì `soat-lien-da-xem.txt` mới hơn nó · `TIEN-DO.md` ghi sau lần mở tờ cuối, có ngày hôm nay (YYYY-MM-DD) · **bộ lỗi mẫu** `.thu-soat-qua.txt` mới hơn mọi máy soát. Bản dài: bản ghép mới hơn mọi chương + `<dự án>/soat-ky-thuat.txt` QUA.
**Máy tự chặn**: hook `cong-cu/chan_gui.py` (PreToolUse · SendUserFile **và mọi công cụ kết nối đăng / tải lên / gửi**: YouTube, Drive, email, artifact… — trong `~/.claude/settings.json`) chạy cổng này mỗi lần một video trong `ket-qua/` được gửi hay đăng đi. Không gỡ, không lách hook.
**Cấm lách cổng**: video chưa qua `kiem_soat.py` thì KHÔNG báo anh "xong / xem được rồi", KHÔNG đưa đường dẫn video bằng chữ, KHÔNG tải lên bằng dòng lệnh (curl, rclone, gh…) — hook không canh dòng lệnh (canh thì mọi lệnh của mọi luồng chậm đi). Chạy `kiem_soat.py` **trước** khi gửi: ba máy soát qua rồi được nhớ (`chuong-NN/.qua-may.txt`), lần gửi sau chỉ chạy lại khi có tệp đổi → hook nhanh, kịp hạn 10 phút kể cả bản dài.
**Cổng đăng** (tầng 7): đăng / tải lên / gửi ra ngoài thì hook thêm `--dang`: đòi `soat_hay` + `soat_dang` QUA và anh đã xem liền một mạch, trả lời đủ `soat-hay-anh.md`, `Kết luận: ĐĂNG`. Bản thô `animatic*` gửi anh không qua cổng.
Chỉ ghi một tờ vào `da-mo.txt` **sau khi đã thật sự mở tờ đó** (Read ảnh). Ghi khống là nói dối anh.
**Cổng chỉ kiểm thủ tục, không kiểm chất lượng.** Qua cổng chưa có nghĩa là sạch. Phải đi đủ 6 tầng dưới đây.
Anh giục gửi mà cổng chưa qua thì nói thật còn thiếu bước nào, bao lâu xong. Không gửi bản chưa soát.

---

## Tầng 1 · Soát chữ — trước khi đọc giọng (lần dừng 3)
| # | Soát | Cách | Qua khi | Mức |
|---|---|---|---|---|
| 1.1 | 19 ô truyện | [MẮT] đọc **toàn bộ** `loi.md` theo thứ tự, đi 19 ô mục 6 `luat/QUY-TRINH-VIET.md` | 19/19 ô qua, hoặc ô vướng đã báo anh | CHẶN |
| 1.2 | Dàn ý khớp lời | [MẮT] `dan-y.md` (cột "ma lộ", gài–lật) khớp lời mới | Không còn chỗ dàn ý cũ | CHẶN |
| 1.3 | Động tác làm được | [MẮT] mọi hành động trong lời có dòng trong `luat/DONG-TAC.md` | Không còn hành động ngoài bảng | CHẶN |
| 1.4 | Thoại đúng thể thức | [MÁY] `doc_giong.py` chặn người kể đọc hộ thoại; [MẮT] mọi lời nhân vật là dòng `[thoại: Tên]`; tin nhắn không gán thoại; tiếng tượng thanh thay bằng tiếng thật | Không có lời đọc hộ | CHẶN |
| 1.5 | Gắn nhịp giọng | [MẮT] mọi chương có `# đoạn:`; `[lặng]` trước câu sợ nhất; số viết bằng chữ | Đủ thẻ | CHẶN |
| 1.6 | Đồ, tên, tuổi nhất quán | [MẮT] `grep` tên từng vai và từng đồ vật then chốt trên mọi `loi.md`: một nhân vật một tên gọi, đồ đã bỏ khỏi hình không còn trong lời | Không lệch | CHẶN |
Ô 18 (người, trang phục, cảnh): tuổi, ngoại hình, cách gọi khớp hình ("cụ" thì tóc bạc). Trang phục khớp nơi chốn và ngày trong lời theo `do-nghe/NHAN-VAT.md` mục "Chọn trang phục theo cảnh". Cảnh đúng vùng và thời theo `luat/CANH.md`.

## Tầng 2 · Soát giọng — sau `doc_giong` + `xu_ly_giong`, trước khi dựng
| # | Soát | Cách | Qua khi | Mức |
|---|---|---|---|---|
| 2.1 | Số đo giọng | [MÁY] `python cong-cu/soat_giong.py <dự án> chuong-0N` mọi chương | Không còn LỖI | CHẶN |
| 2.2 | Cảnh báo giọng | Đọc phần cảnh báo (thoại nhanh, hai vai gần cao độ, thiếu `# đoạn`) | Đã báo anh | BÁO |
| 2.3 | Đọc đúng chữ, đúng dấu | [TAI] nghe **mọi câu mới đọc / đọc lại**, so với `loi.md`. Máy không bắt được đọc sai dấu | Không câu nào sai chữ | CHẶN |
| 2.4 | Đúng người nói | [TAI] + [MẮT] `bang-giong.json`: đúng giới, đúng tuổi, ma đúng `kieu_ma`, mỗi vai một mã giọng suốt truyện | Không lẫn | CHẶN |
| 2.5 | Giọng mới hơn lời | [MÁY] `soat_giong` báo `loi.md` mới hơn `giong.mp3` | Không còn | CHẶN |
| 2.6 | Máy nghe giọng | [MÁY] `python cong-cu/soat_nghe.py <dự án> 0N` (faster-whisper chạy trên máy, 0 credit): cắt giọng theo từng câu, nghe ra chữ, so với lời. Khác hẳn (< 50 %) = LỖI → đọc lại · chữ lệch / **SAI DẤU?** = CẦN NGHE → [TAI] nghe đúng câu đó, ghi kết luận từng câu vào `soat-nghe-da-nghe.txt`, mỗi dòng `câu N máy nhầm` hoặc `câu N lỗi thật: …` (lỗi thật → đọc lại câu đó, chạy lại máy nghe; cổng đòi đủ mọi câu, `thong_ke_soat.py` đếm báo nhầm từ đây) | Không LỖI, mọi câu CẦN NGHE có kết luận | CHẶN |

## Tầng 0 · Animatic — bản thô TRƯỚC khi vẽ kỹ (anh chốt 2026-12-12)
Có giọng (`moc.json` + `giong.mp3`) và `canh.js` mới dựng khung (bố cục, ai đứng đâu, cử động chính — chưa tô kỹ) thì làm bản thô: `node cong-cu/animatic.js <chương>` (vài giây / chương, 0 credit) → `animatic-0N.mp4` (mỗi cảnh 3 khung tĩnh + giọng thật, 960×540) + `animatic-0N.txt` (thời lượng từng cảnh). **BẮT BUỘC cho chương 00 và chương twist** (mức đủ, xem mục 12): cổng chặn khi chưa có `animatic-0N-anh.txt` có dòng `DUYỆT` (ghi NGUYÊN LỜI anh, không tự viết thay) mới hơn `animatic-0N.mp4`. Chương khác: nên làm. Gửi anh xem **nhịp · bố cục · diễn xuất · cảnh nào lê thê / thiếu** — sửa ở đây gần như miễn phí, sửa sau khi dựng thì phải vẽ lại, dựng lại, soát lại. Anh ghi nhận xét theo số cảnh vào `animatic-0N-anh.txt`; sửa xong mới vẽ kỹ. Tệp tên `animatic*` được gửi không qua cổng (là bản thô, không phải thành phẩm). Lỗi vẽ thì khung đó đỏ, ghi trong `animatic-0N.txt`.

## Tầng 3 · Soát hình trước khi dựng — trên `canh.js`, khung tĩnh
| # | Soát | Cách | Qua khi | Mức |
|---|---|---|---|---|
| 3.1 | Máy soát hình + màu | [MÁY] `node cong-cu/soat_loi.js <dự án>/chuong-0N` — đo hình **9 lúc mỗi cảnh** (10…90 %: đầu bị cắt, lòi khung > 30 % từ lúc 60 %, cao lệch), màu + ảnh phóng to ở 40 / 90 %. Lòi khung cố ý (qua vai, đi ra khỏi khung) thì khai `CANH[i].raKhung = 'lý do'` → CẦN KIỂM. `--thua` = 2 lúc, chỉ để thử nhanh | "Máy không bắt lỗi nào". `xuat.js --chuong` tự từ chối dựng nếu chưa sạch | CHẶN |
| 3.2 | Từng người phóng to | [MẮT] mở `soat-nguoi.jpg`, đối chiếu **từng dòng** bảng "Lỗi anh từng bắt" (`luat/HINH.md`). Ô nghi thì cắt ảnh to | Mở hết các ô | CHẶN |
| 3.3 | Cử động + che khuất | [MẮT] `node cong-cu/soi_canh.js <chương>` (4 lúc / cảnh; cảnh nhiều shot thì soi đủ từng shot) | Không lơ lửng, xuyên vật, sương đè người, quầng không đèn, ma lộ sớm | CHẶN |
| 3.4 | Bàn tay + đạo cụ | [MẮT] cắt ảnh to **mọi** cảnh có tay cầm vật, vẫy, gõ, chỉ, đưa đồ; người đứng trên đò / bến; đồ trên mặt phẳng; vật gần mặt nước | Báo số cảnh đã phóng to | CHẶN |
| 3.5 | 8 ô màu | [MẮT] mục 7 `luat/BANG-MAU.md` mọi cảnh | Ghi "X cảnh soi, Y cảnh sửa" | CHẶN |
| 3.6 | Máy quay | [MÁY] `python cong-cu/soat_may.py <chương>` | QUA: zoom ≤ 20 % số cảnh, giật ≤ 3, một khung ≤ 2 lần / chương | CHẶN |
| 3.7 | Động tác | [MẮT] liệt kê mọi hành động (cảnh, ai, làm gì) → đúng hàm `luat/DONG-TAC.md`, đúng tay (bịt miệng, nhặt đồ = tay PHẢI) | Không còn động tác tự chế | CHẶN |
| 3.8 | Góc + cỡ cảnh | [MẮT] người sống không chính diện; chèo không 3/4; đủ 4 cỡ cảnh / chương, hook ≥ 3 cỡ; không mặt / ma trong 180 px đáy (`luat/MAY-QUAY.md`) | Đúng bảng | CHẶN |
| 3.9 | Diễn viên | [MẮT] mở `VAI.md`: mỗi nhân vật một mã vai, quần chúng chỉ đứng xa / mờ / quay lưng | Không vai nào đóng hai người | CHẶN |

## Tầng 4 · Soát video thật từng chương — sau `xuat.js --chuong`
| # | Soát | Cách | Qua khi | Mức |
|---|---|---|---|---|
| 4.0 | Bản xem chương có tiếng thật | [MÁY] dựng hình `xuat.js --chuong` rồi trộn tiếng **y như bản ghép**: `node cong-cu/dung/xuat.js --ghep <dự án> --chi 0N` → `chuong-0N/xem-chuong-0N.mp4` (giọng + nhạc + tiếng đêm + tiếng động, −14 LUFS). Không ghép tay bằng ffmpeg | Có tệp | CHẶN |
| 4.1 | Rút khung dày | [MÁY] chạy `node cong-cu/soat_lien.js <dự án>` trước (ghi `dong.json`), rồi `python cong-cu/soat_video.py <dự án> 0N` → `to-XX` (mọi cảnh 3 lúc 15 · 50 · 85 %) + `noi-XX` (mọi chỗ nối, 4 ô) + `khac-XX` (khung lạ máy dò, khoanh đỏ, tối đa 24 chỗ) + **`dong-XX` (mỗi cử động dnTay / dnDi / dnDoiDang / dnChuoi / dnQuay / dnGiatMinh / dnNgaLui / dnNhat / dnLay / dnVai: 8 khung liền từ đầu tới cuối cử động)** + `o.tsv` (mã mọi ô, ô nào cũng in số #NN). **Chương 00, chương twist, chương có cảnh vừa sửa: thêm `--day` (5 lúc / cảnh)** | Có đủ các loại tờ | CHẶN |
| 4.2 | Kết luận từng ô, hai người soát | [MẮT] **Người 1** (luồng làm chương) Read từng tờ, ghi `soat-video/da-mo.txt` **mỗi ô một dòng**: `to-01#03 ok` · `dong-02#05 lỗi: tay phải rời vai` · `khac-01#02 cố ý: điện thoại rung` (cố ý chỉ cho ô `khac-`). **ok = qua đủ 6 điều:** ① chân / mông chạm nền, không lơ lửng, không thấy dưới nước · ② tay liền vai, đúng dáng đã chốt, không gãy / thừa / ngắn dài · ③ đồ đúng tay, đúng lớp, không nhảy · ④ mặt đúng vai, ma đúng bậc lộ mặt · ⑤ hình khớp câu lời của cảnh · ⑥ màu theo 8 ô `BANG-MAU.md` mục 7. Dòng đầu tệp: `# người soát: <mô hình>` (vd `opus`). **Người 2** = một luồng phụ soát độc lập, **MÔ HÌNH KHÁC** người 1 (Agent `model: sonnet` khi luồng chính là Opus — khác điểm mù; chỉ được đọc tờ + `o.tsv` + bảng 6 điều, KHÔNG đọc `da-mo.txt`), ghi `da-mo-2.txt` cùng mẫu, dòng đầu `# người soát: sonnet`, **chỉ bắt buộc các ô RỦI RO** (cột 3 `o.tsv` = 1: mọi ô `dong-` / `khac-` · chương 00 · cảnh có cú hù · cảnh ĐỔI so với lần soát KHỚP trước (máy so dấu ảnh với `bam.json`) · thêm 1/4 ô còn lại lấy mẫu cố định). Lần đầu soát chương thì mọi cảnh là « đổi » → người 2 mở hết. Người 1 vẫn mở MỌI ô. `anh-mau.jpg` = 8 ô rủi ro rải đều: **mức đủ thì BẮT BUỘC** — gửi anh, ghi NGUYÊN LỜI anh vào `soat-video/anh-mau.txt` (`ok` hoặc `lỗi: …`); cổng chặn khi chưa có hoặc có `lỗi`. Lỗi anh bắt ở đây → ghi `loi-lot.txt` tầng 4.2. Rồi `python cong-cu/doi_chieu.py <dự án> 0N`: ô hai người kết luận khác nhau → mở lại ô đó, ai sai sửa dòng của mình; ô `lỗi` → sửa cảnh, dựng lại, soát lại | Người 1 đủ mọi ô, người 2 đủ ô rủi ro, hai mô hình khác nhau, KHỚP, 0 ô lỗi | CHẶN |
| 4.3 | Chỗ nối cảnh | [MẮT] tờ `noi-XX.jpg` (mỗi hàng một chỗ nối: −0,3 · +0,1 · +0,25 · +0,6 s) | Không hai người / hai cảnh chồng nhau ở cùng nơi; không thấy ma trước cú hù; kiểu chuyển đúng bảng "Chuyển cảnh" `MAY-QUAY.md` | CHẶN |
| 4.4 | Cú hù | [MÁY] `soat_ky_thuat.py` đo cú giật hình quanh mỗi tiếng `hu` (lệch > 0,1 s = LỖI) + [MẮT] trước hù yên, cắt thẳng vào; sau hù có 1 shot toàn 2–4 s | Khớp | CHẶN |
| 4.5 | Ma lộ mặt | [MÁY] `node cong-cu/soat_lien.js <dự án>`: ma đổi áo, ma lùi bậc (đã lộ rõ rồi lại che) = LỖI; chỗ lộ rõ lần đầu = CẦN KIỂM (phải đúng câu twist) + [MẮT] bậc 0–2 trên tờ soát | Không lùi bậc, không đổi áo, lộ đúng câu twist | CHẶN |
| 4.6 | Liền mạch giữa các cảnh | [MÁY] `soat_lien.js` (vẽ lại mọi cảnh 3 lúc, ghi mọi vai): đổi áo / tóc / nón trong cùng chương, vai không có trong `VAI.md`, hai vai mặt + tóc giống hệt = LỖI · đổi đồ giữa hai chương, đồ cầm chập chờn, đổi phía trái / phải (180°), ngày ↔ đêm mà chuyển không phải `hoaCham` / `den` = CẦN KIỂM → [MẮT] mở đúng cảnh, ghi kết luận từng dòng vào `soat-lien-da-xem.txt`. Cố ý thì khai trong `canh.js`: `CANH[i].doiDo = 'lý do'`, `CANH[i].maLo = 'lý do'` | Không còn LỖI, mọi CẦN KIỂM đã có kết luận | CHẶN |
| 4.7 | Phụ đề | [MÁY] `soat_ky_thuat.py`: chữ từng câu trong giọng (phụ đề) khớp `loi.md`, đủ số câu; câu > 148 ký tự (chữ bị thu nhỏ), đọc > 25 ký tự / giây = BÁO · [MẮT] trên tờ soát: ≤ 2 dòng, không tràn mép, không đè mặt / ma, **không hiện tên người nói** | Đúng | CHẶN |
| 4.9 | **Miệng thoại** (anh chốt 2026-12-13 — lỗi mồm đứng yên tập Xông đất: `moc.json` ghi tên nhân vật mà bộ vẽ chỉ khớp nhãn ông/bà/nam/nữ) | [MÁY] `python cong-cu/soat_mieng.py <dự án>`: **mọi câu thoại** lấy khung lúc câu đang phát trên video chương thật; người nói phải đổi hình miệng theo chữ/độ to (biến độ mở ≥ 0,12), người nghe không mấp máy, khung thật không đứng yên. Vai chính khai `tenNhanVat` đúng tên trong `[thoại: Tên]` ở `bo-canh.js`; ma đứng im (`song: false`) vẫn nhép miệng khi thoại của đúng vai. Miệng đứng yên / sai người = LỖI ghi rõ chương/cảnh/câu, cổng `kiem_soat.py` chặn | `soat-mieng.txt` QUA, mới hơn video chương | CHẶN |
| 4.8 | Tiếng khớp hình | [TAI] nghe mỗi tiếng trong `tieng.json` của chương: đúng vật, đúng số lần ("ba tiếng" = 3), tiếng gõ khớp tay gõ, không đè lời ma | Khớp | CHẶN |

## Tầng 5 · Soát kỹ thuật — máy đo, không cần mắt
[MÁY] `python cong-cu/soat_ky_thuat.py <dự án> [0N …]` — chạy trên `xem-chuong-0N.mp4` từng chương, không ghi chương thì thêm cả bản ghép `video.mp4` (`--ghep` = chỉ bản ghép). Ghi `chuong-0N/soat-ky-thuat.txt` / `<dự án>/soat-ky-thuat.txt`, LỖI thì thoát mã 1. Một lượt giải mã đo mọi khung.
| # | Đo | Ngưỡng | Mức |
|---|---|---|---|
| 5.1 | Độ to cả bài (LUFS tích hợp) | −14 ±1 LUFS (`luat/GIONG.md` mục 6) | CHẶN |
| 5.2 | Đỉnh thật (true peak) | ≤ −1 dBTP | CHẶN |
| 5.3 | Chênh độ to giữa các chương | ≤ 2 LU | BÁO |
| 5.4 | Khung đen | Không đoạn đen > 1 s, trừ mờ đầu chương (≤ 1,2 s) và mờ cuối chương (≤ 3 s) | CHẶN |
| 5.5 | Khung đứng hình | Không đoạn đứng > 8 s (`MAY-QUAY.md`: không shot nào đứng một khung quá 8 s) | CHẶN |
| 5.6 | Im tuyệt đối | Không đoạn < −50 dB dài > 2 s (nền không bao giờ im hẳn, `GIONG.md` mục 6) | CHẶN |
| 5.7 | Tiếng lệch hình | Độ dài tiếng − độ dài hình ≤ 0,1 s; giọng `giong.mp3` dài bằng video ±0,5 s (hình dựng từ giọng cũ thì lệch); bản ghép = tổng hình các chương ±0,1 s (BÁO) | CHẶN |
| 5.8 | Cỡ, fps, mã nén | Mọi chương cùng cỡ, cùng fps, cùng mã nén với bản ghép; tiếng 48 kHz | CHẶN |
| 5.9 | Chớp sáng | Không quá 3 chớp sáng mạnh trong 1 giây (≥ 25 % khung đổi độ sáng ≥ 10 % — an toàn người xem dễ động kinh) | CHẶN |
| 5.11 | Chữ phụ đề / giọng ↔ lời | Xem 4.7 | CHẶN |
| 5.10 | Tệp cũ | `hinh.mp4` / `xem-chuong` mới hơn `canh.js`, `giong.mp3`, `tieng.json`; `video.mp4` mới hơn mọi chương | CHẶN |

## Tầng 6 · Soát bản ghép + tệp đăng — trước khi gửi bản dài / đăng
| # | Soát | Cách | Mức |
|---|---|---|---|
| 6.1 | Mọi chương đã qua tầng 4 + 5 sau lần dựng cuối; bản ghép qua tầng 5 | [MÁY] `soat_ky_thuat.py <dự án> --ghep` rồi `kiem_soat.py <dự án>` (không ghi chương) | CHẶN |
| 6.2 | Chỗ nối chương | [MẮT] rút khung ±0,5 s quanh mỗi mốc trong `moc-chuong.txt`: tối → sáng, không cắt cụt câu, không lặp câu | CHẶN |
| 6.3 | Nhạc + tiếng động có mặt | [TAI] nghe 20 s đầu, mỗi cú hù, chỗ lật twist, 30 s cuối: có nhạc nền, tiếng động, nhạc hạ ở cảnh lật kết | CHẶN |
| 6.4 | Tệp đăng | [MẮT] `dang-youtube.md` theo `luat/DANG-YOUTUBE.md`: 2 dòng đầu không lộ kết; mốc chương lấy từ `moc-chuong.txt` (bắt đầu `0:00`, ≥ 3 mốc, mỗi chương ≥ 10 s); ghi công nhạc đúng bài | CHẶN |
| 6.5 | Thumbnail + tiêu đề | [MẮT] `thumb-dien-thoai.jpg` đọc được; tiêu đề khớp giây 0–5 (ô 11) | BÁO |

## Tầng 7 · Soát HAY — anh xem liền một mạch (cổng ĐĂNG)
Máy chỉ biết **đúng**; **hay** là anh. Trước khi đăng:
| # | Soát | Cách | Mức |
|---|---|---|---|
| 7.1 | Nhịp cả truyện | [MÁY] `python cong-cu/soat_hay.py <dự án>` → `soat-hay.txt`: 30 giây đầu (lời vào lúc mấy giây · số lần cắt · cú hù đầu) · cảnh > 12 s · cảnh > 6 s gần như đứng hình · lặng > 2,5 s không lời không tiếng · đoạn > 180 s không cú hù · tốc độ kể ngoài 120–185 từ/phút. Máy KHÔNG phán — chỉ chỉ chỗ đáng nghi; ngưỡng tạm, chỉnh theo `thong_ke_soat.py` | BÁO |
| 7.2 | Xem liền một mạch | [ANH] xem bản điện thoại có tiếng, không tua, không dừng; trả lời 9 câu trong `soat-hay-anh.md` (máy tạo sẵn): 30 giây đầu có giữ không · chỗ lê thê · cú hù ăn / hụt · twist · giọng đều đều · nhạc lạc · chỗ khó hiểu · có muốn xem video khác của kênh. Dòng cuối `Kết luận: ĐĂNG` hoặc `Kết luận: SỬA …`. Claude không xem video chạy được — bước này luôn là anh | CHẶN ĐĂNG |
| 7.3 | Khâu đăng | [MÁY] `python cong-cu/soat_dang.py <dự án>` → `soat-dang.txt` + `soat-thumb-nho.jpg` + `video.srt`: tiêu đề ≤ 100 ký tự (> 60 báo vì điện thoại cắt) · mốc chương 0:00, ≥ 3, cách ≥ 10 s, **khớp đầu chương thật ±2 s** · mô tả ≤ 5000, tag ≤ 500 · thumbnail 1280×720 ≤ 2 MB, độ tương phản ở cỡ nhỏ · tạo phụ đề `video.srt` từ lời (đúng chữ, đúng giờ — tải lên YouTube cùng video) · `chon-loi.md` có câu móc ≤ 90 · **Facebook** `dang-facebook.md` (dòng đầu ≤ 125, 3–5 hashtag, không link) · **TikTok** `dang-tiktok.md` (số mục `## Phần N` = số phần `goi_dang.py` cắt, móc ≤ 150, 3–6 hashtag, không link; `phan-NN.mp4` 1080×1920 ≤ 4 phút, có bìa, mới hơn `video.mp4`). Quy trình đăng đủ: `luat/DANG.md` | CHẶN ĐĂNG |
**Cổng đăng**: hook chặn mọi công cụ đăng / tải lên / gửi ra ngoài khi chưa có `soat-hay.txt` + `soat-dang.txt` QUA mới hơn `video.mp4` và `soat-hay-anh.md` anh trả lời đủ, `Kết luận: ĐĂNG`, mới hơn `video.mp4`. Chỉ đăng bản ghép, không đăng chương lẻ.

## 7 · Lệnh tay để soi lại một chỗ máy báo (chạy trong thư mục chương; bản ghép thì thay tên tệp)
- Độ to + đỉnh: `ffmpeg -hide_banner -i xem-chuong-0N.mp4 -af ebur128=peak=true -f null - 2>&1 | findstr /c:"I:" /c:"Peak:"`
- Khung đen: `ffmpeg -hide_banner -i xem-chuong-0N.mp4 -vf blackdetect=d=1:pix_th=0.06 -an -f null - 2>&1 | findstr black_start`
- Khung đứng: `ffmpeg -hide_banner -i xem-chuong-0N.mp4 -vf freezedetect=n=0.002:d=8 -an -f null - 2>&1 | findstr freeze_start`
- Im hẳn: `ffmpeg -hide_banner -i xem-chuong-0N.mp4 -af silencedetect=n=-50dB:d=2 -vn -f null - 2>&1 | findstr silence_start`
- Cỡ, fps, độ dài hình / tiếng: `ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,duration -of compact xem-chuong-0N.mp4`
- Chỗ nối (một mốc `T` giây): `ffmpeg -hide_banner -ss <T-0.3> -i xem-chuong-0N.mp4 -vf "fps=1/0.3,scale=640:-2,tile=3x1" -frames:v 1 soat-video/noi-<cảnh>.jpg`

## 8 · Sửa gì thì soát lại gì
| Đã sửa | Phải soát lại |
|---|---|
| Một câu lời | Tầng 1 **cả truyện** (19 ô + `grep` tên / đồ) → đọc lại giọng câu đó → `xu_ly_giong` → tầng 2 chương đó → khớp lại cảnh → tầng 3 + 4 + 5 chương đó |
| Một cảnh trong `canh.js` | **Trước khi sửa:** kiểm không có `xuat.js` / `dung.mjs` đang dựng chương đó (đang dựng thì chờ xong hoặc báo luồng gốc — sửa giữa chừng ra video nửa cũ nửa mới). Sửa xong: tầng 3 chương đó → dựng lại (`--chuong` + `--ghep --chi`) → tầng 4 **cả chương** (`soat_video.py --day`) → `soat_lien.js` → tầng 5 chương đó |
| Bộ vẽ chung (`do-nghe/*.js`, `kenh/nhan-vat.js`, `bo-canh.js`, `BANG-MAU.json`, `khung.html`) | Sửa dáng thì soi 7 góc. Rồi tầng 3 + 4 + 5 + `soat_lien.js` **mọi chương dùng thứ đó**: không chắc thì làm cả truyện. Không sửa khi đang có lượt dựng chạy |
| Bảng giọng / xử lý giọng | Tầng 2 mọi chương bị ảnh hưởng → mốc cảnh đổi nên dựng lại → tầng 4 + 5 các chương đó |
| `tieng.json` / nhạc | Trộn lại (`--ghep --chi` chương đổi, `--ghep` bản dài) → 4.4 + 4.8 → tầng 5 + 6.3 |
| Ghép lại bản dài | Tầng 6 đủ |
| Đọc lại giọng (một câu hay cả chương) | `soat_giong` + **`soat_nghe`** chương đó → nghe câu CẦN NGHE → dựng lại → tầng 4 + 5 |
| `dang-youtube.md` / thumbnail / ghép lại bản dài | `soat_dang.py` + `soat_hay.py` → anh xem lại liền mạch nếu video đổi → `soat-hay-anh.md` mới |
| Máy soát (`cong-cu/soat_*`, `doi_chieu.py`, `thu_soat.py`, `animatic.js`, `kiem_soat.py`, `chan_gui.py`) | `python cong-cu/thu_soat.py` phải BẮT ĐỦ trước khi dùng lại — cổng chặn nếu chưa chạy |

**Sửa tệp nào (bộ chung, luật, `canh.js`) xong cũng xem số dòng đổi** — trong git: `git diff --stat -- <tệp>`; ngoài git: so với bản sao trước khi sửa. Số dòng đổi phải khớp đúng chỗ mình sửa; hàng trăm / hàng nghìn dòng đổi khi chỉ sửa vài dòng = đã làm hỏng kiểu xuống dòng (CRLF ↔ LF, hay do `sed -i` hoặc Python ghi chế độ văn bản) → trả lại kiểu xuống dòng gốc rồi mới báo xong. Sửa bằng Python thì đọc / ghi `newline=''`.

## 9 · Ghi + báo
`TIEN-DO.md` mỗi lần gửi ghi một dòng **có ngày dạng YYYY-MM-DD** (cổng kiểm): chương · tầng đã đi · số ô / tờ / câu đã mở hoặc nghe · lỗi tìm được · lỗi đã sửa · bước chưa làm.
**Mẫu báo anh:**
> Soát xong N chương: chữ 19/19 ô (vướng: …) · giọng: soat_giong sạch N/N, nghe X câu · hình: máy sạch N/N, soát người X ô, phóng tay X cảnh, màu X cảnh soi / Y sửa, máy quay QUA N/N · video thật Y tờ / Z ô đã mở (to … · noi … · khac …, khung lạ: X cố ý / Y lỗi) · liền mạch: LỖI 0, CẦN KIỂM N đã xem · kỹ thuật: LUFS …, đỉnh …, khung đen 0, đứng hình 0, chớp max … · lỗi tìm được: … · đã sửa và dựng lại chương: … · chưa làm: …

## 10 · Bảng công cụ soát
| Công cụ | Tầng | Ra |
|---|---|---|
| `node cong-cu/soat_loi.js <chương>` | 3.1, 3.2 | `soat-loi.txt`, `soat-nguoi.jpg` |
| `node cong-cu/soi_canh.js <chương>` | 3.3 | `soi-canh.jpg` |
| `python cong-cu/soat_may.py <chương>` | 3.6 | in ra màn hình |
| `python cong-cu/soat_giong.py <dự án> chuong-0N` | 2.1 | `soat-giong.txt` |
| `python cong-cu/soat_nghe.py <dự án> [0N]` | 2.6 | `soat-nghe.txt` (máy nghe, cần cài faster-whisper) |
| `node cong-cu/dung/xuat.js --ghep <dự án> --chi 0N` | 4.0 | `xem-chuong-0N.mp4` (trộn như bản ghép) |
| `python cong-cu/soat_video.py <dự án> [0N] [--day] [--khong-khac]` | 4.1–4.3 | `soat-video/to-` · `noi-` · `khac-` · `dong-XX.jpg` + `o.tsv` |
| `python cong-cu/doi_chieu.py <dự án> [0N]` | 4.2 | `soat-video/doi-chieu.txt` (KHỚP / CHƯA KHỚP) |
| `node cong-cu/soat_lien.js <dự án>` | 4.5, 4.6 | `soat-lien.txt` (+ bảng từng vai theo cảnh) |
| `python cong-cu/soat_ky_thuat.py <dự án> [0N] [--ghep]` | 4.4, 4.7, 5 | `soat-ky-thuat.txt` |
| `python cong-cu/thu_soat.py` | bộ lỗi mẫu | dựng dự án thử cài sẵn 45 lỗi đã biết (cả rủi ro, mức tập, animatic bắt buộc, 8 ô mẫu, cổng đăng, soát hay, soát đăng 3 nền tảng, gói đăng, giữ chân), đòi máy bắt đủ → `cong-cu/.thu-soat-qua.txt`. **Sửa máy soát nào thì chạy lại** (cổng đòi). Lỗi mới anh bắt mà máy đo được → thêm một lỗi cài vào bộ này |
| `node cong-cu/animatic.js <chương>` | 0 | `animatic-0N.mp4` + `animatic-0N.txt` (bản thô gửi anh duyệt nhịp) |
| `python cong-cu/soat_hay.py <dự án>` | 7.1 | `soat-hay.txt` + bảng hỏi `soat-hay-anh.md` |
| `python cong-cu/soat_dang.py <dự án>` | 7.3 | `soat-dang.txt`, `soat-thumb-nho.jpg`, `video.srt` |
| `python cong-cu/thong_ke_soat.py <dự án>` | 11 | `thong-ke-soat.md` + dòng mới `luat/SO-LIEU-SOAT.tsv` + tự chỉnh ngưỡng máy nghe |
| `python cong-cu/dang_api.py <dự án> [--thu]` | DANG-API.md | đăng tự động 3 nền tảng, tất cả riêng tư; tự chạy cổng đăng trước |
| `python cong-cu/goi_dang.py <dự án> [--chi-chia]` | DANG.md | gói `dang/` YouTube · Facebook · TikTok (phần dọc + bìa) + `LICH-DANG.md` |
| `python cong-cu/giu_chan.py <dự án>` | 13 | `giu-chan.txt` + số liệu giữ chân / cú hù + tự chỉnh ngưỡng cảnh dài |
| `python cong-cu/kiem_soat.py <dự án> [0N]` | cổng | thoát mã 1 = không gửi |
Máy không thay được mắt và tai: dáng, mặt, tỉ lệ, tay, đúng lời, đọc sai dấu vẫn phải mở / nghe. Máy chỉ chỉ chỗ và chặn chỗ quên.

## 11 · Thống kê sau mỗi tập — báo nhầm + lỗi lọt
Sau khi đăng (hay khi anh bắt lỗi): ghi mỗi lỗi anh bắt SAU cổng vào `<dự án>/loi-lot.txt`, mỗi dòng `chương NN · cảnh N · lỗi gì · tầng 4.2` (tầng lẽ ra bắt). Rồi `python cong-cu/thong_ke_soat.py <dự án>` → `thong-ke-soat.md` + một dòng vào `luat/SO-LIEU-SOAT.tsv` (số liệu kênh qua các tập): máy nghe / liền mạch / khung lạ báo bao nhiêu, người kết luận nhầm bao nhiêu (tỉ lệ báo nhầm) · người 1 và người 2 mỗi người bắt bao nhiêu lỗi, lệch bao nhiêu ô · lỗi lọt theo tầng.
- Máy báo nhầm > 60 % → nới ngưỡng / sửa máy (báo nhầm nhiều thì người quen bỏ qua, kể cả lỗi thật), chạy lại `thu_soat.py`.
- Người 2 không bắt thêm lỗi nào qua vài tập → xem lại cách soát / đổi mô hình người 2.
- Mỗi lỗi lọt → thêm một lỗi mẫu vào `thu_soat.py` (máy đo được) hoặc một điều vào bảng 6 điều ô 4.2 (mắt), để không lọt lần hai.
- **Máy nghe tự chỉnh (món 7):** `thong_ke_soat.py` gom mọi câu CẦN NGHE đã có kết luận vào `luat/SO-LIEU-NGHE.tsv`; đủ ≥ 30 câu thì ghi `luat/NGUONG.json` `nghe_can_nghe` = độ giống của câu lỗi thật cao nhất + 3 % → `soat_nghe.py` chỉ còn báo câu giống dưới ngưỡng (bớt báo nhầm, không bỏ sót lỗi thật đã gặp). Chưa đủ 30 câu thì vẫn báo mọi câu lệch.

## 12 · Mức tập — `<dự án>/soat.json`
`{ "muc": "du", "twist": ["07"], "animatic": true }` — thiếu tệp = mức đủ, và cổng đòi khai `twist`.
| | Mức **đủ** (tập chính, mặc định) | Mức **nhẹ** (`"muc": "nhe"` — tập thử, bản ngắn) |
|---|---|---|
| Người soát ô | Người 1 mọi ô + người 2 (mô hình khác) ô rủi ro | Một người, chỉ ô rủi ro |
| Mắt anh 8 ô mẫu | Bắt buộc | Không |
| Animatic | Bắt buộc chương 00 + twist | Bắt buộc chương 00 |
| Máy (tầng 2–5), liền mạch, cổng đăng | Đủ | Đủ (không nới) |
`"animatic": false` chỉ cho dự án làm TRƯỚC bản 4 (ghi lý do trong `"ghi"`). Đổi mức tập phải anh duyệt.

## 13 · Giữ chân sau đăng — khán giả thật (món 1 + 6), không cần vidIQ
Khoảng 7 ngày sau khi đăng: tải CSV giữ chân từ YouTube Studio (Số liệu phân tích → Chế độ nâng cao → Tỷ lệ giữ chân người xem → Xuất) lưu `<dự án>/giu-chan.csv` (không tải được thì chụp biểu đồ, Claude đọc số ghi cùng mẫu « vị trí %,giữ chân % »). Rồi `python cong-cu/giu_chan.py <dự án>` → `giu-chan.txt`:
- giây 30 còn bao nhiêu % · 10 cảnh người xem bỏ đi nhiều nhất (sau giây 30) · **độ sợ thật**: mỗi cú hù làm người xem ở lại hay bỏ đi (rơi 20 s trước so với 20 s sau);
- ghi số liệu kênh `luat/SO-LIEU-GIU-CHAN.tsv` + `luat/SO-LIEU-HU.tsv`; đủ ≥ 2 tập thì tự tính ngưỡng cảnh dài (8–16 s) ghi `luat/NGUONG.json` → `soat_hay.py` dùng ngưỡng khán giả thật thay ngưỡng đoán.
Đọc `giu-chan.txt` cùng anh: cảnh bỏ đi nhiều → bài học cho tập sau (ghi vào `luat/HINH.md` / `QUY-TRINH-VIET.md` nếu là lỗi lặp); cú hù « ĐUỔI ĐI » → xem lại kiểu hù đó.

**Vòng học khép kín (anh chốt 2026-12-12 — số thật quyết luật, không đoán):** mỗi tập đã đăng đi đủ 5 bước, thiếu bước nào ghi rõ trong `TIEN-DO.md` của dự án:
1. **Lấy số 3 mốc**: 48 giờ (hook có giữ không — giây 30 còn bao nhiêu %), 7 ngày (CSV giữ chân đầy đủ như trên), 28 ngày (tổng lượt xem, % xem hết, người theo dõi mới). Lưu CSV từng mốc `giu-chan-48h.csv` / `giu-chan.csv` / `giu-chan-28ngay.csv` trong dự án.
2. **Đối chiếu**: `giu_chan.py` ghép đường giữ chân với mốc chương + từng cú hù (`tieng.json` `"hu": true`) + cảnh dài — ghi rõ cú hù nào giữ người, cú nào đuổi đi, chương nào rơi dốc nhất, hook kiểu nào (vật / tiếng / lời ma) giữ tốt nhất.
3. **Ghi tệp học của kênh** `luat/HOC-GIU-CHAN.md` (tạo nếu chưa có): mỗi tập một mục — ngày đăng, kiểu hook/twist/kết, giây 30 còn %, 3 cảnh rơi dốc nhất + vì sao nghi, từng cú hù giữ/đuổi, bài học 1–3 dòng. Số liệu thô vẫn ở `SO-LIEU-GIU-CHAN.tsv` + `SO-LIEU-HU.tsv` do máy ghi.
4. **Chỉnh luật theo số**: lỗi lặp ≥ 2 tập → sửa thẳng luật liên quan (`QUY-TRINH-VIET.md` nhịp/hook, `TIENG.md` kiểu hù, `HINH.md` cảnh) kèm số đo làm bằng chứng; ngưỡng cảnh dài máy tự tính vào `NGUONG.json` khi đủ ≥ 2 tập. Sửa luật xong báo anh thay đổi + số liệu dẫn tới thay đổi, anh duyệt mới đẩy git.
5. **Áp tập sau**: khâu lõi truyện + dàn ý mở `HOC-GIU-CHAN.md` đọc bài học tập trước trước khi chốt hook/twist; báo anh đã áp bài học nào.
