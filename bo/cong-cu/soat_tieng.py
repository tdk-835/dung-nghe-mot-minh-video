# -*- coding: utf-8 -*-
"""MÁY SOÁT TIẾNG — chạy sau tieng_nuoc.js + tieng_dong.py, trước khi trộn (luat/TIENG.md, quy trình bước 6).
  python cong-cu/soat_tieng.py <dự án> [chương ...]
Ghi <dự án>/soat-tieng.txt. LỖI = phải sửa trước khi trộn · CẦN XEM = mở ra xem bằng mắt / nghe.
Soát:
  1. mục trỏ chương/cảnh không có (xuat.js sẽ "⚠ bỏ tiếng") · thiếu trường · loai chưa có · thiếu tệp tieng/<ten>.mp3
  2. tệp cũ: độ dài tệp khác `dai` (cảnh đổi mà chưa xoá tệp → tieng_dong.py bỏ qua tên trùng)
  3. cảnh không có nền nơi chốn (chương đã dùng nền riêng) · giây đặt quá cuối cảnh
  4. cú hù: am 0,7–0,9, hai cú hù cách < 4 s; tiếng khác (trừ nền, chèo) kêu trong 1,2 s im trước cú hù
  5. tiếng đè lời (giây rơi trong câu đang đọc) mà am > 0,4 · số tiếng riêng / chương ngoài 3–8
  6. chương đã có video (xem-chuong-NN.mp4) cũ hơn tieng.json → cần trộn lại tiếng
  7. khớp hình trên video thật (hinh.mp4) cho từng cú hù
  8. KINH DỊ (luat/TIENG.md): kieu hù hợp lệ (dap/no/rit/im) · cả chương mọi hù cùng một kiểu → CẦN XEM · chương có hù mà chưa có hù giả (loai gia) → CẦN XEM
     · dấu tiếng ma ("dau_ma": true) phải cùng loai/so/cach trong cả truyện, trừ mục "bien_dang": true (lần twist) · nghet: không có tệp, chỉ cần giay/dai"""
import json, os, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong
from tieng_dong import LOAI, LIEN

IM = 1.2   # cong im truoc hu (luat/TIENG.md, anh chot 2026-12-12)


def dai_tep(FP, f):
    try: return float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    except ValueError: return None


