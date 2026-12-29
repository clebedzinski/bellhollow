# Bellhollow Night Market

A trading game set in a lantern-lit market inside an old clocktower. Buy low, sell high, leave offers overnight and listen for the bell.

- One original item for every item OSRS trades, each following a fixed real item's live price and sharing its slot (head, legs, weapon and so on)
- Price graphs, offer details, explained tips, a ledger and five save slots
- A flip finder: a sortable table with filters and ten ready-made methods, margin checks, offers split across lanterns, price alerts, alching and decanting
- A 3D hall: orbit, tilt and zoom the camera, click to walk, right-click (or press and hold) anything for a menu of things to do
- A theme studio that can change every word, item, character, texture, right-click action and piece of the clocktower, saved as `.theme` files
- A crowd whose chatter is written by a free online AI, with homemade lines when it is unavailable

`tools/make-links.js` ties items to real ones, and `tools/make-words.js` lists every phrase for the studio.

Saves stay in the browser you play in.

Bellhollow is an independent fan-made game with its own name, items and art. Live prices come from the [OSRS Wiki](https://oldschool.runescape.wiki/w/RuneScape:Real-time_Prices). Not affiliated with or endorsed by Jagex.

## Installing it, and playing offline
`manifest.webmanifest`, `app/` (icons) and `sw.js` make the page installable. `app.js` handles the install button, the phone's back button, and keeps browser menus and text selection away. The page is always fetched fresh first, so updates arrive by themselves; raise the `?v=` number in `index.html` on every change.

## Flipping tools
`flips.js` holds the flip finder, the item page's flip plan, margin checks, advice on running offers, buy-limit timers, price alerts, the record by item, alching and decanting. Each method in `WAYS` is a set of filters, an order and a way of picking the buy and sell price. The toll in `market.js` follows the real rule: 2% of each sale, rounded down, at most 5 million an item, and none on a short list of everyday things.

## Journal, chest and pets
`journal.js` writes the journal by itself: worth milestones in both directions, notable flips, days, firsts, chests and pets. `RANKS` holds the ratings by total worth (everything under 100 million scores 0 out of 10), `FLIPS` and `DAYS` the ones for sales and days. A line has to be crossed by 3% before a fall is written, and the same line is not written twice within 6 hours. The last 500 entries and up to 700 points of total worth are kept in the trader's save.
`chest.js` holds the merchant's chest and the pets page. Chests cost 1,000 and double every time. `TIERS` is the odds table that players also see; the worst result rises from 25% to 50% of the price, and the pet chance from 1 in 2,000 to 1 in 150.
`pets.js` has one pet for each of the 83 in OSRS, each with its own name and look. A sale that makes 10,000 or more also has a 1 in 8,000 chance of one.

## Offers while you're away
Offers keep working when the game is closed. On return, the price history for the missed time is fetched and every offer is played through it, up to 60 days back. If prices can't be reached, offers wait and nothing is lost.

## Outside and weather
A theme's `air` holds `back` (none, sky, sea, space, clouds), `rock` (sway like a ship), the sky and water colours, how `often` weather passes through, and `wx` for each kind. The Pirate Ship theme in `themes/pirate-ship.js` uses all of it, and is a good example to copy.

## Chatter relay
`relay/` is a small Cloudflare Worker that writes the crowd's conversations with Gemini, at most 100 requests a day for all players together. It holds no key. It is published from the `bellhollow-chatter` folder of the sics-inventory project, so copy changes there too. When it is used up or unreachable, the free service and then the homemade lines take over.

## Real models and pictures in themes
Themes can bring `.glb` models and PNG, WebP or JPEG pictures. The full format, with every limit, joint and position, is in `THEME-FORMAT.md`, and `samples/model-sample.theme` is a small working example. `samples/holds-sample.theme` uses every newer feature once.
- `glb.js` reads and checks models, `real.js` loads them when something needs them (with `worker.js` doing the reading in the background), lets go of the ones that haven't been seen for a while, and places them on people, goods and hall pieces. `pack.js` and `zip.js` take themes in and pack them up.
- `node tools/check-theme.js my.theme` checks a theme the way the game does, and lists the items that still have no model. `--render` draws them all.
- `holds.js` poses people with fifteen kinds of weapon and shield, relaxed, walking and raised, with an easy change from one to the next.
- `engine.js` draws them with metal, roughness, bumps and glow, under the same light as everything else. Built-in shapes look exactly as they did.
- Only use art you made or have the right to use. Nothing from other games ships with Bellhollow.

## Where things are saved
Themes are kept in the browser's database (IndexedDB, database `bellhollow`) by `shelf.js`: one record per theme, and one per model or picture, shared between themes and cleared out when no theme uses it. Traders and small settings stay in localStorage.
