# Real Windows creates and fills an NTFS disk for the macOS job.
param([string]$Vhd)
$ErrorActionPreference = 'Stop'
@"
create vdisk file="$Vhd" maximum=96 type=fixed
select vdisk file="$Vhd"
attach vdisk
create partition primary
format fs=ntfs label="WINUSB" quick
assign letter=N
"@ | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { exit 1 }
New-Item -ItemType Directory 'N:\來自Windows\Sub' | Out-Null
[IO.File]::WriteAllText('N:\來自Windows\你好.txt', '哈囉 Mac')
[IO.File]::WriteAllText('N:\replace.txt', 'old')
[IO.File]::WriteAllBytes('N:\來自Windows\Sub\Big.bin', [byte[]](0..255 * 8192))
[IO.File]::WriteAllBytes('N:\來自Windows\packed.bin', [byte[]](0..255 * 2048))
compact /c 'N:\來自Windows\packed.bin'
Write-VolumeCache N
"select vdisk file=`"$Vhd`"`ndetach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
exit $LASTEXITCODE
