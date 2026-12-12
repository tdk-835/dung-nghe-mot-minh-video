# -*- coding: utf-8 -*-
"""SOÁT KỸ THUẬT video (tầng 5 luat/SOAT.md) — máy đo, không cần mắt, 0 credit.
  python cong-cu/soat_ky_thuat.py <dự án> [01 03 …]      (không ghi chương = mọi chương có xem-chuong-NN.mp4 + bản ghép video.mp4)
  python cong-cu/soat_ky_thuat.py <dự án> --ghep          (chỉ bản ghép)
Đo trên video THẬT:
  LỖI (thoát mã 1): độ to ngoài −14 ±1 LUFS · đỉnh thật > −1 dBTP · khung đen > 1 s (trừ mờ đầu / cuối chương) ·
        đứng hình > 8 s · im hẳn (< −50 dB) > 2 s · tiếng dài lệch hình > 0,1 s · cỡ / fps / mã nén khác nhau giữa các chương ·
        tiếng không 48 kHz · chớp sáng > 3 lần trong 1 giây · video cũ hơn tệp nguồn · chữ phụ đề / giọng lệch loi.md · giọng dài khác video > 0,5 s ·
        cú hù: cú giật hình lệch tiếng hù > 0,1 s
  BÁO: chênh độ to giữa các chương > 2 LU · câu dài làm chữ phụ đề thu nhỏ · đọc nhanh > 25 ký tự / giây ·
        không thấy cú giật hình quanh tiếng hù · bản ghép lệch tổng các chương > 0,1 s
→ in bảng + ghi <chương>/soat-ky-thuat.txt (bản ghép: <dự án>/soat-ky-thuat.txt). kiem_soat.py đòi tệp này mới hơn video và sạch."""
import sys, os, re, json, glob, subprocess
import numpy as np
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")

LUFS, LUFS_SAI, DINH = -14.0, 1.0, -1.0
DEN_S, DUNG_S, IM_S, IM_DB = 1.0, 8.0, 2.0, -50
W, H, DAY = 160, 90, 15            # khung đo nhỏ; DAY = số hàng đáy (vùng phụ đề 180/1080) bỏ khi đo chuyển động

def chay(a, **k): return subprocess.run(a, capture_output=True, text=True, encoding="utf-8", errors="replace", **k)

def probe(f):
    r = chay(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,duration",
              "-show_entries", "format=duration", "-of", "json", f])
    j = json.loads(r.stdout or "{}"); v = a = None
    for s in j.get("streams", []):
        if s.get("codec_type") == "video" and v is None: v = s
        if s.get("codec_type") == "audio" and a is None: a = s
    n, d = (v or {}).get("r_frame_rate", "0/1").split("/")
    return {"v": v, "a": a, "fps": float(n) / float(d or 1) if v else 0, "dai": float(j.get("format", {}).get("duration", 0) or 0)}

