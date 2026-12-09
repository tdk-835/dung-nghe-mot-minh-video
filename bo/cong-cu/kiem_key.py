# -*- coding: utf-8 -*-
"""Kiểm 2 API key có dùng được không (gọi thử tài khoản, không tốn credit). KHÔNG in key.
  python cong-cu/kiem_key.py"""
import json, sys, urllib.request, urllib.error
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import khoa


def thu(url, key):
    r = urllib.request.Request(url, headers={"xi-api-key": key, "User-Agent": "video-kinh-di/2.0"})
    try:
        with urllib.request.urlopen(r, timeout=30) as resp: return resp.status, json.loads(resp.read() or b"{}")
    except urllib.error.HTTPError as e: return e.code, {}
    except Exception as e: return None, {"loi": str(e)[:80]}


ok = True
g = khoa.lay("GENMAX")
if not g: print("GenMax: chưa có API key"); ok = False
else:
    c, js = thu("https://api.genmax.io/v1/auth/me", g)
    if c == 200: print("GenMax: dùng được")
    else: print(f"GenMax: API key không dùng được (mã {c}) — dán lại key"); ok = False
e = khoa.lay("ELEVENLABS")
if not e: print("ElevenLabs: chưa có API key"); ok = False
else:
    c, js = thu("https://api.elevenlabs.io/v1/user/subscription", e)
    if c == 200: print("ElevenLabs: dùng được")
    elif c == 401: print("ElevenLabs: key này không xem được tài khoản (key chỉ mở quyền Sound Effects cũng báo vậy) — vẫn chạy thử được; tạo tiếng động mà báo lỗi thì dán lại key")
    else: print(f"ElevenLabs: chưa kiểm được (mã {c}) — vẫn thử chạy được")
sys.exit(0 if ok else 1)