if __name__ == "__main__":
    if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit("dùng: python cong-cu/soat_tieng.py <dự án> [chương ...]")
    DA = sys.argv[1]; FF = duong.ffmpeg(); FP = os.path.join(os.path.dirname(FF), "ffprobe" + (".exe" if FF.endswith(".exe") else ""))
    if not os.path.exists(FP): FP = "ffprobe"
    T = json.load(open(os.path.join(DA, "tieng.json"), encoding="utf-8"))
    chon = [int(x) for x in sys.argv[2:]]
    CH = sorted(int(d.split("-")[1]) for d in os.listdir(DA) if d.startswith("chuong-") and os.path.exists(os.path.join(DA, d, "giong", "moc.json")))
    loi, xem, dong, dong_hu = [], [], [], []
    hop = set(LOAI) | set(LIEN) | {"hu", "nghet"}
    dau = [x for x in T if x.get("dau_ma") and not x.get("bien_dang")]   # (8) dấu tiếng ma: mọi lần phải giống nhau
    if len({(x.get("loai"), int(x.get("so", 1) or 1), round(float(x.get("cach", 0) or 0), 2)) for x in dau}) > 1:
        xem.append("dấu tiếng ma lệch nhau: " + ", ".join(f"{x['ten']}({x.get('loai')} ×{x.get('so', 1)} cách {x.get('cach', 0)})" for x in dau) + " — mọi lần ma tới phải cùng một dấu, chỉ lần twist mới 'bien_dang'")
    for x in T:
        if (x.get("chuong") if x.get("chuong") is not None else 1) not in CH: loi.append(f"{x.get('ten')}: không có chương {x.get('chuong')}")
    for N in [c for c in CH if not chon or c in chon]:
        D = os.path.join(DA, f"chuong-{N:02d}"); moc = json.load(open(os.path.join(D, "giong", "moc.json"), encoding="utf-8")); n = len(moc)
        d = dai_tep(FP, os.path.join(D, "giong", "giong.mp3")) or 0
        bd = [0] + [max(0, m["bat_dau"] - (m.get("lang_truoc") or 0) - 0.1) for m in moc[1:]]; kt = bd[1:] + [d]
        X = [x for x in T if x.get("chuong") == N]; la_nen = lambda x: x.get("nen") or x.get("loai") == "song"
        luc = lambda x: bd[int(x["canh"]) - 1] + float(x.get("giay", 0))
        l0, x0 = len(loi), len(xem)
        for x in X:
            t = x.get("ten", "?")
            for k in ("ten", "loai", "canh", "dai", "am"):
                if k not in x: loi.append(f"c{N} {t}: thiếu trường {k}")
            if x.get("loai") not in hop: loi.append(f"c{N} {t}: loai '{x.get('loai')}' chưa có trong tieng_dong.py"); continue
            c = int(x.get("canh", 0))
            if not 1 <= c <= n: loi.append(f"c{N} {t}: cảnh {c} không có (chương chỉ {n} cảnh) — xuat.js sẽ bỏ"); continue
            if x.get("loai") == "nghet": continue   # bóp nghẹt: chỉ là cửa sổ thời gian, không có tệp
            if x.get("hu") and x.get("kieu") and x["kieu"] not in ("dap", "no", "rit", "im"): loi.append(f"c{N} {t}: kieu hù '{x['kieu']}' chưa có (dap/no/rit/im)")
            L = kt[c - 1] - bd[c - 1]
            if not la_nen(x) and float(x.get("giay", 0)) > L: loi.append(f"c{N} {t}: giây {x['giay']} quá cuối cảnh {c} (dài {L:.2f})")
            f = os.path.join(DA, "tieng", t + ".mp3")
            if not os.path.exists(f): loi.append(f"c{N} {t}: thiếu tệp tieng/{t}.mp3 — chạy tieng_dong.py"); continue
            if os.path.getsize(f) == 0: loi.append(f"c{N} {t}: tệp tieng/{t}.mp3 rỗng (0 byte) — xoá rồi chạy lại tieng_dong.py"); continue
            dt = dai_tep(FP, f); dm = max(0.5, min(90.0, float(x["dai"])))
            if x.get("loai") != "hu" and dt and abs(dt - dm) > 0.15: loi.append(f"c{N} {t}: tệp dài {dt:.2f} s ≠ dai {dm:.2f} — tệp cũ, xoá rồi chạy lại tieng_dong.py")
            m = moc[c - 1]; g = luc(x)
            if not la_nen(x) and not x.get("hu") and x.get("loai") != "cheo" and m["bat_dau"] <= g <= m["ket_thuc"] and float(x["am"]) > 0.4:
                xem.append(f"c{N} {t}: kêu giữa câu cảnh {c} mà am {x['am']} > 0,4 — dời vào khoảng hở hoặc hạ am")
        if any(la_nen(x) for x in X):
            co = {int(x["canh"]) for x in X if la_nen(x)}
            trong = [c for c in range(1, n + 1) if c not in co]
            if trong: loi.append(f"c{N}: cảnh không có nền nơi chốn {trong} — khai dem/tre/quan/cho/lang hoặc song")
        hu = sorted(luc(x) for x in X if x.get("hu"))
        for x in X:
            if x.get("hu") and not 0.7 <= float(x["am"]) <= 0.9: loi.append(f"c{N} {x['ten']}: cú hù am {x['am']} (luật 0,7–0,9)")
        for a, b in zip(hu, hu[1:]):
            if b - a < 4: xem.append(f"c{N}: hai cú hù cách {b - a:.1f} s (< 4 s, nhạc chưa kịp về)")
        for x in X:
            if la_nen(x) or x.get("hu") or x.get("loai") == "cheo": continue
            a = luc(x); so, cach = int(x.get("so", 1) or 1), float(x.get("cach", 0) or 0); cuoi = a + (so - 1) * cach + 0.3
            for h in hu:
                if a < h and cuoi > h - IM: xem.append(f"c{N} {x['ten']}: kêu tới {cuoi - (h - IM):.2f} s trong khoảng im trước cú hù (bị cổng im tắt)")
        # 7. KHỚP HÌNH TRÊN VIDEO THẬT: cú hù phải trùng khung đổi mạnh nhất (giật / cắt / ma hiện) trong ±1 s quanh nó, lệch ≤ 0,1 s
        hv = os.path.join(D, "hinh.mp4")
        if hu and os.path.exists(hv):
            if os.path.getmtime(hv) < os.path.getmtime(os.path.join(D, "canh.js")): xem.append(f"c{N}: hinh.mp4 cũ hơn canh.js — dựng lại hình rồi soát khớp hù")
            for x in [x for x in X if x.get("hu")]:
                h = luc(x); a = max(0, h - 1)
                r = subprocess.run([FF, "-hide_banner", "-ss", f"{a:.2f}", "-t", "2", "-i", hv, "-vf", "scale=320:-2,select='gte(scene,0)',metadata=print:key=lavfi.scene_score", "-an", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="ignore").stderr
                cap, t = [], None
                for dd in r.splitlines():
                    if "pts_time:" in dd: t = float(dd.split("pts_time:")[1].split()[0])
                    elif "scene_score=" in dd and t is not None: cap.append((float(dd.split("=")[1]), a + t))
                if not cap: xem.append(f"c{N} {x['ten']}: không đọc được hinh.mp4 quanh {h:.2f} s"); continue
                diem, tg = max(cap)
                if diem < 0.015: xem.append(f"c{N} {x['ten']}: quanh {h:.2f} s hình không đổi gì (điểm {diem:.3f}) — cú hù không có hình đi kèm?")
                elif abs(tg - h) > 0.1: loi.append(f"c{N} {x['ten']}: hù lệch hình {tg - h:+.2f} s (hình đổi mạnh ở {tg:.2f} s chương, tiếng ở {h:.2f} s) — dời giay thành {float(x['giay']) + tg - h:.2f}")
                else: dong_hu.append(f"c{N} {x['ten']} khớp hình {tg - h:+.2f} s")
        HX = [x for x in X if x.get("hu")]
        kieu = lambda x: x.get("kieu") or ["dap", "no", "rit"][sum(map(ord, x["ten"])) % 3]
        if len(HX) >= 2 and len({kieu(x) for x in HX}) == 1: xem.append(f"c{N}: {len(HX)} cú hù cùng kiểu '{kieu(HX[0])}' — đổi kieu để người xem không quen")
        if HX and not any(x.get("loai") == "gia" for x in X): xem.append(f"c{N}: có hù mà chưa có hù giả (loai gia) — thêm một giật nhỏ trước cú hù thật")
        rieng = [x for x in X if not la_nen(x) and x.get("loai") not in ("cheo", "nghet")]
        if not 3 <= len(rieng) <= 8: xem.append(f"c{N}: {len(rieng)} tiếng riêng (luật 3–5, chương dài ≤ 8)")
        v = os.path.join(D, f"xem-chuong-{N:02d}.mp4")
        tron = os.path.exists(v) and os.path.getmtime(v) < os.path.getmtime(os.path.join(DA, "tieng.json"))
        dong.append(f"chương {N}: {n} cảnh · {len(rieng)} riêng · {sum(1 for x in X if la_nen(x))} nền · {len(hu)} hù · lỗi {len(loi) - l0} · cần xem {len(xem) - x0}" + (" · CẦN TRỘN LẠI TIẾNG" if tron else ""))
    ra = ["SOÁT TIẾNG — " + ("ĐẠT" if not loi else f"CHƯA ĐẠT ({len(loi)} lỗi)"), *dong, *(["", "KHỚP HÌNH (video thật):", *dong_hu] if dong_hu else []), "", "LỖI:", *(loi or ["(không)"]), "", "CẦN XEM:", *(xem or ["(không)"])]
    open(os.path.join(DA, "soat-tieng.txt"), "w", encoding="utf-8").write("\n".join(ra) + "\n")
    print("\n".join(ra[: 1 + len(dong)]))
    print(f"→ soat-tieng.txt · {len(loi)} lỗi · {len(xem)} cần xem")
    sys.exit(1 if loi else 0)
