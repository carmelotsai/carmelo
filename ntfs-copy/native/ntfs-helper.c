/* ntfs-helper: serves one NTFS partition to the NTFS Copy app over a Unix socket.
 *
 *   ntfs-helper <device> <socket> <uid> <gid>
 *
 * Started as root only because macOS requires it to open a raw disk. It opens
 * the device, drops to <uid>/<gid> for good, and only then connects to the app
 * and parses the file system. It never opens any other file: file contents
 * travel over the socket, so local files are read and written by the app.
 *
 * Protocol (little endian), strictly one reply per request:
 *   request : u32 length, u8 op, payload     reply : u32 length, u8 errcode, payload
 *   strings : u16 length + UTF-8 bytes
 *
 * Copyright (C) 2026. Licensed under GPL-2.0-or-later (links libntfs-3g).
 */
#include "config.h"
#include <errno.h>
#include <fcntl.h>
#include <grp.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/ioctl.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/un.h>
#include <unistd.h>
#ifdef __APPLE__
#include <sys/disk.h>
#else
#include <linux/fs.h>
#endif

#include "types.h"
#include "attrib.h"
#include "device.h"
#include "dir.h"
#include "inode.h"
#include "layout.h"
#include "logging.h"
#include "ntfstime.h"
#include "unistr.h"
#include "volume.h"

#define MAX_IO (1 << 20)
#define MAX_REQ (MAX_IO + 65536)

/* Error codes shared with src/lib/helper-fs.js */
enum { E_OK, E_IO, E_NOENT, E_EXIST, E_NOSPC, E_ACCES, E_NOTDIR, E_ISDIR,
       E_INVAL, E_HIBERNATED, E_UNCLEAN, E_NOTNTFS, E_ROFS, E_UNSUPPORTED,
       E_GONE, E_BACKUP };

static int map_errno(int e)
{
	switch (e) {
	case ENOENT: return E_NOENT;
	case EEXIST: return E_EXIST;
	case ENOSPC: return E_NOSPC;
	case EACCES: case EPERM: return E_ACCES;
	case ENOTDIR: return E_NOTDIR;
	case EISDIR: return E_ISDIR;
	case EINVAL: case ENAMETOOLONG: case EILSEQ: return E_INVAL;
	case EROFS: return E_ROFS;
	case EOPNOTSUPP: return E_UNSUPPORTED;
	default: return E_IO;
	}
}

/* ---------- device layer: raw disks only accept sector-aligned I/O ---------- */

static int dev_fd = -1;
static int dev_gone;		/* unplugged: nothing can succeed any more */

static s64 dev_failed(void)
{
	if (errno == ENXIO || errno == ENODEV)
		dev_gone = 1;
	return -1;
}

static s64 dev_block = 512;
static u8 *bounce;		/* MAX_IO + one block at each end */
static s64 dev_pos;

static s64 raw_read(void *b, s64 n, s64 off)
{
	s64 done = 0;
	while (done < n) {
		ssize_t r = pread(dev_fd, (u8*)b + done, n - done, off + done);
		if (r < 0 && errno == EINTR)
			continue;
		if (r < 0)
			return dev_failed();
		if (!r)
			break;
		done += r;
	}
	return done;
}

static s64 raw_write(const void *b, s64 n, s64 off)
{
	s64 done = 0;
	while (done < n) {
		ssize_t r = pwrite(dev_fd, (const u8*)b + done, n - done, off + done);
		if (r < 0 && errno == EINTR)
			continue;
		if (r <= 0) {
			if (!r)
				errno = EIO;
			return dev_failed();
		}
		done += r;
	}
	return done;
}

static s64 read_through(void *buf, s64 count, s64 off)
{
	s64 done = 0;
	while (done < count) {
		s64 pos = off + done, start = pos & ~(dev_block - 1);
		s64 n = count - done > MAX_IO ? MAX_IO : count - done;
		s64 end = (pos + n + dev_block - 1) & ~(dev_block - 1);
		s64 got = raw_read(bounce, end - start, start);
		if (got < 0)
			return done ? done : -1;
		got -= pos - start;
		if (got <= 0)
			break;
		if (got > n)
			got = n;
		memcpy((u8*)buf + done, bounce + (pos - start), got);
		done += got;
		if (got < n)
			break;
	}
	return done;
}

static s64 write_through(const void *buf, s64 count, s64 off)
{
	s64 done = 0;
	while (done < count) {
		s64 pos = off + done, start = pos & ~(dev_block - 1);
		s64 n = count - done > MAX_IO ? MAX_IO : count - done;
		s64 end = (pos + n + dev_block - 1) & ~(dev_block - 1);
		int bad = 0;
		/* keep the bytes around an unaligned head or tail */
		if (pos != start)
			bad |= raw_read(bounce, dev_block, start) != dev_block;
		if (pos + n != end && (pos == start || end - dev_block != start))
			bad |= raw_read(bounce + (end - start - dev_block),
					dev_block, end - dev_block) != dev_block;
		if (bad) {
			errno = EIO;
			return done ? done : -1;
		}
		memcpy(bounce + (pos - start), (const u8*)buf + done, n);
		if (raw_write(bounce, end - start, start) < 0)
			return done ? done : -1;
		done += n;
	}
	return done;
}

/* Tests only: steps listed in NTFS_HELPER_TEST_FAIL fail. Never set when started as root. */
static const char *fail_steps;

static int test_fail(const char *step)
{
	size_t n = strlen(step);
	const char *p = fail_steps;

	for (; p && (p = strstr(p, step)); p += n)
		if ((p == fail_steps || p[-1] == ',') && (!p[n] || p[n] == ',')) {
			errno = EIO;
			return 1;
		}
	return 0;
}

/* "run3": the third stretch of blocks written since replace() began, once. */
static int run_no = -1;

static int test_run_fails(void)
{
	char step[16];
	if (!fail_steps || run_no < 0)
		return 0;
	snprintf(step, sizeof step, "run%d", ++run_no);
	return test_fail(step);
}

/*
 * Metadata cache. Storing one small file changes the same few blocks many times,
 * and on a raw disk each change is a round trip to the drive. Small writes stay
 * here until the operation is complete (see main), then go out once, in order.
 * File contents and other large transfers pass straight through.
 */
#define CACHE_BYTES (16 << 20)
#define CACHE_IO 65536		/* requests up to this size are cached */

