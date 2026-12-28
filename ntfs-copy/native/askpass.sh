#!/bin/sh
# Called by sudo -A: asks for the password and hands it to sudo only.
export LC_ALL=en_US.UTF-8
exec /usr/bin/osascript -e 'tell me to activate' -e 'text returned of (display dialog "請輸入這台 Mac 的登入密碼，才能寫入 NTFS 隨身碟。" with title "NTFS 隨身碟複製工具" default answer "" with hidden answer buttons {"取消", "好"} default button "好" cancel button "取消" with icon caution)'
