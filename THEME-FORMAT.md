# Bellhollow .theme format, version 4

Version 2 themes (plain JSON with `{p, d}` pixel grids and shape-built `models`) and version 3 themes (`.glb` models and high-resolution pictures) keep working.
Version 4 lets one theme give every item its own model. Everything here is optional. Whatever a theme leaves out, or whatever fails a check, falls back to the built-in look.

- `samples/model-sample.theme` is a small version 3 example. Its models are made by `tools/make-sample-models.py`.
- `samples/holds-sample.theme` uses every version 4 field and every hold once. It is made by `tools/make-sample-holds.py`.
- `node tools/check-theme.js my.theme` checks a theme before you import it (section 9).

**New in version 4**

| What | Where |
|---|---|
| 6,000 models, 400 MB zips, models read only when something needs them | sections 1 and 8 |
| `tint`, `trim`: many items from one model | section 2, "Colors for one item" |
| `glbf`, `posf`, `rotf`, `scalef`: a women's version | section 2, "Entry" |
| `lod`, `lodf`: a rougher model for far away | section 2, "Entry" |
| `hides`: body parts that are not drawn under worn gear | section 2, "Hiding the body" |
| Seven new holds, `holdAngle`, relaxed arms, `rest`, `legacyHold` | section 2, "How things are held" |
| `mount`: ammo on the belt, hip or back. Rings and amulets that show | section 6, "Small things" |
| Knees that bend, capes that sway | section 4 |
| A full import report and a checker | sections 8 and 9 |

**What changes for a version 3 theme.** Its models, sizes, colors and pictures are drawn exactly as before, and nothing is hidden by itself. Two things about movement are new for every theme: arms are relaxed while standing and walking, and knees bend. `"legacyHold": true` in the theme brings the old arms back.


## 1. The file

A `.theme` is one of these. The game tells them apart by itself.

| Kind | What it is | Limit |
|---|---|---|
| Zip (best for models) | A normal zip renamed to `.theme`, with `theme.json` at the top and its files beside it. Stored or deflate. No password | 400 MB, 1.2 GB unpacked, 50,000 files, `theme.json` itself 40 MB |
| Plain JSON | The same `theme.json` text. Files go inside as `data:` URLs (base64) | 40 MB. Anything bigger must be a zip |

`theme.json`:

```json
{
  "app": "Bellhollow",
  "type": "theme",
  "version": 4,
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

Two switches for the whole theme, both optional:

| Field | Meaning |
|---|---|
| `"legacyHold": true` | Weapons are held out in front all the time, as in version 3. `rest` then does nothing |
| `"autoHide": false` | Turns off the automatic part of `hides`. It is on when `version` is 4 or more, and off for older themes |

## 2. `theme.meshes`: 3D models

### Keys

| Key | What it replaces | Triangle limit | Made in |
|---|---|---|---|
| `body` | Every man, and the player if male | 15,000 | body space |
| `bodyf` | Every woman, and the player if female | 15,000 | body space |
| `<itemId>` | One item, worn, held, on the stalls and in its icon | 8,000 | slot space |
| `pet_0` ... `pet_82` | One pet (section 6) | 8,000 | slot space |
| `f:<family>` | Every item of a family (section 6) | 8,000 | slot space |
| `r:<pieceId>` | One hall piece (section 7) | 40,000 | piece space |
| `r:*<set>` | A whole set of hall pieces, like `r:*crates` | 40,000 each | piece space |
| `r:n1` ... `r:n999` | Your own new piece, listed in `room.add` | 40,000 | piece space |

An `<itemId>` beats its `f:<family>`. A single piece beats its set.
Up to 6,000 entries in `meshes`, enough for all 4,701 item IDs plus families and hall pieces. All hall models together: 250,000 triangles. Item models have no total limit: people in view share a budget instead (section 8).
Two entries that use the same file share one copy, on the device and on the graphics chip.

### Entry

```json
{
  "glb": "models/sword.glb",
  "pos": [0, 0, 0], "rot": [0, 0, 0], "scale": 1,
  "glbf": "models/sword_women.glb",
  "posf": [0, 0, 0], "rotf": [0, 0, 0], "scalef": 1,
  "lod": "models/sword_low.glb", "lodf": "models/sword_women_low.glb",
  "tint": { "blade": "#8fb3c9" }, "trim": "#e0b23c",
  "base": false, "space": "slot", "fit": false,
  "metal": 1, "rough": 0.3, "glow": 1, "halo": 0,
  "hides": ["hair"],
  "hold": "two_hand", "grip2": [0, -0.5, 0], "holdAngle": [0, 0, 0], "rest": "back",
  "mount": "quiver",
  "rig": { "neck": [0,1.15,0], "shoulder": [0.3,1.06,0], "hip": [0.145,0.62,0], "hand": [0.365,0.63,0.03], "cape": [0,1.12,-0.12] }
}
```

| Field | Meaning | Range, and what happens without it |
|---|---|---|
| `glb` | The model. The only field you must have | |
| `pos` | Move, after turning and sizing | -4 to 4 (hall pieces -14 to 14), 0 |
| `rot` | Degrees `[x, y, z]`. Z turns first, then X, then Y | -180 to 180, 0 |
| `scale` | One number, or `[x, y, z]` | 0.001 to 100, 1 |
| `glbf` | Items only. The model women use. Can be there with or without the three below | women use `glb` |
| `posf`, `rotf`, `scalef` | Items only. The same as `pos`, `rot` and `scale`, for women. They also work without `glbf` | women use `pos`, `rot`, `scale` |
| `lod`, `lodf` | Items and characters. A low-detail model for people far away. It is placed the same way as the full one | the game makes lighter copies by itself, see section 8 |
| `tint`, `trim` | Colors for this entry only, see "Colors for one item" | the model's own colors |
| `base` | `true` keeps the built-in shape as well | `false`: the model replaces it |
| `space` | Items only. `"body"` means it was made around a whole body (armor with sleeves, robes, leggings) | `"slot"` |
| `fit` | `true` sizes and centers it for you, and `scale` then works on top | `false`: your exact units |
| `metal`, `rough` | Override every material in the model | 0 to 1, as in the file |
| `glow` | Multiplies emissive light. If the model has none, its base color glows by this much | 0 to 8, 1 |
| `halo` | A soft light in the air around it (magic orbs, lava) | 0 to 3, 0 |
| `hides` | Items only. Body parts that are not drawn while this is worn, see "Hiding the body" | worked out from the slot |
| `hold` | Weapons and shields only. How it is held, one of the fifteen names below | `one_hand` |
| `grip2` | With `two_hand`, `polearm`, `bow`, `heavy`, `upright` and `crossbow` only. Where the second hand closes, in slot space, after `pos`, `rot` and `scale` | -4 to 4, worked out from the hold |
| `holdAngle` | Weapons and shields only. Degrees `[x, y, z]` added on top of the hold's own tilt, turning around the grip | -180 to 180, 0 |
| `rest` | Weapons only. Where it goes while the arms are relaxed: `side`, `shoulder`, `back`, `belt` | `side`, and `shoulder` for `heavy` |
| `mount` | Ammo slot only. `belt`, `hip`, `back`, `quiver` | the family's own spot |
| `rig` | `body` and `bodyf` only. Says where limbs turn, if the automatic guess is wrong | found from the model |

A model that ends up absurdly small or large is fitted automatically, so a character made in centimeters still works.

### Colors for one item

Metal tiers and trimmed versions can share one file. Each entry gives its own colors:

```json
"rune_top": { "glb": "models/platebody.glb", "space": "body", "tint": { "plate": "#3f7f8c", "strap": "#5a4632" } },
"gold_top": { "glb": "models/platebody.glb", "space": "body", "tint": "#3a3a40", "trim": "#d9a93a" }
```

(`rune_top` and `gold_top` stand for two item IDs.)

- `"tint": { "<material name>": "#rrggbb" }` recolors those materials. Capitals don't matter. A name that isn't in the model is listed in the import report.
- `"tint": "#rrggbb"` recolors every material whose name starts with `main`. If the model has none, it recolors all of them except names starting with `trim`, `skin`, `hair`, `face`, `eye`, `second` or `fixed`.
- `"trim": "#rrggbb"` recolors the materials whose names start with `trim`.
- The color takes the place of the material's base color, and a picture on that material is multiplied by it. So paint pictures that will be tinted in white and gray. Metal, roughness, bumps and glow stay as they are.
- A tint wins over the automatic `main` and `second` colors of section 5.

### Hiding the body

`"hides"` lists the parts of the character, and of the built-in clothes on them, that are not drawn while the item is worn:

`head`, `hair`, `beard`, `face`, `torso`, `upperarms`, `forearms`, `hands`, `hips`, `thighs`, `shins`, `feet`

When `hides` is missing, a version 4 theme uses these. They only apply to items that have a model:

| Item | Hides |
|---|---|
| Body slot, `"space": "body"` | `torso`, `upperarms`, `hips` |
| Legs slot, `"space": "body"` | `hips`, `thighs`, `shins` |
| Feet | `feet` |
| Hands | `hands` |
| Head slot, when its name or its linked OSRS item is a full helm | `head`, `hair`, `beard` |
| Head slot, when its name or its linked OSRS item is a hood, coif or cowl | `hair` |

- `"hides": []` hides nothing. A list of your own replaces the defaults, it is not added to them.
- Hiding `head` hides `face` too.
- The hem of the built-in shirt belongs to `hips`, so leggings worn without body armor have no hem over them.
- If your body armor stops at the elbow or has bare sleeves, leave `upperarms` out. If it is short, leave `hips` out.
- On an imported `body` or `bodyf`, the parts come from the joints. `hair` and `beard` are found by material or node name (`hair`, `ponytail`, `braid`, and `beard`, `moustache`, `whisker`), and `face` by `face`, `eye`, `mouth`, `lip`, `teeth`, `brow`, `lash` or `nose`.

![hides, tint, mounts and resting places](docs/worn.png)

### How things are held

`hold` goes on an item entry (`<itemId>` or `f:<family>`) whose slot is `held` (weapons) or `off` (shields). It poses both arms, elbows included. "Right" is the +X side and "left" is the -X side, as in section 4.

```json
"meshes": {
  "f:sunshade": { "glb": "models/greatsword.glb", "hold": "two_hand", "grip2": [0, -0.6, 0], "rest": "back" },
  "f:festival": { "glb": "models/spear.glb",      "hold": "polearm",  "grip2": [0, 0.9, 0] },
  "f:bells":    { "glb": "models/bow.glb",        "hold": "bow",      "grip2": [0, 0, -1] },
  "f:drums":    { "glb": "models/kite.glb",       "hold": "shield" }
}
```

![Every hold, relaxed and raised](docs/holds.png)

**Every hold has three states**, and the arms ease from one to the next in a little over a quarter of a second:

- **Relaxed**, standing still. The arms hang with a slight bend. A sword or club points down and a little forward, a dagger sits by the thigh, a staff or polearm stands beside the foot, a shield hangs on the arm.
- **Walking.** The same, swinging with the steps. Big weapons swing less.
- **Raised.** The pose in the table below. The studio shows it when "Raised" is on, the checker draws it, and the player gets it for 12 seconds by tapping their worn weapon and choosing "Raise it", or by tapping their character. It is also there for fights, which the game does not have yet.

| `hold` | Raised pose | How to model it (slot space, main grip at 0,0,0) | `grip2` when left out |
|---|---|---|---|
| `one_hand` | Right hand, arm forward, weapon upright | Blade up +Y | not used |
| `two_hand` | Both hands on the hilt in front of the chest, blade diagonal across the body, up to the right | Blade up +Y, second grip below | `0, -0.5, 0`, moved up if the hilt is shorter |
| `polearm` | Both hands on the shaft, right hand back by the hip, point up and forward | Shaft along Y, point at +Y, second grip above | `0, 1, 0`, moved down if the shaft is shorter |
| `bow` | Left hand holds the bow upright, right arm drawn back to `grip2` | Limbs along Y, arrow flies to +Z, string at -Z. For a drawn look, model the string pulled back to `grip2` | `0, 0, -1` |
| `staff` | Right hand, staff upright beside the body | Along Y. The floor is about 2.6 below the grip | not used |
| `shield` | On the left forearm, facing out | Face toward +Z, up +Y, middle at 0,0,0. For a tall shield, use `pos` and `rot` to move it off the arm | not used |
| `dual` | One in each hand | One weapon, blade up +Y. The left one is a mirrored copy | not used |
| `whip` | Right hand, lowered, lash hanging | Handle at 0,0,0. The lash may go up or down: if it goes up it is turned over so that it hangs. About 2 units reach the floor | not used |
| `dagger` | Right hand low by the hip, blade down and forward out of the bottom of the fist | Blade up +Y. The game turns it over | not used |
| `fist` | One on each hand, arms up in a guard, pointing where the forearms point | Claws or knuckles pointing up +Y, the back of the hand toward +Z. The left one is a mirrored copy | not used |
| `crossbow` | Right arm out, level, aimed forward. With `grip2`, the left hand is under the stock | Aimed at +Z, up +Y, trigger at 0,0,0 | one hand only |
| `thrown` | Right hand up beside the shoulder, ready to throw | Point up +Y, held at 0,0,0 | not used |
| `heavy` | Both hands in front, the head up over the right shoulder | Head at +Y, second grip below | as `two_hand` |
| `upright` | Both hands on a shaft that stands straight up at the side, the head above the character | Shaft along Y, head at +Y, second grip above | as `polearm` |
| `orb` | `off` slot only. Held up in the open left palm | Middle at 0,0,0, up +Y, front +Z | not used |

- **The weapon is drawn so that 0,0,0 sits in the middle of the main hand**, and the second hand closes exactly on `grip2`. Arms are bent to reach it with two-bone IK, for any character size. The game does all the tilting, so keep the model upright and use `holdAngle` if one item needs a small correction.
- Arms are short: about 1.3 units from shoulder to hand. If `grip2` is close enough, the whole weapon is moved a little so both hands reach. If it is too far, the second hand slides toward the main one until it can close. 0.4 to 1 apart looks best.
- While relaxed only one hand holds the weapon, so `grip2` is not used then.
- `two_hand`, `polearm`, `bow`, `dual`, `fist`, `heavy` and `upright` need both hands, and `shield` on a weapon needs the left arm. If something is also worn in the shield slot, they are held as `one_hand`.
- On a shield slot item, only `shield`, `orb` and `one_hand` do anything. `one_hand` there means hanging from the arm, as before. `shield` on a weapon carries it on the left forearm. `orb` on a weapon is held as `one_hand`.
- `rest: "back"` hangs the weapon across the back, outside capes and armor. `rest: "belt"` hangs it at the left hip, and suits short weapons. Either way both hands are empty until the weapon is raised.
- Waving, eating, working, dancing and jumping still take over the arms they need, and ease back.
- A name that is not in the table is left out and listed in the report. `grip2` and `holdAngle` must be exactly three numbers. Items with `"space": "body"` ignore `hold`, `grip2`, `holdAngle`, `rest` and `mount`.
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
| 4 | `leg_left` (**-X side**) | Thigh, UpLeg, UpperLeg | -0.145, 0.62, 0 |
| 5 | `leg_right` (**+X side**) | same | 0.145, 0.62, 0 |
| 6 | `cape` | Cloak | 0, 1.12, -0.12 |
| 7 | the weapon hand, for held items only | | 0.365, 0.63, 0.03 |
| 8 | `forearm_left` (**-X side**), optional | ForeArm, LowerArm, Elbow, Hand, fingers | the elbow, about -0.336, 0.855, 0.013 |
| 9 | `forearm_right` (**+X side**), optional | same | the elbow, about 0.336, 0.855, 0.013 |
| 10 | the shield, for `off` items only | | on the left arm |
| 11 | `shin_left` (**-X side**), optional | Calf, Shin, Knee, LowerLeg, Foot, Ankle, Toe | the knee, about -0.145, 0.38, 0 |
| 12 | `shin_right` (**+X side**), optional | same | the knee, about 0.145, 0.38, 0 |

**Left and right are decided by position, not by name.** Anything on the +X side goes to joints 3, 5, 9 and 12, whatever it is called, because tools disagree about whose left it is.

Two ways to make a character (or an item with `"space": "body"`):

1. **Rigged:** a normal skin with up to 4 weights per point. Names from Mixamo, Blender and VRM work. Extra joints follow their parent. Elbows bend in the holds, and knees bend while walking.
2. **In pieces:** separate nodes named `torso`, `head`, `arm_left`, `arm_right`, `leg_left`, `leg_right`, `cape`. No skin needed. Forearms and lower legs can be their own nodes too (`forearm_left`, `forearm_right`, `shin_left`, `shin_right`).

**Elbows and knees.** With a forearm or lower leg joint or node, the limb bends there. Without one, it is parted halfway by itself, so older models work as they are. Gear with `"space": "body"` bends in the same places as the body under it, so sleeves follow elbows and leggings follow knees. For a clean bend give the limb a few rings of points around the elbow or knee: a sleeve with points only at its two ends has nothing to bend.

**Capes.** Anything in the `back` slot hangs from the cape joint. It swings back while walking, sways to a stop on a soft spring, stays clear of the legs, and sits outside body armor that has a model. It bends as one piece, so it is not a cloth simulation.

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

### Small things

- **Rings** are drawn on the right hand, joint 9, around the fist. **Amulets** (`neck` and `pin`) sit on the chest in front of any body armor that has a model.
- Rings, neck items, brooches, buckles and belt items are never drawn smaller than a few pixels, and are left out only on people far away.
- When a ring, neck or ammo item is chosen, the studio can move the camera close to it.
- **`mount`** moves an ammo item somewhere else. All of them follow joint 0, and 1 unit becomes the size shown:

| `mount` | Spot in body space | Size | Facing |
|---|---|---|---|
| `belt` | 0.13, 0.63, 0.27 | 0.17 | front |
| `hip` | 0.23, 0.6, -0.24 | 0.26 | back and to the side. For a pouch or a small quiver |
| `back` | 0, 0.92, -0.3 | 0.3 | back, upright |
| `quiver` | 0.08, 0.95, -0.3 | 0.34 | back, tilted toward the right shoulder |

Model a quiver standing along Y with the arrows at the top. Over a cape or thick armor it moves out by itself.

### Icons

An item with a `glb` and no `pix` gets its icon drawn from the model the first time it is needed, and the icon is kept on the device until the theme changes. If `pix` has a picture for that item, the picture is used.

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

### Pets

There are 83 pets, one for every pet in OSRS. They are found, never bought or sold, and one can walk beside its owner in the hall. Their keys are `pet_0` to `pet_82`, and they take everything an item ID takes: `meshes`, `pix`, `tex` (as `x:pet_10`), `models`, `names` and `desc`. `f:pet` covers all of them at once.

- Slot space, up to 8,000 triangles, facing +Z. In the hall a pet stands on the floor by the lowest point of its model, about as high as its owner's waist when it is 2 units tall.
- Pets have no joints. The game makes them trot, hop, turn and breathe.
- No `slot`, `hold` or `rest`: nobody wears them.
- Rarity, size and movement go in the theme's own `pets` field, shown below.
- Without a `pix` picture, the icon is drawn from the model.

```json
"meshes": { "pet_10": { "glb": "models/pup.glb" } },
"names": { "pet_10": "Cannon Pup" },
"desc": { "pet_10": "Sleeps in the powder room. Everyone is very careful." }
```

`pets` holds what is not a picture or a model. Every part is optional, and anything left out keeps the game's own value.

```json
"pets": {
  "tiers": [
    { "n": "Ultra rare", "odds": 5000, "c": "#8fd3ff" },
    { "n": "Super ultra rare", "odds": 8000, "c": "#8ff0b0" },
    { "n": "Mythic", "odds": 12000, "c": "#c9a0ff" },
    { "n": "Once in a lifetime", "odds": 25000, "c": "#ffc04d" },
    { "n": "Practically a rumor", "odds": 60000, "c": "#ff8f8f" }
  ],
  "sale": 8000,
  "of": { "pet_10": { "tier": 5, "size": 1.4, "move": "hop" } }
}
```

| Field | Meaning | Allowed |
|---|---|---|
| `tiers` | The five rarities, in order. `n` is the name, `odds` the 1 in N for any pet of that rarity from a first chest, `c` the color | `n` up to 24 characters, `odds` 1 to 10,000,000, `c` as #rrggbb |
| `sale` | 1 in N for any pet after a sale that makes 10,000 or more | 1 to 10,000,000 |
| `of` | Settings for one pet | keys `pet_0` to `pet_82` |
| `of.*.tier` | Which rarity it has | 1 to 5 |
| `of.*.size` | How big it is in the hall | 0.3 to 3 |
| `of.*.move` | How it follows you | `trot`, `hop`, `slide`, `float`, `roll` |

| Key | OSRS pet | Key | OSRS pet | Key | OSRS pet |
|---|---|---|---|---|---|
| `pet_0` | Abyssal orphan | `pet_28` | Pet dagannoth rex | `pet_56` | Beaver |
| `pet_1` | Aggy | `pet_29` | Pet dagannoth supreme | `pet_57` | Giant squirrel |
| `pet_2` | Baby mole | `pet_30` | Pet dark core | `pet_58` | Heron |
| `pet_3` | Baron | `pet_31` | Pet general graardor | `pet_59` | Rift guardian |
| `pet_4` | Beef | `pet_32` | Pet k'ril tsutsaroth | `pet_60` | Rock golem |
| `pet_5` | Bran | `pet_33` | Pet kraken | `pet_61` | Rocky |
| `pet_6` | Butch | `pet_34` | Pet kree'arra | `pet_62` | Soup |
| `pet_7` | Callisto cub | `pet_35` | Pet smoke devil | `pet_63` | Tangleroot |
| `pet_8` | Dom | `pet_36` | Pet snakeling | `pet_64` | Abyssal protector |
| `pet_9` | Gull | `pet_37` | Pet zilyana | `pet_65` | Bloodhound |
| `pet_10` | Hellpuppy | `pet_38` | Phoenix | `pet_66` | Chompy chick |
| `pet_11` | Huberte | `pet_39` | Prince black dragon | `pet_67` | Herbi |
| `pet_12` | Ikkle hydra | `pet_40` | Scorpia's offspring | `pet_68` | Lil' creator |
| `pet_13` | Jal-nib-rek | `pet_41` | Scurry | `pet_69` | Mr mcgroot |
| `pet_14` | Kalphite princess | `pet_42` | Skotos | `pet_70` | Pet penance queen |
| `pet_15` | Lil' zik | `pet_43` | Smol heredit | `pet_71` | Quetzin |
| `pet_16` | Lil'viathan | `pet_44` | Smolcano | `pet_72` | Broav |
| `pet_17` | Little nightmare | `pet_45` | Sraracha | `pet_73` | Pet cat |
| `pet_18` | Maggot marquess | `pet_46` | Tiny tempor | `pet_74` | Pet fish |
| `pet_19` | Moxi | `pet_47` | Tumeken's guardian | `pet_75` | Hellcat |
| `pet_20` | Muphin | `pet_48` | Tzrek-jad | `pet_76` | Pet rock |
| `pet_21` | Nexling | `pet_49` | Venenatis spiderling | `pet_77` | Toy cat |
| `pet_22` | Nid | `pet_50` | Vet'ion jr. | `pet_78` | Humphrey dumphrey |
| `pet_23` | Noon | `pet_51` | Vorki | `pet_79` | Spooky chair |
| `pet_24` | Olmlet | `pet_52` | Wisp | `pet_80` | Mayor of catherby |
| `pet_25` | Orion | `pet_53` | Yami | `pet_81` | Archibald |
| `pet_26` | Pet chaos elemental | `pet_54` | Youngllef | `pet_82` | Pet dog |
| `pet_27` | Pet dagannoth prime | `pet_55` | Baby chinchompa |  |  |

### Mithril seeds and flowers

Mithril seeds and the nine flowers they grow into are ordinary items with ordinary keys, so they take everything an item ID takes: `meshes`, `pix`, `tex` (as `x:bells2`), `models`, `names` and `desc`. `f:bloom` covers all nine flowers at once, and `f:seedcase` the seeds. Players plant the seeds in the hall, and the dicers plant the same flowers. They can become anything (parrots, cannonballs, cards), as long as the nine are easy to tell apart when small.

- Slot space, facing +Z, standing on the floor by the lowest point of the model. Up to 8,000 triangles, but twenty or more can be out at once, so 1,000 or less is better.
- A flower can also be held in the hand, like any other thing in the weapon slot.
- How often each one comes up, and whether it is hot or cold, is the same in every theme.

| Key | Follows the OSRS | In hot and cold | Comes up |
|---|---|---|---|
| `tickets_5c` | Mithril seeds | | |
| `bells2` | Red flowers | Hot | 150 in 1,001 |
| `canes_0b` | Orange flowers | Hot | 150 in 1,001 |
| `ladles_6e` | Yellow flowers | Hot | 150 in 1,001 |
| `bells_1b` | Blue flowers | Cold | 150 in 1,001 |
| `festival_0d` | Purple flowers | Cold | 148 in 1,001 |
| `bells_0d` | Assorted flowers | Cold | 100 in 1,001 |
| `bells_1c` | Mixed flowers | The dicer wins | 150 in 1,001 |
| `festival_1c` | Black flowers | The dicer wins | 2 in 1,001 |
| `canes_1` | White flowers | The player wins | 1 in 1,001 |

### Townsfolk and dicers

`cast` holds the people in the hall, 21 entries in a fixed order. Entry 16 is the chest's merchant. Entries 17 to 21 are the dicers from left to right: Legit Larry, Mission2Mars, RulerOfSharps, Granny Petals, Hot Hands Hank. Leave an entry as `{}` to keep that person as they are.

```json
"cast": [ {}, {}, { "n": "Jig Josie", "p": "the best dancer on the ship", "b": "f",
  "look": { "skin": "#e0ad86", "hair": "#c98a4e", "hs": 7, "shirt": "#e2553d", "legs": "#4a4356" },
  "gear": { "head": "crowns_5", "cape": "cloaks_11", "weapon": "" } } ]