struct block {
	s64 no;			/* -1: unused */
	int next;		/* hash chain */
	u8 dirty, used;
};
static struct block *blk;
static u8 *blk_data;
static int *blk_hash;
static int blk_n, blk_hand, blk_dirty;
static s64 blk_size, blk_end;	/* a last, partial block is never cached */
static int direct;		/* set while file contents are written */

static s64 device_size(void);

static int cache_init(void)
{
	int i;
	blk_size = dev_block > 4096 ? dev_block : 4096;
	blk_n = CACHE_BYTES / blk_size;
	blk_end = device_size() / blk_size;
	blk = calloc(blk_n, sizeof *blk);
	blk_data = malloc(CACHE_BYTES);
	blk_hash = malloc(blk_n * sizeof *blk_hash);
	if (!blk || !blk_data || !blk_hash)
		return -1;
	for (i = 0; i < blk_n; i++) {
		blk[i].no = -1;
		blk_hash[i] = -1;
	}
	return 0;
}

static int cache_find(s64 no)
{
	int i = blk_hash[no % blk_n];
	while (i >= 0 && blk[i].no != no)
		i = blk[i].next;
	return i;
}

static void cache_drop(int i)
{
	int *p = &blk_hash[blk[i].no % blk_n];
	while (*p != i)
		p = &blk[*p].next;
	*p = blk[i].next;
	blk_dirty -= blk[i].dirty;
	blk[i].no = -1;
	blk[i].dirty = 0;
}

static int by_no(const void *a, const void *b)
{
	s64 x = blk[*(const int*)a].no, y = blk[*(const int*)b].no;
	return x < y ? -1 : x > y;
}

/* Blocks that cannot be written stay, to be tried again by the next flush: undoing
 * a failed operation relies on seeing what was meant to be on the drive. */
static int cache_flush(void)
{
	static u8 *run;
	int *list, i, j, k, n = 0, err = 0;

	if (!blk_dirty)
		return 0;
	if (!run && !(run = malloc(MAX_IO)))
		return -1;
	if (!(list = malloc(blk_dirty * sizeof *list)))
		return -1;
	for (i = 0; i < blk_n; i++)
		if (blk[i].dirty)
			list[n++] = i;
	qsort(list, n, sizeof *list, by_no);
	for (i = 0; i < n; i = j) {
		s64 len = 0;
		int bad;
		for (j = i; j < n && blk[list[j]].no == blk[list[i]].no + (j - i)
				&& len < MAX_IO; j++, len += blk_size)
			memcpy(run + len, blk_data + list[j] * blk_size, blk_size);
		bad = test_run_fails() || write_through(run, len, blk[list[i]].no * blk_size) != len;
		if (bad)
			err = errno ? errno : EIO;
		for (k = i; k < j && !bad; k++) {
			blk[list[k]].dirty = 0;
			blk_dirty--;
		}
	}
	free(list);
	errno = err;
	return err ? -1 : 0;
}

/* Finds or loads a block. With load unset the caller overwrites all of it. */
static int cache_get(s64 no, int load)
{
	int i = cache_find(no);
	if (i >= 0) {
		blk[i].used = 1;
		return i;
	}
	if (blk_dirty >= blk_n / 2 && cache_flush())
		return -1;
	for (;; blk_hand = (blk_hand + 1) % blk_n) {
		i = blk_hand;
		if (blk[i].no < 0)
			break;
		if (blk[i].dirty)
			continue;
		if (!blk[i].used) {
			cache_drop(i);
			break;
		}
		blk[i].used = 0;
	}
	blk_hand = (blk_hand + 1) % blk_n;
	if (load) {
		s64 r = read_through(blk_data + i * blk_size, blk_size, no * blk_size);
		if (r != blk_size) {
			if (r >= 0)
				errno = EIO;
			return -1;
		}
	}
	blk[i].no = no;
	blk[i].used = 1;
	blk[i].next = blk_hash[no % blk_n];
	blk_hash[no % blk_n] = i;
	return i;
}

/* Copies between buf and those parts of the range that are cached. */
static void cache_overlay(u8 *buf, s64 count, s64 off, int store)
{
	s64 no;
	for (no = off / blk_size; no * blk_size < off + count; no++) {
		s64 a = no * blk_size, z = a + blk_size;
		int i = cache_find(no);
		if (i < 0)
			continue;
		if (a < off)
			a = off;
		if (z > off + count)
			z = off + count;
		if (store)
			memcpy(blk_data + i * blk_size + a % blk_size, buf + (a - off), z - a);
		else
			memcpy(buf + (a - off), blk_data + i * blk_size + a % blk_size, z - a);
	}
}

static int cacheable(s64 count, s64 off)
{
	return count > 0 && count <= CACHE_IO && off >= 0
		&& off + count <= blk_end * blk_size;
}

static s64 d_pread(struct ntfs_device *dev, void *buf, s64 count, s64 off)
{
	s64 done = 0;
	(void)dev;
	if (!cacheable(count, off)) {
		done = read_through(buf, count, off);
		if (done > 0)
			cache_overlay(buf, done, off, 0);
		return done;
	}
	while (done < count) {
		s64 in = (off + done) % blk_size, n = blk_size - in;
		int i = cache_get((off + done) / blk_size, 1);
		if (i < 0)
			return done ? done : -1;
		if (n > count - done)
			n = count - done;
		memcpy((u8*)buf + done, blk_data + i * blk_size + in, n);
		done += n;
	}
	return done;
}

static s64 d_pwrite(struct ntfs_device *dev, const void *buf, s64 count, s64 off)
{
	s64 done = 0;
	if (NDevReadOnly(dev)) {
		errno = EROFS;
		return -1;
	}
	NDevSetDirty(dev);
	if (direct || !cacheable(count, off)) {
		done = write_through(buf, count, off);
		if (done > 0)
			cache_overlay((u8*)buf, done, off, 1);
		return done;
	}
	while (done < count) {
		s64 in = (off + done) % blk_size, n = blk_size - in;
		int i;
		if (n > count - done)
			n = count - done;
		i = cache_get((off + done) / blk_size, n != blk_size);
		if (i < 0)
			return done ? done : -1;
		memcpy(blk_data + i * blk_size + in, (const u8*)buf + done, n);
		if (!blk[i].dirty) {
			blk[i].dirty = 1;
			blk_dirty++;
		}
		done += n;
	}
	return done;
}

static int d_open(struct ntfs_device *dev, int flags)
{
	if ((flags & O_ACCMODE) == O_RDONLY)
		NDevSetReadOnly(dev);
	NDevSetOpen(dev);
	return 0;
}

