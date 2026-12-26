# Bellhollow .theme format, version 3

Version 2 themes (plain JSON with `{p, d}` pixel grids and shape-built `models`) keep working exactly as before.
Version 3 adds real 3D models (`.glb`) and high-resolution pictures. Everything here is optional. Whatever a theme leaves out, or whatever fails a check, falls back to the built-in look.

A working example is in `samples/model-sample.theme`. The code that made its models is `tools/make-sample-models.py`.
Every way of holding a weapon is in `samples/holds-sample.theme`, made by `tools/make-sample-holds.py`.


## 1. The file

A `.theme` is one of these. The game tells them apart by itself.

| Kind | What it is | Limit |
|---|---|---|
| Zip (best for models) | A normal zip renamed to `.theme`, with `theme.json` at the top and its files beside it. Stored or deflate. No password | 60 MB, 160 MB unpacked, 20,000 files |
| Plain JSON | The same `theme.json` text. Files go inside as `data:` URLs (base64) | 40 MB |

`theme.json`:

```json
{
  "app": "Bellhollow",
  "type": "theme",
  "version": 3,
  "theme": {
    "name": "My Theme",
    "meshes": { "<key>": { "glb": "models/sword.glb" } },
    "tex":    { "<key>": { "img": "pictures/steel.webp" } },
    "pix":    { "<itemId>": { "img": "pictures/icon.png" } }
  }
}
```

A file reference (`glb`, `img`, `nrm`) is a path inside the zip, or a `data:` URL. The same file can be used by many keys and is stored once.
All version 2 fields are unchanged: `css, hall, pix, names, desc, words, swaps, kinds, models, tex, cast, vibe, places, examples, body, bodyf, room, air, menus`.

## 2. `theme.meshes`: 3D models

### Keys

| Key | What it replaces | Triangle limit | Made in |
|---|---|---|---|
| `body` | Every man, and the player if male | 15,000 | body space |
| `bodyf` | Every woman, and the player if female | 15,000 | body space |
| `<itemId>` | One item, worn, held, on the stalls and in its icon | 8,000 | slot space |
| `f:<family>` | Every item of a family (section 6) | 8,000 | slot space |
| `r:<pieceId>` | One hall piece (section 7) | 40,000 | piece space |
| `r:*<set>` | A whole set of hall pieces, like `r:*crates` | 40,000 each | piece space |
| `r:n1` ... `r:n999` | Your own new piece, listed in `room.add` | 40,000 | piece space |

An `<itemId>` beats its `f:<family>`. A single piece beats its set.
Up to 400 models in a theme. All hall models together: 250,000 triangles.

### Entry

```json
{
  "glb": "models/sword.glb",
  "pos": [0, 0, 0],
  "rot": [0, 0, 0],
  "scale": 1,
  "base": false,
  "space": "slot",
  "fit": false,
  "metal": 1, "rough": 0.3, "glow": 1, "halo": 0,
  "hold": "two_hand",
  "grip2": [0, -0.5, 0],
  "rig": { "neck": [0,1.15,0], "shoulder": [0.3,1.06,0], "hip": [0.145,0.62,0], "hand": [0.365,0.63,0.03], "cape": [0,1.12,-0.12] }
}
```

| Field | Meaning | Range, and what happens without it |
|---|---|---|
| `glb` | The model. The only field you must have | |
| `pos` | Move, after turning and sizing | -4 to 4 (hall pieces -14 to 14), 0 |
| `rot` | Degrees `[x, y, z]`. Z turns first, then X, then Y | -180 to 180, 0 |
| `scale` | One number, or `[x, y, z]` | 0.001 to 100, 1 |
| `base` | `true` keeps the built-in shape as well | `false`: the model replaces it |
| `space` | Items only. `"body"` means it was made around a whole body (armor with sleeves, robes, leggings) | `"slot"` |
| `fit` | `true` sizes and centers it for you, and `scale` then works on top | `false`: your exact units |
| `metal`, `rough` | Override every material in the model | 0 to 1, as in the file |
| `glow` | Multiplies emissive light. If the model has none, its base color glows by this much | 0 to 8, 1 |
| `halo` | A soft light in the air around it (magic orbs, lava) | 0 to 3, 0 |
| `hold` | Weapons and shields only. How it is held, one of the eight names in "How things are held" below | `one_hand` |
| `grip2` | With `two_hand`, `polearm` and `bow` only. Where the second hand closes, in slot space, after `pos`, `rot` and `scale` | -4 to 4, worked out from the hold |
| `rig` | `body` and `bodyf` only. Says where limbs turn, if the automatic guess is wrong | found from the model |

