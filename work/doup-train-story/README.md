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
