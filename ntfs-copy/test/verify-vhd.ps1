# Real Windows checks what macOS wrote.
param([string]$Vhd, [string]$Sums, [string]$Label = 'WINUSB', [int]$Min = 200)
$ErrorActionPreference = 'Stop'
"select vdisk file=`"$Vhd`"`nattach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { throw 'could not attach the disk' }
Start-Sleep 3
$l = (Get-Volume | Where-Object FileSystemLabel -eq $Label).DriveLetter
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
if ($n -lt $Min) { throw "only $n files listed" }
if (Get-ChildItem "${l}:\" -Recurse -Filter '~ntfscopy*') { throw 'temporary files left behind' }
# Windows must also be able to change what macOS wrote.
New-Item -ItemType Directory "${l}:\by-windows" | Out-Null
1..300 | ForEach-Object { Set-Content "${l}:\by-windows\$_.txt" $_ }
if (Test-Path "${l}:\from-mac") {
  Add-Content "${l}:\replace.txt" 'windows'
  Remove-Item "${l}:\from-mac" -Recurse
}
chkdsk "${l}:"
if ($LASTEXITCODE) { throw "chkdsk found problems after changes: $LASTEXITCODE" }
"verified $n files"
