# Luật máy quay + che khuất (chốt 2026-12-10) — áp cho MỌI cảnh
## Cắt & nhịp
- Cắt dứt khoát khi xong một ý / đổi góc. Nối hai chương: mờ dần qua khoảng nghỉ của giọng.
- Mỗi shot 3–6 s, trung bình ~4 s (câu dài → tách 2 shot).
## Máy: chỉ 3 kiểu
- Static (70–80 % thời lượng). Muốn cận → CẮT thẳng sang khung cận, không zoom vào.
- Slow_Zoom_In: 100 → 105–108 % trong 3–5 s, chỉ đoạn tâm lý (ngồi im, nhìn chằm chằm).
- Jump_Punch_Shake: nhảy ngay 115–120 % + rung 0,2–0,5 s, khớp cú bass — chỉ điểm hù.
- CẤM: lia máy, zoom mượt vào chi tiết, zoom ra.
## Góc
- Mỗi bối cảnh 4 góc cố định: Wide (cao, như camera giám sát) · Side 90° (người đi ngang khung) · TopDown (nhìn thẳng xuống) · qua vai / qua khe cửa.
- Câu so sánh, ví von KHÔNG vẽ. Cận chỉ cho manh mối / đồ vật chính, ≤ ~6 lần / chương.
- Máy ngang tầm mắt, người cao 1/2–2/3 khung. Không người nào đè lên người khác.
## Che khuất
- Gần máy che xa: người, chân, đồ. Không nhìn "xuyên" vật gần.
- Chỗ chạm đất thấp hơn trong khung = gần máy hơn → vẽ sau, đè lên vật xa.
- Nhìn ngang người đứng / ngồi xổm: chỉ thấy MỘT chân (chân gần che chân xa), không vẽ hai chân so le. Đi sang phải → chân phải gần máy; sang trái → chân trái.
- Cột: người sau cột thì cột che người; trước cột thì người che cột; chân không xuyên cột; đồ trước cột đè lên cột.
- Đồ đặt trước người phải hiện rõ, người không che mất.
- Góc lộ chi tiết khó vẽ mà câu kể không cần → cắt khung gọn lại để giấu.
## Cách làm trong code (`<chương>/canh.js`)
- Mỗi dòng `loi.md` = 1 cảnh. Câu dài hơn ~6 s thì trong cảnh đó tự cắt 2 shot theo `this._m` (giây chữ vang: `loiTu`, dài: `dai`).
- Static: không bọc gì. Slow_Zoom_In: `translate(fx,fy) scale(1→1.06) translate(-fx,-fy)` theo thời gian cảnh. Jump_Punch_Shake: từ giây hù nhảy ngay `scale(1.18)` + rung tắt dần 0,4 s, và đặt tiếng trầm đúng giây đó.
- Hai dòng liền nhau cùng khung (vd người kể "cậu hỏi khẽ" rồi thoại "Cô đi đâu?") → vẽ y hệt, giữ mức zoom, để không thành cú cắt nhảy.
- Thứ tự vẽ = xa trước, gần sau: nền → sương → vật xa → người → vật gần máy (mạn đò, khung cửa) che chân / hông.
- Soi: `node cong-cu/soi_canh.js <chương>` (mỗi cảnh 4 thời điểm) — `GIU=1` giữ ảnh to trong `<chương>/_soi/` để phóng to chỗ nghi.
