# Bellhollow Night Market

A trading game set in a lantern-lit market inside an old clocktower. Buy low, sell high, leave offers overnight and listen for the bell.

- One original item for every item OSRS trades, each following a fixed real item's live price and sharing its slot (head, legs, weapon and so on)
- Price graphs, offer details, explained tips, a ledger and five save slots
- A flip finder: a sortable table with filters and ten ready-made methods, margin checks, offers split across lanterns, price alerts, alching and decanting
- A 3D hall: orbit, tilt and zoom the camera, click to walk, right-click (or press and hold) anything for a menu of things to do
- A 3D look and a flat pixel look, chosen by the player. Devices without WebGL2 always get the flat one
- A theme studio that can change every word, item, character, texture, right-click action and piece of the clocktower, saved as `.theme` files
- A crowd whose chatter is written by a free online AI, with homemade lines when it is unavailable

`tools/make-links.js` ties items to real ones, and `tools/make-words.js` lists every phrase for the studio.

Saves stay in the browser you play in.

Bellhollow is an independent fan-made game with its own name, items and art. Live prices come from the [OSRS Wiki](https://oldschool.runescape.wiki/w/RuneScape:Real-time_Prices). Not affiliated with or endorsed by Jagex.

## Installing it, and playing offline
`manifest.webmanifest`, `app/` (icons) and `sw.js` make the page installable. `app.js` handles the install button, the phone's back button, and keeps browser menus and text selection away. The page is always fetched fresh first, so updates arrive by themselves; raise the `?v=` number in `index.html` on every change.

## Flipping tools
`flips.js` holds the stalls, the flip finder and the watch list, which share one set of filters and columns (each screen remembers its own), the item page's flip plan, margin checks, advice on running offers, buy-limit timers, price alerts, the record by item, alching and decanting. Each method in `WAYS` is a set of filters, an order and a way of picking the buy and sell price. The toll in `market.js` follows the real rule: 2% of each sale, rounded down, at most 5 million an item, and none on a short list of everyday things.

## Journal, chest and pets
`journal.js` writes the journal by itself: worth milestones in both directions, notable flips, days, firsts, chests and pets. `RANKS` holds the ratings by total worth (everything under 100 million scores 0 out of 10), `FLIPS` and `DAYS` the ones for sales and days. A line has to be crossed by 3% before a fall is written, and the same line is not written twice within 6 hours. The last 500 entries and up to 700 points of total worth are kept in the trader's save.
The merchant's chest stands in the hall (pieces `chest` and `chestopen` in `tower.js`, `Trunk` in `world.js`). Tapping it, or its merchant, walks you there, and only then the deal in `chest.js` opens. Chests cost 1,000 and double every time. `TIERS` is the odds table that players also see; the worst result rises from 25% to 50% of the price.
`pets.js` has one pet for each of the 83 in OSRS, each with its own name and look, and one of five rarities. A rarity's odds are for a first chest and get up to 13.3 times better as chests get pricier. A sale that makes 10,000 or more also has a 1 in 8,000 chance of any pet. A theme's `pets` can change the rarities, their names and odds, which pet has which, and how big each pet is and how it moves.

## The dicers
Five dicers stand at the back of the hall (`DEN` and `Den` in `world.js`). Tapping one walks you over and opens the bet sheet in `dice.js`. Two only do hot and cold, three also do flower poker. They plant the flowers that mithril seeds grow, with the same odds. Winning pays double. In hot and cold the dicer wins on mixed (red, yellow and blue) and on black, and the player wins on white, so calling hot wins 45% and cold 40% of the time. Flower poker is fifty-fifty, and there black and white are planted again. On top of that, once per bet, the dicer may scam. The chance is `top * sqrt(bet / 100m)`, at its top from 100 million up: Legit Larry 30%, RulerOfSharps 25%, Hot Hands Hank 20%, Mission2Mars 15%, Granny Petals 10%. A scammer logs out and is gone from that trader's hall for 3 to 6 days, except RulerOfSharps, who never comes back. A bet is decided and saved the moment it is made, so reloading the page doesn't change it. A theme can change how the dicers look, what they are called, what they wear and what they say, but not their games or their odds.
What they say is in `SAY`, `BANTER` (Mission2Mars and RulerOfSharps), `VOUCH` and `DENY`. Every other ten-second slot of the crowd's script belongs to them, picked by the clock, so everyone hears the same. None of it uses the AI.

## Mithril seeds
`tickets_5c` follows the OSRS mithril seeds, and nine other items follow the nine flowers (`Flowers` at the top of `dice.js`, with the odds the OSRS Wiki measured). They trade like anything else. `seeds.js` plants them: a seed goes down on the square you stand on, you step one square west, it blooms after 3 seconds, and it wilts 2 minutes after that unless you pick it. The color is decided and saved when the seed goes down, but other players are only told once it has bloomed. Up to 20 can grow at once per trader. They travel in the same live message as a player's position (`f` in `wave()` in `game.js`), so others only see them if the player shares.

## Offers while you're away
Offers keep working when the game is closed. On return, the price history for the missed time is fetched and every offer is played through it, up to 60 days back. If prices can't be reached, offers wait and nothing is lost.

## Outside and weather
A theme's `air` holds `back` (none, sky, sea, space, clouds), `rock` (sway like a ship), the sky and water colours, how `often` weather passes through, and `wx` for each kind. The Pirate Ship theme in `themes/pirate-ship.js` uses all of it, and is a good example to copy.

## The crowd's script
`gossip.js` plays one script for everybody. The clock is cut into six-minute acts and ten-second slots, so all players on the same theme see the same people say the same things at the same moment. Nobody talks, and nothing is asked of the AI, until someone is in the hall with a trader.
- **AI lines.** `relay/worker.js` is a small Cloudflare Worker, `bellhollow-chatter`. It holds no key: it reaches Gemini through the owner's existing relay by a private link, and answers only the game's own web page. It is published from the `bellhollow-chatter` folder of the sics-inventory project, so copy changes there too. In the second half of an act the first player to ask has the next act's batch written, and everyone after gets that same one. That is at most one Gemini request per theme every six minutes, and at most 100 a day for all players and themes together. A theme only gets its own batches if its title, cast, or crowd notes differ.
- **Homemade lines** fill the slots between, and all of them when there is no batch. They are mixed from the time, so they match for everyone too.
- **Answers to what a player types** are for that player alone. They come from a free public service (`SOURCES`), never from the relay.

## Real models and pictures in themes
Themes can bring `.glb` models and PNG, WebP or JPEG pictures. The full format, with every limit, joint and position, is in `THEME-FORMAT.md`, and `samples/model-sample.theme` is a small working example. `samples/holds-sample.theme` uses every newer feature once.
- `glb.js` reads and checks models, `real.js` loads them when something needs them (with `worker.js` doing the reading in the background), lets go of the ones that haven't been seen for a while, and places them on people, goods and hall pieces. `pack.js` and `zip.js` take themes in and pack them up.
- `node tools/check-theme.js my.theme` checks a theme the way the game does, and lists the items that still have no model. `--render` draws them all.
- `holds.js` poses people with fifteen kinds of weapon and shield, relaxed, walking and raised, with an easy change from one to the next.
- `engine.js` draws them with metal, roughness, bumps and glow, under the same light as everything else. Built-in shapes look exactly as they did.
- Only use art you made or have the right to use. Nothing from other games ships with Bellhollow.

## Where things are saved
Themes are kept in the browser's database (IndexedDB, database `bellhollow`) by `shelf.js`: one record per theme, and one per model or picture, shared between themes and cleared out when no theme uses it. Traders and small settings stay in localStorage.
