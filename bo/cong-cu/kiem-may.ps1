# Kiểm máy: Node.js 18+, Python 3.10+, ffmpeg, gói vẽ (playwright + chromium). Không cài gì — chỉ báo thiếu gì và ghi đường dẫn đầy đủ vào cau-hinh\may.json
#   powershell -ExecutionPolicy Bypass -File cong-cu\kiem-may.ps1
$ErrorActionPreference = 'SilentlyContinue'
$goc = Split-Path -Parent $PSScriptRoot
$la = $env:LOCALAPPDATA
function Tim-Lenh($ten, $them) {
  $c = Get-Command $ten -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c -and $c.Source -notlike '*WindowsApps*') { return $c.Source }
  foreach ($p in $them) { $f = Get-ChildItem -Path $p -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1; if ($f) { return $f.FullName } }
  return $null
}
$node = Tim-Lenh 'node' @("$env:ProgramFiles\nodejs\node.exe", "$la\Programs\nodejs\node.exe")
$py = Tim-Lenh 'python' @("$la\Programs\Python\Python3*\python.exe", "$env:ProgramFiles\Python3*\python.exe")
$ff = Tim-Lenh 'ffmpeg' @("$la\Microsoft\WinGet\Links\ffmpeg.exe", "$la\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe", "$env:ProgramFiles\ffmpeg\bin\ffmpeg.exe")
$fp = if ($ff) { Join-Path (Split-Path $ff) 'ffprobe.exe' } else { $null }
if ($fp -and -not (Test-Path $fp)) { $fp = Tim-Lenh 'ffprobe' @("$la\Microsoft\WinGet\Links\ffprobe.exe") }
$thieu = @()
$bn = $null; if ($node) { $v = & $node -v; if ($v -match 'v(\d+)') { $bn = [int]$Matches[1] } }
if (-not $node -or $bn -lt 18) { $thieu += 'Node.js' }
$bp = $null; if ($py) { $v = & $py -c "import sys;print(sys.version_info[0]*100+sys.version_info[1])"; $bp = [int]$v }
if (-not $py -or $bp -lt 310) { $thieu += 'Python' }
if (-not $ff -or -not $fp) { $thieu += 'ffmpeg' }
$pw = Test-Path (Join-Path $goc 'node_modules\playwright')
$cr = (Get-ChildItem "$la\ms-playwright" -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'chromium*' }).Count -gt 0
if (-not $pw) { $thieu += 'goi-ve' } elseif (-not $cr) { $thieu += 'trinh-duyet-ve' }
New-Item -ItemType Directory -Force (Join-Path $goc 'cau-hinh') | Out-Null
$may = [ordered]@{ node = $node; python = $py; ffmpeg = $ff; ffprobe = $fp }
($may | ConvertTo-Json) | Out-File -Encoding utf8 (Join-Path $goc 'cau-hinh\may.json')
"Node.js  : " + $(if ($node) { "$node (v$bn)" } else { 'CHƯA CÓ' })
"Python   : " + $(if ($py) { "$py ($bp)" } else { 'CHƯA CÓ' })
"ffmpeg   : " + $(if ($ff) { $ff } else { 'CHƯA CÓ' })
"Gói vẽ   : " + $(if ($pw -and $cr) { 'có' } elseif ($pw) { 'thiếu trình duyệt vẽ' } else { 'CHƯA CÓ' })
$yt = Tim-Lenh 'yt-dlp' @("$la\Microsoft\WinGet\Links\yt-dlp.exe", "$la\Microsoft\WinGet\Packages\yt-dlp.yt-dlp*\yt-dlp.exe")
"yt-dlp   : " + $(if ($yt) { $yt } else { 'chưa có (chỉ cần cho lệnh "học tiêu đề và thumbnail từ kênh")' })
$k = Join-Path $goc 'cau-hinh\API-KEY.txt'
$coKey = (Test-Path $k) -and ((Get-Content $k -Encoding UTF8 | Where-Object { $_ -match '^(GENMAX|ELEVENLABS)=.{9,}' }).Count -ge 2)
"API key  : " + $(if ($coKey) { 'đã dán đủ 2 key' } else { 'chưa đủ (gõ: thêm API key)' })
if ($thieu.Count -eq 0) { 'THIEU: khong' } else { 'THIEU: ' + ($thieu -join ', ') }