A model that ends up absurdly small or large is fitted automatically, so a character made in centimeters still works.

### How things are held

`hold` goes on an item entry (`<itemId>` or `f:<family>`) whose slot is `held` (weapons) or `off` (shields). It poses both arms, elbows included, standing, walking and in the studio's item preview. "Right" is the +X side and "left" is the -X side, as in section 4.

```json
"meshes": {
  "f:sunshade": { "glb": "models/greatsword.glb", "hold": "two_hand", "grip2": [0, -0.6, 0] },
  "f:festival": { "glb": "models/spear.glb",      "hold": "polearm",  "grip2": [0, 0.9, 0] },
  "f:bells":    { "glb": "models/bow.glb",        "hold": "bow",      "grip2": [0, 0, -1] },
  "f:drums":    { "glb": "models/kite.glb",       "hold": "shield" }
}
```

| `hold` | Pose | How to model it (slot space, main grip at 0,0,0) | `grip2` when left out |
|---|---|---|---|
| `one_hand` | Right hand, arm forward, weapon upright. The same as before `hold` existed | Blade up +Y | not used |
| `two_hand` | Both hands on the hilt in front of the chest, blade diagonal across the body, up to the right | Blade up +Y, second grip below | `0, -0.5, 0`, moved up if the hilt is shorter |
| `polearm` | Both hands on the shaft, right hand back by the hip, point up and forward | Shaft along Y, point at +Y, second grip above | `0, 1, 0`, moved down if the shaft is shorter |
| `bow` | Left hand holds the bow upright, right arm drawn back to `grip2` | Limbs along Y, arrow flies to +Z, string at -Z. For a drawn look, model the string pulled back to `grip2` | `0, 0, -1` |
| `staff` | Right hand, staff upright beside the body | Along Y. The floor is about 2.6 below the grip | not used |
| `shield` | On the left forearm, facing out | Face toward +Z, up +Y, middle at 0,0,0 | not used |
| `dual` | One in each hand | One weapon, blade up +Y. The left one is a mirrored copy | not used |
| `whip` | Right hand, lowered, lash hanging | Handle at 0,0,0. The lash may go up or down: if it goes up it is turned over so that it hangs. About 2 units reach the floor | not used |

- **The weapon is drawn so that 0,0,0 sits in the middle of the main hand**, and the second hand closes exactly on `grip2`. Arms are bent to reach it with two-bone IK, for any character size. In every hold except `one_hand` the game does the tilting, so keep the model upright.
- Arms are short: about 1.3 units from shoulder to hand. If `grip2` is close enough, the whole weapon is moved a little so both hands reach. If it is too far, the second hand slides toward the main one until it can close. 0.4 to 1 apart looks best.
- `two_hand`, `polearm`, `bow` and `dual` need both hands, and `shield` on a weapon needs the left arm. If something is also worn in the shield slot, they are held as `one_hand`.
- On a shield slot item, only `shield` and `one_hand` do anything. `one_hand` there means hanging from the arm, as before. `shield` on a weapon carries it on the left forearm.
- When the held item changes, the arms ease into the new hold in a little over a quarter of a second. Waving, eating, working, dancing and jumping still take over the arms they need, and ease back.
- A name that is not in the table, or `grip2` that is not three numbers, is ignored and the default is used. Items with `"space": "body"` ignore both.
- The simple pixel hall, used by devices without 3D, does not show holds.

## 3. Coordinates

- Right-handed, **+Y up, +Z front**, the glTF standard. Characters face +Z. The player's camera is on the +Z side.
- 1 unit is a little over half a character. A character is **1.9 units tall**, feet at y = 0, centered on x = 0, z = 0.
- The hall: floor y = 0, ceiling 9.85, x from -12.4 to 12.4, back wall z = -6.1, front wall z = 9.9. People are drawn about 1.32 times larger than body space.

**Body space** is that 1.9-unit character. **Slot space** is what item models use: the origin sits on the slot, and things that fill about -1 to 1 come out the right size. **Piece space** has its origin at the piece's own spot in section 7, in hall units.

## 4. Joints

