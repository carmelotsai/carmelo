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

const fail = (code, msg) => Object.assign(new Error(msg || code), { code });

// The disks macOS is running from. Numbers prove nothing: a USB stick can be disk0,
// and the system may be on an external drive.
function bootDisks(root, list) {
  const found = new Set([root.ParentWholeDisk]);
  const add = (stores) => {
    for (const m of JSON.stringify(stores || []).matchAll(/"(disk\d+)(?:s\d+)*"/g)) found.add(m[1]);
  };
  add(root.APFSPhysicalStores); // an APFS container is a virtual disk on top of these
  for (const e of list.AllDisksAndPartitions || []) {
    if (e.DeviceIdentifier === root.ParentWholeDisk) add(e.APFSPhysicalStores);
  }
  found.delete(undefined);
  const apfs = root.APFSContainerReference || /apfs/i.test(root.FilesystemType || '');
  if (found.size < (apfs ? 2 : 1)) throw fail('CANNOT_FORMAT', 'system disk not identified');
  return found;
}

// Decides whether the disk holding this volume may be erased. Everything is read
// afresh, because identifiers such as "disk4" are reused when drives are swapped.
async function macEraseTarget(drive, { images = false, query = plist } = {}) {
  const vol = await query(['info', '-plist', drive.id]);
  if (!macDrive(vol, { images }) || (vol.VolumeName || vol.DeviceIdentifier) !== drive.name
    || (vol.TotalSize || vol.Size) !== drive.size) throw fail('DRIVE_CHANGED');
  const whole = vol.ParentWholeDisk;
  if (!/^disk\d+$/.test(whole || '')) throw fail('CANNOT_FORMAT');
  const boot = bootDisks(await query(['info', '-plist', '/']), await query(['list', '-plist']));
  if (boot.has(whole)) throw fail('CANNOT_FORMAT');
  if (vol.APFSContainerReference || /apfs/i.test(vol.FilesystemType || '')) throw fail('CANNOT_FORMAT');
  const disk = await query(['info', '-plist', whole]);
  const { WholeDisks, AllDisksAndPartitions } = await query(['list', '-plist', whole]);
  const entry = AllDisksAndPartitions[0] || {};
  if (WholeDisks.length !== 1 || entry.DeviceIdentifier !== whole) throw fail('CANNOT_FORMAT');
  if (disk.Internal !== false && !disk.RemovableMedia) throw fail('CANNOT_FORMAT');
  if (disk.VirtualOrPhysical === 'Virtual' && !images) throw fail('CANNOT_FORMAT');
  if (disk.WritableMedia === false) throw fail('EROFS');
  const parts = (entry.Partitions || []).filter((p) => p.Content !== 'EFI');
  if (parts.length > 1) throw fail('MULTI_PARTITION');
  return { whole, size: disk.TotalSize || disk.Size, partitioned: parts.length === 1 };
}

// Erases the whole disk. An exFAT partition has the same type code as an NTFS one,
// so NTFS can then be created in place. Returns the new partition.
async function macErase(target, label) {
  const scheme = target.size > 2e12 ? 'GPT' : 'MBR'; // MBR is the most widely accepted
  await run('/usr/sbin/diskutil', ['eraseDisk', 'ExFAT', label, scheme, target.whole], { timeout: 0 });
  const { AllDisksAndPartitions } = await plist(['list', '-plist', target.whole]);
  const parts = (AllDisksAndPartitions[0].Partitions || []).filter((p) => p.Content !== 'EFI');
  if (parts.length !== 1) throw fail('EIO', 'unexpected partitions');
  const i = await plist(['info', '-plist', parts[0].DeviceIdentifier]);
  return {
    id: i.DeviceIdentifier,
    device: `/dev/r${i.DeviceIdentifier}`,
    size: i.TotalSize || i.Size,
    startSector: Math.floor((i.PartitionMapPartitionOffset || 0) / (i.DeviceBlockSize || 512)),
  };
}

/* ---------- Windows ---------- */

// Runs elevated. Checks again that this is the external drive that was confirmed.
const formatScript = (letter, size, fs, label, buses = ['USB', 'SD', 'MMC']) => `$ErrorActionPreference='Stop'
try {
  $l=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${Buffer.from(label).toString('base64')}'))
  $d=Get-Partition -DriveLetter ${letter} | Get-Disk
  $v=Get-Volume -DriveLetter ${letter}
  if ($d.IsBoot -or $d.IsSystem -or (@(${buses.map((b) => `'${b}'`).join(',')}) -notcontains [string]$d.BusType)) { exit 3 }
  if ($v.Size -ne ${size}) { exit 4 }
  Format-Volume -DriveLetter ${letter} -FileSystem ${fs} -NewFileSystemLabel $l -Force -Confirm:$false | Out-Null
  exit 0
} catch { [Console]::Error.WriteLine($_); exit 1 }`;

async function winFormat(drive, fs, label) {
  if (!/^[A-Z]:$/.test(drive.id) || !['NTFS', 'exFAT'].includes(fs) || !Number.isSafeInteger(drive.size)) {
    throw fail('CANNOT_FORMAT');
  }
  const inner = Buffer.from(formatScript(drive.id[0], drive.size, fs, label), 'utf16le').toString('base64');
  await powershell(`try {
  $p=Start-Process powershell.exe -Verb RunAs -WindowStyle Hidden -Wait -PassThru -ArgumentList '-NoProfile','-NonInteractive','-EncodedCommand','${inner}'
} catch { exit 5 }
exit $p.ExitCode`, { timeout: 0 }).catch((e) => {
    throw fail({ 3: 'CANNOT_FORMAT', 4: 'DRIVE_CHANGED', 5: 'AUTH_CANCELLED' }[e.code] || 'FORMAT_FAILED', e.stderr);
  });
}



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

const powershell = (script, opts) => run(
  path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe'),
  ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], opts);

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

module.exports = {
  bootDisks, macEraseTarget, macErase, winFormat, formatScript, listDrives, macDrive, elevateMac, unmount, mount, eject,
};
