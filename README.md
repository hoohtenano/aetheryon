# AETHERYON — Realms of the Shattered Sky

[![Make.fun open world bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000) ![Make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/hoohtenano/aetheryon/rank.svg) ![Make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/hoohtenano/aetheryon/reward.svg)

An offline, single-player 3D action RPG. The Dawn Guild is simulated locally. All its adventurers are AI. The game never connects to a server.

## Play

Extract the entire archive, then open **game/index.html** in desktop Chrome with WebGL 2 enabled. No installation or web server is required. Click Begin journey, choose a calling and enter Eldoria. Continue resumes the single autosave in this browser. Starting a new journey replaces it. Keep the files together and in the same location for the best chance of retaining the browser's local save.

Ride downhill to the bridge and talk to Sera inside the south gate. Recruit two AI allies through the guild. Strike the five wardens in any order. Ride north from the crossroads on the frost road to confront Azrakar. Watch for orange circles during the second phase. Jump or dodge as they erupt.

| Input | Action |
| --- | --- |
| WASD, Shift, Alt | Move, sprint, walk |
| Drag mouse, scroll | Orbit, zoom |
| Left click, hold right, Tab | Strike, guard, cycle nearby targets |
| 1–5 | Class arts. The last two unlock at levels 2 and 3 |
| Space, Q, H | Jump, dodge, mount or dismount |
| E, F | Interact, use healing tonic |
| M | Atlas. Click to mark a point or choose a discovered destination |
| I, C, J, G | Gear, training, journal and guild |
| Escape | Close a panel or open pause, graphics, sound and save controls |

Drag to override automatic combat framing. Scroll to change the follow distance. The camera shortens its reach near obstacles. Low disables real-time shadows, extra meadow blades and glow sprites on distant landmarks.

The east stall reinforces gear. The west stall brews tonics. Sell spare steel in your pack. Claim contracts in the journal. Look for three stones east of the desert road. The vault rewards travelers who follow the sun. The horse gains a magical form at level 3.

## Source and packaging

The browser build is committed. Run `node build.mjs` on Node 22.18+ to strip the TypeScript annotations into separate classic scripts. The script order in game/index.html supplies shared globals. No runtime modules or remote assets are required.

- terrain builds the land mesh, light and instancing batches.
- kingdom lays out settlements, routes and shrines.
- actors rigs the travelers, creatures and mounts.
- adventure handles progression, abilities, sound and encounters.
- cinematography manages shoulder framing, camera collision, combat effects and lighting.
- scenery adds foliage, architectural details and roadside props.
- interface draws the atlas and menus.
- simulation updates controls, AI, cameras and the HUD.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` in a clean checkout to copy the game and four JPEGs and write the dossier. Keep the kit's vendor/makefun-game.ts unchanged. Three.js r179 is bundled in game/three.min.js under the MIT license in game/three-LICENSE.txt. All world art is generated in code and the Web Audio score and effects are synthesized locally.

## Scope

This is a compact campaign with seven adjacent environments. The floating temple backdrops are scenery. The raised eastern sanctuary is reachable on land. Buildings have exterior stalls and no interior scenes. The dungeon is an outdoor ruin. AI party members fight and follow simple routines. There is no account system, network play or chat service.
