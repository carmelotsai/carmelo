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

// Runs the helper as root with sudo. AppleScript's "with administrator privileges"
// is not usable here: macOS then no longer attributes the helper to this app, so
// its privacy permissions do not apply and opening the raw disk fails with EPERM.
function elevateMac(helper, args) {
  const env = {
    PATH: '/usr/bin:/bin:/usr/sbin:/sbin',
    HOME: process.env.HOME,
    LC_ALL: 'C', // sudo's messages are matched below
    SUDO_ASKPASS: path.join(path.dirname(helper), 'askpass.sh'),
  };
  return run('/usr/bin/sudo', ['-A', '--', helper, ...args], { timeout: 0, env }).then(
    () => {},
    (e) => {
      const msg = e.stderr || e.message;
      console.error('helper:', msg);
      let code = 'EIO';
      if (/incorrect password/i.test(msg)) code = 'BAD_PASSWORD';
      else if (/no password was provided|password is required/i.test(msg)) code = 'AUTH_CANCELLED';
      else if (/not in the sudoers|not allowed to/i.test(msg)) code = 'NOT_ADMIN';
      throw Object.assign(new Error(msg), { code });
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
