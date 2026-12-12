# Hook PreToolUse (SendUserFile + mọi công cụ đăng / tải lên / gửi: YouTube, Drive, email, artifact, lệnh curl / rclone / gh…): chặn gửi video của kênh "Đừng Nghe Một Mình" khi chưa qua cổng soát (luat/SOAT.md).
# Đọc JSON từ stdin. Video nằm trong .../ket-qua/<dự án>/ thì chạy kiem_soat.py:
#   chuong-NN/...  -> chỉ chương NN ; còn lại (bản ghép, bản điện thoại, hook) -> mọi chương.
# Chưa qua -> trả permissionDecision "deny" kèm lý do. Lỗi của chính hook -> cũng chặn (an toàn hơn để lọt).
import json, os, re, subprocess, sys

BO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUOI = ('.mp4', '.mov', '.mkv', '.webm', '.m4v')

def tra(quyet, ly_do=''):
    if quyet == 'allow': sys.exit(0)  # không cho phép thay người dùng, chỉ không chặn
    out = {'hookSpecificOutput': {'hookEventName': 'PreToolUse', 'permissionDecision': quyet}}
    if ly_do: out['hookSpecificOutput']['permissionDecisionReason'] = ly_do
    sys.stdout.write(json.dumps(out)); sys.exit(0)

try:
    vao = json.loads(sys.stdin.buffer.read().decode('utf-8', 'replace'))
except Exception as e:
    tra('deny', f'chan_gui.py không đọc được đầu vào ({e}) — chặn cho chắc.')
cwd = vao.get('cwd') or os.getcwd(); cong = vao.get('tool_name') or ''; vao_cong = vao.get('tool_input') or {}
DUONG = re.compile(r'(?:[A-Za-z]:[\\/]|/|\.{0,2}[\\/]?)?[^\s"\'<>|*?]*?\.(?:mp4|mov|mkv|webm|m4v)\b', re.I)
TAI_LEN = re.compile(r'\b(curl|wget|rclone|gsutil|scp|sftp|ftp|gh\s+release|youtube|yt-?upload|upload|aws\s+s3|az\s+storage|Invoke-WebRequest|Invoke-RestMethod|iwr|irm)\b', re.I)
def chuoi(x):   # mọi chuỗi trong đầu vào của công cụ (đường dẫn có thể nằm ở bất kỳ trường nào)
    if isinstance(x, str): yield x
    elif isinstance(x, (dict, list, tuple)):
        for v in (x.values() if isinstance(x, dict) else x): yield from chuoi(v)
if cong in ('Bash', 'PowerShell'):   # lệnh dòng lệnh: chỉ xét khi có tải lên / gửi đi (ffmpeg, soát… không bị chặn)
    lenh = vao_cong.get('command') or ''
    tep = DUONG.findall(lenh) if TAI_LEN.search(lenh) else []
else:
    tep = [m for s in chuoi(vao_cong) for m in ([s] if s.lower().endswith(DUOI) else DUONG.findall(s))]
can = {}  # dự án -> set chương (None = mọi chương)
for f in tep:
    if not isinstance(f, str) or not f.lower().endswith(DUOI): continue
    p = os.path.normpath(f if os.path.isabs(f) else os.path.join(cwd, f)).replace('\\', '/')
    m = re.search(r'^(.*/ket-qua/[^/]+)(/.*)?$', p)
    if not m or 'Đừng Nghe Một Mình' not in p: continue
    if os.path.basename(p).lower().startswith('animatic'): continue   # bản thô (animatic.js) — gửi anh duyệt nhịp TRƯỚC khi vẽ kỹ, không qua cổng
    da, du = m.group(1), m.group(2) or ''
    c = re.match(r'/chuong-(\d\d)/', du)
    s = can.setdefault(da, set())
    s.add(c.group(1) if c else None)
if not can: tra('allow')
loi = []
for da, s in can.items():
    chuong = [] if None in s else sorted(s)
    try:
        dang = [] if cong == 'SendUserFile' else ['--dang']   # đăng / tải lên / gửi ra ngoài → thêm cổng đăng (soát hay của anh + soát khâu đăng)
        r = subprocess.run([sys.executable, os.path.join(BO, 'cong-cu', 'kiem_soat.py'), da, *chuong, *dang],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=600,
                           env=dict(os.environ, PYTHONIOENCODING='utf-8'))
    except Exception as e:
        loi.append(f'{da}: không chạy được kiem_soat.py ({e})'); continue
    if r.returncode != 0: loi.append(f'{os.path.basename(da)}:\n{(r.stdout + r.stderr).strip()}')
if loi:
    tra('deny', 'CHẶN GỬI — chưa qua cổng soát bắt buộc (luat/SOAT.md). Làm đủ các bước rồi gửi lại:\n' + '\n'.join(loi))
tra('allow')
