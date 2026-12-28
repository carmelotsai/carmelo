# NTFS 隨身碟複製工具（NTFS Copy）

在 Mac 和 Windows 上，把電腦的檔案複製到 NTFS 隨身碟，也能把隨身碟的檔案複製出來。

- **Mac**：macOS 原本只能讀取 NTFS，這個程式可以直接寫入，不需要安裝 macFUSE 或其他驅動程式。
- **Windows**：同樣的操作介面，直接使用系統內建的 NTFS 功能。
- exFAT、FAT32 等格式的隨身碟也能使用。

## 下載

GitHub 的 **Actions → ntfs-copy →** 最新一次成功的執行，頁面下方 Artifacts（需登入 GitHub）：

| 檔案 | 用途 |
| --- | --- |
| `NTFS-Copy-Mac` | `.dmg`，Apple 晶片與 Intel 通用 |
| `NTFS-Copy-Windows` | `Setup` 為安裝版，`Portable` 為免安裝版 |

程式沒有付費的開發者簽章，第一次開啟會出現警告：

- **Mac**：先把程式拖進「應用程式」並打開一次，再到「系統設定 → 隱私權與安全性」，按「強制打開」。
- **Windows**：出現 SmartScreen 時，按「其他資訊 → 仍要執行」。

## 使用方式

1. 插入隨身碟，右側會自動顯示內容。
2. 選取檔案或資料夾（可多選），按「複製到隨身碟」或「複製到電腦」。也可以直接拖拉：從桌面、Finder 或檔案總管拖到右側，或在左右兩側之間互拖；放在資料夾上就會複製到該資料夾裡。
3. Mac 要寫入 NTFS 時，先按「啟用寫入」並輸入電腦密碼。只從隨身碟複製出來則不需要。帳號必須是管理者；若 macOS 擋下寫入，請到「系統設定 → 隱私權與安全性 → 完全取用磁碟」開啟 NTFS Copy，再重新打開程式。
4. 按「新增資料夾」可在隨身碟目前的位置建立資料夾（Mac 的 NTFS 隨身碟需先啟用寫入）。
5. **拔除前按「退出」。**

## 資料安全

- 檔案先寫到暫存名稱，完成後才換成正式檔名；中途停止不會留下半個檔案，也不會弄壞原本的同名檔案。
- 隨身碟處於 Windows 休眠或快速啟動狀態時會拒絕寫入；沒有安全退出過則會先詢問。
- 寫入程式只在開啟隨身碟的瞬間使用管理者權限，之後立刻降回一般使用者。
- 重要資料請另外保留備份，並先用不重要的檔案試用。

## 限制

- 捷徑（symbolic link）等特殊檔案會略過；NTFS 加密檔案（EFS）無法讀取。
- 檔名含有 Windows 不允許的字元（如 `:`、`?`）時，複製到隨身碟會改成 `_`，並列在明細中。
- 不會複製 Finder 標籤等 macOS 專屬資訊；打包成資料夾的 Mac 應用程式（`.app`）因此可能無法從隨身碟還原使用。

## 開發

```bash
npm ci
npm run build:helper   # macOS／Linux：下載並編譯 ntfs-3g 與 native/ntfs-helper.c
npm start
npm test               # 完整測試需要 Linux 與 ntfs-3g 套件
```

安裝檔：`npm run dist:mac`（需在 Mac 執行）、`npm run dist:win`。

CI 會由 Windows 建立 NTFS 磁碟、macOS 讀寫、再回到 Windows 用 `chkdsk` 檢查並比對每個檔案。

授權：GPL-2.0-or-later（使用 [ntfs-3g](https://github.com/tuxera/ntfs-3g) 的 libntfs-3g）。
