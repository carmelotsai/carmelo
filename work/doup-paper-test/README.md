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
   - build 仍會偶發卡死（與場景無關，node playwright 跑同一頁一律 10 秒內 ready）：在 ready 等待外面包一層
     「70 秒未 ready 就 `pg.reload()`，最多 4 次」。實測第二次載入就會過。

```bash
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 <patched-capture.py> work/doup-paper-test feed:overview --size feed
```

## 成果

`frames/feed.png`（1080x1350，298 張站立卡片，build 1059 ms）、`frames/test.png`（材質測試卡）。

兩輪修正後 `measure.py` 20 項 gate 全數 PASS。過程：
- 初版：`lumaP5 0.331` WARN（缺暗部）、`barePct 59.4` WARN。
- 第 1 輪：加強接觸陰影與對比（`lens: { ao, contrast, exposure, shadowLift }`）→ lumaP5 PASS；
  球鞋輪廓重畫並放大；fill 加密。剩 `printDetail 0.056`、`barePct 60.5` 兩個 WARN。
- 第 2 輪：修掉 `P.draw` 的單位 bug（`Math.max(1.4, …)` 的像素下限在形狀單位裡等於 1.4 個世界單位，
  把縫線、刻度印成巨大條紋；改用 `P.px`）；每個印版補一層暗色第三階與細節 motif；
  線軸改以平躺線圈（單張圓盤卡）為主、十字軸只偶爾出現；裁墊上補矮件 → 全數 PASS。

仍未解決（下一輪該做的）：球鞋側影讀起來像楔形紙飛機而非鞋子，線圈的同心弧讀起來像彩虹，
十字線軸像小板凳。這三個是輪廓設計問題，不是管線問題。
