# -*- coding: utf-8 -*-
"""Tạo bộ NỀN NƠI CHỐN dùng chung (lưu trên git): tai-nguyen/nen/<loai>.mp3 — 60 giây, lặp liền không chỗ nối.
  python cong-cu/tao_nen.py            (tạo nền còn thiếu)   ·   python cong-cu/tao_nen.py --lai [loai ...]   (tạo lại hết / chỉ mấy nền ghi tên)
Nguồn: bảng LIEN trong tieng_dong.py. tieng_dong.py lấy nền từ các tệp này (nghe giống nhau ở mọi truyện).
Muốn đổi tiếng một nền: sửa LIEN, chạy --lai, nghe, rồi đẩy git (luat/TIENG.md mục "Trộn B")."""
import os, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong
from tieng_dong import LIEN, SR, GOC
NEN = ["song", "dem", "tre", "quan", "cho", "lang"]
DAI, NOI = 60, 2
# (2) NỀN NHIỀU LỚP: nền xa (LIEN) + lớp CHI TIẾT gần, dâng lên thưa và không đều (tích hai sóng chậm lệch nhịp).
#   CHỈ tiếng ồn có lọc — KHÔNG cao độ tổng hợp (anh cấm 2026-12-12). (màu ồn, bộ lọc, đường bao theo t, độ to)
CHI_TIET = {
    "song": ("brown", "highpass=f=90,lowpass=f=480", "pow(max(0,sin(2*PI*0.9*t))*max(0,sin(2*PI*0.071*t+0.7)),6)", 0.9),         # nước vỗ cọc/mạn từng đợt
    "dem":  ("pink",  "highpass=f=300,lowpass=f=2200", "pow(max(0,sin(2*PI*0.043*t)*sin(2*PI*0.017*t+2)),3)", 0.7),             # gió giật qua
    "tre":  ("pink",  "bandpass=f=2400:width_type=h:w=1800", "pow(max(0,sin(2*PI*0.11*t+0.4)*sin(2*PI*0.037*t)),4)", 0.6),       # lá tre xào gần
    "quan": ("pink",  "bandpass=f=520:width_type=h:w=300", "pow(max(0,sin(2*PI*0.029*t+1)),10)", 0.35),                          # gió lùa khe cửa
    "cho":  ("pink",  "bandpass=f=1300:width_type=h:w=1500,tremolo=f=5.1:d=0.5", "pow(max(0,sin(2*PI*0.13*t)*sin(2*PI*0.047*t+1)),2)", 0.6),  # lao xao gần qua
    "lang": ("pink",  "bandpass=f=1800:width_type=h:w=1500", "pow(max(0,sin(2*PI*0.07*t)*sin(2*PI*0.023*t+1)),3)", 0.6),         # gió qua lá
}   # dài 60 s; 2 s cuối hoà vào 2 s đầu → lặp không lộ chỗ nối

if __name__ == "__main__":
    FF = duong.ffmpeg(); RA = os.path.join(GOC, "tai-nguyen", "nen"); os.makedirs(RA, exist_ok=True)
    for loai in NEN:
        out = os.path.join(RA, loai + ".mp3")
        lai = "--lai" in sys.argv and (not [a for a in sys.argv[1:] if a != "--lai"] or loai in sys.argv)   # --lai = tạo lại hết · --lai dem quan = chỉ mấy nền đó
        if os.path.exists(out) and not lai: print(f"  có sẵn · {loai}"); continue
        nguon, loc = LIEN[loai]
        if not nguon.startswith(("anoisesrc", "aevalsrc")): nguon = f"aevalsrc={nguon}:s={SR}"
        mau, lct, bao, to = CHI_TIET[loai]
        g = (f"[0:a]{loc}[xa];[1:a]{lct},volume='{bao}':eval=frame,volume={to}[gan];[xa][gan]amix=inputs=2:normalize=0,asplit=3[a][b][c];[a]atrim={DAI}:{DAI + NOI},asetpts=N/SR/TB,afade=t=out:d={NOI}[x];"
             f"[b]atrim=0:{NOI},asetpts=N/SR/TB,afade=t=in:d={NOI}[y];[x][y]amix=inputs=2:normalize=0[dau];"
             f"[c]atrim={NOI}:{DAI},asetpts=N/SR/TB[than];[dau][than]concat=n=2:v=0:a=1,loudnorm=I=-18:TP=-2[o]")
        subprocess.run([FF, "-v", "error", "-y", "-f", "lavfi", "-t", str(DAI + NOI + 1), "-i", nguon, "-f", "lavfi", "-t", str(DAI + NOI + 1), "-i", f"anoisesrc=color={mau}:r={SR}:a=0.6:seed=7", "-filter_complex", g, "-map", "[o]",
                        "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True)
        print(f"  tạo · tai-nguyen/nen/{loai}.mp3")
