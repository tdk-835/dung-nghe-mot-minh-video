# -*- coding: utf-8 -*-
"""ĐĂNG TỰ ĐỘNG 3 NỀN TẢNG qua API chính thức — MỌI THỨ Ở CHẾ ĐỘ RIÊNG TƯ, anh tự bấm công khai (luat/DANG-API.md).
  python cong-cu/dang_api.py cai youtube|facebook|tiktok      cấp quyền lần đầu (mở trình duyệt / dán link)
  python cong-cu/dang_api.py <dự án> [--youtube] [--shorts] [--facebook] [--tiktok] [--thu] [--lai]
    không ghi nền tảng = cả bốn · --thu = chạy thử: in đủ thứ sẽ đăng, KHÔNG tải lên · --lai = đăng lại nền tảng đã đăng
Đăng gì (gói từ goi_dang.py):
  YouTube  video.mp4 BẢN ĐỦ · tiêu đề / mô tả + hashtag / tag (dang-youtube.md) · thumbnail NGANG (chon-loi.md, không có thì thumb-1.jpg)
           · phụ đề video.srt · RIÊNG TƯ · không dành cho trẻ em · thể loại Giải trí · thêm vào danh sách phát (nếu khai)
  Shorts   từng phần dọc dang/shorts/phan-NN.mp4 · tiêu đề = dòng móc của « ## Phần N » (dang-shorts.md) + « | Phần N »
           · mô tả = móc + link bản đủ + hashtag + #Shorts · RIÊNG TƯ · tối đa 4 phần / lần chạy (hạn mức API YouTube / ngày → mai chạy tiếp)
  Facebook TEASER ngang dang/teaser/teaser-ngang.mp4 lên Trang · tiêu đề / mô tả (dang-facebook.md) + máy thêm link bản đủ YouTube
           · thumbnail NGANG · CHƯA ĐĂNG (anh bấm đăng trong Meta Business Suite)
  TikTok   TEASER dọc dang/teaser/teaser-doc.mp4 · caption (dang-tiktok.md) · bìa = khung trước cú hù đầu · nhãn nội dung AI · CHỈ MÌNH TÔI
Chặn: chạy kiem_soat.py --dang trước — chưa qua cổng thì KHÔNG đăng (kể cả khi chạy bằng dòng lệnh).
Không đăng trùng: ghi id từng thứ đã đăng vào <dự án>/dang/DA-DANG.json; chạy lại chỉ đăng phần còn thiếu (Shorts hết hạn mức / TikTok hết lượt → chạy lại hôm sau).
Khoá + mã quyền: %USERPROFILE%/.dn-dang/ (ngoài git, không in ra). Chỉ dùng thư viện chuẩn Python."""
import base64, glob, hashlib, http.server, json, os, re, secrets, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request, webbrowser
sys.stdout.reconfigure(encoding='utf-8')
CC = os.path.dirname(os.path.abspath(__file__)); KHO = os.environ.get('DN_DANG_KHO') or os.path.join(os.path.expanduser('~'), '.dn-dang')
CH = os.path.join(KHO, 'cau-hinh.json'); FB_V = 'v21.0'
MAU_CH = {'youtube': {'client_file': 'youtube-client.json', 'danh_sach_phat': ''},
          'facebook': {'page_id': '', 'page_token': ''},
          'tiktok': {'client_key': '', 'client_secret': '', 'redirect_uri': ''}}