static int fsync_device(void)
{
#ifdef __APPLE__
	/* Not every USB bridge implements a cache flush; fsync is the fallback. */
	if (ioctl(dev_fd, DKIOCSYNCHRONIZECACHE) && fsync(dev_fd)
	    && errno != ENOTSUP && errno != ENOTTY && errno != EINVAL)
		return -1;
#else
	if (fsync(dev_fd))
		return -1;
#endif
	return 0;
}

static int d_sync(struct ntfs_device *dev)
{
	if (NDevReadOnly(dev) || !NDevDirty(dev))
		return 0;
	if (cache_flush() || fsync_device())
		return -1;
	NDevClearDirty(dev);
	return 0;
}

static int d_close(struct ntfs_device *dev)
{
	/* The descriptor stays open: reopening it would need root again. */
	int r = d_sync(dev);
	NDevClearOpen(dev);
	return r;
}

static s64 d_seek(struct ntfs_device *dev, s64 off, int whence)
{
	(void)dev;
	if (whence == SEEK_SET)
		dev_pos = off;
	else if (whence == SEEK_CUR)
		dev_pos += off;
	else {
		errno = EINVAL;
		return -1;
	}
	return dev_pos;
}

static s64 d_read(struct ntfs_device *dev, void *b, s64 n)
{
	s64 r = d_pread(dev, b, n, dev_pos);
	if (r > 0)
		dev_pos += r;
	return r;
}

static s64 d_write(struct ntfs_device *dev, const void *b, s64 n)
{
	s64 r = d_pwrite(dev, b, n, dev_pos);
	if (r > 0)
		dev_pos += r;
	return r;
}

static int d_stat(struct ntfs_device *dev, struct stat *st)
{
	(void)dev;
	return fstat(dev_fd, st);
}

static int d_ioctl(struct ntfs_device *dev, unsigned long request, void *arg)
{
	(void)dev; (void)request; (void)arg;
	errno = EOPNOTSUPP;
	return -1;
}

/* the name mkntfs expects for the platform's default device layer */
struct ntfs_device_operations ntfs_device_unix_io_ops = {
	.open = d_open, .close = d_close, .seek = d_seek, .read = d_read,
	.write = d_write, .pread = d_pread, .pwrite = d_pwrite,
	.sync = d_sync, .stat = d_stat, .ioctl = d_ioctl,
};

/* ---------- wire format ---------- */

static int sock = -1;
static u8 *req;
static u32 req_len, req_pos;
static int req_bad;
static u8 *out;
static size_t out_len, out_cap;

static int io_full(int wr, void *b, size_t n)
{
	size_t done = 0;
	while (done < n) {
		ssize_t r = wr ? write(sock, (u8*)b + done, n - done)
			       : read(sock, (u8*)b + done, n - done);
		if (r < 0 && errno == EINTR)
			continue;
		if (r <= 0)
			return -1;
		done += r;
	}
	return 0;
}

static u64 get_n(int n)
{
	u64 v = 0;
	int i;
	if (req_len - req_pos < (u32)n) {
		req_bad = 1;
		return 0;
	}
	for (i = 0; i < n; i++)
		v |= (u64)req[req_pos++] << (8 * i);
	return v;
}

/* Returns a malloc'ed C string, NULL (and req_bad) on malformed input. */
static char *get_str(void)
{
	u32 n = get_n(2);
	char *s;
	if (req_bad || req_len - req_pos < n || memchr(req + req_pos, 0, n)
	    || !(s = malloc(n + 1))) {
		req_bad = 1;
		return NULL;
	}
	memcpy(s, req + req_pos, n);
	s[n] = 0;
	req_pos += n;
	return s;
}

static u8 *out_room(size_t n)
{
	u8 *p;
	if (out_len + n > out_cap) {
		out_cap = (out_len + n) * 2;
		out = realloc(out, out_cap);
		if (!out)
			_exit(1);
	}
	p = out + out_len;
	out_len += n;
	return p;
}

static void put_n(u64 v, int n)
{
	u8 *p = out_room(n);
	int i;
	for (i = 0; i < n; i++)
		p[i] = v >> (8 * i);
}

static void put_str(const char *s)
{
	size_t n = strlen(s);
	put_n(n, 2);
	memcpy(out_room(n), s, n);
}

static int reply(int code)
{
	u32 n;
	int i;
	if (code)
		out_len = 5;	/* no payload with an error */
	n = out_len - 4;
	for (i = 0; i < 4; i++)
		out[i] = n >> (8 * i);
	out[4] = code;
	return io_full(1, out, out_len);
}

/* ---------- file system operations ---------- */

static ntfs_volume *vol;
static BOOL vol_ro;

/* The file being read. */
static struct {
	ntfs_inode *ni;
	ntfs_attr *na;
	s64 pos, size;
} rd;

/* The file being written. */
static struct {
	ntfs_inode *ni;
	ntfs_attr *na;
	s64 pos, size;
	int overwrite;
	char *dir, *name;
	ntfschar tmp[32];
	int tmp_len;
} xf;

static s64 to_ms(ntfs_time t)
{
	struct timespec ts = ntfs2timespec(t);
	return (s64)ts.tv_sec * 1000 + ts.tv_nsec / 1000000;
}

static ntfs_time from_ms(s64 ms)
{
	struct timespec ts;
	ts.tv_sec = ms / 1000;
	ts.tv_nsec = (ms % 1000) * 1000000;
	if (ts.tv_nsec < 0) {
		ts.tv_nsec += 1000000000;
		ts.tv_sec--;
	}
	return timespec2ntfs(ts);
}

static ntfs_inode *lookup(const char *path)
{
	return ntfs_pathname_to_inode(vol, NULL, path);
}

static int is_dir(ntfs_inode *ni)
{
	return (ni->mrec->flags & MFT_RECORD_IS_DIRECTORY) != 0;
}