| Joint | Name to use | Also understood | Turns at (body space) |
|---|---|---|---|
| 0 | `torso` | Hips, Pelvis, Spine, Chest, Clavicle, Shoulder | root |
| 1 | `head` | Neck, Head, Jaw | 0, 1.15, 0 |
| 2 | `arm_left` (**-X side**, shield arm) | UpperArm | -0.30, 1.06, 0 |
| 3 | `arm_right` (**+X side**, weapon arm) | UpperArm | 0.30, 1.06, 0 |
| 4 | `leg_left` (**-X side**) | Thigh, UpLeg, Calf, Shin, Foot, Toe | -0.145, 0.62, 0 |
| 5 | `leg_right` (**+X side**) | same | 0.145, 0.62, 0 |
| 6 | `cape` | Cloak | 0, 1.12, -0.12 |
| 7 | the weapon hand, for held items only | | 0.365, 0.63, 0.03 |
| 8 | `forearm_left` (**-X side**), optional | ForeArm, LowerArm, Elbow, Hand, fingers | the elbow, about -0.336, 0.855, 0.013 |
| 9 | `forearm_right` (**+X side**), optional | same | the elbow, about 0.336, 0.855, 0.013 |
| 10 | the shield, for `off` items only | | on the left arm |

**Left and right are decided by position, not by name.** Anything on the +X side goes to joints 3 and 5, whatever it is called, because tools disagree about whose left it is.

Two ways to make a character (or an item with `"space": "body"`):

1. **Rigged:** a normal skin with up to 4 weights per point. Names from Mixamo, Blender and VRM work. Extra joints follow their parent. Elbows bend in the holds that need it. Knees stay straight.
2. **In pieces:** separate nodes named `torso`, `head`, `arm_left`, `arm_right`, `leg_left`, `leg_right`, `cape`. No skin needed. Forearms can be their own nodes too (`forearm_left`, `forearm_right`).

**Elbows.** With a forearm joint or node, the arm bends there. Without one, the arm is parted halfway between shoulder and hand by itself, so older models work as they are. For a clean bend give the arm a few rings of points around the elbow: a sleeve with points only at its two ends has nothing to bend.

- The resting pose is standing with arms down. Models standing in a T or A pose have their arms brought down automatically.
- Turning points come from the joints, or from the shapes themselves. Characters can be short, tall or wide. Worn gear is stretched to match.
- Animations and morph targets in the file are ignored. The game does its own walking, dancing and sitting.

## 5. Materials and pictures inside a .glb

Read from the file: base color (factor and picture), metallic and roughness (factor and picture), normal map, emissive (factor and picture), occlusion when it shares the metallic-roughness picture, vertex colors, `alphaMode` MASK (BLEND is treated as a cutout at 0.4), and these extensions: `KHR_texture_transform` (on the base picture, applied to all), `KHR_materials_emissive_strength` (up to 8), `KHR_materials_unlit`, `KHR_mesh_quantization`, `EXT_texture_webp`.

- glTF treats a missing `metallicFactor` as **fully metal**. Set it to `0` for cloth, skin, wood and stone.
- Limits per model: 10 MB, 8 materials, 12 pictures, each up to 4096 px. Pictures are kept at 1024 px for characters and hall pieces, and 512 px for items.
- Not supported: Draco, Meshopt, KTX2/Basis, sparse accessors, separate `.bin` or picture files. Triangles only.

**Colors that follow the game.** Start a material's name with one of these words and it is tinted. Paint those parts white or light gray.

| Material name starts with | Used on | Tinted by |
|---|---|---|
| `skin`, `hair`, `shirt`, `legs` (or `trousers`) | `body`, `bodyf` | each character's own colors |
| `main`, `second` | items and hall pieces | the item's or piece's own two colors |

So one `f:<family>` model with a `main` material gives every item of that family its own color.

## 6. `theme.tex` and `theme.pix`: pictures

Each entry is either of these:

```json
{ "p": ["#aabbcc"], "d": "0..." }
{ "img": "pictures/steel.webp", "nrm": "pictures/steel_n.png", "metal": 1, "rough": 0.35, "glow": 0, "bump": 1 }
```

