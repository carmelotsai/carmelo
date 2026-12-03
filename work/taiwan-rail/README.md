# 紙雕台灣環島小火車 · Paper Taiwan round-island railway

A 44 s vertical (1080x1920) papercraft film: the Alishan Shay No. 21 (with "TAIWAN" on its cab plate and four cedar
coaches) runs round Taiwan as a mascot, through four stops, each ending on its paper station board.

| # | Stop | Page | Scene |
|---|------|------|-------|
| 1 | 十分 Shifen (平溪) | `pingxi.html` | the old street, sky lanterns rising; the reveal — the world unfolds from flat |
| 2 | 太平山 Taipingshan | `taipingshan.html` | misty cypress forest on the old mossy logging line |
| 3 | 多良 Duoliang | `duoliang.html` | the coast station above the blue Pacific, palms, fishing boats |
| 4 | 阿里山 Alishan | `alishan.html` | the finale: cypress ridge, sacred tree, sea of clouds and the sunrise |

`rail-kit.js` holds what all four share: the train, its motion along each stop's line, trailing steam, the Chinese
station board and the clearance check that warns when anything stands too close to the train.

Each stop is 11 s with three shots (wide, side truck, the board). Render each with the papercraft capture runner
(`<stop>:timeline=11,30 --page <stop>.html --size reel`), then join them with 0.5 s dips to black (ffmpeg `fade` +
`concat`). `frames/` is not committed.