static int do_mount(int readonly, int recover)
{
	struct ntfs_device *dev;
	int e;

	if (vol)
		return E_INVAL;
	dev = ntfs_device_alloc("ntfs", 0, &ntfs_device_unix_io_ops, NULL);
	if (!dev)
		return E_IO;
	errno = 0;
	vol = ntfs_device_mount(dev, readonly ? NTFS_MNT_RDONLY
				: recover ? NTFS_MNT_RECOVER : NTFS_MNT_NONE);
	if (!vol) {
		e = errno;
		ntfs_device_free(dev);
		switch (ntfs_volume_error(e)) {
		case NTFS_VOLUME_HIBERNATED: return E_HIBERNATED;
		case NTFS_VOLUME_UNCLEAN_UNMOUNT: return E_UNCLEAN;
		case NTFS_VOLUME_NOT_NTFS: return E_NOTNTFS;
		default: return map_errno(e);
		}
	}
	/* Windows is case-insensitive: never create "A.txt" next to "a.txt". */
	if (ntfs_set_shown_files(vol, FALSE, TRUE, FALSE)
	    || ntfs_set_ignore_case(vol) || ntfs_volume_get_free_space(vol)) {
		e = errno;
		ntfs_umount(vol, FALSE);
		vol = NULL;
		return map_errno(e);
	}
	vol_ro = readonly;
	return E_OK;
}

static int do_info(void)
{
	put_n((u64)vol->nr_clusters << vol->cluster_size_bits, 8);
	put_n((u64)vol->free_clusters << vol->cluster_size_bits, 8);
	put_n(vol_ro, 1);
	put_str(vol->vol_name ? vol->vol_name : "");
	return E_OK;
}

int mkntfs_main(int argc, char **argv);

static s64 device_size(void)
{
	struct stat st;
	if (fstat(dev_fd, &st))
		return -1;
	if (S_ISREG(st.st_mode))
		return st.st_size;
#ifdef __APPLE__
	{
		uint64_t blocks;
		if (!ioctl(dev_fd, DKIOCGETBLOCKCOUNT, &blocks))
			return blocks * dev_block;
	}
#else
	{
		u64 size;
		if (!ioctl(dev_fd, BLKGETSIZE64, &size))
			return size;
	}
#endif
	return -1;
}

/* Creates an empty NTFS on the open partition. Everything on it is lost. */
static int do_format(const char *label, u64 start)
{
	static int done;
	char sectors[32], sec[16], first[32];
	char *argv[] = { "mkntfs", "-Q", "-F", "-q", "-s", sec, "-p", first,
		"-H", "255", "-S", "63", "-L", (char*)label, "ntfs", sectors, NULL };
	s64 size = device_size();
	int r;

	/* mkntfs keeps its state in globals, so it can run only once */
	if (vol || done || size < (8 << 20) || dev_block > 4096 || start >> 32)
		return E_INVAL;
	done = 1;
	snprintf(sectors, sizeof sectors, "%lld", (long long)(size / dev_block));
	snprintf(sec, sizeof sec, "%d", (int)dev_block);
	snprintf(first, sizeof first, "%llu", (unsigned long long)start);
	r = mkntfs_main(sizeof argv / sizeof *argv - 1, argv);
	if (cache_flush())
		r = 1;
	ntfs_log_set_handler(ntfs_log_handler_stderr);
	return r || fsync_device() ? E_IO : E_OK;
}

struct listing { MFT_REF *refs; char **names; unsigned *types; size_t n, cap; };

static int on_entry(void *ctx, const ntfschar *name, const int len,
		const int type, const s64 pos, const MFT_REF mref, const unsigned dt)
{
	struct listing *l = ctx;
	char *s = NULL;
	(void)pos;
	if (type == FILE_NAME_DOS || MREF(mref) < FILE_first_user)
		return 0;
	if (len == 1 && name[0] == const_cpu_to_le16('.'))
		return 0;
	if (len == 2 && name[0] == const_cpu_to_le16('.')
	    && name[1] == const_cpu_to_le16('.'))
		return 0;
	if (ntfs_ucstombs(name, len, &s, 0) < 0)
		return errno == EILSEQ ? 0 : -1;
	if (l->n == l->cap) {
		l->cap = l->cap ? l->cap * 2 : 64;
		l->refs = realloc(l->refs, l->cap * sizeof *l->refs);
		l->names = realloc(l->names, l->cap * sizeof *l->names);
		l->types = realloc(l->types, l->cap * sizeof *l->types);
		if (!l->refs || !l->names || !l->types)
			_exit(1);
	}
	l->refs[l->n] = mref;
	l->types[l->n] = dt;
	l->names[l->n++] = s;
	return 0;
}

static int do_list(const char *path)
{
	struct listing l = { 0 };
	ntfs_inode *dir = lookup(path), *ni;
	s64 pos = 0;
	size_t i;
	int r, e;

	if (!dir)
		return map_errno(errno);
	/* In ignore-case mode libntfs-3g lists names in lower case. */
	NVolSetCaseSensitive(vol);
	r = ntfs_readdir(dir, &pos, &l, on_entry);
	e = errno;
	NVolClearCaseSensitive(vol);
	ntfs_inode_close(dir);
	for (i = 0; i < l.n; i++) {
		if (!r) {
			int t = l.types[i] == NTFS_DT_DIR ? 'd'
				: l.types[i] == NTFS_DT_REG ? 'f' : 'o';
			ni = ntfs_inode_open(vol, l.refs[i]);
			put_n(ni ? t : 'o', 1);
			put_n(ni && t == 'f' ? ni->data_size : 0, 8);
			put_n(ni ? to_ms(ni->last_data_change_time) : 0, 8);
			put_str(l.names[i]);
			if (ni)
				ntfs_inode_close(ni);
		}
		free(l.names[i]);
	}
	free(l.names);
	free(l.refs);
	free(l.types);
	return r ? map_errno(e) : E_OK;
}

static int do_stat(const char *path)
{
	ntfs_inode *ni = lookup(path);
	if (!ni)
		return map_errno(errno);
	put_n(is_dir(ni) ? 'd' : (ni->flags & FILE_ATTR_REPARSE_POINT) ? 'o' : 'f', 1);
	put_n(is_dir(ni) ? 0 : ni->data_size, 8);
	put_n(to_ms(ni->last_data_change_time), 8);
	ntfs_inode_close(ni);
	return E_OK;
}

/* Converts and checks a name; Windows cannot open names with these characters. */
static int to_name(const char *s, ntfschar **u)
{
	int n;
	*u = NULL;
	if (!*s || !strcmp(s, ".") || !strcmp(s, "..") || strpbrk(s, "/\\:*?\"<>|")) {
		errno = EINVAL;
		return -1;
	}
	n = ntfs_mbstoucs(s, u);
	if (n < 1 || n > 255) {
		free(*u);
		*u = NULL;
		errno = EINVAL;
		return -1;
	}
	return n;
}

