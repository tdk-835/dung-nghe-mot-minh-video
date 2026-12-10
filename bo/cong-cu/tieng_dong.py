# -*- coding: utf-8 -*-
"""Tạo tiếng động RIÊNG cho chuyện này — tổng hợp ngay trên máy bằng ffmpeg (không API, không tốn credit).
  python cong-cu/tieng_dong.py <thư mục dự án>
Đọc <dự án>/tieng.json (Claude viết, 3-5 tiếng / chương, ít mà đúng lúc):
  [ {"ten": "go-cua", "loai": "go", "so": 3, "cach": 0.7, "chuong": 1, "canh": 2, "giay": 0.6, "dai": 3, "am": 0.5}, … ]
  loai: hu · go · tim · buoc · giot · dap · gio · keo · u   (xem bảng LOAI / LIEN dưới)
  so = số lần (go, tim, buoc, giot) · cach = giây giữa 2 lần
  chuong = số chương · canh = cảnh trong chương (tính từ 1) · giay = giây tính từ đầu cảnh · dai = độ dài (0.5-10 giây) · am = độ to so với giọng (0.2-0.9)
  Tiếng "hu" (cú hù) thêm "hu": true → nhạc tự tắt 0,3 giây ngay trước nó rồi nhỏ lại 4 giây sau.
→ <dự án>/tieng/<ten>.mp3 (đã có thì bỏ qua — muốn tạo lại tiếng nào thì xoá tệp đó)"""
import json, os, shutil, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
R = "(random(0)*2-1)"
# tiếng lặp: (biểu thức theo X = giây kể từ lần gần nhất, bộ lọc, số lần mặc định, cách mặc định)
LOAI = {
    "go":   (f"sin(2*PI*115*X)*exp(-32*X)+0.45*{R}*exp(-90*X)", "lowpass=f=1800", 3, 0.7),             # gõ cửa gỗ
    "tim":  ("sin(2*PI*52*X)*exp(-16*X)+0.8*if(gte(X,0.28),sin(2*PI*48*(X-0.28))*exp(-18*(X-0.28)),0)", "lowpass=f=300", 4, 0.95),   # tim đập trầm
    "buoc": (f"0.7*{R}*exp(-45*X)+0.6*sin(2*PI*85*X)*exp(-28*X)", "lowpass=f=1400", 4, 0.55),         # bước chân / dép
    "giot": ("sin(2*PI*(1500-900*X)*X)*exp(-26*X)", "aecho=0.6:0.5:120:0.3", 5, 1.1),                  # giọt nước
    "dap":  (f"{R}*exp(-14*X)+1.2*sin(2*PI*60*X)*exp(-7*X)", "lowpass=f=2500", 1, 9),                 # cửa đập mạnh
    "cheo": (f"{R}*(X*14*exp(-6*X))+0.4*sin(2*PI*70*X)*exp(-20*X)+0.25*{R}*gte(X,0.5)*exp(-5*(X-0.5))*(0.5+0.5*sin(2*PI*23*X))", "highpass=f=120,lowpass=f=2200,equalizer=f=500:t=q:w=1:g=3", 3, 2.6),   # sào gỗ khua nước: rào nước + bõm trầm + nước nhỏ khỏi sào (không tiếng ngân kim loại)
}
# tiếng liền: (nguồn lavfi, bộ lọc)
LIEN = {
    "gio": ("anoisesrc=color=pink:r=44100:a=0.6", "bandpass=f=520:width_type=h:w=420,tremolo=f=0.25:d=0.8"),                           # gió lùa
    "keo": ("aevalsrc=0.6*sin(2*PI*(95+35*sin(2*PI*0.6*t))*t)*(0.6+0.4*sin(2*PI*9*t)):s=44100", "highpass=f=70,lowpass=f=1400"),        # cửa gỗ kẽo kẹt
    "u":   ("aevalsrc=0.5*sin(2*PI*44*t)+0.5*sin(2*PI*46.5*t)+0.15*sin(2*PI*88*t):s=44100", "lowpass=f=240"),                          # ù trầm dồn căng
    "song": ("anoisesrc=color=brown:r=44100:a=0.55", "highpass=f=70,lowpass=f=700,tremolo=f=0.35:d=0.7,tremolo=f=1.3:d=0.35"),   # sông đêm: nước vỗ mạn đò lăn tăn (nền rất nhỏ)
}


def tao(x, out, FF):
    loai, dai = x.get("loai", ""), max(0.5, min(10.0, float(x.get("dai", 2))))
    if loai == "hu":
        shutil.copyfile(os.path.join(GOC, "tai-nguyen", "hu.mp3"), out); return
    ra = min(0.6, dai / 3); mo = f"afade=t=in:d=0.02,afade=t=out:st={dai - ra:.2f}:d={ra:.2f}"
    if loai in LOAI:
        bt, loc, so0, cach0 = LOAI[loai]; so, cach = int(x.get("so", so0)), float(x.get("cach", cach0))
        nguon = f"aevalsrc=if(lt(t\\,{so * cach:.3f})\\,{bt.replace('X', f'mod(t,{cach})').replace(',', chr(92) + ',')}\\,0):s={SR}"
    elif loai in LIEN:
        nguon, loc = LIEN[loai]
    else:
        sys.exit(f"Tiếng '{x['ten']}': loai '{loai}' chưa có. Dùng: hu, {', '.join(list(LOAI) + list(LIEN))}")
    subprocess.run([FF, "-v", "error", "-y", "-f", "lavfi", "-i", nguon, "-t", f"{dai:.2f}", "-af", f"{loc},{mo},loudnorm=I=-18:TP=-2",
                    "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True)


if __name__ == "__main__":
    if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/tieng_dong.py <thư mục dự án>")
    FF = duong.ffmpeg()
    DS = json.load(open(os.path.join(sys.argv[1], "tieng.json"), encoding="utf-8"))
    RA = os.path.join(sys.argv[1], "tieng"); os.makedirs(RA, exist_ok=True)
    for x in DS:
        out = os.path.join(RA, x["ten"] + ".mp3")
        if os.path.exists(out): print(f"  có sẵn · {x['ten']}"); continue
        tao(x, out, FF)
        print(f"  tạo · {x['ten']} ({x.get('loai')}) · chương {x.get('chuong', 1)} cảnh {x['canh']} + {x.get('giay', 0)} giây")
    print(f"→ tieng/ · {len(DS)} tiếng (bước ghép tự trộn theo tieng.json)")