- **Pixel grid (`p`, `d`)**: as in version 2. `d` has 576, 1024 or 2304 characters (24, 32 or 48 squares a side), `p` up to 62 colors, `.` is clear. Always crisp.
- **Picture (`img`)**: PNG, WebP or JPEG, shown smooth with mipmaps. Square and seamless is best. See-through parts show the surface's own color.
- `nrm` is a normal map (OpenGL style, green is up). `metal`, `rough` and `glow` switch the surface to the new lighting. Leave all four out to keep the built-in material look. Ranges: `metal` 0 to 1, `rough` 0 to 1, `glow` 0 to 4, `bump` 0 to 2.
- `tex`: up to 250 pictures, 6 MB and 4096 px each. Kept at 512 px for up to 40 pictures in a theme, 256 px for up to 120, and 128 px beyond that. Normal maps count.
- `pix`: item and menu icons, up to 1 MB and 1024 px each. 128 to 256 px with a clear background is plenty. `img` only.
- `tex` paints built-in shapes. Models from a `.glb` bring their own pictures.

`tex` keys, unchanged: `x:<itemId>`, `f:<family>`, `b:<part>` and `bf:<part>` (men and women; parts are `face, skin, hair, shirt, trousers, shoes, parts`), `r:<pieceId>:<surface>` and `r:*<set>:<surface>` (surface 0 to 7).

### Where each slot sits

Slot space 0,0,0 lands here in body space, and 1 unit becomes the size shown.

| Slot | Joint | Spot | Size | Notes |
|---|---|---|---|---|
| `head` | 1 | 0, 1.89, 0 | 0.42 |  |
| `face` | 1 | 0, 1.47, 0.24 | 0.32 |  |
| `body` | 0 | 0, 0.88, 0 | 0.42 |  |
| `legs` | 4, 5 | 0.14, 0.45, 0 (mirrored to -X) | 0.24 | one leg. Made for the +X leg, mirrored for the other |
| `feet` | 4, 5 | 0.14, 0.17, 0.04 (mirrored to -X) | 0.22 | one boot, mirrored for the other |
| `hands` | 8, 9 | 0.36, 0.65, 0.03 (mirrored to -X) | 0.14 | one glove, mirrored for the other |
| `back` | 6 | 0, 0.78, -0.26 | 0.45 | cape joint |
| `neck` | 0 | 0, 1.12, 0.04 | 0.27 |  |
| `pin` | 0 | 0.15, 1, 0.23 | 0.09 | brooch |
| `waist` | 0 | 0, 0.65, 0.24 | 0.17 | buckle |
| `belt` | 0 | 0.2, 0.56, 0.2 | 0.1 | pouch at the hip |
| `ring` | 9 | 0.38, 0.62, 0.09 | 0.08 |  |
| `held` | 7 | 0.365, 0.65, 0.09 | 0.32 | the hand, joint 7. Stays upright, with +Y up and +Z the way the character faces, unless `hold` says otherwise. Put the grip at 0,0,0 |
| `off` | 10 | -0.38, 0.65, 0.12 | 0.28 | shield arm. With `"hold": "shield"`, on the forearm |

### Families you can wear or hold

The slot comes from the linked OSRS item and never changes with a theme.

| Family | Thing | Worn on | Slot | Items |
|---|---|---|---|---|
| `festival` | festival lantern | weapon | `held` | 83 |
| `bells` | handbell | weapon | `held` | 82 |
| `buckles` | buckle | ammo | `waist` | 59 |
| `townboots` | town boots | feet | `feet` | 54 |
| `evening` | evening gloves | hands | `hands` | 84 |
| `plaid` | breeches | legs | `legs` | 77 |
| `scarves` | scarf | neck | `neck` | 45 |
| `vests` | waistcoat | body | `body` | 74 |
| `cloaks` | cloak | cape | `back` | 49 |
| `domino` | masquerade mask | head | `face` | 85 |
| `moonhats` | hat | head | `head` | 86 |
| `sunshade` | parasol | weapon | `held` | 83 |
| `brooches` | brooch | neck | `pin` | 45 |
| `fiddles` | fiddle | weapon | `held` | 84 |
| `whistles` | whistle | ammo | `belt` | 59 |
| `kites` | kite | weapon | `held` | 84 |
| `caps` | flat cap | head | `head` | 84 |
| `coats` | coat | body | `body` | 74 |
| `jumpers` | jumper | body | `body` | 74 |
| `robes` | robe | body | `body` | 73 |
| `slacks` | trousers | legs | `legs` | 76 |
| `skirts` | skirt | legs | `legs` | 76 |
| `pantaloon` | pantaloons | legs | `legs` | 75 |
| `slippers` | slippers | feet | `feet` | 52 |
| `crowns` | circlet | head | `head` | 84 |
| `packs` | knapsack | cape | `back` | 47 |
| `signets` | ring | ring | `ring` | 43 |
| `canes` | cane | weapon | `held` | 82 |
| `ladles` | ladle | weapon | `held` | 82 |
| `baskets` | basket | shield | `off` | 58 |
| `marble` | marbles | ammo | `belt` | 59 |
| `drums` | drum | shield | `off` | 57 |