static int do_mkdir(const char *parent, const char *name)
{
	ntfs_inode *dir, *ni;
	ntfschar *u;
	int n, e = 0;

	if (vol_ro)
		return E_ROFS;
	n = to_name(name, &u);
	if (n < 0)
		return map_errno(errno);
	dir = lookup(parent);
	if (!dir) {
		e = errno;
		free(u);
		return map_errno(e);
	}
	if (!is_dir(dir))
		e = ENOTDIR;
	else if (ntfs_inode_lookup_by_name(dir, u, n) != (u64)-1)
		e = EEXIST;
	else {
		ni = ntfs_create(dir, const_cpu_to_le32(0), u, n, S_IFDIR);
		if (!ni)
			e = errno;
		else if (ntfs_inode_close_in_dir(ni, dir))
			e = errno;
	}
	free(u);
	if (ntfs_inode_close(dir) && !e)
		e = errno;
	return e ? map_errno(e) : E_OK;
}

static void xf_free(void)
{
	free(xf.dir);
	free(xf.name);
	memset(&xf, 0, sizeof xf);
}

/* Drops an unfinished write; nothing is left behind. */
static int xf_abort(void)
{
	ntfs_inode *dir;
	int r = 0;

	if (!xf.ni)
		return E_OK;
	if (xf.na) {
		ntfs_attr_pclose(xf.na);
		ntfs_attr_close(xf.na);
	}
	dir = lookup(xf.dir);
	if (dir)	/* closes both inodes */
		r = ntfs_delete(vol, NULL, xf.ni, dir, xf.tmp, xf.tmp_len);
	else
		ntfs_inode_close(xf.ni);
	xf_free();
	return r ? map_errno(errno) : E_OK;
}

static int rd_close(void)
{
	if (rd.ni) {
		if (rd.na)
			ntfs_attr_close(rd.na);
		ntfs_inode_close(rd.ni);
	}
	memset(&rd, 0, sizeof rd);
	return E_OK;
}

static int do_open_read(const char *path)
{
	int e;
	if (rd.ni)
		return E_INVAL;
	rd.ni = lookup(path);
	if (!rd.ni)
		return map_errno(errno);
	if (is_dir(rd.ni))
		e = EISDIR;
	else if (rd.ni->flags & FILE_ATTR_REPARSE_POINT)
		e = EOPNOTSUPP;
	else if ((rd.na = ntfs_attr_open(rd.ni, AT_DATA, AT_UNNAMED, 0))) {
		rd.size = rd.na->data_size;
		put_n(rd.size, 8);
		put_n(to_ms(rd.ni->last_data_change_time), 8);
		return E_OK;
	} else
		e = errno;
	rd_close();
	return map_errno(e);
}

static int do_read(u32 n)
{
	s64 r;
	if (!rd.ni || n > MAX_IO)
		return E_INVAL;
	if (n > rd.size - rd.pos)
		n = rd.size - rd.pos;
	if (!n)
		return E_OK;
	r = ntfs_attr_pread(rd.na, rd.pos, n, out_room(n));
	if (r != n)
		return r < 0 ? map_errno(errno) : E_IO;
	rd.pos += n;
	return E_OK;
}

/* Finds an entry by its exact name. Volumes used with Linux may hold names that
 * differ only in case, and the wrong one must never be deleted or moved. */
static u64 find_exact(ntfs_inode *dir, const char *name, ntfschar **u, int *n)
{
	u64 ref = (u64)-1;

	*u = NULL;
	*n = ntfs_mbstoucs(name, u);
	if (*n < 1 || *n > 255) {
		errno = EINVAL;
		return ref;
	}
	NVolSetCaseSensitive(vol);
	ref = ntfs_inode_lookup_by_name(dir, *u, *n);
	NVolClearCaseSensitive(vol);
	if (ref != (u64)-1 && MREF(ref) < FILE_first_user) {
		errno = EPERM;	/* NTFS system file */
		ref = (u64)-1;
	}
	return ref;
}

/* Deletes a file, a link or an empty folder. */
static int do_delete(const char *parent, const char *name)
{
	ntfs_inode *dir, *ni;
	ntfschar *u;
	u64 ref;
	int n, e = 0;

	if (vol_ro)
		return E_ROFS;
	if (rd.ni || xf.ni)
		return E_INVAL;
	dir = lookup(parent);
	if (!dir)
		return map_errno(errno);
	ref = find_exact(dir, name, &u, &n);
	ni = ref != (u64)-1 ? ntfs_inode_open(vol, ref) : NULL;
	if (!ni) {
		e = errno;
		ntfs_inode_close(dir);
	} else if (ntfs_delete(vol, NULL, ni, dir, u, n))	/* closes both */
		e = errno;
	free(u);
	return e ? map_errno(e) : E_OK;
}

/* Moves an entry to another folder: add the new name, then drop the old one. */
static int do_move(const char *parent, const char *name, const char *to)
{
	ntfs_inode *dir, *ni;
	ntfschar *u;
	size_t pl = strlen(parent), nl = strlen(name);
	u64 ref;
	int n, e = 0;

	if (vol_ro)
		return E_ROFS;
	if (rd.ni || xf.ni)
		return E_INVAL;
	/* a folder must not end up inside itself */
	if (pl && parent[pl - 1] == '/')
		pl--;
	if (!strncasecmp(to, parent, pl) && to[pl] == '/'
	    && !strncasecmp(to + pl + 1, name, nl)
	    && (!to[pl + 1 + nl] || to[pl + 1 + nl] == '/'))
		return E_INVAL;

	dir = lookup(parent);
	if (!dir)
		return map_errno(errno);
	ref = find_exact(dir, name, &u, &n);
	if (ref == (u64)-1)
		e = errno;
	ntfs_inode_close(dir);
	if (!e) {
		dir = lookup(to);
		if (!dir)
			e = errno;
	}
	if (e) {
		free(u);
		return map_errno(e);
	}
	ni = NULL;
	if (!is_dir(dir))
		e = ENOTDIR;
	else if (dir->mft_no == MREF(ref))
		e = EINVAL;
	else if (ntfs_inode_lookup_by_name(dir, u, n) != (u64)-1)
		e = EEXIST;
	else if (!(ni = ntfs_inode_open(vol, ref)))
		e = errno;
	else if (ntfs_link(ni, dir, u, n))
		e = errno;
	if (ntfs_inode_close(dir) && !e)
		e = errno;
	if (!e) {
		dir = test_fail("move") ? NULL : lookup(parent);
		if (!dir)
			e = errno;
		else {
			if (ntfs_delete(vol, NULL, ni, dir, u, n))	/* closes both */
				e = errno;
			ni = NULL;
		}
	}
	if (ni)
		ntfs_inode_close(ni);
	free(u);
	return e ? map_errno(e) : E_OK;
}

