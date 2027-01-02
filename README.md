# bushidø toadz7

The home site for **bushidø toadz7**, a toad-and-samurai community built around honor, patience and a little chaos, rooted in Tobyworld culture. Live at [bushidotoadz7.xyz](https://bushidotoadz7.xyz).

It is the lore hub for the wider Toby universe:

- **Lore** — the stele pages and the story so far (`/lore`)
- **ToadKart** — the multiplayer kart racer, at [toadkart.fun](https://toadkart.fun) (`/toad-kart`)
- **TobyVerse** — the Toby universe hub, at [tobyverse.fun](https://tobyverse.fun) (`/tobyverse`)
- **bushidotoadz.world** — the main app: leaderboard, games and vault, at [bushidotoadz.world](https://bushidotoadz.world)
- **Merch** — community goods (`/merch`)

## How it is built

Plain static HTML, CSS and a little JavaScript. There is no build step and no framework.

```
index.html            home
lore/ merch/          pages
toad-kart/ tobyverse/ pages
404.html              not-found page
assets/               shared styles (style.css), scripts (main.js), images and the page background videos
api/og.js             legacy function that serves the home social share image (/og.jpg)
vercel.json           clean URLs and the /og.jpg rewrite
assets/share/         dedicated 1200x630 share cards for the six main pages
assets/og-1.jpg       legacy copy of the home share card
assets/og-3.jpg       legacy copy of the ToadKart share card
assets/og-4.jpg       share card: the dojo and the games
assets/og-5.jpg       share card: obsidian crest
```

To add a page, copy `lore/index.html` into a new folder, edit the content, update its share image, add a nav link on every page, and add its canonical URL to sitemap.xml.

## Analytics

Pages include [Vercel Web Analytics](https://vercel.com/docs/analytics) and [Speed Insights](https://vercel.com/docs/speed-insights) scripts (privacy-friendly, no cookies).

## Running locally

Serve the folder with any static file server, for example:

```
npx serve .
```

## Notes

No API keys, secrets or environment variables are needed or stored in this repo.