# ------------------------------------------------------------------ chung
def doc_ch():
    os.makedirs(KHO, exist_ok=True)
    if not os.path.exists(CH): json.dump(MAU_CH, open(CH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return json.load(open(CH, encoding='utf-8'))
def tok(ten, moi=None):
    f = os.path.join(KHO, f'{ten}-token.json')
    if moi is not None: json.dump(moi, open(f, 'w', encoding='utf-8')); return moi
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else None
def goi(phuong, url, dau=None, du=None, json_=None, form=None):
    """HTTP thuần — trả (mã, dict/bytes, headers). Không in khoá."""
    dau = dict(dau or {})
    if json_ is not None: du = json.dumps(json_).encode(); dau.setdefault('Content-Type', 'application/json; charset=UTF-8')
    if form is not None: du = urllib.parse.urlencode(form).encode(); dau.setdefault('Content-Type', 'application/x-www-form-urlencoded')
    rq = urllib.request.Request(url, data=du, headers=dau, method=phuong)
    for lan in range(5):
        try:
            with urllib.request.urlopen(rq, timeout=600) as r: b = r.read(); h = dict(r.headers); m = r.status
        except urllib.error.HTTPError as e: b = e.read(); h = dict(e.headers); m = e.code
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if lan == 4: raise
            time.sleep(2 ** lan); continue
        if m >= 500 and lan < 4: time.sleep(2 ** lan); continue
        try: return m, json.loads(b or b'{}'), h
        except ValueError: return m, b, h
def nhieu_phan(truong, tep):   # multipart/form-data (Facebook)
    ranh = '----dn' + secrets.token_hex(8); out = b''
    for k, v in truong.items(): out += f'--{ranh}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, (ten, du, kieu) in tep.items(): out += f'--{ranh}\r\nContent-Disposition: form-data; name="{k}"; filename="{ten}"\r\nContent-Type: {kieu}\r\n\r\n'.encode() + du + b'\r\n'
    return out + f'--{ranh}--\r\n'.encode(), f'multipart/form-data; boundary={ranh}'
def muc(t, ten):
    m = re.search(rf'^## {ten}\s*$(.*?)(?=^## |\Z)', t, re.M | re.S); return m.group(1).strip() if m else ''
def loi_ra(x, m, b): sys.exit(f'{x}: lỗi {m} — {json.dumps(b, ensure_ascii=False)[:500] if isinstance(b, dict) else str(b)[:500]}')

# ------------------------------------------------------------------ YouTube
YT_SCOPE = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.force-ssl'
def yt_client(C):
    f = os.path.join(KHO, C['youtube']['client_file'])
    if not os.path.exists(f): sys.exit(f'chưa có {f} — tải tệp OAuth client (Desktop) từ Google Cloud về đúng chỗ này (luat/DANG-API.md mục 1)')
    j = json.load(open(f, encoding='utf-8')); return j.get('installed') or j.get('web')
def yt_cai(C):
    cl = yt_client(C); kq = {}
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(s):
            kq.update(urllib.parse.parse_qs(urllib.parse.urlparse(s.path).query)); s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.end_headers()
            s.wfile.write('Đã nhận quyền YouTube — đóng tab này, quay lại Claude.'.encode())
        def log_message(s, *a): pass
    sv = http.server.HTTPServer(('127.0.0.1', 0), H); cong = sv.server_address[1]; ru = f'http://127.0.0.1:{cong}'
    ver = secrets.token_urlsafe(48); chal = base64.urlsafe_b64encode(hashlib.sha256(ver.encode()).digest()).rstrip(b'=').decode()
    url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode({'client_id': cl['client_id'], 'redirect_uri': ru, 'response_type': 'code', 'scope': YT_SCOPE, 'access_type': 'offline', 'prompt': 'consent', 'code_challenge': chal, 'code_challenge_method': 'S256'})
    print('Mở trình duyệt để anh đăng nhập kênh YouTube và cho phép… (không tự mở thì chép link này):\n' + url); webbrowser.open(url)
    while 'code' not in kq and 'error' not in kq: sv.handle_request()
    if 'error' in kq: sys.exit(f'YouTube từ chối: {kq["error"]}')
    m, b, _ = goi('POST', 'https://oauth2.googleapis.com/token', form={'code': kq['code'][0], 'client_id': cl['client_id'], 'client_secret': cl.get('client_secret', ''), 'redirect_uri': ru, 'grant_type': 'authorization_code', 'code_verifier': ver})
    if m != 200: loi_ra('YouTube cấp quyền', m, b)
    b['het'] = time.time() + b.get('expires_in', 3600) - 60; tok('youtube', b)
    m, k, _ = goi('GET', 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', {'Authorization': 'Bearer ' + b['access_token']})
    print('YouTube: đã cấp quyền cho kênh « ' + (k.get('items') or [{}])[0].get('snippet', {}).get('title', '?') + ' »')
def yt_ma(C):
    t = tok('youtube')
    if not t: sys.exit('YouTube chưa cấp quyền — chạy: python cong-cu/dang_api.py cai youtube')
    if time.time() > t.get('het', 0):
        cl = yt_client(C); m, b, _ = goi('POST', 'https://oauth2.googleapis.com/token', form={'client_id': cl['client_id'], 'client_secret': cl.get('client_secret', ''), 'refresh_token': t['refresh_token'], 'grant_type': 'refresh_token'})
        if m != 200: loi_ra('YouTube làm mới quyền (hết hạn → chạy lại « cai youtube »)', m, b)
        t.update(b); t['het'] = time.time() + b.get('expires_in', 3600) - 60; tok('youtube', t)
    return {'Authorization': 'Bearer ' + t['access_token']}
def yt_dang(P, C, D, thu):
    dy = open(os.path.join(P, 'dang-youtube.md'), encoding='utf-8').read()
    tieu = re.search(r'^#\s+(.+)$', dy, re.M).group(1).strip()
    mo = muc(dy, 'Mô tả'); ht = muc(dy, 'Hashtag \\(3, đặt cuối mô tả\\)') or muc(dy, 'Hashtag')
    if ht and ht not in mo: mo += '\n\n' + ht
    tag = [x.strip() for x in re.split(r'[,\n]', muc(dy, 'Tag')) if x.strip()]; tg, n = [], 0
    for x in tag:
        if n + len(x) + 3 > 480: break
        tg.append(x); n += len(x) + 3
    th = chon_thumb(P); srt = os.path.join(P, 'video.srt'); vid = os.path.join(P, 'video.mp4')
    meta = {'snippet': {'title': tieu[:100], 'description': mo[:5000], 'tags': tg, 'categoryId': '24', 'defaultLanguage': 'vi', 'defaultAudioLanguage': 'vi'},
            'status': {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False, 'embeddable': True}}
    print(f'YouTube · RIÊNG TƯ · « {tieu} » · mô tả {len(mo)} ký tự · {len(tg)} tag · thumbnail {os.path.basename(th) if th else "KHÔNG CÓ"} · phụ đề {"có" if os.path.exists(srt) else "không"} · {os.path.getsize(vid) / 2**30:.2f} GB')
    if thu: return
    H = yt_ma(C); kq = D.setdefault('youtube', {})
    if not kq.get('id'):
        sz = os.path.getsize(vid)
        m, b, h = goi('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {**H, 'X-Upload-Content-Length': str(sz), 'X-Upload-Content-Type': 'video/mp4'}, json_=meta)
        if m != 200: loi_ra('YouTube mở phiên tải lên', m, b)
        loc = h.get('Location') or h.get('location'); khuc = 64 * 2**20; dau = 0
        with open(vid, 'rb') as f:
            while dau < sz:
                f.seek(dau); du = f.read(khuc); cuoi = dau + len(du) - 1
                m, b, h2 = goi('PUT', loc, {**yt_ma(C), 'Content-Length': str(len(du)), 'Content-Range': f'bytes {dau}-{cuoi}/{sz}'}, du=du)
                if m in (200, 201): kq['id'] = b['id']; break
                if m == 308: r = h2.get('Range') or h2.get('range'); dau = int(r.split('-')[1]) + 1 if r else 0; print(f'  YouTube tải {dau / sz:.0%}', flush=True); continue
                loi_ra('YouTube tải video', m, b)
        D.luu(); print(f'  YouTube video: https://studio.youtube.com/video/{kq["id"]}/edit')
    if th and not kq.get('thumb'):
        m, b, _ = goi('POST', f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={kq["id"]}', {**yt_ma(C), 'Content-Type': 'image/jpeg'}, du=open(th, 'rb').read())
        if m == 200: kq['thumb'] = os.path.basename(th); D.luu(); print('  YouTube thumbnail: xong')
        else: print(f'  YouTube thumbnail LỖI {m} (kênh phải xác minh số điện thoại mới đặt thumbnail riêng): {str(b)[:200]}')
    if os.path.exists(srt) and not kq.get('phu_de'):
        ranh = 'dn' + secrets.token_hex(6); sn = json.dumps({'snippet': {'videoId': kq['id'], 'language': 'vi', 'name': 'Tiếng Việt'}}).encode()
        du = f'--{ranh}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'.encode() + sn + f'\r\n--{ranh}\r\nContent-Type: application/octet-stream\r\n\r\n'.encode() + open(srt, 'rb').read() + f'\r\n--{ranh}--'.encode()
        m, b, _ = goi('POST', 'https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet', {**yt_ma(C), 'Content-Type': f'multipart/related; boundary={ranh}'}, du=du)
        if m == 200: kq['phu_de'] = b.get('id'); D.luu(); print('  YouTube phụ đề: xong')
        else: print(f'  YouTube phụ đề LỖI {m}: {str(b)[:200]}')
    dsp = C['youtube'].get('danh_sach_phat')
    if dsp and not kq.get('ds_phat'):
        m, b, _ = goi('POST', 'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', yt_ma(C), json_={'snippet': {'playlistId': dsp, 'resourceId': {'kind': 'youtube#video', 'videoId': kq['id']}}})
        if m == 200: kq['ds_phat'] = dsp; D.luu(); print('  YouTube danh sách phát: xong')
        else: print(f'  YouTube danh sách phát LỖI {m}: {str(b)[:200]}')

def yt_shorts(P, C, D, thu):
    clip = sorted(glob.glob(os.path.join(P, 'dang', 'shorts', 'phan-[0-9][0-9].mp4'))); cap = cac_phan(P, 'dang-shorts.md')
    dy = os.path.join(P, 'dang-youtube.md'); ten = re.search(r'^#\s+(.+)$', open(dy, encoding='utf-8').read(), re.M).group(1).strip() if os.path.exists(dy) else ''
    ten = re.split(r'\s*[|｜]\s*', ten)[0][:60]
    def chu(n):   # (tiêu đề, mô tả) của Short phần n
        c = cap.get(n, ''); dong = [x.strip() for x in c.splitlines() if x.strip()]
        moc = next((x for x in dong if not x.startswith('#')), ten); ht = ' '.join(x for x in dong if x.startswith('#'))
        tieu = f'{moc} | Phần {n}'
        if len(tieu) > 100: tieu = moc[:100 - len(f'… | Phần {n}')].rstrip() + f'… | Phần {n}'
        vid = (D.get('youtube') or {}).get('id')
        mo = moc + (f'\n\nXem trọn truyện « {ten} »: https://youtu.be/{vid}' if vid else '') + '\n\n' + (ht + ' ' if ht else '') + '#Shorts'
        return tieu, mo
    print(f'YouTube Shorts · RIÊNG TƯ · {len(clip)} phần dọc · tối đa 4 phần / lần chạy')
    for c in clip:
        n = int(os.path.basename(c)[5:7]); t, _ = chu(n); print(f'  Short {n}: « {t} » · {os.path.getsize(c) / 2**20:.0f} MB')
    if thu: return
    kq = D.setdefault('shorts', {}); da = 0
    for c in clip:
        n = int(os.path.basename(c)[5:7])
        if str(n) in kq: continue
        if da >= 4: print('  Shorts: đủ 4 phần cho hôm nay (hạn mức API YouTube) — mai chạy lại lệnh này để đăng tiếp'); break
        tieu, mo = chu(n); sz = os.path.getsize(c)
        meta = {'snippet': {'title': tieu, 'description': mo[:5000], 'categoryId': '24', 'defaultLanguage': 'vi', 'defaultAudioLanguage': 'vi'},
                'status': {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False}}
        m, b, h = goi('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {**yt_ma(C), 'X-Upload-Content-Length': str(sz), 'X-Upload-Content-Type': 'video/mp4'}, json_=meta)
        if m == 403 and 'quota' in json.dumps(b): print('  Shorts: hết hạn mức API YouTube hôm nay — mai chạy lại'); break
        if m != 200: loi_ra(f'YouTube Shorts phần {n} mở phiên', m, b)
        m, b, _ = goi('PUT', h.get('Location') or h.get('location'), {**yt_ma(C), 'Content-Type': 'video/mp4'}, du=open(c, 'rb').read())
        if m not in (200, 201): loi_ra(f'YouTube Shorts phần {n} tải lên', m, b)
        kq[str(n)] = b['id']; D.luu(); da += 1; print(f'  Short {n}: https://studio.youtube.com/video/{b["id"]}/edit (riêng tư)')

# ------------------------------------------------------------------ Facebook
def fb_ma_trang(C):
    """page_token trong cau-hinh.json có thể là mã Trang hoặc mã người dùng dài hạn — mã người dùng thì đổi sang mã Trang (không in ra)."""
    f = C['facebook']; tk = f['page_token']
    m, b, _ = goi('GET', f'https://graph.facebook.com/{FB_V}/{f["page_id"]}?fields=access_token&access_token={urllib.parse.quote(tk)}')
    return b['access_token'] if m == 200 and isinstance(b, dict) and b.get('access_token') else tk
def fb_cai(C):
    f = C['facebook']
    if not (f.get('page_id') and f.get('page_token')): sys.exit(f'điền page_id + page_token (mã Trang dài hạn) vào {CH} (luat/DANG-API.md mục 2) — Claude không nhập khoá thay anh')
    m, b, _ = goi('GET', f'https://graph.facebook.com/{FB_V}/{f["page_id"]}?fields=name&access_token={urllib.parse.quote(f["page_token"])}')
    if m != 200: loi_ra('Facebook kiểm mã Trang', m, b)
    pt = fb_ma_trang(C); m2, d, _ = goi('GET', f'https://graph.facebook.com/{FB_V}/debug_token?input_token={urllib.parse.quote(pt)}&access_token={urllib.parse.quote(pt)}')
    d = (d.get('data') or {}) if isinstance(d, dict) else {}
    het = 'không hết hạn' if not d.get('expires_at') else time.strftime('hết hạn %d/%m/%Y', time.localtime(d['expires_at']))
    print(f'Facebook: dùng được cho Trang « {b.get("name")} » · mã khi đăng: {d.get("type", "?")} ({het}) · quyền: {", ".join(d.get("scopes", []))}')
def fb_dang(P, C, D, thu):
    f = C['facebook']; df = open(os.path.join(P, 'dang-facebook.md'), encoding='utf-8').read()
    tieu = re.search(r'^#\s+(.+)$', df, re.M).group(1).strip(); mo = muc(df, 'Mô tả'); th = chon_thumb(P); vid = os.path.join(P, 'dang', 'teaser', 'teaser-ngang.mp4')
    yid = (D.get('youtube') or {}).get('id')
    if yid: mo = mo.rstrip() + f'\n\n▶ Xem trọn truyện trên YouTube: https://youtu.be/{yid}'
    print(f'Facebook · CHƯA ĐĂNG · TEASER « {tieu} » · {os.path.getsize(vid) / 2**20:.0f} MB · mô tả {len(mo)} ký tự · link YouTube {"có" if yid else "CHƯA (đăng YouTube trước)"} · thumbnail {os.path.basename(th) if th else "KHÔNG CÓ"}')
    if thu: return
    if not (f.get('page_id') and f.get('page_token')): sys.exit('Facebook chưa có mã Trang — xem luat/DANG-API.md mục 2')
    if not yid: sys.exit('Facebook: chưa có video YouTube trong DA-DANG.json — đăng YouTube trước để teaser có link')
    tk = fb_ma_trang(C); kq = D.setdefault('facebook', {}); G = f'https://graph-video.facebook.com/{FB_V}/{f["page_id"]}/videos'
    if not kq.get('id'):
        sz = os.path.getsize(vid); m, b, _ = goi('POST', G, form={'upload_phase': 'start', 'file_size': sz, 'access_token': tk})
        if m != 200: loi_ra('Facebook mở phiên tải lên', m, b)
        ss, a, e = b['upload_session_id'], int(b['start_offset']), int(b['end_offset'])
        with open(vid, 'rb') as fv:
            while a < e:
                fv.seek(a); du, kieu = nhieu_phan({'upload_phase': 'transfer', 'upload_session_id': ss, 'start_offset': a, 'access_token': tk}, {'video_file_chunk': ('k.mp4', fv.read(e - a), 'application/octet-stream')})
                m, b, _ = goi('POST', G, {'Content-Type': kieu}, du=du)
                if m != 200: loi_ra('Facebook tải video', m, b)
                a, e = int(b['start_offset']), int(b['end_offset']); print(f'  Facebook tải {a / sz:.0%}', flush=True)
        m, b, _ = goi('POST', G, form={'upload_phase': 'finish', 'upload_session_id': ss, 'access_token': tk, 'title': tieu, 'description': mo, 'published': 'false'})
        if m != 200 or not b.get('success', True): loi_ra('Facebook kết thúc tải', m, b)
        m, b, _ = goi('GET', f'https://graph.facebook.com/{FB_V}/{f["page_id"]}/videos?fields=id,title&limit=5&access_token={urllib.parse.quote(tk)}')
        vid_id = next((x['id'] for x in (b.get('data') or []) if x.get('title') == tieu), None) if m == 200 else None
        kq['id'] = vid_id or ss; kq['phien'] = ss; D.luu(); print(f'  Facebook teaser (chưa đăng): {kq["id"]}')
    if th and not kq.get('thumb') and kq.get('id') != kq.get('phien'):
        du, kieu = nhieu_phan({'is_preferred': 'true', 'access_token': tk}, {'source': ('thumb.jpg', open(th, 'rb').read(), 'image/jpeg')})
        m, b, _ = goi('POST', f'https://graph.facebook.com/{FB_V}/{kq["id"]}/thumbnails', {'Content-Type': kieu}, du=du)
        if m == 200: kq['thumb'] = os.path.basename(th); D.luu(); print('  Facebook thumbnail: xong')
        else: print(f'  Facebook thumbnail LỖI {m}: {str(b)[:200]} — đặt tay trong Business Suite')

# ------------------------------------------------------------------ TikTok
def cac_phan(P, ten):   # {N: chữ của mục « ## Phần N »}
    f = os.path.join(P, ten)
    if not os.path.exists(f): return {}
    t = re.split(r'^## Phần\s+(\d+)\s*$', open(f, encoding='utf-8').read(), flags=re.M)[1:]
    return {int(t[i]): t[i + 1].strip() for i in range(0, len(t), 2)}
def tt_cai(C):
    k = C['tiktok']
    if not all(k.get(x) for x in ('client_key', 'client_secret', 'redirect_uri')): sys.exit(f'điền client_key, client_secret, redirect_uri vào {CH} (luat/DANG-API.md mục 3) — Claude không nhập khoá thay anh')
    st = secrets.token_urlsafe(16)
    url = 'https://www.tiktok.com/v2/auth/authorize/?' + urllib.parse.urlencode({'client_key': k['client_key'], 'scope': 'user.info.basic,video.publish', 'response_type': 'code', 'redirect_uri': k['redirect_uri'], 'state': st})
    print('Mở trình duyệt, anh đăng nhập TikTok và cho phép. Sau đó trang sẽ chuyển tới địa chỉ redirect — CHÉP CẢ ĐỊA CHỈ trên thanh địa chỉ, dán vào đây:\n' + url); webbrowser.open(url)
    q = urllib.parse.parse_qs(urllib.parse.urlparse(input('Địa chỉ sau khi cho phép: ').strip()).query)
    if q.get('state', [''])[0] != st or 'code' not in q: sys.exit('địa chỉ không đúng (thiếu code / state lệch) — chạy lại')
    m, b, _ = goi('POST', 'https://open.tiktokapis.com/v2/oauth/token/', form={'client_key': k['client_key'], 'client_secret': k['client_secret'], 'code': q['code'][0], 'grant_type': 'authorization_code', 'redirect_uri': k['redirect_uri']})
    if m != 200 or 'access_token' not in b: loi_ra('TikTok cấp quyền', m, b)
    b['het'] = time.time() + b.get('expires_in', 86400) - 120; tok('tiktok', b); print('TikTok: đã cấp quyền')
def tt_ma(C):
    t = tok('tiktok')
    if not t: sys.exit('TikTok chưa cấp quyền — chạy: python cong-cu/dang_api.py cai tiktok')
    if time.time() > t.get('het', 0):
        k = C['tiktok']; m, b, _ = goi('POST', 'https://open.tiktokapis.com/v2/oauth/token/', form={'client_key': k['client_key'], 'client_secret': k['client_secret'], 'grant_type': 'refresh_token', 'refresh_token': t['refresh_token']})
        if m != 200 or 'access_token' not in b: loi_ra('TikTok làm mới quyền (hết hạn → chạy lại « cai tiktok »)', m, b)
        t.update(b); t['het'] = time.time() + b.get('expires_in', 86400) - 120; tok('tiktok', t)
    return {'Authorization': 'Bearer ' + t['access_token']}
def tt_dang(P, C, D, thu):
    c = os.path.join(P, 'dang', 'teaser', 'teaser-doc.mp4'); tj = os.path.join(P, 'dang', 'teaser', 'teaser.json')
    ms = json.load(open(tj, encoding='utf-8')).get('bia_ms', 0) if os.path.exists(tj) else 0
    cap = open(os.path.join(P, 'dang-tiktok.md'), encoding='utf-8').read(); m = re.search(r'^## Teaser\s*$(.*?)(?=^## |\Z)', cap, re.M | re.S)
    cap = (m.group(1) if m else re.sub(r'^#\s.*$', '', cap, flags=re.M)).strip()
    print(f'TikTok · CHỈ MÌNH TÔI · TEASER dọc {os.path.getsize(c) / 2**20:.0f} MB · bìa ở {ms / 1000:.1f}s · caption « {cap.splitlines()[0][:60] if cap else "THIẾU"} » · nhãn nội dung AI')
    if thu: return
    H = tt_ma(C); kq = D.setdefault('tiktok', {})
    if kq.get('teaser'): return
    m, b, _ = goi('POST', 'https://open.tiktokapis.com/v2/post/publish/creator_info/query/', H, json_={})
    if m != 200: loi_ra('TikTok hỏi thông tin tài khoản', m, b)
    quyen = (b.get('data') or {}).get('privacy_level_options') or []
    if 'SELF_ONLY' not in quyen: sys.exit(f'TikTok không cho đăng « Chỉ mình tôi » (cho: {quyen}) — dừng, không đăng công khai')
    sz = os.path.getsize(c); khuc = sz if sz <= 64 * 2**20 else 32 * 2**20; so = max(1, sz // khuc)
    m, b, _ = goi('POST', 'https://open.tiktokapis.com/v2/post/publish/video/init/', tt_ma(C), json_={
        'post_info': {'title': cap[:2200], 'privacy_level': 'SELF_ONLY', 'disable_comment': False, 'disable_duet': False, 'disable_stitch': False, 'video_cover_timestamp_ms': int(ms), 'is_aigc': True},
        'source_info': {'source': 'FILE_UPLOAD', 'video_size': sz, 'chunk_size': khuc, 'total_chunk_count': so}})
    if m != 200 or (b.get('error') or {}).get('code', 'ok') != 'ok': loi_ra('TikTok mở phiên teaser (hết lượt trong ngày thì chạy lại mai)', m, b)
    pid, up = b['data']['publish_id'], b['data']['upload_url']
    with open(c, 'rb') as fv:
        for k in range(so):
            a = k * khuc; e = sz - 1 if k == so - 1 else a + khuc - 1; fv.seek(a); du = fv.read(e - a + 1)
            m, b, _ = goi('PUT', up, {'Content-Type': 'video/mp4', 'Content-Length': str(len(du)), 'Content-Range': f'bytes {a}-{e}/{sz}'}, du=du)
            if m not in (200, 201, 206): loi_ra('TikTok tải teaser', m, b)
    kq['teaser'] = pid; D.luu(); print(f'  TikTok teaser: đã gửi (chỉ mình tôi) · {pid}')

# ------------------------------------------------------------------ chạy
def chon_thumb(P):
    cl = os.path.join(P, 'chon-loi.md')
    m = re.search(r'^Thumbnail:\s*(thumb-\d+\.jpg)', open(cl, encoding='utf-8').read(), re.M) if os.path.exists(cl) else None
    f = os.path.join(P, m.group(1)) if m else os.path.join(P, 'thumb-1.jpg')
    return f if os.path.exists(f) else None
class Ghi(dict):
    def __init__(s, f): super().__init__(json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}); s.f = f
    def luu(s): os.makedirs(os.path.dirname(s.f), exist_ok=True); json.dump(s, open(s.f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: sys.exit(__doc__)
    C = doc_ch()
    if a[0] == 'cai':
        {'youtube': yt_cai, 'facebook': fb_cai, 'tiktok': tt_cai}[a[1]](C); sys.exit(0)
    P = a[0].rstrip('/\\'); thu = '--thu' in sys.argv
    nen = [x for x in ('youtube', 'shorts', 'facebook', 'tiktok') if f'--{x}' in sys.argv] or ['youtube', 'shorts', 'facebook', 'tiktok']
    r = subprocess.run([sys.executable, os.path.join(CC, 'kiem_soat.py'), P, '--dang'], capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, PYTHONIOENCODING='utf-8'))
    if r.returncode != 0:
        print('CỔNG ĐĂNG CHƯA QUA — không đăng:\n' + r.stdout.strip()[-1500:])
        if not thu: sys.exit(1)
        print('(--thu: vẫn in thử những gì sẽ đăng)\n')
    D = Ghi(os.path.join(P, 'dang', 'DA-DANG.json'))
    if '--lai' in sys.argv and not thu: [D.pop(x, None) for x in nen]
    thieu = [t for x, t in (('youtube', 'dang-youtube.md'), ('facebook', 'dang-facebook.md'), ('tiktok', 'dang-tiktok.md'), ('shorts', 'dang-shorts.md')) if x in nen and not os.path.exists(os.path.join(P, t))]
    thieu += ['video.mp4'] if not os.path.exists(os.path.join(P, 'video.mp4')) else []
    ts = [x for x in ('dang/teaser/teaser-ngang.mp4', 'dang/teaser/teaser-doc.mp4') if not os.path.exists(os.path.join(P, x))] if {'facebook', 'tiktok'} & set(nen) else []
    thieu += [x + ' (chạy goi_dang.py)' for x in ts]
    if thieu:
        print('THIẾU: ' + ' · '.join(thieu) + ' (luat/DANG.md)')
        if not thu: sys.exit(1)
        nen = [x for x in nen if f'dang-{x}.md' not in thieu and not (ts and x in ('facebook', 'tiktok'))]
    if 'youtube' in nen: yt_dang(P, C, D, thu)
    if 'shorts' in nen: yt_shorts(P, C, D, thu)
    if 'facebook' in nen: fb_dang(P, C, D, thu)
    if 'tiktok' in nen: tt_dang(P, C, D, thu)
    if not thu: print('\nXONG — mọi thứ đang RIÊNG TƯ (YouTube + Shorts) / CHƯA ĐĂNG / CHỈ MÌNH TÔI. Anh xem lại rồi tự bấm công khai. Danh sách: dang/DA-DANG.json')