/* Data goes to a temporary name first, so an interrupted copy never replaces a
 * good file with half of a new one. */
static int do_open_write(const char *parent, const char *name, s64 size,
		s64 mtime, int overwrite)
{
	static unsigned seq;
	char tmp[32];
	ntfschar *u = NULL, *check;
	ntfs_inode *dir;
	int e = 0, n;

	if (xf.ni || size < 0)
		return E_INVAL;
	if (vol_ro)
		return E_ROFS;
	if (to_name(name, &check) < 0)
		return map_errno(errno);
	free(check);
	dir = lookup(parent);
	if (!dir)
		return map_errno(errno);
	if (!is_dir(dir)) {
		ntfs_inode_close(dir);
		return E_NOTDIR;
	}
	do {
		free(u);
		u = NULL;
		snprintf(tmp, sizeof tmp, "~ntfscopy-%x-%x.tmp", (unsigned)getpid(), ++seq);
		n = ntfs_mbstoucs(tmp, &u);
	} while (n > 0 && ntfs_inode_lookup_by_name(dir, u, n) != (u64)-1);
	xf.overwrite = overwrite;
	xf.size = size;
	xf.dir = strdup(parent);
	xf.name = strdup(name);
	if (n > 0 && n <= 32 && xf.dir && xf.name) {
		memcpy(xf.tmp, u, n * sizeof(ntfschar));
		xf.tmp_len = n;
		xf.ni = ntfs_create(dir, const_cpu_to_le32(0), u, n, S_IFREG);
	}
	if (!xf.ni)
		e = errno ? errno : EIO;
	free(u);
	if (ntfs_inode_close(dir) && !e)
		e = errno;
	if (!xf.ni) {
		xf_free();
		return map_errno(e);
	}
	if (!e) {
		xf.ni->creation_time = xf.ni->last_data_change_time = from_ms(mtime);
		NInoFileNameSetDirty(xf.ni);
		ntfs_inode_mark_dirty(xf.ni);
		xf.na = ntfs_attr_open(xf.ni, AT_DATA, AT_UNNAMED, 0);
		/* reserve the space now: a full disk fails here, not halfway */
		if (!xf.na || (size && ntfs_attr_truncate_solid(xf.na, size)))
			e = errno;
	}
	if (e)
		xf_abort();
	return e ? map_errno(e) : E_OK;
}

static int do_write(const u8 *b, u32 n)
{
	s64 r;
	if (!xf.ni || n > xf.size - xf.pos)
		return E_INVAL;
	while (n) {
		direct = 1;	/* a failure must show before the file gets its name */
		r = ntfs_attr_pwrite(xf.na, xf.pos, n, b);
		direct = 0;
		if (r <= 0)
			return r < 0 ? map_errno(errno) : E_IO;
		xf.pos += r;
		b += r;
		n -= r;
	}
	return E_OK;
}

/* Helpers for replace(): each opens and closes the inodes it needs, because
 * ntfs_delete() closes both of its own. They return 0 or an errno value. */
static u64 name_ref(const ntfschar *u, int n)
{
	ntfs_inode *dir = lookup(xf.dir);
	u64 ref = dir ? ntfs_inode_lookup_by_name(dir, u, n) : (u64)-1;

	if (dir)
		ntfs_inode_close(dir);
	return ref;
}

static int names(const ntfschar *u, int n, u64 ref)
{
	u64 r = name_ref(u, n);
	return r != (u64)-1 && MREF(r) == MREF(ref);
}

static int add_name(u64 ref, const ntfschar *u, int n)
{
	ntfs_inode *dir = lookup(xf.dir), *ni;
	int e = 0;

	if (!dir)
		return errno;
	ni = ntfs_inode_open(vol, ref);
	if (!ni || ntfs_link(ni, dir, u, n))
		e = errno;
	if (ntfs_inode_close(dir) && !e)
		e = errno;
	if (ni && ntfs_inode_close(ni) && !e)
		e = errno;
	return e;
}

static int drop_name(u64 ref, const ntfschar *u, int n)
{
	ntfs_inode *dir = lookup(xf.dir), *ni;
	int e;

	if (!dir)
		return errno;
	ni = ntfs_inode_open(vol, ref);
	if (!ni) {
		e = errno;
		ntfs_inode_close(dir);
		return e;
	}
	return ntfs_delete(vol, NULL, ni, dir, u, n) ? errno : 0;
}

/* The name in this folder by which u finds the file, spelled as on the drive:
 * it may differ in case, or u may be the short (DOS) form of a long name. */
static int real_name(ntfs_inode *ni, u64 dir_no, const ntfschar *u, int n,
		ntfschar *real)
{
	int pass, len = 0;

	for (pass = 0; pass < 3 && !len; pass++) {
		ntfs_attr_search_ctx *ctx = ntfs_attr_get_search_ctx(ni, NULL);
		if (!ctx)
			return 0;
		while (!len && !ntfs_attr_lookup(AT_FILE_NAME, AT_UNNAMED, 0,
				CASE_SENSITIVE, 0, NULL, 0, ctx)) {
			FILE_NAME_ATTR *fn = (FILE_NAME_ATTR*)((u8*)ctx->attr
				+ le16_to_cpu(ctx->attr->value_offset));
			if (MREF_LE(fn->parent_directory) != dir_no)
				continue;
			if (pass == 2 ? fn->file_name_type != FILE_NAME_WIN32
			    : fn->file_name_type == FILE_NAME_DOS
			      || !ntfs_names_are_equal(fn->file_name,
					fn->file_name_length, u, n,
					pass ? IGNORE_CASE : CASE_SENSITIVE,
					vol->upcase, vol->upcase_len))
				continue;
			len = fn->file_name_length;
			memcpy(real, fn->file_name, len * sizeof(ntfschar));
		}
		ntfs_attr_put_search_ctx(ctx);
	}
	if (!len)
		errno = EIO;
	return len;
}

