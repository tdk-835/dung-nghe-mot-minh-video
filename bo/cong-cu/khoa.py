# -*- coding: utf-8 -*-
"""Đọc API key cho các công cụ. Thứ tự: tệp cau-hinh/API-KEY.txt (dòng GENMAX=… / ELEVENLABS=…) → biến môi trường GENMAX_API_KEY / ELEVENLABS_API_KEY.
KHÔNG BAO GIỜ in key ra màn hình."""
import os

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEP = os.path.join(GOC, "cau-hinh", "API-KEY.txt")


def _doc_tep():
    d = {}
    if os.path.exists(TEP):
        for l in open(TEP, encoding="utf-8-sig").read().splitlines():
            if "=" in l and not l.strip().startswith("#"):
                k, v = l.split("=", 1)
                d[k.strip().upper()] = v.strip().strip('"').strip("'")
    return d


def lay(ten):
    """ten: 'GENMAX' | 'ELEVENLABS' → key (chuỗi) hoặc None"""
    v = _doc_tep().get(ten) or os.environ.get(f"{ten}_API_KEY")
    return v if v and len(v) > 8 and " " not in v else None


def can(ten, viec):
    v = lay(ten)
    if not v:
        raise SystemExit(f"Chưa có API key {ten.title()} để {viec}. Gõ: thêm API key")
    return v