def do_tieng(f):
    r = chay(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", f"silencedetect=n={IM_DB}dB:d={IM_S},ebur128=peak=true", "-f", "null", "-"])
    e = r.stderr; tom = e[e.rfind("Summary:"):] if "Summary:" in e else ""
    I = re.search(r"I:\s*(-?[\d.]+|-inf)\s*LUFS", tom); P = re.search(r"True peak:\s*Peak:\s*(-?[\d.]+|-inf)", tom, re.S); L = re.search(r"LRA:\s*([\d.]+)", tom)
    im = []; bd = None
    for d in e.splitlines():
        m = re.search(r"silence_start:\s*(-?[\d.]+)", d)
        if m: bd = float(m.group(1))
        m = re.search(r"silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)", d)
        if m: im.append((float(m.group(1)) - float(m.group(2)), float(m.group(2))))
    if bd is not None and (not im or abs(im[-1][0] - bd) > 0.01): im.append((bd, None))   # im tới hết tệp
    f_ = lambda m: None if not m or m.group(1) == "-inf" else float(m.group(1))
    return {"I": f_(I), "dinh": f_(P), "lra": f_(L), "im": im}

def do_hinh(f, fps):
    """Một lượt giải mã 160×90 xám: độ tối, chuyển động, chớp sáng từng khung."""
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-an", "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    n = W * H; truoc = truoc2 = None; toi, dong, len_, xuong = [], [], [], []
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        g = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
        toi.append(float((g < 24).mean()) if g.mean() < 14 else 0.0)
        if truoc is not None: dong.append(float(np.abs(g[:-DAY] - truoc[:-DAY]).mean()))
        else: dong.append(99.0)
        lin = ((g / 255 + 0.055) / 1.055) ** 2.4
        if truoc2 is not None:   # chớp: ≥ 25 % khung đổi độ sáng tương đối ≥ 0,1 (khung tối hơn < 0,8) trong ~2 khung
            dl = lin - truoc2; mn = np.minimum(lin, truoc2) < 0.8
            len_.append(float(((dl >= 0.1) & mn).mean())); xuong.append(float(((dl <= -0.1) & mn).mean()))
        else: len_.append(0.0); xuong.append(0.0)
        truoc2 = truoc_lin if truoc is not None else lin; truoc_lin = lin; truoc = g
    p.wait()
    return np.array(toi), np.array(dong), np.array(len_), np.array(xuong)

def doan(mask, fps):
    """Các đoạn True liên tiếp → [(giây bắt đầu, dài)]."""
    ra, i, N = [], 0, len(mask)
    while i < N:
        if mask[i]:
            j = i
            while j < N and mask[j]: j += 1
            ra.append((i / fps, (j - i) / fps)); i = j
        else: i += 1
    return ra

def dem_chop(len_, xuong, fps):
    """Đếm chớp (cặp sáng lên ↔ tối đi) trong mỗi cửa sổ 1 giây; trả số lớn nhất và giây ở đó."""
    su = []
    for k in range(len(len_)):
        s = 1 if len_[k] >= 0.25 else (-1 if xuong[k] >= 0.25 else 0)
        if s and (not su or su[-1][1] != s or k - su[-1][0] > 2): su.append((k, s))
    su = [x for i, x in enumerate(su) if i == 0 or x[1] != su[i - 1][1]]
    tot, luc = 0, 0.0
    for i in range(len(su)):
        j = i
        while j + 1 < len(su) and su[j + 1][0] - su[i][0] < fps: j += 1
        c = (j - i + 1) // 2
        if c > tot: tot, luc = c, su[i][0] / fps
    return tot, luc

def gio(s): s = max(0, s); return f"{int(s // 60)}:{s % 60:04.1f}"

def loi_md(f):
    ra = []
    for d in open(f, encoding="utf-8"):
        d = d.strip()
        if not d or d.startswith("#"): continue
        if not re.sub(r"\[[^\]]*\]", "", d).strip(): continue   # dòng chỉ có thẻ ([lặng 5]) không phải câu — doc_giong không đọc nó
        ra.append(d)
    return ra

def chuan(s):
    s = re.sub(r"\[(thoại|lặng)[^\]]*\]", " ", s, flags=re.I)
    s = re.sub(r"\[[^\]]*\]", " ", s)
    return re.sub(r"\s+", " ", s).strip().strip('"“”').lower()

def mtime(f): return os.path.getmtime(f) if os.path.exists(f) else 0

def soat_chuong(P, c, video, ghi_tep=True):
    d = os.path.join(P, f"chuong-{c}"); L, B = [], []
    pr = probe(video); fps = pr["fps"] or 30
    if not pr["v"]: return {"loi": [f"không đọc được hình {os.path.basename(video)}"], "bao": [], "pr": pr}
    # 1. tiếng
    t = do_tieng(video)
    if t["I"] is None: L.append("không đo được độ to (không có tiếng?)")
    elif abs(t["I"] - LUFS) > LUFS_SAI: L.append(f"độ to {t['I']:.1f} LUFS — phải −14 ±1 (luat/GIONG.md mục 6). Bản xem chương phải trộn như bản ghép: xuat.js --ghep <dự án> --chi {c}")
    if t["dinh"] is not None and t["dinh"] > DINH: L.append(f"đỉnh thật {t['dinh']:.1f} dBTP > −1 (vỡ tiếng)")
    for s, du in t["im"]: L.append(f"im hẳn (< {IM_DB} dB) từ {gio(s)} dài {'tới hết' if du is None else f'{du:.1f} s'} — nền không bao giờ im tuyệt đối (thiếu nhạc / tiếng đêm?)")
    if pr["a"]:
        if int(pr["a"].get("sample_rate", 0)) != 48000: L.append(f"tiếng {pr['a'].get('sample_rate')} Hz — phải 48 kHz")
        dv, da = float(pr["v"].get("duration") or pr["dai"]), float(pr["a"].get("duration") or pr["dai"])
        if abs(dv - da) > 0.1: L.append(f"tiếng dài {da:.2f} s, hình {dv:.2f} s — lệch {abs(dv - da) * 1000:.0f} ms > 100 ms (cuối video hụt tiếng / thừa hình)")
    else: L.append("không có tiếng")
    # 2. hình
    toi, dong, len_, xuong = do_hinh(video, fps); N = len(toi); het = N / fps
    for s, du in doan(toi > 0.98, fps):
        dau, cuoi = s < 0.05, s + du > het - 0.05
        if du > DEN_S and not (dau and du <= 1.2) and not (cuoi and du <= 3.0): L.append(f"khung đen từ {gio(s)} dài {du:.1f} s (> 1 s)")
    dung = dong < 0.12   # đứng hình: nối qua nháy nhỏ 1–2 khung (khung chốt của bộ mã hoá) nằm giữa hai đoạn đứng
    for s_, du_ in doan(~dung, fps):
        a_, b_ = int(round(s_ * fps)), int(round((s_ + du_) * fps))
        if b_ - a_ <= 2 and a_ > 0 and b_ < N and dung[a_ - 1] and dung[b_] and (dong[a_:b_] < 1.0).all(): dung[a_:b_] = True
    for s, du in doan(dung, fps):
        if du > DUNG_S: L.append(f"đứng hình từ {gio(s)} dài {du:.1f} s (> 8 s — MAY-QUAY.md: không shot nào đứng một khung quá 8 s)")
    nc, lc = dem_chop(len_, xuong, fps)
    if nc > 3: L.append(f"chớp sáng {nc} lần trong 1 giây quanh {gio(lc)} (> 3 — người xem dễ động kinh; giảm kdChop / kdRung)")
    # 3. đúng lời + phụ đề + cú hù (chỉ video chương)
    if c is not None:
        mf, lm = os.path.join(d, "giong", "moc.json"), os.path.join(d, "loi.md")
        moc = json.load(open(mf, encoding="utf-8")) if os.path.exists(mf) else []
        if moc and not os.path.exists(lm): L.append("thiếu loi.md — không soát được chữ phụ đề")
        if moc:
            lo = loi_md(lm) if os.path.exists(lm) else [m.get("text", "") for m in moc]
            if len(lo) != len(moc): L.append(f"loi.md có {len(lo)} câu, giọng (moc.json) có {len(moc)} câu — đọc lại giọng / sửa lời")
            for i, (a, m) in enumerate(zip(lo, moc)):
                if chuan(a) != chuan(m.get("text", "")): L.append(f"câu {i + 1}: chữ phụ đề / giọng khác loi.md — «{m.get('text', '')[:50]}» ≠ «{chuan(a)[:50]}»")
            for i, m in enumerate(moc):
                tx = m.get("text", ""); du = max(0.1, m["ket_thuc"] - m["bat_dau"])
                if len(tx) > 148: B.append(f"câu {i + 1}: {len(tx)} ký tự — quá 2 dòng cỡ chữ 42, phụ đề sẽ thu nhỏ; nên tách câu")
                if len(tx) / du > 25: B.append(f"câu {i + 1}: {len(tx) / du:.0f} ký tự / giây — đọc phụ đề không kịp")
            g = os.path.join(d, "giong", "giong.mp3"); dg = probe(g)["dai"] if os.path.exists(g) else het
            if abs(dg - het) > 0.5: L.append(f"giọng dài {dg:.1f} s, video {het:.1f} s — hình dựng từ giọng cũ (dựng lại --chuong rồi --ghep --chi {c})")
            bd = [0.0 if i == 0 else max(0.0, m["bat_dau"] - (m.get("lang_truoc") or 0) - 0.1) for i, m in enumerate(moc)]
            tj = os.path.join(P, "tieng.json")
            for x in (json.load(open(tj, encoding="utf-8")) if os.path.exists(tj) else []):
                if not x.get("hu") or int(x.get("chuong", -1)) != int(c): continue
                k = int(x.get("canh", 0)) - 1
                if not 0 <= k < len(bd): continue
                th = bd[k] + float(x.get("giay", 0)); a_, b_ = int((th - 0.4) * fps), int((th + 0.4) * fps) + 1
                cua = dong[max(1, a_):min(N, b_)]
                if not len(cua): continue
                nen = float(np.median(dong[max(1, a_ - int(2 * fps)):max(2, a_)])) if a_ > 2 else 1.0
                kk = int(np.argmax(cua)); dinh_ = float(cua[kk]); tg = (max(1, a_) + kk) / fps
                if dinh_ < max(4.0, 4 * nen): B.append(f"tiếng hù '{x.get('ten')}' cảnh {k + 1} @{gio(th)}: không thấy cú giật hình trong ±0,4 s — kiểm mayGiat / kdChop")
                elif abs(tg - th) > 0.1: L.append(f"tiếng hù '{x.get('ten')}' cảnh {k + 1}: hình giật ở {gio(tg)}, tiếng ở {gio(th)} — lệch {abs(tg - th):.2f} s > 0,1 s (TIENG.md)")
        nguon = [os.path.join(d, "canh.js"), os.path.join(d, "giong", "giong.mp3"), os.path.join(d, "hinh.mp4"), os.path.join(P, "tieng.json"), os.path.join(P, "nhac.json"), os.path.join(P, "bo-canh.js")]
    else:
        nguon = [os.path.join(P, "tieng.json"), os.path.join(P, "nhac.json")] + glob.glob(os.path.join(P, "chuong-*", "hinh.mp4")) + glob.glob(os.path.join(P, "chuong-*", "giong", "giong.mp3"))
    moi = [os.path.relpath(f, P) for f in nguon if mtime(f) > mtime(video)]
    if moi: L.append("video cũ hơn tệp nguồn (dựng lại): " + ", ".join(moi))
    ra = {"loi": L, "bao": B, "pr": pr, "t": t, "N": N, "fps": fps}
    if ghi_tep:
        dong_ = [f"Soát kỹ thuật {os.path.basename(video)} · {het:.1f} s · {pr['v'].get('width')}×{pr['v'].get('height')} {fps:g} fps · "
                 f"độ to {t['I'] if t['I'] is not None else '?'} LUFS · đỉnh {t['dinh'] if t['dinh'] is not None else '?'} dBTP · chớp max {nc}/giây",
                 "QUA — máy không bắt lỗi kỹ thuật nào." if not L else f"MÁY BẮT {len(L)} LỖI:", *L, *(["BÁO ANH (không chặn):", *B] if B else [])]
        open(os.path.join(d if c is not None else P, "soat-ky-thuat.txt"), "w", encoding="utf-8").write("\n".join(dong_) + "\n")
    return ra

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if not a or not os.path.isdir(a[0]): sys.exit(__doc__)
    P = os.path.abspath(a[0]); chi_ghep = "--ghep" in sys.argv
    ch = [] if chi_ghep else ([x[-2:] for x in a[1:]] or sorted(os.path.basename(x)[-2:] for x in glob.glob(os.path.join(P, "chuong-[0-9][0-9]"))))
    tong_loi, kq = 0, {}
    for c in ch:
        v = os.path.join(P, f"chuong-{c}", f"xem-chuong-{c}.mp4")
        if not os.path.exists(v): print(f"chương {c}: chưa có xem-chuong-{c}.mp4 — bỏ qua"); continue
        r = soat_chuong(P, c, v); kq[c] = r; tong_loi += len(r["loi"])
        print(f"== chương {c}: {'QUA' if not r['loi'] else str(len(r['loi'])) + ' LỖI'}" + (f" · {len(r['bao'])} báo" if r["bao"] else ""))
        for x in r["loi"]: print("   LỖI ", x)
        for x in r["bao"]: print("   báo ", x)
    gv = os.path.join(P, "video.mp4")
    if (chi_ghep or len(a) == 1) and os.path.exists(gv):
        r = soat_chuong(P, None, gv, ghi_tep=False); L, B = r["loi"], r["bao"]
        hd = [probe(f)["dai"] for f in sorted(glob.glob(os.path.join(P, "chuong-[0-9][0-9]", "hinh.mp4")))]
        if hd and abs(sum(hd) - r["pr"]["dai"]) > 0.1: B.append(f"bản ghép dài {r['pr']['dai']:.2f} s, tổng hình các chương {sum(hd):.2f} s — lệch {abs(sum(hd) - r['pr']['dai']):.2f} s")
        I = [x["t"]["I"] for x in kq.values() if x.get("t") and x["t"]["I"] is not None]
        if len(I) > 1 and max(I) - min(I) > 2: B.append(f"độ to các chương chênh {max(I) - min(I):.1f} LU (> 2)")
        v0 = r["pr"]["v"] or {}
        for c, x in kq.items():
            v1 = x["pr"]["v"] or {}
            if (v1.get("width"), v1.get("height"), v1.get("codec_name"), round(x["fps"], 2)) != (v0.get("width"), v0.get("height"), v0.get("codec_name"), round(r["fps"], 2)):
                L.append(f"chương {c} khác bản ghép: {v1.get('width')}×{v1.get('height')} {v1.get('codec_name')} {x['fps']:g} fps ≠ {v0.get('width')}×{v0.get('height')} {v0.get('codec_name')} {r['fps']:g} fps")
        t = r["t"]
        open(os.path.join(P, "soat-ky-thuat.txt"), "w", encoding="utf-8").write("\n".join(
            [f"Soát kỹ thuật video.mp4 · {r['pr']['dai']:.1f} s · độ to {t['I']} LUFS · đỉnh {t['dinh']} dBTP",
             "QUA — máy không bắt lỗi kỹ thuật nào." if not L else f"MÁY BẮT {len(L)} LỖI:", *L, *(["BÁO ANH (không chặn):", *B] if B else [])]) + "\n")
        tong_loi += len(L)
        print(f"== bản ghép video.mp4: {'QUA' if not L else str(len(L)) + ' LỖI'}" + (f" · {len(B)} báo" if B else ""))
        for x in L: print("   LỖI ", x)
        for x in B: print("   báo ", x)
    print("KỸ THUẬT: QUA" if not tong_loi else f"KỸ THUẬT: {tong_loi} LỖI — sửa, dựng lại, chạy lại")
    sys.exit(1 if tong_loi else 0)

if __name__ == "__main__": main()