/* "name (舊檔備份).ext", not yet taken in dir. Returns its length or 0. */
static int backup_name(ntfs_inode *dir, const ntfschar *u, int n, ntfschar *bak)
{
	int dot = n, base, i, k, len;

	for (i = n - 1; i > 0 && n - i <= 20; i--)
		if (u[i] == const_cpu_to_le16('.')) {
			dot = i;
			break;
		}
	for (k = 1; k < 1000; k++) {
		char s[48];
		ntfschar *mid = NULL;
		if (k == 1)
			strcpy(s, " (舊檔備份)");
		else
			snprintf(s, sizeof s, " (舊檔備份 %d)", k);
		len = ntfs_mbstoucs(s, &mid);
		if (len < 0)
			return 0;
		base = dot;
		if (base + len + n - dot > 255) {
			base = 255 - len - (n - dot);
			if ((le16_to_cpu(u[base - 1]) & 0xfc00) == 0xd800)
				base--;	/* not half a character */
		}
		memcpy(bak, u, base * sizeof(ntfschar));
		memcpy(bak + base, mid, len * sizeof(ntfschar));
		memcpy(bak + base + len, u + dot, (n - dot) * sizeof(ntfschar));
		free(mid);
		len += base + n - dot;
		if (ntfs_inode_lookup_by_name(dir, bak, len) == (u64)-1)
			return errno == ENOENT ? len : 0;
	}
	errno = EEXIST;
	return 0;
}

/*
 * Puts the finished file (xf) in the place of an existing one. The old file has
 * a second name until the new one is safely in place, and both states are
 * written to the drive before anything that depends on them is removed.
 * Closes xf.ni. Returns an E_ code.
 */
static int replace(u64 old, const ntfschar *u, int n, const ntfschar *real,
		int real_n, const ntfschar *bak, int bak_n)
{
	u64 new = MK_MREF(xf.ni->mft_no, le16_to_cpu(xf.ni->mrec->sequence_number));
	ntfs_inode *dir;
	int e;

	run_no = 0;
	e = test_fail("backup") ? errno : add_name(old, bak, bak_n);
	if (!e && (test_fail("flush1") || cache_flush()))
		e = errno;
	if (!e)
		e = test_fail("unlink") ? errno : drop_name(old, real, real_n);
	if (!e && test_fail("unlinked"))
		e = errno;
	if (!e) {
		dir = test_fail("lookup") ? NULL : lookup(xf.dir);
		if (!dir || test_fail("link") || ntfs_link(xf.ni, dir, u, n))
			e = errno;
		if (dir && ntfs_inode_close(dir) && !e)
			e = errno;
	}
	if (ntfs_inode_close(xf.ni) && !e)
		e = errno;
	xf.ni = NULL;
	if (!e)
		e = test_fail("tmp") ? errno : drop_name(new, xf.tmp, xf.tmp_len);
	if (!e && (test_fail("flush2") || cache_flush()))
		e = errno;
	if (!e) {
		e = test_fail("cleanup") ? errno : drop_name(old, bak, bak_n);
		if (!e)
			return E_OK;
		return names(bak, bak_n, old) ? E_BACKUP : map_errno(e);
	}

	/* Undo. Whatever fails here, one of the old file's names remains. */
	if (names(u, n, new))
		drop_name(new, u, n);
	if (names(xf.tmp, xf.tmp_len, new))
		drop_name(new, xf.tmp, xf.tmp_len);
	if (!names(real, real_n, old) && !test_fail("restore"))
		add_name(old, real, real_n);
	if (!names(bak, bak_n, old))
		return map_errno(e);
	if (!names(real, real_n, old) || cache_flush()
	    || drop_name(old, bak, bak_n))
		return E_BACKUP;
	return map_errno(e);
}

static int do_finish(void)
{
	ntfs_inode *dir = NULL, *old;
	ntfschar *u = NULL, real[255], bak[255];
	u64 ref;
	int n, real_n, bak_n, e = 0;

	if (!xf.ni)
		return E_INVAL;
	if (xf.pos != xf.size) {
		e = EIO;
		goto fail;
	}
	if (ntfs_attr_pclose(xf.na)) {
		e = errno;
		goto fail;
	}
	ntfs_attr_close(xf.na);
	xf.na = NULL;
	if (ntfs_inode_sync(xf.ni)) {
		e = errno;
		goto fail;
	}
	n = to_name(xf.name, &u);
	dir = n > 0 ? lookup(xf.dir) : NULL;
	if (!dir) {
		e = errno;
		goto fail;
	}
	ref = ntfs_inode_lookup_by_name(dir, u, n);
	if (ref != (u64)-1) {
		old = xf.overwrite ? ntfs_inode_open(vol, ref) : NULL;
		if (old && rd.ni && old->mft_no == rd.ni->mft_no) {
			ntfs_inode_close(old);	/* a hard link to the source */
			e = EACCES;
		} else if (!old)
			e = xf.overwrite ? errno : EEXIST;
		else if (is_dir(old)) {
			ntfs_inode_close(old);
			e = EISDIR;
		} else {
			real_n = real_name(old, dir->mft_no, u, n, real);
			bak_n = real_n ? backup_name(dir, real, real_n, bak) : 0;
			if (!bak_n)
				e = errno;
			ntfs_inode_close(old);
			if (!e) {
				ntfs_inode_close(dir);
				e = replace(ref, u, n, real, real_n, bak, bak_n);
				free(u);
				xf_free();
				return e;
			}
		}
	}
	if (!e && ntfs_link(xf.ni, dir, u, n))
		e = errno;
	if (e)
		goto fail;
	free(u);
	/* drop the temporary name; closes both inodes */
	if (ntfs_delete(vol, NULL, xf.ni, dir, xf.tmp, xf.tmp_len))
		e = errno;
	xf_free();
	return e ? map_errno(e) : E_OK;
fail:
	free(u);
	if (dir)
		ntfs_inode_close(dir);
	xf_abort();
	return map_errno(e);
}

static int do_sync(void)
{
	if (vol_ro)
		return E_OK;
	if ((NInoDirty(vol->lcnbmp_ni) && ntfs_inode_sync(vol->lcnbmp_ni))
	    || (NInoDirty(vol->mft_ni) && ntfs_inode_sync(vol->mft_ni))
	    || ntfs_device_sync(vol->dev))
		return map_errno(errno);
	return E_OK;
}

static int do_umount(void)
{
	int r;
	if (!vol)
		return E_OK;
	rd_close();
	xf_abort();
	r = ntfs_umount(vol, FALSE);
	vol = NULL;
	return r ? map_errno(errno) : E_OK;
}

