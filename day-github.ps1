# ĐẨY SKILL "dung-nghe-mot-minh-video" LÊN GITHUB
#   Xem trước (không đẩy gì):   powershell -ExecutionPolicy Bypass -File day-github.ps1 -XemTruoc
#   Đẩy thật:                   powershell -ExecutionPolicy Bypass -File day-github.ps1
#   Tuỳ chọn: -Ten <tên kho> (mặc định dung-nghe-mot-minh-video) · -CongKhai (mặc định là kho RIÊNG TƯ)
# Script luôn quét key trước khi đẩy; thấy dấu hiệu key là dừng, không đẩy.
param([string]$Ten = 'dung-nghe-mot-minh-video', [switch]$CongKhai, [switch]$XemTruoc, [string]$LoiNhan = '')
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Dung($msg) { Write-Host "DỪNG: $msg" -ForegroundColor Red; exit 1 }

# 1. công cụ
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Dung 'chưa có git. Cài: winget install --id Git.Git -e' }
$gh = (Get-Command gh -ErrorAction SilentlyContinue).Source
if (-not $gh -and (Test-Path 'C:\Program Files\GitHub CLI\gh.exe')) { $gh = 'C:\Program Files\GitHub CLI\gh.exe' }
if (-not $XemTruoc) {
  if (-not $gh) { Dung 'chưa có GitHub CLI. Cài: winget install --id GitHub.cli -e  rồi mở cửa sổ mới, chạy: gh auth login' }
  & $gh auth status *> $null; if ($LASTEXITCODE -ne 0) { Dung 'chưa đăng nhập GitHub. Chạy: gh auth login  (anh tự đăng nhập)' }
}

# 2. kho git cục bộ
if (-not (Test-Path .git)) { git init -q -b main; Write-Host 'Đã tạo kho git cục bộ (nhánh main).' }
git config core.autocrlf false
if (-not (Test-Path .gitignore)) { Dung 'thiếu .gitignore — không đẩy khi chưa chặn key' }
git add -A

# 3. quét key trong những gì sắp đẩy
$ds = @(git diff --cached --name-only)
if ($ds.Count -eq 0 -and -not (git log -1 2>$null)) { Dung 'không có tệp nào để đẩy' }
$loi = @()
foreach ($f in $ds) {
  if ($f -match '(?i)(^|/)(API-KEY\.txt|genmax_key[^/]*|\.env(\..*)?|[^/]*\.key)$') { $loi += "tệp key: $f"; continue }
  if (-not (Test-Path -LiteralPath $f)) { continue }
  if ((Get-Item -LiteralPath $f).Length -gt 2MB) { continue }
  $txt = Get-Content -LiteralPath $f -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
  if ($txt -and $txt -match '(?im)^[ \t]*(GENMAX|ELEVENLABS)[ \t]*=[ \t]*\S{8,}') { $loi += "có giá trị key trong: $f" }
  elseif ($txt -and $txt -match '\bsk_[A-Za-z0-9]{24,}\b') { $loi += "chuỗi giống API key (sk_…) trong: $f" }
}
if ($loi.Count) { git reset -q; $loi | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }; Dung 'tìm thấy key — đã bỏ chọn mọi tệp, KHÔNG đẩy gì' }

# 4. báo những gì sẽ lên
$co = git diff --cached --numstat | Measure-Object | Select-Object -ExpandProperty Count
$cs = (git ls-files --cached | ForEach-Object { if (Test-Path -LiteralPath $_) { (Get-Item -LiteralPath $_).Length } } | Measure-Object -Sum).Sum
Write-Host ("Sẽ đẩy: {0} tệp thay đổi · cả kho {1} tệp, {2:N1} MB · kho {3} '{4}'" -f $co, (git ls-files --cached).Count, ($cs / 1MB), ($(if ($CongKhai) { 'CÔNG KHAI' } else { 'riêng tư' })), $Ten)
Write-Host 'Quét key: sạch.' -ForegroundColor Green
if ($XemTruoc) { git diff --cached --name-only | Select-Object -First 40; git reset -q; Write-Host '(xem trước — chưa đẩy, chưa commit gì)'; exit 0 }

# 5. hỏi lần cuối rồi đẩy
$ok = Read-Host "Gõ 'day' để commit và đẩy lên GitHub"
if ($ok -ne 'day') { git reset -q; Write-Host 'Huỷ — chưa đẩy gì.'; exit 0 }
if ($co -gt 0) { if (-not $LoiNhan) { $LoiNhan = 'Cập nhật skill ' + (Get-Date -Format 'yyyy-MM-dd HH:mm') }; git commit -q -m $LoiNhan }
$remote = git remote 2>$null
if (-not $remote) { & $gh repo create $Ten $(if ($CongKhai) { '--public' } else { '--private' }) --source . --remote origin --push }
else { git push -u origin main }
if ($LASTEXITCODE -ne 0) { Dung 'đẩy không thành công — xem lỗi phía trên' }
Write-Host 'Xong: đã đẩy lên GitHub.' -ForegroundColor Green
