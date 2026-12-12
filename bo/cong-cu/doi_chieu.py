# -*- coding: utf-8 -*-
"""ĐỐI CHIẾU HAI NGƯỜI SOÁT (luat/SOAT.md 4.2) — 0 credit, chỉ đọc tệp:
  python cong-cu/doi_chieu.py <dự án> [01 03 …]
Mỗi chương đọc soat-video/o.tsv (mọi ô soat_video.py làm ra) và hai tệp kết luận:
  da-mo.txt   người soát 1 (luồng làm chương)
  da-mo-2.txt người soát 2 (luồng soát độc lập, MÔ HÌNH KHÁC — không được đọc da-mo.txt trước khi soát xong) — chỉ phải đủ các ô RỦI RO (cột 3 o.tsv = 1)
  dòng đầu mỗi tệp « # người soát: <mô hình> »; hai tệp phải khác mô hình. KHỚP → chép bam-moi.json thành bam.json (mốc cảnh đã soát).
mỗi dòng một ô:  « to-01#03 ok » · « dong-02#05 lỗi: tay phải rời vai » · « khac-01#02 cố ý: điện thoại rung » (cố ý chỉ cho ô khac-).
Kiểm: người 1 đủ MỌI ô, người 2 đủ ô rủi ro · hai người cùng kết luận (ok / cố ý = không lỗi; lỗi = lỗi) · không còn ô lỗi.
Ra soat-video/doi-chieu.txt, dòng 2 « KHỚP » hoặc « CHƯA KHỚP ». Chưa khớp → mở lại đúng ô lệch, ai sai thì sửa dòng của mình, chạy lại.
Còn ô lỗi → sửa cảnh, dựng lại, soát lại từ đầu. Thoát mã 1 khi chưa khớp."""
import glob, os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
args = [a for a in sys.argv[1:] if not a.startswith('--')]
if not args: sys.exit(__doc__)
P = args[0].rstrip('/\\')
chuong = [x[-2:] for x in args[1:]] or sorted(os.path.basename(d)[-2:] for d in glob.glob(os.path.join(P, 'chuong-[0-9][0-9]')))
DONG = re.compile(r'^\s*[-*·]?\s*((?:to|noi|khac|dong)-\d+#\d+)\s*[:|·\-–]?\s*(ok|lỗi|loi|cố ý|co y)\b\s*[:\-–]?\s*(.*)$', re.I)

def doc(f):
    """→ {mã ô: (loại, ghi chú)} · loại: ok / loi / coy; dòng sai mẫu bỏ qua."""
    kq, sai = {}, []
    if not os.path.exists(f): return None, sai
    for d in open(f, encoding='utf-8'):
        m = DONG.match(d.strip())
        if not m: continue
        k, v, gc = m.group(1).lower(), m.group(2).lower(), m.group(3).strip()
        v = 'loi' if v in ('lỗi', 'loi') else 'coy' if v in ('cố ý', 'co y') else 'ok'
        if v == 'coy' and not k.startswith('khac-'): sai.append(f'{k}: « cố ý » chỉ dùng cho ô tờ khac-')
        if v in ('loi', 'coy') and not gc: sai.append(f'{k}: {v} mà không ghi là gì')
        kq[k] = (v, gc)
    return kq, sai

def ai_soat(f):
    """« # người soát: sonnet » ở đầu tệp → 'sonnet'"""
    if not os.path.exists(f): return ''
    for d in open(f, encoding='utf-8'):
        m = re.match(r'^\s*#\s*người soát\s*:\s*(.+?)\s*$', d, re.I)
        if m: return m.group(1).lower()
    return ''

def muc_tap(P):
    """soat.json của dự án → {'muc': 'du' | 'nhe', 'twist': [...], 'animatic': bool}. Thiếu tệp → mức đủ (luat/SOAT.md mục 12)."""
    f = os.path.join(P, 'soat.json'); d = {'muc': 'du', 'twist': None, 'animatic': True}
    if os.path.exists(f):
        import json; d.update(json.load(open(f, encoding='utf-8')))
    d['muc'] = 'nhe' if str(d.get('muc')).lower() in ('nhe', 'nhẹ') else 'du'
    return d

