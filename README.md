# Final Project

- [ ] Read the [project requirements](http://game.singh.gg/docs/project/requirements).
- [ ] Replace the sample proposal below with the one for your game idea.
- [ ] Submit your proposal by November 17 @ 23:59 and get it greenlit by Vik.
- [ ] Place any assets in `assets/` and add them to `src/assets.js`.
- [ ] Decide on a width and height inside `src/config.js`. They will most likely be determined by the size of the assets you find. Pixel-art game? Set `PIXEL_ART` to `true`.
- [ ] Build one feature per branch, constantly referring to your contract to keep yourself on track.
- [ ] Keep the **Checks** workflow green: write JSDoc as you go, and put shared typedefs in `src/globals.d.ts`.
- [ ] Push the `slice` tag before class on December 8.
- [ ] Amend your contract and add the Playtest section by December 11.
- [ ] Record your video in Teams and share it with Vik, fill in the Final evidence tab of the Contract Builder, download the itch.io build (see below), and upload to the game jam by December 17.
- [ ] Good luck, you got this!

## 🕹️ itch.io Build

Every push to `main` runs the **Build for itch.io** workflow, which bundles and minifies your game. To get the build:

1. Open the **Actions** tab of your repo on GitHub and click the latest **Build for itch.io** run.
2. Under **Artifacts**, download **itch-build**. It's a zip with `index.html` at its root.
3. On your itch.io game page, set **Kind of project** to **HTML** and upload the zip.

Using Matter.js? Uncomment its `<script>` tag in `index.html` and the build will include it.

---

# Ghost Hunter

## ✒️ Pitch

_Ghost Hunter_ is a top-down horror exploration game. The player moves with `w a s d`, and the flashlight always points in the direction the player is facing. On the title menu, `w`, `s` and `Enter` choose Play or Instructions. The mansion is pitch black, so the flashlight cone is the only way to see the walls, furniture and ghosts. Holding the beam on a ghost for 2 seconds captures it, ghosts that reach the player drain their health, and the player wins by capturing every ghost before their health runs out.

## 📜 Contract

[Open in the contract builder](https://game.singh.gg/docs/project/contract/#c=pVfBctw2DP0VDM-q7TS3PcZx0rTNNFOnk0MnB4qCRGYpUkNQq2oy-fcOQEm7azuTrnuytYRA4OE9APqqDpjIxaB2LyqVXfaoduqtjZThlzFkTKpSPfY1JlK7v9WdDzpp-E2Huca9-lypg2swqp1SlUpxYqOvymXs1U511KtKBd1jOY9TwKR2P72o1BBdyKR2N5WaLCY2oGSuKeuMdK0q1cSAnywGtVN3B0wz5KQDuexiABcgW4RO9wjyBjROd0n3YHSAGiEn13WYsDk1VZUadMpOe7VTfwQ880jQOyIXOsUo9EhZ90OJ2sRmiZ_Qt_zft2pL0QV6XorvAuU0Gr6d7vmnqy90nvatjZEjglNTiCUhqRT0GEaIAwYCDYPuEMjGid9hGxNDTtET6NAUFKL2lTzdkdEDQsI8pkCQ49HpGUy3q4sY_HwhNJ3LF0BznjuXp046GAsDJmhR5zFxvqmTouYIvXahgsllCyb2vcuCjc7gUVOGFzfQuLbFhCFDo2e6OkvslThHAp0QRsKmgnrM0DPvV3d8tPDHs8sJcX91MT_shfzAkF12SNciwkesKNK0muAl0Fgbr4mQIFudgSyHPMRC6gpoSC5jBRa1z1YKb12u4z-FBKiNhRgQ4gFTcg0ScNp9PGCPIT_Qi5_h55MbL8Qhz8OzyfDRItxaNHuCKaZ96-MEQ0l7UUPrgvZL3SpA6RftGEQykqoELahp-PX-dTRQ-2j2BYc8D9hgSwW_BuoZ-piQMQ2CT-s8gncHoQPXqPOx1p6umqv8gFffj7UQjGKPW2gEMcFaQasPCCGehncp2RaZHIEuZKnR6oOLY6Ij8Dc_5t8nR8PKwQrOjspk-M7hvZ2fpu5HmxChk5gYcwJtMhwcudrPR7X6eSeoTzo0mKiSB2M1gzRZLBWvUffctUPMTAIuu1TKIxK0Kfab1WMa5ymeRSH44GkA_xf3N16T9a6zubBPD8v5D9GnmTL2dH30sAG8Hr3WaR-Q6E9kfDA9gTNCrweGp_ba7CGOmVyDRSrH0EwMWMFkHXdZCUcsJj3L38HrGRN7abVxoStisdE3JwMGpekucLYxcY9AE0NDa9bcVOTNcWh48i1vrrvFuXTEo0RX7DgNlk3xxfc2EUvVWV4X1gmfu49IetcVeFdfy7B-r4114fHMvuOWWsCgyWWZMDXmCTEsfK4KlSuh6ik7mqUpS_MqWw33K5lrU1jQE5MkhX-C13YVTfHL9xRP9By0TPQXoMXQ3EbvHS-TR84W_D54PT-95Hw8Eo1jFujK5JUOWLrxpP2yxbRjCo7Rqral5gGhocGMJtPqyoWN-o-6wSfxKxdtU0_otpF7Y1vxuji9EMgvo7sQyA8covF4L5IXNIV6JiGGe6v3-KgrnDWMB4vkJp5VqPWYGJthuYaq7cQ6WSP2i05JbnwS7NY7s0eZKU_019iWjVJaPratlOQZJOyifp5kv0-5IxxFayXxyQXaPhWWVlfWpoQi9g5uALmvufPN6PeypHNuy4zPHE0ZTuyWmdTIRnZh7hSaC3PnTSLTf1ffK232XYpjaKAfyRmRIm3lTihKJDFYi8hNnnH6652YbQv3S0GOHfBY5-3mDKb3R__LInTqlK953gcYhvHiBXvs6fFevX1MUnW6HawP65HEXZqR63W3fEFo7yGhrA8GGbsUx86CXLV8pAT-ZOmcAcpMvnN03p4uRaFZu_ZIuPrYMDu7m7LzXsyOXn-M3udv_wI) · Fingerprint `4e459b`

**Team**: Elnara Kanybek · **Total**: 105 / 100

| Type | Item | Pts | Owner | Where | Done when | Partial |
| --- | --- | --- | --- | --- | --- | --- |
| Core | Global state machine | 10 |  | `src/states/` | Every transition in the game state diagram can be triggered in the game | One transition is missing |
| Core | Instructions | 5 |  | `src/states/InstructionsState.js` | Choosing Instructions on the title menu opens a page showing the controls and the goal, and Escape returns to the title | Controls only |
| Core | Git usage | 5 |  |  | One branch per feature merged into main, with commits on at least 10 different days. | Branches are used, but most commits are in the last week. |
| Core | Inheritance | 10 |  | `src/entities/Ghost.js` | Ghost has 3 subclasses that share position, sprite, health and hitbox, and each one overrides its movement | Only 2 subclasses |
| Core | Types & JSDoc | 10 |  |  | The Checks workflow passes on the final commit, every function and class has a JSDoc block, and typedefs shared by more than one file live in src/globals.d.ts. | The Checks workflow passes, but some functions or classes have no JSDoc block. |
| Feature | Ghost behaviours | 10 | Elnara Kanybek | `src/entities/WispGhost.js, src/entities/HunterGhost.js, src/entities/ShyGhost.js` | Three ghost types act visibly differently: one wanders, one chases when the beam is not on it, one flees from the beam | Only two ghost types behave differently |
| Feature | Flashlight and capture | 10 | Elnara Kanybek | `src/systems/Flashlight.js, src/systems/DarknessRenderer.js` | The map is black outside the flashlight cone, which points the way the player is facing, and holding the cone on a ghost for 2 seconds captures it and updates the counter | The cone lights the map but capturing does not work |
| Technique | Entity state machine | 10 |  | `src/states/ghost/, lib/StateMachine.js` | Each ghost switches between wander, chase, flee and captured, and every state has its own update and render | Only the wander and chase states work |
| Technique | Collision | 10 |  | `lib/Collision.js, src/states/PlayState.js` | The player and ghosts are blocked by walls and furniture, and the flashlight cone detects ghosts inside the beam | Walls block movement but the cone does not detect ghosts |
| Technique | Juice | 10 |  | `lib/ParticleSystem.js, lib/ScreenShake.js, src/systems/Flashlight.js` | Capturing a ghost bursts particles, a ghost hit shakes the screen, and the flashlight flickers | Only two of the three effects work |
| Technique | Goal structure | 5 |  | `src/states/PlayState.js` | Capturing every ghost wins the game, and health reaching 0 ends it | Losing works, but there is no win condition |
| Technique | Sound & music | 5 |  | `src/assets.js, src/states/PlayState.js` | Background music plays, and there are sound effects for the UI and at least 3 gameplay actions | Music plays but sound effects are missing |
| Technique | Enums | 5 |  | `src/enums.js` | Game states, ghost types, ghost states, sounds and images are all referenced through enums, with no magic strings | Ghost types and states use enums, but sounds and images still use strings |


## 🤖 State Diagrams

### Game states

```mermaid
stateDiagram-v2
    [*] --> Title
    Title --> Instructions: Enter on Instructions
    Instructions --> Title: Escape
    Title --> Play: Enter on Play
    Play --> Win: every ghost captured
    Play --> GameOver: health == 0
    Win --> Title: Enter
    GameOver --> Title: Enter
```

### Ghost entity states

```mermaid
stateDiagram-v2
    [*] --> Wander
    Wander --> Chase: player in range and beam not on ghost (HunterGhost)
    Chase --> Wander: player leaves range
    Wander --> Flee: beam on ghost (ShyGhost)
    Flee --> Wander: beam off ghost for 2 seconds
    Wander --> Captured: beam held on ghost for 2 seconds
    Chase --> Captured: beam held on ghost for 2 seconds
    Flee --> Captured: beam held on ghost for 2 seconds
    Captured --> [*]: ghost removed and counter updated
```

## 🗺️ Types Table

| Thing with types | Base class   | Subclasses                                                                   | What the base class shares                                                                  |
| ---------------- | ------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Ghost            | `Ghost`      | `WispGhost`, `HunterGhost`, `ShyGhost`                                       | Position, sprite, health, hitbox, state machine, capture progress, `update()`, `render()`  |
| Ghost state      | `GhostState` | `GhostWanderState`, `GhostChaseState`, `GhostFleeState`, `GhostCapturedState` | Reference to the ghost, `enter()`, `exit()`, `update()`, `render()`                         |
| Wall, furniture  | none         | none (the type is just data in the map)                                      | none                                                                                        |

## 🧵 Wireframes

![Title screen](./docs/wireframes/title.png)

The title screen shows the mansion at night behind the game name, with a menu where `w` and `s` move between the options and `Enter` picks one.

![Gameplay](./docs/wireframes/play.png)

The health hearts sit in the top left and the ghost counter in the top right, so the middle of the screen stays dark and clear. The flashlight cone points the way the player is facing, and a ghost inside the cone fills the capture bar at the bottom.

## 🎨 Assets

### 🖼️ Images

> [!note]
> I have not decided yet which tileset to use for the mansion, so both options are listed below. I will keep only the one I end up using before the final.

**Tileset options (undecided)**

- Option A: [Gravewood Manor Lite](https://infreak.itch.io/gravewood-manor-lite) by yusufkrtp (InFreak on itch.io), a gothic manor tileset and props at 32x32. It is free for commercial and non-commercial use and modifications are allowed.
- Option B: [Roguelike/RPG pack](https://opengameart.org/content/roguelikerpg-pack-1700-tiles) by Kenney, 16x16 version converted by Lynn Evers, for floors, walls, doors and furniture, plus the [Roguelike Indoor pack](https://opengameart.org/content/roguelike-indoor-pack) by Kenney for extra furniture. Both are licensed CC0.

**Characters**

- Player sprite (survivor): [Apocalypse](https://cuddle-bug.itch.io/apocalypse) character pack by cuddle bug, 32x32. It is free for commercial and non-commercial use and modifications are allowed, but it cannot be resold or redistributed.
- Ghost maid (HunterGhost): [Gravewood Manor Lite](https://infreak.itch.io/gravewood-manor-lite) by yusufkrtp, same licence as above.
- White ghost (WispGhost) and grey ghost (ShyGhost): [Ghost monster](https://opengameart.org/content/ghost-monster) by ImogiaGames, licensed CC0. It is a remix of the ghost from the Skeleton and Ghost spritesheet by Balmer, and two of its colour variations are used.

**Screens (AI-generated)**

- Title screen background (`background.png`): generated with ChatGPT (OpenAI). 
- Instructions pages (`instructions-1.png` to `instructions-4.png`): generated with ChatGPT (OpenAI).
- Game over and win screens (`game-over.png`, `win.png`): generated with ChatGPT (OpenAI). 

### ✏️ Fonts

- [Creepster](https://fonts.google.com/specimen/Creepster) by Sideshow (Font Diner, Inc), licensed under the SIL Open Font License, for the title.
- Press Start 2P by Cody "CodeMan38" Boisclair, from Google Fonts and licensed under the SIL Open Font License, for the HUD and menus.

### 🔊 Sounds

- Play music: [Creepy Ambient Loop](https://opengameart.org/node/167286) by epb9000, licensed CC0.
- Title music: [Ambient Horror Track 01](https://opengameart.org/content/ambient-horror-track-01) by Cleyton Kauffman, licensed CC0.
- UI sounds: [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney, licensed CC0.
- Footsteps and other gameplay sounds: [RPG Audio](https://kenney.nl/assets/rpg-audio), [Impact Sounds](https://kenney.nl/assets/impact-sounds) and [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) by Kenney, licensed CC0.
- Ghost moans: [Ghost Monster Voice Moaning & Growling](https://opengameart.org/content/ghost-monster-voice-moaning-growling) by qubodup, CC0.
- Ghost cries: [Ghost Voice Pack](https://opengameart.org/content/ghost-voice-pack) by Sorth, CC0.
- Ghost vanishing: [Ghost](https://opengameart.org/content/ghost) by Ogrebane, CC0.

## 📦 Code Packages

None. Everything outside `lib/` is our own code.

---

## 🎬 Final Submission

> [!note]
> For the final, fill in the **Final evidence** tab of the Contract Builder (video timestamp, code link, and self-assessment for each row), then replace your contract section with the updated Markdown.

Video shared with Vik in Teams on _date_. Our itch.io page is _link_.

## 🧪 Playtest

> [!note]
> Fill this in with your contract amendment by December 11.

What our playtesters told us:

-

What we're changing because of it:

-