### Other families

These show in icons and on the stalls. `dip` (candle), `lampoil` (lamp oil), `pies` (pie), `teas` (tea), `cordial` (cordial), `bread` (loaf), `cheeses` (cheese), `jams` (jam), `cogs` (cog), `springs` (clock spring), `magnify` (magnifier), `watches` (pocket watch), `mantels` (mantel clock), `fox` (fox), `buttons` (buttons), `wools` (wool), `panes` (window glass), `pots` (teapot), `spoonset` (spoon set), `stools` (stool), `tassels` (tassel rope), `inks` (ink), `quills` (quill), `maps` (map), `tickets` (ferry ticket), `almanacs` (almanac), `keys` (key), `boxes` (music box), `cocoas` (cocoa), `ciders` (cider), `tonics` (tonic), `rugs` (rug), `plates` (plate), `soaps` (soap), `tops` (spinning top), `dices` (dice), `strongboxes` (strongbox), `combs` (comb), `postcards` (postcard), `barometers` (barometer), `bonbons` (bonbons), `coke` (coke).

An item's family is its ID without the number at the end: `pies3` and `pies_12` are both `pies`. All 4,701 item IDs, with the OSRS item each one follows, are in `links.js`.

## 7. Hall pieces

`At` is the piece's own spot, which is 0,0,0 in piece space. `Half size` is roughly how far it reaches. Moving, turning or sizing a piece in `theme.room` also moves its model. Pieces that swing, spin or can be shoved keep doing it.

