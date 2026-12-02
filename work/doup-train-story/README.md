# doup-train-story — 紙雕小火車：Do Up 品牌故事簡介

用 `.claude/skills/papercraft` 建的場景。一個世界、四個機位，對應品牌既有的支撐順序
Design → Craft → Made in Taiwan。只保留自己寫的 `scene.js` 與 `index.html`。

## 內容來源（沒有任何自創的品牌事實）

畫面與文字只用 `doup-social/references/brand-voice.md` 裡已驗證的材料：
核心主張、Design → Craft → Made in Taiwan 的支撐順序、「不用換鞋，就能換一個人」
「鞋子是你選的，鞋帶才是你自己」、以及工藝技術名詞（扁織／包芯／菱格編織）。
起源故事細節（`素材庫\About US\`）在使用者本機，雲端 session 讀不到，因此完全沒有寫進來。

畫面不呈現任何真實鞋帶色號，不構成色彩宣稱（`brand-voice.md` 的 AI 生成規則針對的是產品與配色宣稱）。

## 四格

| 檔案 | 機位 | 段落 |
|---|---|---|
| `frames/1-platform.png` | `spot=platform,60` | 被忽略的細節：月台上一雙舊帶的鞋 |
| `frames/2-yard.png` | `spot=yard,60` | Design：色彩調車場，敞車裝著線軸 |
| `frames/3-works.png` | `spot=works,58` | Craft：織帶工坊、紗線錐、織機的經紗 |
| `frames/4-arrival.png` | `spot=arrival,58` | 抵達：同一雙鞋，換上新帶 |

鐵軌本身是一雙鞋帶——兩條軌是扁織紋，枕木是帶孔的橫檔，貫穿四格當引導線。

## 影片版（`frames/film.mp4`）

1080x1920、12 秒、30 fps、360 幀、25 MB、無聲。三個鏡頭，切點在 4 s 與 8 s：

| 時間 | 鏡頭 | 內容 |
|---|---|---|
| 0–4 s | 月台橫移 | 世界在 0.25 s 整個折起來（唯一一次 reveal），鏡頭掠過一雙舊帶的鞋 |
| 4–8 s | 跟車 | 火車沿軌道行駛，經過色彩調車場與織帶工坊 |
| 8–12 s | 拉遠收尾 | 火車進站停下，鏡頭升高拉遠到換好帶的那雙鞋 |

火車是真的在動：`TRAIN` 記錄每個零件在列車上的縱向／橫向位置，`placeTrain(headZ)` 每幀依
`railX/railDir` 重算位置與偏航，由固定時鐘驅動（`H.setCameraController` 內），所以每次算圖完全重現。
`checkContinuity` 檢查過三個鏡頭的連續性，沒有跳點。

```bash
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 <patched-capture.py> work/doup-train-story "film:timeline=12,30" --size reel --verify-frames 4
```

在這個無 GPU 容器裡，360 幀約 18 分鐘。

**順帶修掉的一個 bug**：`popup` 的 `base` 參數只餵給 walk field，不會抬升物件，所以原本火車頭的
鍋爐、煙囪、駕駛室其實都躺在地上。現在改成建完後直接調 `h.group.position.y`。
另外原本「往前 1 公尺」的位移寫成 `(cos, -sin)`，那是這條軌道的**法線**方向，等於把零件往旁邊擺，已改為 `(sin, cos)`。

## 重建與算圖

環境設定與容器的三個繞道同 `work/doup-paper-test/README.md`（本地 three.js、
改過的 capture runner、一個 process 一張）。

```bash
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 <patched-capture.py> work/doup-train-story "2-yard:spot=yard,60" --size feed
```

## 已知弱點

- 工坊、貨架是素面箱體，俯角下只看到箱頂，資訊量不足
- 整體仍偏 kraft 棕，品牌紫主要只在鐵軌上
- 火車頭的鍋爐與煙囪相對車身太小，遠看辨識度不如敞車
