'use strict';
// Finds external drives, and starts the privileged helper on macOS.
const { execFile } = require('node:child_process');
const path = require('node:path');

const run = (cmd, args, opts = {}) => new Promise((ok, bad) => {
  const p = execFile(cmd, args, { maxBuffer: 1 << 24, timeout: 60000, windowsHide: true, ...opts },
    (e, stdout, stderr) => (e ? bad(Object.assign(e, { stderr })) : ok(stdout)));
  if (opts.input !== undefined) p.stdin.end(opts.input);
});

/* ---------- macOS ---------- */

const plist = async (args) => {
  const xml = await run('/usr/sbin/diskutil', args);
  return JSON.parse(await run('/usr/bin/plutil', ['-convert', 'json', '-o', '-', '--', '-'], { input: xml }));
};

function macDrive(i, { images = false } = {}) {
  const external = i.Internal === false || i.RemovableMediaOrExternalDevice === true
    || i.Ejectable === true;
  const image = i.BusProtocol === 'Disk Image';
  if (i.WholeDisk && !i.MountPoint) return null;
  if (!external || (image && !images)) return null;
  const type = String(i.FilesystemType || '').toLowerCase();
  const ntfs = type.includes('ntfs');
  if (!ntfs && !i.MountPoint) return null;
  return {
    id: i.DeviceIdentifier,
    name: i.VolumeName || i.DeviceIdentifier,
    fs: ntfs ? 'NTFS' : (i.FilesystemUserVisibleName || type || '?'),
    size: i.TotalSize || i.Size || 0,
    mount: i.MountPoint || null,
    // macOS mounts NTFS read-only; writing goes through the helper.
    needsUnlock: ntfs && !i.WritableVolume,
    readOnly: !ntfs && !i.WritableVolume,
    windowsNames: ntfs || /msdos|fat/.test(type),
    device: `/dev/r${i.DeviceIdentifier}`,
  };
}

async function macDrives(opts) {
  const { AllDisks } = await plist(['list', '-plist']);
  const infos = await Promise.all(AllDisks.map((d) => plist(['info', '-plist', d]).catch(() => null)));
  return infos.filter(Boolean).map((i) => macDrive(i, opts)).filter(Boolean);
}

// Runs the helper as root through the standard macOS password dialog.
// Arguments are passed as argv and quoted by AppleScript, never spliced into code.
const ELEVATE = `on run argv
  set cmd to ""
  repeat with a in argv
    set cmd to cmd & quoted form of (a as text) & " "
  end repeat
  do shell script cmd with prompt "NTFS 隨身碟複製工具需要管理者權限，才能寫入 NTFS 隨身碟。" with administrator privileges
end run`;

function elevateMac(file, args) {
  return run('/usr/bin/osascript', ['-e', ELEVATE, file, ...args], { timeout: 0 }).catch((e) => {
    if (/-128/.test(e.stderr || '')) throw Object.assign(new Error('declined'), { code: 'AUTH_CANCELLED' });
    throw Object.assign(new Error(e.stderr || e.message), { code: 'EIO' });
  });
}

/* ---------- Windows ---------- */

// External hard disks report DriveType "Fixed", so go by the bus as well.
const PS_LIST = `$ErrorActionPreference='SilentlyContinue'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$r=@(foreach($p in Get-Partition | Where-Object {$_.DriveLetter}){
  $d=Get-Disk -Number $p.DiskNumber
  $v=Get-Volume -DriveLetter $p.DriveLetter
  if($v.FileSystem -and (@('USB','SD','MMC') -contains [string]$d.BusType -or [string]$v.DriveType -eq 'Removable') -and -not $d.IsBoot){
    [pscustomobject]@{letter=[string]$p.DriveLetter;label=[string]$v.FileSystemLabel;fs=[string]$v.FileSystem;size=[long]$v.Size;ro=[bool]$d.IsReadOnly}
  }
})
ConvertTo-Json -Compress -InputObject $r`;

const powershell = (script) => run(
  path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe'),
  ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')]);

async function winDrives() {
  const list = JSON.parse((await powershell(PS_LIST)).trim() || '[]');
  return list.map((d) => ({
    id: `${d.letter}:`,
    name: d.label || '隨身碟',
    fs: d.fs,
    size: d.size,
    mount: `${d.letter}:\\`,
    needsUnlock: false,
    readOnly: d.ro,
    windowsNames: true,
  }));
}

/* ---------- common ---------- */

async function listDrives(opts) {
  if (process.platform === 'darwin') return macDrives(opts);
  if (process.platform === 'win32') return winDrives();
  return [];
}

const unmount = (id) => run('/usr/sbin/diskutil', ['unmount', id]);
const mount = (id) => run('/usr/sbin/diskutil', ['mount', id]);

async function eject(id) {
  if (process.platform === 'darwin') {
    await run('/usr/sbin/diskutil', ['eject', id]);
  } else if (process.platform === 'win32') {
    if (!/^[A-Z]:$/.test(id)) throw new Error('bad drive');
    await powershell(`(New-Object -ComObject Shell.Application).Namespace(17).ParseName('${id}').InvokeVerb('Eject')
for($i=0;$i -lt 20;$i++){Start-Sleep -Milliseconds 400; if(-not (Test-Path '${id}\\')){exit 0}}
exit 1`);
  }
}

module.exports = { listDrives, macDrive, elevateMac, unmount, mount, eject };
