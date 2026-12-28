# Real Windows checks what macOS wrote.
param([string]$Vhd, [string]$Sums)
$ErrorActionPreference = 'Stop'
"select vdisk file=`"$Vhd`"`nattach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
Start-Sleep 3
$l = (Get-Volume | Where-Object FileSystemLabel -eq 'WINUSB').DriveLetter
if (-not $l) { throw 'volume did not mount' }
chkdsk "${l}:"          # read-only: exit code 0 means no problems found
if ($LASTEXITCODE) { throw "chkdsk found problems: $LASTEXITCODE" }
$n = 0
foreach ($line in [IO.File]::ReadAllLines((Resolve-Path $Sums))) {
  $sum, $rel = $line -split '  ', 2
  $h = (Get-FileHash -LiteralPath "${l}:\$rel").Hash.ToLower()
  if ($h -ne $sum) { throw "mismatch: $rel" }
  $n++
}
if ($n -lt 200) { throw "only $n files listed" }
if (Get-ChildItem "${l}:\" -Recurse -Filter '~ntfscopy*') { throw 'temporary files left behind' }
# Windows must also be able to change what macOS wrote.
Add-Content "${l}:\replace.txt" 'windows'
Remove-Item "${l}:\from-mac" -Recurse
chkdsk "${l}:"
if ($LASTEXITCODE) { throw "chkdsk found problems after changes: $LASTEXITCODE" }
"verified $n files"
