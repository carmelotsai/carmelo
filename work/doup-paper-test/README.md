# doup-paper-test — papercraft pipeline 驗證

用 `.claude/skills/papercraft` 建的測試場景：Do Up 鞋帶工作檯紙雕（4:5 IG 版位）。
這個資料夾只保留自己寫的 `scene.js` 與 `index.html`；其餘是安裝時複製／下載的，不入庫。

## 重建執行環境

```bash
cp -R .claude/skills/papercraft/assets/lib work/doup-paper-test/lib
cp .claude/skills/papercraft/assets/templates/popup-3d/harness.js work/doup-paper-test/harness.js
```

three.js 要放本地（見下），放在 `work/doup-paper-test/three.module.js` 與 `three.core.js`：

```bash
cd /tmp && npm pack three@0.187.0 && tar xzf three-0.187.0.tgz package/build/three.module.js package/build/three.core.js
```

## 這個雲端容器的兩個限制

1. **CDN 不通**：無頭瀏覽器不走 agent proxy，`cdn.jsdelivr.net` 直接被拒，所以 importmap 指向本地 three.js。
2. **`scripts/capture.py` 要改兩處才能跑**（改副本，不要動 skill 本身）：
   - launch args 換成 `['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']`；
     原本的 `--enable-gpu --ignore-gpu-blocklist` 會讓 GPU process 空轉，頁面永遠等不到 ready。
   - ready 輪詢 `pg.wait_for_function(..., timeout=300)` 改成 `timeout=5000, polling=250` 並在失敗時 `time.sleep(1.0)`；
     原本 300 ms 的緊迴圈會把 renderer 主執行緒餓死。
   - 一個 process 只跑一個 shot；同一個瀏覽器開第二個頁面會卡住。

```bash
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 <patched-capture.py> work/doup-paper-test feed:overview --size feed
```

## 成果

`frames/feed.png`（1080x1350，250 張站立卡片，build 986 ms）、`frames/test.png`（材質測試卡）。
`measure.py` 30 項 gate 中 28 項 PASS，2 項 WARN：`lumaP5` 偏亮（缺暗部）、`barePct 59.4`（銳利帶略空）。
