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

# The app's own format script, on this throw-away disk. First it must refuse:
# the disk is not on USB. Then with that one check relaxed, and a wrong size.
function Invoke-Format($buses, $size) {
  $s = node -e "const b=process.argv[1]; process.stdout.write(require('./src/lib/drives').formatScript('N', Number(process.argv[2]), 'NTFS', '\u65b0\u789f A', b ? [b] : undefined))" -- $buses $size
  $e = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes(($s -join "`n")))
  powershell -NoProfile -NonInteractive -EncodedCommand $e | Out-Host
  $LASTEXITCODE
}
$bus = [string](Get-Partition -DriveLetter N | Get-Disk).BusType
$size = (Get-Volume -DriveLetter N).Size
if ((Invoke-Format '' $size) -ne 3) { throw 'formatted a disk that is not external' }
if ((Invoke-Format $bus ($size + 1)) -ne 4) { throw 'formatted a disk of another size' }
if (-not (Test-Path 'N:\replace.txt')) { throw 'data was lost' }
"select vdisk file=`"$Vhd`"`ndetach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { exit 1 }

# A FAT32 stick with old data: macOS will turn it into NTFS.
$fat = $Vhd -replace '\.vhd$', '-fat.vhd'
@"
create vdisk file="$fat" maximum=200 type=fixed
select vdisk file="$fat"
attach vdisk
create partition primary
format fs=fat32 label="OLDFAT" quick
assign letter=O
"@ | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { exit 1 }
Set-Content 'O:\old.txt' 'old data'
Write-VolumeCache O
"select vdisk file=`"$fat`"`ndetach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { exit 1 }
# And Windows formats one itself, through the app's script.
@"
create vdisk file="$pwd\win.vhd" maximum=100 type=fixed
select vdisk file="$pwd\win.vhd"
attach vdisk
create partition primary
format fs=fat32 label="WINFAT" quick
assign letter=N
"@ | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
if ($LASTEXITCODE) { exit 1 }
$code = Invoke-Format $bus (Get-Volume -DriveLetter N).Size
$v = Get-Volume -DriveLetter N
if ($code -or $v.FileSystem -ne 'NTFS' -or $v.FileSystemLabel -ne ([string][char]0x65b0 + [char]0x789f + ' A')) { throw "format failed: $code $($v.FileSystem) $($v.FileSystemLabel)" }
"select vdisk file=`"$pwd\win.vhd`"`ndetach vdisk" | Set-Content -Encoding ascii dp.txt
diskpart /s dp.txt
exit $LASTEXITCODE