def doi_chieu(sv, muc='du'):
    """→ (khớp?, [dòng báo])"""
    ot = os.path.join(sv, 'o.tsv')
    if not os.path.exists(ot): return False, ['chưa có o.tsv — chạy soat_video.py bản mới']
    hang = [d.rstrip('\n').split('\t') for d in open(ot, encoding='utf-8') if d.strip() and not d.startswith('#')]
    o = [h[0] for h in hang]; o2 = [h[0] for h in hang if len(h) < 3 or h[2].strip() != '0']   # người soát 2: ô rủi ro (o.tsv cũ không có cột → mọi ô)
    bao = []; A, sa = doc(os.path.join(sv, 'da-mo.txt')); B, sb = doc(os.path.join(sv, 'da-mo-2.txt'))
    if muc == 'nhe':   # tập thử (soat.json « muc »: « nhe »): một người soát, chỉ ô rủi ro
        if A is None: return False, ['chưa có da-mo.txt (mức nhẹ: một người soát, đủ ô rủi ro)']
        thieu = [k for k in o2 if k not in A]
        bao = [f'da-mo.txt · {x}' for x in sa] + ([f'da-mo.txt thiếu {len(thieu)}/{len(o2)} ô rủi ro: {", ".join(thieu[:15])}'] if thieu else [])
        bao += [f'CÒN LỖI {k}: {A[k][1]} — sửa cảnh, dựng lại, soát lại' for k in o if k in A and A[k][0] == 'loi']
        return not bao, bao
    ma, mb = ai_soat(os.path.join(sv, 'da-mo.txt')), ai_soat(os.path.join(sv, 'da-mo-2.txt'))
    if A is not None and not ma: bao.append('da-mo.txt thiếu dòng đầu « # người soát: <mô hình> »')
    if B is not None and not mb: bao.append('da-mo-2.txt thiếu dòng đầu « # người soát: <mô hình> »')
    if ma and mb and ma == mb: bao.append(f'hai người soát cùng mô hình « {ma} » — người soát 2 phải là mô hình KHÁC (khác điểm mù), luat/SOAT.md 4.2')
    if A is None: bao.append('chưa có da-mo.txt (người soát 1)')
    if B is None: bao.append('chưa có da-mo-2.txt (người soát 2 — luồng soát độc lập)')
    bao += [f'da-mo.txt · {x}' for x in sa] + [f'da-mo-2.txt · {x}' for x in sb]
    for ten, X, can in (('da-mo.txt', A, o), ('da-mo-2.txt', B, o2)):
        if X is None: continue
        thieu = [k for k in can if k not in X]
        if thieu: bao.append(f'{ten} thiếu {len(thieu)}/{len(can)} ô{" rủi ro" if can is o2 else ""}: {", ".join(thieu[:15])}{" …" if len(thieu) > 15 else ""}')
    if A is not None and B is not None:
        for k in o:
            if k in A and k in B and (A[k][0] == 'loi') != (B[k][0] == 'loi'):
                bao.append(f'LỆCH {k}: người 1 «{A[k][0]} {A[k][1]}» · người 2 «{B[k][0]} {B[k][1]}» — mở lại ô này')
    con = sorted({k for X in (A or {}, B or {}) for k, (v, _) in X.items() if v == 'loi' and k in o})
    for k in con: bao.append(f'CÒN LỖI {k}: {next(X[k][1] for X in (A or {}, B or {}) if X.get(k, (0,))[0] == "loi")} — sửa cảnh, dựng lại, soát lại')
    return not bao, bao

if __name__ == '__main__':
    het = True
    for c in chuong:
        sv = os.path.join(P, f'chuong-{c}', 'soat-video')
        if not os.path.isdir(sv): continue
        ok, bao = doi_chieu(sv, muc_tap(P)['muc']); het &= ok
        if ok and os.path.exists(os.path.join(sv, 'bam-moi.json')): shutil.copyfile(os.path.join(sv, 'bam-moi.json'), os.path.join(sv, 'bam.json'))   # mốc « đã soát khớp » cho lần sau biết cảnh nào đổi
        n = sum(1 for d in open(os.path.join(sv, 'o.tsv'), encoding='utf-8') if d.strip() and not d.startswith('#')) if os.path.exists(os.path.join(sv, 'o.tsv')) else 0
        with open(os.path.join(sv, 'doi-chieu.txt'), 'w', encoding='utf-8') as g:
            g.write(f'Đối chiếu hai người soát · chương {c} · {n} ô\n' + ('KHỚP\n' if ok else f'CHƯA KHỚP · {len(bao)} chỗ:\n') + ''.join(f'  {x}\n' for x in bao))
        print(f'chương {c}: ' + ('KHỚP' if ok else f'CHƯA KHỚP ({len(bao)} chỗ)')); [print('  ', x) for x in bao[:40]]
    sys.exit(0 if het else 1)
