# -*- coding: utf-8 -*-
"""SOÁT GIỌNG trước khi dựng (trên máy, 0 credit) — chạy SAU xu_ly_giong.py, theo luat/GIONG.md:
  python cong-cu/soat_giong.py <dự án> [chuong-03 …]      (không ghi chương = soát mọi chương)
Đo giong/giong.mp3 + moc.json từng chương và bắt:
  LỖI (thoát mã 1): tiếng ma lệch khỏi 1–3,5 dB dưới giọng kể · lặng > 22 % · câu chạm đỉnh (> -1 dBFS) ·
                    tieng.json gắn vào cảnh không có (máy sẽ dồn tiếng đó vào câu cuối) · cú hù đè lên câu ma nói ·
                    giong.mp3 cũ hơn loi.md (sửa lời mà chưa chạy lại xu_ly_giong)
  CẢNH BÁO: chương chưa gắn "# đoạn" · thoại nhanh hơn 3,2 chữ/giây · câu lệch trung vị vai của nó > 3 dB ·
            lặng trước tiếng ma gọi < 5 s · hai vai nói cùng chương cách nhau < 12 % cao độ (anh nghe xem có lẫn không)
→ in bảng + ghi <dự án>/soat-giong.txt. Không bắt được đọc sai dấu / sai chữ: cái đó vẫn phải nghe."""
import json, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import do_giong as DG

