# 紙雕台灣環島小火車 · Paper Taiwan round-island railway

A ~58 s vertical (1080x1920) papercraft film. The Alishan Shay No. 21 (with "TAIWAN" on its cab plate and four cedar
coaches) runs round Taiwan as a mascot. It leaves Alishan and never stops. The places are named by paper caption
cards laid over the film, not by boards in the scene.

| # | Segment | Page | Scene |
|---|---------|------|-------|
| 1 | 阿里山 Alishan | `alishan.html` | departure at sunrise: cypress ridge, giant sacred trees, the station, the sea of clouds |
| 2 | 西螺大橋 Xiluo Bridge | `xiluo.html` | on a concrete railway bridge beside the red road bridge (cars inside its trusses) over the braided 濁水溪 |
| 3 | 台中車站 Taichung | `taichung.html` | on the viaduct into the white elevated station; the old red-brick station below |
| 4 | 龍騰斷橋 Longteng | `longteng.html` | past the broken brick arches in the valley, tung blossom (油桐花) falling |
| 5 | 十分 Shifen | `pingxi.html` | down the old street between the shops, sky lanterns rising |
| 6 | 台北 Taipei | `taipei.html` | a cutaway: the train in the tunnel under the city, 台北101 above |
| 7 | 太平山 Taipingshan | `taipingshan.html` | out of a tunnel into misty cypress forest, 翠峰湖 and the 蹦蹦車 |
| 8 | 多良 Duoliang | `duoliang.html` | the finale on the east coast above the Pacific, 台9線 and the coast station |

`rail-kit.js` holds what every segment shares:
- the train and its motion along each segment's line, including its height (`elev`), for a viaduct or a bridge
- trailing steam
- the printed track
- the clearance check
- the pop-up reveal (`popWave`)

`scenes/film.js` runs one segment: the camera, the steam and the reveal, plus `sightline()`, which keeps the side camera's view
of the train clear.

Each segment is 7.5 s (the finale 8.5 s) with two shots: a wide one, then a side truck. Render each with the papercraft
capture runner (`<seg>:timeline=7.5,30 --page <seg>.html --size reel`). Then overlay each segment's caption card
(fading in and out) and join the segments with 0.5 s crossfades (ffmpeg `overlay` + `xfade`). `frames/` is not
committed.
