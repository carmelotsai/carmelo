/* ntfs-3g's mkntfs, built into the helper as mkntfs_main() and using its device layer. */
#include "config.h"
#undef NO_NTFS_DEVICE_DEFAULT_IO_OPS
#define main mkntfs_main
#include "mkntfs.c"