| Key | Piece | At (x, y, z) | Half size | Set |
|---|---|---|---|---|
| `r:face` | Clock face | 0, 5, -5.54 | 2.4 |  |
| `r:rim` | Clock rim | 0, 5, -5.5 | 2.6 |  |
| `r:nums` | Hour marks | 0, 5, -5.5 | 2 |  |
| `r:hour` | Hour hand | 0, 5, -5.42 | 1.25 | `r:*hands` |
| `r:min` | Minute hand | 0, 5, -5.36 | 1.95 | `r:*hands` |
| `r:hub` | Center cap | 0, 5, -5.3 | 0.25 |  |
| `r:gear1` | Gear 1 | -5.7, 5.8, -5.35 | 1.75 | `r:*gears` |
| `r:gear2` | Gear 2 | -3.75, 3.75, -5.3 | 0.85 | `r:*gears` |
| `r:gear3` | Gear 3 | 5.8, 5.5, -5.35 | 1.9 | `r:*gears` |
| `r:gear4` | Gear 4 | 3.75, 3.5, -5.3 | 0.8 | `r:*gears` |
| `r:gear5` | Gear 5 | -8.6, 3.4, -5.35 | 1.3 | `r:*gears` |
| `r:gear6` | Gear 6 | 8.9, 3.2, -5.35 | 1.25 | `r:*gears` |
| `r:bell` | The bell | 0, 8.35, -3.9 | 0.8 |  |
| `r:anvil` | Anvil | -4.15, 0, -1.35 | 0.6 |  |
| `r:bench` | Workbench | 4.15, 0, -1.35 | 0.6 |  |
| `r:lan1` | Lantern 1 | -6.1, 5.5, 1 | 0.45 | `r:*lanterns` |
| `r:lan2` | Lantern 2 | -4, 6.1, 0.2 | 0.45 | `r:*lanterns` |
| `r:lan3` | Lantern 3 | -2, 6.7, -0.8 | 0.45 | `r:*lanterns` |
| `r:lan4` | Lantern 4 | 2, 6.7, -0.8 | 0.45 | `r:*lanterns` |
| `r:lan5` | Lantern 5 | 4, 6.1, 0.2 | 0.45 | `r:*lanterns` |
| `r:lan6` | Lantern 6 | 6.1, 5.5, 1 | 0.45 | `r:*lanterns` |
| `r:stall1` | Left stall | -5.75, 0, -3.35 | 1.8 | `r:*stalls` |
| `r:stock1` | Goods on the left stall | -5.75, 1.2, -3.35 | 1 | `r:*stock` |
| `r:stall2` | Right stall | 5.75, 0, -3.35 | 1.8 | `r:*stalls` |
| `r:stock2` | Goods on the right stall | 5.75, 1.2, -3.35 | 1 | `r:*stock` |
| `r:floor` | Floor | 0, 0, 0 | 3 |  |
| `r:wall` | Back wall | 0, 4.7, -6.1 | 3 |  |
| `r:sides` | Side walls | 0, 4.6, -0.5 | 3 |  |
| `r:skirt` | Wall trim | 0, 0.22, -5.75 | 3 |  |
| `r:pillar1` | Pillar 1 | -10, 0, -5.5 | 1 | `r:*pillars` |
| `r:pillar2` | Pillar 2 | -3.35, 0, -5.5 | 1 | `r:*pillars` |
| `r:pillar3` | Pillar 3 | 3.35, 0, -5.5 | 1 | `r:*pillars` |
| `r:pillar4` | Pillar 4 | 10, 0, -5.5 | 1 | `r:*pillars` |
| `r:beams` | Roof beams | 0, 9, -3 | 2 |  |
| `r:win1` | Left window | -10.21, 6.6, -5.8 | 1 | `r:*windows` |
| `r:win2` | Right window | 10.21, 6.6, -5.8 | 1 | `r:*windows` |
| `r:front` | Front wall | 0, 4.7, 9.9 | 3 |  |
| `r:door` | Big doors | 0, 0, 9.75 | 2.4 |  |
| `r:round1` | Left round window | -6.6, 5.6, 9.62 | 1.1 | `r:*rounds` |
| `r:torch1` | Left wall lamp | -3.75, 3.4, 9.55 | 0.5 | `r:*torches` |
| `r:banner1` | Left banner | -9.9, 5.4, 9.5 | 1.4 | `r:*banners` |
| `r:round2` | Right round window | 6.6, 5.6, 9.62 | 1.1 | `r:*rounds` |
| `r:torch2` | Right wall lamp | 3.75, 3.4, 9.55 | 0.5 | `r:*torches` |
| `r:banner2` | Right banner | 9.9, 5.4, 9.5 | 1.4 | `r:*banners` |
| `r:board` | Notice board | 6.4, 2.35, 9.55 | 1 |  |
| `r:roof` | Ceiling | 0, 9.85, 1.9 | 3 |  |
| `r:rug` | Rug | 0, 0, 1.35 | 2 |  |
| `r:crate1` | Crate 1 | -6.7, 0, 3.7 | 0.6 | `r:*crates` |
| `r:crate2` | Crate 2 | -7.5, 0, 2.4 | 0.6 | `r:*crates` |
| `r:crate3` | Crate 3 | -6.95, 1.15, 3.2 | 0.6 | `r:*crates` |
| `r:crate4` | Crate 4 | 9.4, 0, -3.8 | 0.6 | `r:*crates` |
| `r:barrel1` | Barrel 1 | 6.9, 0, 3.6 | 0.6 | `r:*barrels` |
| `r:barrel2` | Barrel 2 | 7.7, 0, 2.7 | 0.6 | `r:*barrels` |
| `r:barrel3` | Barrel 3 | 6.2, 0, 4.6 | 0.6 | `r:*barrels` |
| `r:barrel4` | Barrel 4 | -9.4, 0, -3.6 | 0.6 | `r:*barrels` |
| `r:basket` | Basket on the crates | -6.95, 2.2, 3.2 | 0.4 |  |
| `r:taper` | Candle on the barrel | 6.9, 1.2, 3.6 | 0.4 |  |

New props: add `{"id": "n1", "n": "Statue"}` to `theme.room.add`, place it with `theme.room.n1 = {"x": 2, "y": 0, "z": 1}`, and give it a model with `theme.meshes["r:n1"]`. Up to 24.

## 8. What happens on import

Good files go in. Each bad one is left out with its reason, and the rest of the theme still imports, for example: *"Imported Lava Keep, with 4,682 item pictures, 12 high-res textures and 8 models. 1 was left out: model body (it has 48,000 triangles, and the limit is 15,000)."*

Exporting a theme that has files in it gives a zip. A theme without any is saved as version 2 text.
