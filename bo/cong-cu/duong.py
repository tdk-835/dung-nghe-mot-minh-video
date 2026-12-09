# -*- coding: utf-8 -*-
"""Tìm ffmpeg / ffprobe: cau-hinh/may.json (do kiem-may.ps1 ghi) → PATH → chỗ winget hay cài."""
import glob, json, os, shutil

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _tim(ten):
    try:
        p = json.load(open(os.path.join(GOC, "cau-hinh", "may.json"), encoding="utf-8-sig")).get(ten)
        if p and os.path.exists(p): return p
    except Exception: pass
    p = shutil.which(ten)
    if p: return p
    la = os.environ.get("LOCALAPPDATA", "")
    for g in [os.path.join(la, "Microsoft", "WinGet", "Links", ten + ".exe"), os.path.join(la, "Microsoft", "WinGet", "Packages", "Gyan.FFmpeg*", "ffmpeg-*", "bin", ten + ".exe"),
              os.path.join(la, "Microsoft", "WinGet", "Packages", "yt-dlp.yt-dlp*", ten + ".exe")]:
        f = sorted(glob.glob(g))
        if f: return f[-1]
    raise SystemExit(f"Không thấy {ten}. Gõ: bắt đầu (để Claude kiểm máy và cài)" if ten != "yt-dlp" else "Chưa có yt-dlp (công cụ đọc danh sách video kênh). Cài: winget install --id yt-dlp.yt-dlp -e")


def ffmpeg(): return _tim("ffmpeg")
def tim(ten): return _tim(ten)
def ffprobe(): return _tim("ffprobe")