```

| Field | Meaning | Allowed |
|---|---|---|
| `n` | Name | up to 20 characters, no `:` |
| `p` | What they are like. The AI chatter reads this | up to 140 characters |
| `b` | Body | `"m"`, `"f"` |
| `look` | Colors as #rrggbb, and `hs` for the hair: 0 short, 1 long, 2 bun, 3 none, 4 beard, 5 ponytail, 6 bob, 7 braids, 8 flowing | any of them can be left out |
| `gear` | An item ID for each slot: `head cape neck ammo weapon body shield legs hands feet ring`. `""` means nothing there. A slot that is left out stays as it was | only items that fit that slot |
| `acts` | Up to two menu options | see the studio |

Everything the dicers say can be changed in `words`, with the original line as the key. Which games each dicer offers, and how likely each one is to scam, can't be changed by a theme.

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
| `r:chest` | Merchant's chest | -2.9, 0, 2.75 | 0.9 |  |
| `r:chestopen` | Merchant's chest, open | -2.9, 0, 2.75 | 0.9 |  |

The merchant's chest is two pieces that take turns: `chest` is there until somebody opens it, then `chestopen` is. `chestopen` borrows everything from `chest` (place, size, colors, pictures and model) unless the theme gives it its own, so a good pair is two models of the same size with the lid shut and open. The merchant and the player stand on either side of it.

New props: add `{"id": "n1", "n": "Statue"}` to `theme.room.add`, place it with `theme.room.n1 = {"x": 2, "y": 0, "z": 1}`, and give it a model with `theme.meshes["r:n1"]`. Up to 24.

## 8. What happens on import, and while playing

**Import.** The file is read piece by piece with a progress count. Every model gets a quick check (is it a `.glb`, how many triangles, how big) and is stored in the browser's own database without being opened. If the device has too little room, the game says so and changes nothing.

Good files go in. Whatever can't be used is left out, and the rest of the theme still imports. The studio then shows a list you can scroll or download, grouped by reason, with the key, the file, the triangle count and the limit it broke. It also says how many items have their own model.

| Reason | What it means |
|---|---|
| Too many triangles, File too big, Picture too big, Over the limit | A limit in this guide. The entry is left out |
| Missing file, Damaged file, Model cannot be used, Not a picture, Damaged entry | The file isn't in the theme, or can't be read. The entry is left out |
| No item with that ID, Unknown name, Unknown texture name | The key doesn't exist. The entry is left out |
| Unknown field, Unknown hold name, Unknown rest, Unknown mount, Bad grip2, Bad holdAngle, Bad hides, Bad tint, Bad trim, Bad position, Not used | Only that setting is ignored. The rest of the entry is used |

**Playing.** A model is opened only when something needs it: somebody wearing it, a stall, an icon or a preview. That happens in the background, and the built-in shape is shown until it is ready. Models that haven't been seen for a while are let go again when they take up more than 100 MB on a phone, or 300 MB on a computer.

**People in view.** Use the full 8,000 triangles per item, and 15,000 for `body` and `bodyf`, wherever a model needs them. The studio, icons and previews always show the full model, and so does the player's own character. For everyone else the game makes two lighter copies of each heavy model by itself, at about 42% and 18% of its triangles, keeping its outline, picture seams and borders between materials. People close to the camera get the full model, people at normal distance the 42% copy, and small or crowded-out ones the 18% copy, or your own `lod` if there is one. The nearest are served first, out of 600,000 triangles on phones and 1,500,000 on computers. That goes down by itself on a slow device. People outside the picture cost nothing but their shadow.

Exporting a theme that has files in it gives a zip, version 3 or 4 depending on what it uses. A theme without any is saved as version 2 text.

## 9. Checking a theme before you import it

With Node 18 or newer, from the folder of this repository:

```
node tools/check-theme.js my.theme
node tools/check-theme.js my.theme --all
node tools/check-theme.js my.theme --render
```

- It runs the game's own import code, so the list is the same one the studio shows.
- After the list it says which item IDs have no model of their own, and whether they use their family's model or the built-in shape. `--all` lists every one of them.
- `--render` also saves pictures, `my-sheet.png` or `my-sheet-1.png` and so on, 120 items each, with every item that has a model worn or held by a character: a man relaxed on the left, a woman with it raised on the right. Rings, amulets and ammo are shown close up. It needs Node 22 or newer and Chrome or Edge. A big theme takes a while.
- It ends with 0 when everything in the file is used, 1 when something was left out, and 2 when the file can't be opened.
