# -*- coding: utf-8 -*-
"""Tạo tiếng động RIÊNG cho chuyện này — tổng hợp ngay trên máy bằng ffmpeg (không API, không tốn credit).
  python cong-cu/tieng_dong.py <thư mục dự án>
Đọc <dự án>/tieng.json (Claude viết, 3-5 tiếng / chương, ít mà đúng lúc):
  [ {"ten": "go-cua", "loai": "go", "so": 3, "cach": 0.7, "chuong": 1, "canh": 2, "giay": 0.6, "dai": 3, "am": 0.5}, … ]
  loai: hu · go · tim · buoc · giot · dap · rung · chuong · ho · but · toe · vung · cheo · gio · keo · u · song · dem · tre · quan · cho · lang   (xem bảng LOAI / LIEN dưới)
  "nen": true = lớp NỀN NƠI CHỐN (song/dem/tre/quan…): phủ cả cảnh, giay -0.5 để vào trước hình (J-cut), dai = cảnh + 1 s để hai nền gối nhau; tối đa 90 s
  "ben": -1…1 = trái–phải theo vật trên hình · "vang": song | nha | dai = tiếng vang theo không gian (xuat.js áp)
  so = số lần (go, tim, buoc, giot) · cach = giây giữa 2 lần
  chuong = số chương · canh = cảnh trong chương (tính từ 1) · giay = giây tính từ đầu cảnh · dai = độ dài (0.5-90 giây) · am = độ to so với giọng (0.2-0.9)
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
    "gia":  (f"{R}*exp(-70*X)*(1-exp(-900*X))+0.35*{R}*gte(X,0.06)*exp(-25*(X-0.06))+0.4*sin(2*PI*90*X)*exp(-30*X)", "highpass=f=250,lowpass=f=5000", 1, 1),   # (K3) HÙ GIẢ: cành gãy / vật rơi khẽ thình lình — giật nhỏ trước cú hù thật
    "go":   (f"sin(2*PI*115*X)*exp(-32*X)+0.55*sin(2*PI*62*X)*exp(-20*X)+0.3*sin(2*PI*240*X)*exp(-55*X)+0.45*{R}*exp(-90*X)+0.3*{R}*exp(-700*X)", "lowpass=f=2400,highpass=f=45", 3, 0.7),             # gõ gỗ GHÉP LỚP: thân gỗ 115 Hz + trầm 62 Hz "thịch" + vỏ 240 Hz + tiếng khô "cộc" đầu
    "tim":  ("sin(2*PI*52*X)*exp(-16*X)+0.8*if(gte(X,0.28),sin(2*PI*48*(X-0.28))*exp(-18*(X-0.28)),0)", "lowpass=f=300", 4, 0.95),   # tim đập trầm
    "buoc": (f"0.7*{R}*exp(-45*X)+0.6*sin(2*PI*85*X)*exp(-28*X)", "lowpass=f=1400", 4, 0.55),         # bước chân / dép
    "giot": ("sin(2*PI*(1500-900*X)*X)*exp(-26*X)", "aecho=0.6:0.5:120:0.3", 5, 1.1),                  # giọt nước
    "dap":  (f"{R}*exp(-14*X)+1.2*sin(2*PI*60*X)*exp(-7*X)+0.6*sin(2*PI*140*X)*exp(-16*X)+0.4*{R}*exp(-500*X)", "lowpass=f=2500", 1, 9),                 # cửa đập GHÉP LỚP: gió ván + trầm + gỗ va + tiếng chát đầu
    "rung": (f"(sin(2*PI*165*X)+0.55*sin(2*PI*330*X)+0.3*sin(2*PI*495*X)+0.35*{R})*(lt(X,0.5)+gt(X,0.72)*lt(X,1.22))*(1-exp(-80*mod(X,0.72)))", "highpass=f=110,lowpass=f=2600,equalizer=f=900:t=q:w=1.5:g=4", 3, 2.05),   # điện thoại rung trên mặt bàn gỗ: 2 hồi rung mỗi cuộc
    "chuong": ("sin(2*PI*196*X)*exp(-1.1*X)+0.55*sin(2*PI*392.8*X)*exp(-1.6*X)+0.35*sin(2*PI*530*X)*exp(-2.4*X)+0.25*sin(2*PI*98*X)*exp(-0.8*X)", "lowpass=f=3000,aecho=0.8:0.7:180|360:0.3|0.18", 2, 2.4),   # chuông đồng chùa "boong" ngân dài
    "ho":   (f"({R}*exp(-9*X)*(1-exp(-120*X))+0.5*{R}*gte(X,0.32)*exp(-11*(X-0.32)))", "bandpass=f=650:width_type=h:w=700,lowpass=f=2400", 2, 0.9),   # tiếng ho khan (2 hắng mỗi cơn)
    "but":  (f"0.6*{R}*exp(-60*X)*(0.6+0.4*sin(2*PI*31*X))+0.3*{R}*lt(X,0.45)*(0.5+0.5*sin(2*PI*7*X))", "highpass=f=1800,lowpass=f=7000", 4, 0.55),   # ngòi bút sột soạt trên giấy
    "toe":  (f"{R}*exp(-7*X)*(1-exp(-200*X))+0.8*sin(2*PI*(95-45*X)*X)*exp(-9*X)", "lowpass=f=3500,highpass=f=50", 1, 3),   # rơi tõm xuống nước: bõm trầm + nước toé
    "vung": (f"{R}*exp(-12*X)*(1-exp(-150*X))*(0.6+0.4*sin(2*PI*1.7*X))+0.5*sin(2*PI*120*X)*exp(-15*X)", "lowpass=f=2500,highpass=f=70", 6, 0.45),   # vùng vẫy, đập nước (so nhiều, cach ngắn)
    "cheo": (f"{R}*(X*14*exp(-6*X))+0.4*sin(2*PI*70*X)*exp(-20*X)+0.25*{R}*gte(X,0.5)*exp(-5*(X-0.5))*(0.5+0.5*sin(2*PI*23*X))", "highpass=f=120,lowpass=f=2200,equalizer=f=500:t=q:w=1:g=3", 3, 2.6),   # sào gỗ khua nước: rào nước + bõm trầm + nước nhỏ khỏi sào (không tiếng ngân kim loại)
}
# tiếng liền: (nguồn lavfi, bộ lọc)
LIEN = {
    "gio": ("anoisesrc=color=pink:r=44100:a=0.6", "bandpass=f=520:width_type=h:w=420,tremolo=f=0.25:d=0.8"),                           # gió lùa
    "keo": ("aevalsrc=0.6*sin(2*PI*(95+35*sin(2*PI*0.6*t))*t)*(0.6+0.4*sin(2*PI*9*t)):s=44100", "highpass=f=70,lowpass=f=1400"),        # cửa gỗ kẽo kẹt
    "u":   ("aevalsrc=0.5*sin(2*PI*44*t)+0.5*sin(2*PI*46.5*t)+0.15*sin(2*PI*88*t):s=44100", "lowpass=f=240"),                          # ù trầm dồn căng
    "dem":  ("anoisesrc=color=brown:r=44100:a=0.6", "highpass=f=90,lowpass=f=900,tremolo=f=0.11:d=0.6,tremolo=f=0.37:d=0.25"),   # đêm ngoài trời: gió đêm khẽ, trầm (KHÔNG dế — anh bỏ 2026-12-12, nghe tít tít váng đầu)
    "tre":  ("anoisesrc=color=pink:r=44100:a=0.6", "bandpass=f=750:width_type=h:w=650,tremolo=f=0.17:d=0.85,tremolo=f=0.53:d=0.3"),   # gió lùa bụi tre (lá xào xạc, dâng hạ chậm)
    "quan": ("anoisesrc=color=brown:r=44100:a=0.6", "highpass=f=60,lowpass=f=420,tremolo=f=0.1:d=0.3"),   # trong nhà/quán: phòng lặng (KHÔNG dế)
    "cho":  ("anoisesrc=color=pink:r=44100:a=0.6", "bandpass=f=900:width_type=h:w=1400,tremolo=f=4.3:d=0.45,tremolo=f=6.7:d=0.35,tremolo=f=0.31:d=0.5,lowpass=f=3200"),   # chợ ban ngày: lao xao người nói xa (không rõ chữ)
    "lang": ("anoisesrc=color=pink:r=44100:a=0.6", "highpass=f=120,lowpass=f=1600,tremolo=f=0.13:d=0.6,tremolo=f=0.41:d=0.25"),   # làng ban ngày: gió nhẹ thoáng (KHÔNG chim — anh bỏ 2026-12-12)
    "song": ("anoisesrc=color=brown:r=44100:a=0.55", "highpass=f=70,lowpass=f=700,tremolo=f=0.35:d=0.7,tremolo=f=1.3:d=0.35"),   # sông đêm: nước vỗ mạn đò lăn tăn (nền rất nhỏ)
}


def tao(x, out, FF):
    loai, dai = x.get("loai", ""), max(0.5, min(90.0, float(x.get("dai", 2))))
    if loai == "hu":   # (K3) NHIỀU KIỂU HÙ — người xem không quen: "kieu" trong tieng.json, bỏ trống thì máy chọn theo tên (mỗi hù một kiểu)
        kieu = x.get("kieu") or ["dap", "no", "rit"][sum(map(ord, x["ten"])) % 3]
        if kieu != "dap": return tao_hu(kieu, out, FF)
        # kiểu "dap" — cú hù GHÉP LỚP: tiếng hù gốc + bass rơi 50→28 Hz (cảm giác "tụt tim") + đuôi vang tối tắt dần
        sub = f"aevalsrc=0.9*sin(2*PI*(50-22*min(t\\,1.2)/1.2)*t)*exp(-1.6*t)*(1-exp(-60*t)):s={SR}:d=2.5"
        subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-i", os.path.join(GOC, "tai-nguyen", "hu.mp3"), "-f", "lavfi", "-i", sub, "-filter_complex",
                        "[0:a]aformat=channel_layouts=mono,asplit[g][v];[v]lowpass=f=1800,aecho=0.8:0.6:140|290|460:0.35|0.22|0.12[vv];[g][vv]amix=inputs=2:normalize=0[h];[1:a]lowpass=f=90[s];[h][s]amix=inputs=2:normalize=0,afade=t=out:st=2.5:d=0.45,loudnorm=I=-16:TP=-1.5[o]",
                        "-map", "[o]", "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True); return
    ra = min(0.6, dai / 3); mo = f"afade=t=in:d=0.02,afade=t=out:st={dai - ra:.2f}:d={ra:.2f}"
    # (1) KHO TIẾNG THẬT: có tệp trong tai-nguyen/tieng-that/<loai>/ thì dùng tiếng thật, không tự tạo (luat/TIENG.md "Kho tiếng thật")
    kho = os.path.join(GOC, "tai-nguyen", "tieng-that", loai)
    tep = sorted(f for f in os.listdir(kho) if f.lower().endswith((".mp3", ".wav", ".ogg", ".flac"))) if os.path.isdir(kho) else []
    if tep:
        h = sum(map(ord, x["ten"]))
        if loai in LOAI:   # tiếng lẻ: đặt `so` lần cách `cach` giây, mỗi lần một tệp khác trong kho (không lặp y hệt)
            so, cach = int(x.get("so", LOAI[loai][2])), float(x.get("cach", LOAI[loai][3])); vao, g = [], ""
            for i in range(so):
                vao += ["-i", os.path.join(kho, tep[(h + i) % len(tep)])]
                g += f"[{i}:a]aformat=channel_layouts=mono,aresample={SR},adelay={int(i * cach * 1000)}:all=1[t{i}];"
            g += "".join(f"[t{i}]" for i in range(so)) + f"amix=inputs={so}:normalize=0,apad,atrim=0:{dai:.2f},{mo},loudnorm=I=-18:TP=-2[o]"
            subprocess.run([FF, "-nostdin", "-v", "error", "-y", *vao, "-filter_complex", g, "-map", "[o]", "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True); return
        mo2 = f"afade=t=in:d={min(0.6, dai / 3):.2f},afade=t=out:st={dai - ra:.2f}:d={ra:.2f}"   # tiếng liền / nền: lặp tệp thật
        vao = h % 20   # lặp bằng aloop (stream_loop với mp3 làm sai độ dài tệp ra)
        subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-i", os.path.join(kho, tep[h % len(tep)]),
                        "-af", f"aformat=channel_layouts=mono,aresample={SR},aloop=loop=-1:size=2000000000,atrim={vao}:{vao + dai:.2f},asetpts=N/SR/TB,{mo2},loudnorm=I=-18:TP=-2", "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True); return
    nen = os.path.join(GOC, "tai-nguyen", "nen", loai + ".mp3")   # NỀN NƠI CHỐN: lấy tệp chung trên git (tao_nen.py), lặp liền, mỗi tiếng bắt đầu một chỗ khác
    if os.path.exists(nen):
        vao = sum(map(ord, x["ten"])) % 50
        mo = f"afade=t=in:d={min(0.6, dai / 3):.2f},afade=t=out:st={dai - ra:.2f}:d={ra:.2f}"
        subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-stream_loop", "-1", "-ss", str(vao), "-i", nen, "-t", f"{dai:.2f}", "-af", mo,
                        "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True); return
    if loai in LOAI:
        bt, loc, so0, cach0 = LOAI[loai]; so, cach = int(x.get("so", so0)), float(x.get("cach", cach0))
        nguon = f"aevalsrc=if(lt(t\\,{so * cach:.3f})\\,{bt.replace('X', f'mod(t,{cach})').replace(',', chr(92) + ',')}\\,0):s={SR}"
    elif loai in LIEN:
        nguon, loc = LIEN[loai]
        if not nguon.startswith(("anoisesrc", "aevalsrc")): nguon = f"aevalsrc={nguon}:s={SR}"
    else:
        sys.exit(f"Tiếng '{x['ten']}': loai '{loai}' chưa có. Dùng: hu, {', '.join(list(LOAI) + list(LIEN))}")
    subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", nguon, "-t", f"{dai:.2f}", "-af", f"{loc},{mo},loudnorm=I=-18:TP=-2",
                    "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True)


def tao_hu(kieu, out, FF):
    """Kiểu hù (chỉ tiếng ồn có lọc + tiếng trầm rơi, không cao độ tổng hợp — luật 2026-12-12):
    no  = nổ trầm: tiếng ồn nâu dội mạnh tắt dần + trầm rơi + đuôi vang tối (có tầng 80–300 Hz để loa điện thoại vẫn nghe)
    rit = rít: tiếng ồn hồng dải cao rè (rung 31 Hz) vụt lên rồi tắt + cú trầm ngắn
    im  = im bặt: không có tiếng — chỉ cổng im + bóp nghẹt của bước trộn (lặng thình lình cũng là hù)"""
    if kieu == "im":
        subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", "0.5", "-b:a", "160k", out], check=True); return
    sub = f"aevalsrc=0.9*sin(2*PI*(55-25*min(t\\,1)/1)*t)*exp(-2.2*t)*(1-exp(-60*t)):s={SR}:d=3"
    if kieu == "no":
        g = ("[0:a]lowpass=f=320,highpass=f=40,volume='exp(-2.4*t)*(1-exp(-90*t))':eval=frame,asplit[a][b];[b]lowpass=f=900,aecho=0.8:0.7:120|260|430:0.4|0.25|0.14[e];"
             "[a][e]amix=inputs=2:normalize=0[n];[1:a]lowpass=f=110[s];[n][s]amix=inputs=2:normalize=0,afade=t=out:st=2.4:d=0.55,loudnorm=I=-16:TP=-1.5[o]")
        mau = "brown"
    elif kieu == "rit":
        g = ("[0:a]bandpass=f=2600:width_type=h:w=1800,tremolo=f=31:d=0.6,volume='(1-exp(-25*t))*exp(-2.3*t)':eval=frame,aecho=0.8:0.5:60|140:0.3|0.18[n];"
             "[1:a]lowpass=f=110,volume='exp(-5*t)':eval=frame[s];[n][s]amix=inputs=2:normalize=0,afade=t=out:st=2.2:d=0.7,loudnorm=I=-16:TP=-1.5[o]")
        mau = "pink"
    else: sys.exit(f"Cú hù: kieu '{kieu}' chưa có. Dùng: dap, no, rit, im")
    subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", f"anoisesrc=color={mau}:r={SR}:a=0.9:seed=5:d=3", "-f", "lavfi", "-i", sub,
                    "-filter_complex", g, "-map", "[o]", "-t", "3", "-ar", str(SR), "-ac", "1", "-b:a", "160k", out], check=True)


if __name__ == "__main__":
    if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/tieng_dong.py <thư mục dự án>")
    FF = duong.ffmpeg()
    DS = json.load(open(os.path.join(sys.argv[1], "tieng.json"), encoding="utf-8"))
    RA = os.path.join(sys.argv[1], "tieng"); os.makedirs(RA, exist_ok=True)
    for x in DS:
        if x.get("loai") == "nghet": continue   # bóp nghẹt: cửa sổ thời gian cho bước trộn, không có tệp
        out = os.path.join(RA, x["ten"] + ".mp3")
        if os.path.exists(out): print(f"  có sẵn · {x['ten']}"); continue
        tao(x, out, FF)
        print(f"  tạo · {x['ten']} ({x.get('loai')}) · chương {x.get('chuong', 1)} cảnh {x['canh']} + {x.get('giay', 0)} giây")
    print(f"→ tieng/ · {len(DS)} tiếng (bước ghép tự trộn theo tieng.json)")