static int dispatch(int op)
{
	char *a = NULL, *b = NULL, *c = NULL;
	s64 size, mtime;
	int r = E_INVAL, f, g;

	if (!vol && op != 'O' && op != 'Q' && op != 'Z')
		return E_INVAL;
	switch (op) {
	case 'O':
		f = get_n(1);
		g = get_n(1);
		if (!req_bad)
			r = do_mount(f, g);
		break;
	case 'Q': r = do_umount(); break;
	case 'Z':
		a = get_str();
		size = get_n(8);
		if (!req_bad)
			r = do_format(a, size);
		break;
	case 'I': r = do_info(); break;
	case 'Y': r = do_sync(); break;
	case 'A': r = xf_abort(); break;
	case 'a': r = rd_close(); break;
	case 'F': r = do_finish(); break;
	case 'L': if ((a = get_str())) r = do_list(a); break;
	case 'S': if ((a = get_str())) r = do_stat(a); break;
	case 'R': if ((a = get_str())) r = do_open_read(a); break;
	case 'r': f = get_n(4); if (!req_bad) r = do_read(f); break;
	case 'w': r = do_write(req + req_pos, req_len - req_pos); break;
	case 'M':
		a = get_str();
		b = get_str();
		if (!req_bad)
			r = do_mkdir(a, b);
		break;
	case 'D':
		a = get_str();
		b = get_str();
		if (!req_bad)
			r = do_delete(a, b);
		break;
	case 'N':
		a = get_str();
		b = get_str();
		c = get_str();
		if (!req_bad)
			r = do_move(a, b, c);
		break;
	case 'W':
		a = get_str();
		b = get_str();
		size = get_n(8);
		mtime = get_n(8);
		f = get_n(1);
		if (!req_bad)
			r = do_open_write(a, b, size, mtime, f);
		break;
	}
	free(a);
	free(b);
	free(c);
	return r;
}

/* ---------- startup ---------- */

/* As root, accept nothing but a disk partition. */
static int valid_device(const char *p)
{
#ifdef __APPLE__
	int a = 0, b = 0, n = 0;
	return sscanf(p, "/dev/rdisk%ds%d%n", &a, &b, &n) == 2 && !p[n];
#else
	return !strncmp(p, "/dev/", 5) && !strstr(p, "..");
#endif
}

static int open_device(const char *path)
{
	struct stat st;
	int i;

	if (geteuid() == 0 && !valid_device(path)) {
		errno = EINVAL;
		return -1;
	}
	for (i = 0; i < 15; i++) {	/* the system may still be probing it */
		dev_fd = open(path, O_RDWR | O_CLOEXEC | O_NOFOLLOW);
		if (dev_fd >= 0 || errno != EBUSY)
			break;
		usleep(200000);
	}
	if (dev_fd < 0)
		return -1;
	if (!fstat(dev_fd, &st) && !S_ISREG(st.st_mode)) {
#ifdef __APPLE__
		uint32_t bs = 0;
		if (!ioctl(dev_fd, DKIOCGETBLOCKSIZE, &bs) && bs)
			dev_block = bs;
#else
		int bs = 0;
		if (!ioctl(dev_fd, BLKSSZGET, &bs) && bs > 0)
			dev_block = bs;
#endif
	} else if (getenv("NTFS_HELPER_TEST_BLOCK"))
		dev_block = atoi(getenv("NTFS_HELPER_TEST_BLOCK"));
	if (dev_block < 512 || dev_block > 65536 || (dev_block & (dev_block - 1))) {
		errno = EINVAL;
		return -1;
	}
	return 0;
}

static int drop_root(uid_t uid, gid_t gid)
{
	if (geteuid() != 0)
		return 0;
	if (setgroups(1, &gid) || setgid(gid) || setuid(uid))
		return -1;
	/* must not be able to come back */
	return uid != 0 && setuid(0) == 0 ? -1 : 0;
}

int main(int argc, char **argv)
{
	struct sockaddr_un sa = { .sun_family = AF_UNIX };
	int open_err = 0, code;

	if (argc != 5 || strlen(argv[2]) >= sizeof sa.sun_path) {
		fprintf(stderr, "usage: ntfs-helper device socket uid gid\n");
		return 2;
	}
	if (geteuid() != 0)
		fail_steps = getenv("NTFS_HELPER_TEST_FAIL");
	if (open_device(argv[1]))
		open_err = errno ? errno : EIO;
	if (open_err)
		fprintf(stderr, "open %s: %s\n", argv[1], strerror(open_err));
	if (drop_root(atoi(argv[3]), atoi(argv[4]))) {
		perror("drop privileges");
		return 1;
	}
	/* Closing the socket is how the app stops us; always unmount cleanly. */
	signal(SIGPIPE, SIG_IGN);
	signal(SIGHUP, SIG_IGN);
	signal(SIGINT, SIG_IGN);
	signal(SIGTERM, SIG_IGN);

	strcpy(sa.sun_path, argv[2]);
	sock = socket(AF_UNIX, SOCK_STREAM, 0);
	if (sock < 0 || connect(sock, (struct sockaddr*)&sa, sizeof sa)) {
		perror("connect");
		return 1;
	}
	ntfs_log_set_handler(ntfs_log_handler_stderr);
	if (posix_memalign((void**)&bounce, 65536, MAX_IO + 2 * 65536)
	    || !(req = malloc(MAX_REQ)) || (!open_err && cache_init()))
		return 1;

	/* greeting: did the device open? */
	out_len = 0;
	out_room(5);
	if (reply(open_err ? map_errno(open_err) : E_OK) || open_err)
		return 1;

	for (;;) {
		u8 h[5];
		if (io_full(0, h, 5))
			break;
		req_len = h[0] | h[1] << 8 | h[2] << 16 | (u32)h[3] << 24;
		if (req_len < 1 || req_len - 1 > MAX_REQ)
			break;
		req_len--;
		if (io_full(0, req, req_len))
			break;
		req_pos = 0;
		req_bad = 0;
		out_len = 0;
		out_room(5);
		code = dispatch(h[4]);
		/* An open file is not on the drive yet: until it is finished
		 * nothing refers to it, and a crash loses only that file. */
		if (!((h[4] == 'W' || h[4] == 'w') && !code) && cache_flush() && !code)
			code = map_errno(errno);
		if (code && dev_gone)
			code = E_GONE;
		if (reply(code) || h[4] == 'Q')
			break;
	}
	return do_umount() ? 1 : 0;
}
