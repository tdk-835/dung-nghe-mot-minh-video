# -*- coding: utf-8 -*-
"""Đo giọng trên máy (không tốn credit) — dùng chung cho thu_giong.py, soat_giong.py.
  lufs(tệp)      → độ to tích hợp (LUFS, ebur128 của ffmpeg)
  cao_do(tệp)    → cao độ trung vị (Hz) các khung có tiếng
  dai(tệp)       → giây
  chu_s(lời, giây) → chữ / giây (tiếng Việt: 1 chữ = 1 tiếng)
  dinh(tệp)      → đỉnh (dBFS)"""
import os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duong
FF, FP = duong.ffmpeg(), duong.ffprobe()

# số chuẩn của kênh (luat/GIONG.md mục "Số đo giọng")
KE_CHU_S = (2.6, 3.1)          # giọng kể: chữ / giây
THOAI_CHU_S = (2.6, 3.2)       # thoại người sống
GIA_CHU_S = (2.2, 2.9)         # người già, người ốm
MA_DUOI = (1.0, 3.5)           # tiếng ma nhỏ hơn giọng kể (dB)
LECH_CAU = 3.0                 # mỗi câu lệch trung vị vai của nó tối đa ± dB
CACH_CAO_DO = 0.12             # hai vai nói cùng chương phải cách nhau ≥ 12 % cao độ (hoặc khác hẳn chất giọng: anh nghe chốt)
LANG_MAX = 22                  # tổng lặng ≤ 22 % chương
LANG_TRUOC_MA = 5.0            # lặng trước tiếng ma gọi ≥ 5 giây


def dai(f):
    return float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout or 0)


def lufs(f, ss=None, t=None):
    a = [FF, "-hide_banner", "-nostats"] + (["-ss", f"{ss:.3f}", "-t", f"{t:.3f}"] if ss is not None else []) + ["-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]
    r = subprocess.run(a, capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.findall(r"I:\s*(-?[\d.]+)\s*LUFS", r)
    v = float(m[-1]) if m else None
    return v if v is not None and v > -70 else None


def dinh(f):
    r = subprocess.run([FF, "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.findall(r"Peak:\s*(-?[\d.]+|-inf)\s*dBFS", r)
    return float(m[-1]) if m and m[-1] != "-inf" else -99.0


def doc_mau(f, sr=16000, ss=None, t=None):
    a = [FF, "-v", "error"] + (["-ss", f"{ss:.3f}", "-t", f"{t:.3f}"] if ss is not None else []) + ["-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).astype(float)


def cao_do(f, ss=None, t=None):
    """Hz trung vị (tự tương quan) — đủ để so vai già/trẻ/nam/nữ; 0 nếu không đo được."""
    x, sr, w, h, ra = doc_mau(f, 16000, ss, t), 16000, 640, 160, []
    for i in range(0, len(x) - w, h):
        k = x[i:i + w]
        if np.sqrt((k ** 2).mean()) < 0.015: continue
        k = k - k.mean(); a = np.correlate(k, k, "full")[w - 1:]; lo, hi = sr // 400, sr // 60; j = lo + np.argmax(a[lo:hi])
        if a[j] > 0.45 * a[0]: ra.append(sr / j)
    return float(np.median(ra)) if len(ra) >= 20 else 0.0


def chu_s(loi, giay):
    loi = re.sub(r"\[[^\]]*\]", " ", loi)   # bỏ thẻ [thoại: …] [softly] …
    return len(re.findall(r"\w+", loi)) / max(0.3, giay)
