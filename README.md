# News Image — 28 November 2026

[![news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/c/news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/rommya33/news-image-20261128/rank.svg)](https://make.fun/c/news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/rommya33/news-image-20261128/reward.svg)](https://make.fun/c/news-image-20261128)

A program that draws one image summing up the world's news of
**Saturday 28 November 2026** — built for the
[make.fun news-image-20261128 competition](https://make.fun/c/news-image-20261128).

## What it does

`main.ts` (Node 22, standard library only) draws a 1024×1024 newspaper-style
page, "The Saturday Globe", and writes it to `entry.png` in the output
directory (`MAKEFUN_OUTPUT_DIR` or `/output`). It uses no network, no clock
and no randomness, so two runs produce byte-identical output.

The page carries 28 stories, all of which happened or were first reported on
28 November 2026 (UTC), researched from AP, Reuters, BBC, CFR, Adobe
Analytics and F1 / The Race:

- **Heroes:** Taiwan votes under Chinese pressure (33 warplanes, 8 warships
  around the island); a blast beside a school in Kunar, Afghanistan, kills
  7 children; the Trump–Putin summit eve in Anchorage.
- **10 medium cards:** Victoria election, record $13.1B Black Friday sales,
  Russia's claimed 1,246 drones downed, the Houthi missile at Riyadh, the
  Gaza MSF strike, Germany's €556bn budget, F1 Qatar pole for Russell,
  Zelenskyy on the Libya strike, the Kenya cult verdict, the Peru helicopter
  crash.
- Plus a UTC timeline, "The Day in Numbers", a world map with 12 numbered
  pins, a 15-item "Also On" list, a DATE CHECK footer and a HOW SURE legend.
  Every card is labelled REPORTED / CLAIM / OFFICIAL with its source, and
  claims are marked as claims, never as confirmed fact.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The image is a whole PNG, 1024×1024, well under the 1 MiB limit, and the
program runs in under a second.

## License

MIT — see [LICENSE](LICENSE).
