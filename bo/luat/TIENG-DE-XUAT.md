<!-- Mẫu giao việc cho luồng phụ CHỈ ĐỌC, mỗi chương một luồng (luat/TIENG.md, quy trình bước 2). Thay đường dẫn dự án + thư mục đề xuất. Ghép: python cong-cu/ghep_tieng.py <dự án> <N> <thư mục đề xuất> -->
# Đề xuất tiếng động cho MỘT chương — Chèo đò đêm (trộn B)
Dự án: C:/Claude/Đừng Nghe Một Mình/ket-qua/cheo-do-dem · Skill: ~/.claude/skills/dung-nghe-mot-minh-video/bo
CHỈ ĐỌC. Không sửa tệp nào của dự án/skill (không tieng.json, canh.js, loi.md). Chỉ ghi 2 tệp vào thư mục de-xuat (bên dưới). Không dựng video, không chạy xuat.js.

Đọc trước: bo/luat/TIENG.md; chuong-NN/loi.md, chuong-NN/giong/moc.json, chuong-NN/canh.js, chuong-NN/soat-canh.md (mục "Tiếng động lệch"), các mục chương NN đang có trong tieng.json (lọc "chuong": NN).
Mốc: bd[0]=0, bd[i]=max(0, moc[i].bat_dau - (moc[i].lang_truoc||0) - 0.1); kt[i]=bd[i+1] (cảnh cuối: hết giong/giong.mp3). Cảnh i+1 dài L=kt-bd. Trong canh.js: m.loiTu = moc[i].bat_dau - bd[i]; m.dai = L; loiCuoi(m,f) = m.loiTu + f*max(0.5, m.dai - m.loiTu - 0.4). `giay` = giây tính từ đầu cảnh.

Việc:
1. Mọi mục RIÊNG (không phải loai song/cheo) của chương này trong tieng.json: giữ / dời / bỏ — kiểm với canh.js (lúc vật hiện/động, ví dụ mốc trong hàm cảnh) + moc.json. Cú hù ("hu": true) phải lệch ≤ 0,1 s so với lúc hình hiện (tính từ code canh.js).
2. Đủ 3–5 tiếng riêng/chương, mỗi tiếng gắn VẬT trên hình hoặc CHỮ trong lời. "ba tiếng gõ" → so đúng 3. Có [lặng N] trước câu sợ nhất → 3–4 tiếng đều (tim hoặc go) cách 0,8–1 s trong khoảng lặng rồi im.
3. Đặt tiếng của truyện vào KHOẢNG HỞ giữa câu khi được (khoảng giữa ket_thuc câu trước và bat_dau câu này); đè giọng thì am ≤ 0,4. Hù am 0,7–0,9.
4. Trái–phải: "ben" -1..1 theo vị trí vật trên khung 1920 (x<700 → -0.3..-0.6, x>1220 → +0.3..+0.6, giữa → bỏ). Vang: "vang": "song" (ngoài sông/bến thoáng), "nha" (trong nhà gỗ/gạch), "dai" (giếng, miếu, gầm cầu, hang).
5. NỀN NƠI CHỐN cho cảnh KHÔNG ở sông/bến (cảnh sông/bến do máy tự gắn 'song', đừng ghi): mỗi cảnh một mục {"loai": <dem|tre|quan|cho|lang>, "nen": true, "giay": -0.5, "dai": L+1, "am": 0.09}. dem = ngoài trời đêm làng/đồng (côn trùng); tre = bờ tre/đường làng có gió; quan = trong nhà/quán ban đêm (phòng lặng + dế xa). Cảnh ban ngày trong nhà: dùng quan với am 0.06. Nếu cần nền chưa có (chợ ban ngày, gà gáy, mưa…) ghi loai mới vào mục "can-loai-moi" trong báo cáo, KHÔNG tự chế mục.
6. Loại tiếng có: xem bảng LOAI/LIEN trong cong-cu/tieng_dong.py (nền: song dem tre quan cho lang). `so`=số lần, `cach`=giây giữa 2 lần, `dai` 0.5–90.
7. Tên: "c<N>b-<loai>-<canh>[chữ]" (chữ cái nếu trùng). Trường bắt buộc: ten, loai, chuong (số), canh, giay, dai, am; tuỳ: so, cach, hu, ben, vang, nen.

Ghi ra:
- de-xuat/chNN.json — mảng JSON đầy đủ MỌI mục riêng + nền không-sông của chương (đây là bản thay thế toàn bộ mục không phải song/cheo của chương).
- de-xuat/chNN.md — bảng ngắn: mỗi mục (giữ/dời/bỏ/thêm), cảnh, giây, căn cứ (dòng canh.js hoặc chữ trong lời), đã kiểm hù lệch bao nhiêu; cảnh nào là sông/bến; can-loai-moi.
Trả lời cuối: 3–6 dòng tóm tắt (số giữ/dời/bỏ/thêm, chỗ còn ngờ).