if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit(__doc__)
DA = os.path.abspath(sys.argv[1]); CHON = set(sys.argv[2:])
CH = sorted(d for d in os.listdir(DA) if re.match(r"chuong-\d+$", d) and os.path.exists(os.path.join(DA, d, "giong", "moc.json")))
if CHON: CH = [c for c in CH if c in CHON]
if not CH: sys.exit("Không có chương nào có giong/moc.json")
BG = os.path.join(DA, "bang-giong.json")
BANG = {k.strip().lower(): v for k, v in json.load(open(BG, encoding="utf-8")).items()} if os.path.exists(BG) else {}
MA = {k for k, v in BANG.items() if v.get("ma") is True}
GIA = {k for k, v in BANG.items() if v.get("gia")}   # vai già / ốm: "gia": true trong bang-giong.json → chuẩn chậm hơn
TIENG = json.load(open(os.path.join(DA, "tieng.json"), encoding="utf-8")) if os.path.exists(os.path.join(DA, "tieng.json")) else []
loi_, canh_, dong = [], [], []
def LOI(s): loi_.append(s); dong.append("  ✗ " + s)
def CANH(s): canh_.append(s); dong.append("  ⚠ " + s)
cao = {}   # vai → [Hz] ; vai theo chương
vai_ch = {}
for ch in CH:
    d = os.path.join(DA, ch); g = os.path.join(d, "giong", "giong.mp3"); moc = json.load(open(os.path.join(d, "giong", "moc.json"), encoding="utf-8"))
    loi = open(os.path.join(d, "loi.md"), encoding="utf-8").read() if os.path.exists(os.path.join(d, "loi.md")) else ""
    dong.append(f"== {ch} · {len(moc)} câu")
    if not os.path.exists(g): LOI(f"{ch}: chưa có giong.mp3"); continue
    if os.path.getmtime(os.path.join(d, "loi.md")) > os.path.getmtime(g) + 1: LOI(f"{ch}: loi.md mới hơn giong.mp3 — sửa lời / nghỉ / đoạn xong phải chạy lại xu_ly_giong (đổi chữ thì doc_giong trước)")
    if len(moc) > 5 and not re.search(r"^#\s*đoạn\s*:", loi, re.M): CANH(f"{ch}: chưa gắn '# đoạn' — cả chương đọc một nhịp")
    D = DG.dai(g); noi = sum(m["ket_thuc"] - m["bat_dau"] for m in moc); lang = 100 * (1 - noi / D)
    if lang > DG.LANG_MAX + 0.5: LOI(f"{ch}: lặng {lang:.0f} % > {DG.LANG_MAX} %")
    pk = DG.dinh(g)
    if pk > -1.0: LOI(f"{ch}: đỉnh {pk:.1f} dBFS — chạm trần")
    rows = []
    for i, m in enumerate(moc):
        ten = (m.get("ten") or "").strip().lower() or "người kể"; t = m["ket_thuc"] - m["bat_dau"]
        L = DG.lufs(g, m["bat_dau"], t) if t > 0.4 else None
        rows.append((i + 1, ten, L, DG.chu_s(m["text"], t), t, m))
        if ten not in MA and t > 1.0:
            hz = DG.cao_do(g, m["bat_dau"], t)
            if hz: cao.setdefault(ten, []).append(hz)
        vai_ch.setdefault(ch, set()).add(ten)
    ke = [r[2] for r in rows if r[1] == "người kể" and r[2] is not None]; KE = float(np.median(ke)) if ke else None
    med = {}
    for r in rows:
        if r[2] is not None: med.setdefault(r[1], []).append(r[2])
    med = {k: float(np.median(v)) for k, v in med.items()}
    for so, ten, L, cs, t, m in rows:
        if L is None: continue
        if ten in MA:
            if KE is not None and not DG.MA_DUOI[0] <= KE - L <= DG.MA_DUOI[1] + 0.5:
                LOI(f"{ch} câu {so} (ma {ten}): {L:.1f} LUFS, giọng kể {KE:.1f} — ma phải nhỏ hơn {DG.MA_DUOI[0]:g}–{DG.MA_DUOI[1]:g} dB")
            gap = m["bat_dau"] - (rows[so - 2][5]["ket_thuc"] if so > 1 else 0)
            if so > 1 and gap < DG.LANG_TRUOC_MA and rows[so - 2][1] not in MA: CANH(f"{ch} câu {so} (ma gọi): lặng trước chỉ {gap:.1f} s (≥ {DG.LANG_TRUOC_MA:g} s)")
        else:
            if abs(L - med[ten]) > DG.LECH_CAU: CANH(f"{ch} câu {so} ({ten}): {L:.1f} LUFS, lệch trung vị vai {L - med[ten]:+.1f} dB")
            if ten != "người kể":
                hi = (DG.GIA_CHU_S if ten in GIA else DG.THOAI_CHU_S)[1]
                if cs > hi + 0.15: CANH(f"{ch} câu {so} ({ten}): nói {cs:.1f} chữ/giây (> {hi}) — '{m['text'][:40]}'")
    # tiếng động: cảnh không có / cú hù đè câu ma
    bd = [0 if i == 0 else max(0, m["bat_dau"] - (m.get("lang_truoc") or 0) - 0.1) for i, m in enumerate(moc)]
    so_ch = int(re.findall(r"\d+", ch)[0])
    for x in TIENG:
        if int(x.get("chuong", 1) or 1) != so_ch: continue
        k = int(x.get("canh", 1) or 1)
        if k > len(moc) or k < 1: LOI(f"{ch}: tieng.json '{x.get('ten')}' gắn cảnh {k} nhưng chương chỉ có {len(moc)} câu — máy sẽ dồn vào câu cuối"); continue
        if x.get("hu"):
            t0 = bd[k - 1] + float(x.get("giay", 0)); t1 = t0 + float(x.get("dai", 2))
            for so, ten, L, cs, t, m in rows:
                if ten in MA and t0 < m["ket_thuc"] and t1 > m["bat_dau"]:
                    LOI(f"{ch}: cú hù '{x.get('ten')}' ({t0:.1f}–{t1:.1f} s) đè lên câu ma {so} — người xem không nghe được lời ma")
    dong.append(f"  dài {D:.1f} s · lặng {lang:.0f} % · giọng kể {KE if KE is None else round(KE, 1)} LUFS · " +
                " · ".join(f"{k} {v:.1f}" for k, v in med.items() if k != "người kể"))
# cao độ các vai
hz = {k: float(np.median(v)) for k, v in cao.items() if len(v) >= 2 or k != "người kể"}
dong.append("== cao độ các vai: " + " · ".join(f"{k} {v:.0f} Hz" for k, v in sorted(hz.items(), key=lambda a: a[1])))
ks = sorted(hz)
for i, a in enumerate(ks):
    for b in ks[i + 1:]:
        if "người kể" in (a, b): continue
        cung = [c for c, s in vai_ch.items() if a in s and b in s]
        if cung and abs(hz[a] - hz[b]) / max(hz[a], hz[b]) < DG.CACH_CAO_DO:
            CANH(f"'{a}' ({hz[a]:.0f} Hz) và '{b}' ({hz[b]:.0f} Hz) gần cao độ, cùng nói ở {', '.join(cung)} — anh nghe xem có lẫn không")
dong.append(f"== KẾT QUẢ: {len(loi_)} lỗi · {len(canh_)} cảnh báo")
open(os.path.join(DA, "soat-giong.txt"), "w", encoding="utf-8").write("\n".join(dong) + "\n")
print("\n".join(dong)); print(f"→ {os.path.join(DA, 'soat-giong.txt')}")
sys.exit(1 if loi_ else 0)
