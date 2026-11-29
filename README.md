# News Image — 28 November 2026 (v2)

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

The page carries **41 stories from 10 regions**, all of which happened or
were first reported on 28 November 2026 (UTC), researched from AP, Reuters,
AFP, USGS, CEC, ABC, Guardian Australia, Adobe Analytics, Chess.com, ATP,
F1 and Xinhua:

- **Heroes:** Taiwan votes YES to nuclear power (62%) with KMT 11 – DPP 10
  in the local elections; a blast beside a school in Kunar, Afghanistan,
  kills 10 and hurts 110 — an accident at a mining-explosives depot, not
  an attack; Jess Wilson, 36, becomes Victoria's first woman premier as
  the Coalition ends 12 years of Labor.
- **13 medium cards:** the Myanmar wedding airstrike (21 killed), the
  Myanmar school strike (29 killed, Thu 26 Nov, reported Saturday), the
  LA quake (M5.0), ~1,000 rescued off Crete, the Tirana protest, the UK
  pensions cyberattack, Georgia's two years of protests, Davis Cup,
  All Blacks 26–8, Malinin's NHK Trophy, Palmeiras' Libertadores, the
  Gukesh–Sindarov draw, and record $13.1B Black Friday sales.
- Plus a UTC timeline, "The Day in Numbers", a 25-item "Also Today" list,
  a world map with pins, a "Still to Come — Not Yet Decided" box (Alaska
  summit, Spain's vote, Davis Cup final, F1 Qatar, Gukesh Game 5), a DATE
  CHECK footer and a HOW SURE legend. Every card is labelled REPORTED /
  CLAIM / OFFICIAL with its source, and claims are marked as claims, never
  as confirmed fact. Wrong-day stories (Germany's budget, the Kenya cult
  verdict, the Peru helicopter crash, the Niger attack, Canada's Bill 21,
  the Uganda Ebola trial) are excluded from the body and listed in the
  DATE CHECK instead.

The type is a hand-drawn vector serif face (thick stems, thin horizontals,
bracketed serifs, condensed for newspaper columns) — no bitmap font, no
embedded files — with rich drawn scenes for each hero, a seat scoreboard,
a skyline ballot, and a schematic world map.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The image is a whole PNG, 1024×1024, well under the 1 MiB limit, and the
program runs in about two seconds.

## License

MIT — see [LICENSE](LICENSE).
