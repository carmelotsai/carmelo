# 紙模型金門 Paper Kinmen

A papercraft vertical film (1080x1920, about 57 s, 9 segments): the ferry from Taiwan docks at 水頭, then the island
bus tours Kinmen. Screen direction follows the map: north is up the frame, east is right.

| # | scene | page | direction | what is there |
|---|---|---|---|---|
| 1 | 水頭 Shuitou | shuitou.html | up | the ferry docking, 得月樓 gun tower, 洋樓, Minnan village |
| 2 | 建功嶼 Jiangong Islet | jiangong.html | up | the tidal flat, slab causeway, the islet's statue, horseshoe crabs |
| 3 | 莒光樓 Juguang Tower | juguang.html | right | the tower behind its lotus pond |
| 4 | 翟山坑道 Zhaishan Tunnel | zhaishan.html | down | a granite hill cut away to show the boat tunnel |
| 5 | 太武山 Mount Taiwu | taiwu.html | right | granite ridges, the 毋忘在莒 boulder |
| 6 | 風獅爺 Wind Lion God | windlion.html | right | the lion in his red cape at the village mouth |
| 7 | 高粱田 Sorghum Fields | sorghum.html | left | ripe sorghum, the distillery and its giant bottle |
| 8 | 北山洋樓 Beishan | beishan.html | left | the bullet-scarred 洋樓, 慈湖 and the cormorants |
| 9 | 金門大橋 Kinmen Bridge | bridge.html | left | the bridge at sunset toward Little Kinmen |

- `bus-kit.js`: the island bus, the printed road and Kinmen's furniture (Minnan house, 洋樓, wind lion, casuarina,
  granite), on top of the Taiwan film's `rail-kit.js` (cards, folds, placement on a line, the name board, the reveal).
- `scenes/film.js`: the shared camera, reveal and timing runner.
- `sfx.py`: the procedural sound bed (`frames/kinmen-sfx.wav`).
- Segments render with the papercraft capture script to `frames/seg/<scene>.mp4`, then join with 0.5 s crossfades.
