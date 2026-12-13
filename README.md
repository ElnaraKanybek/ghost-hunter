# Final Project

- [ ] Read the [project requirements](http://game.singh.gg/docs/project/requirements).
- [ ] Replace the sample proposal below with the one for your game idea.
- [ ] Submit your proposal by November 17 @ 23:59 and get it greenlit by Vik.
- [ ] Place any assets in `assets/` and add them to `src/assets.js`.
- [ ] Decide on a width and height inside `src/config.js`. They will most likely be determined by the size of the assets you find. Pixel-art game? Set `PIXEL_ART` to `true`.
- [ ] Build one feature per branch, constantly referring to your contract to keep yourself on track.
- [ ] Keep the **Checks** workflow green: write JSDoc as you go, and put shared typedefs in `src/globals.d.ts`.
- [ ] Push the `slice` tag before class on December 8.
- [x] Amend your contract and add the Playtest section by December 11.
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

_Ghost Hunter_ is a top-down horror exploration game. The player moves with `w a s d`, and the flashlight always points in the direction the player is facing. On the title menu, `w`, `s` and `Enter` choose Play or Instructions. The mansion is dark, so the flashlight cone is the only way to see the walls, furniture and ghosts. Holding the beam on a ghost for 4 seconds captures it, ghosts that reach the player drain their health, and the player wins by capturing every ghost before their health runs out.

## 📜 Contract

[Open in the contract builder](https://game.singh.gg/docs/project/contract/#c=pVfBjtw2DP0VQqcEcHc3TU9zazbbNG2DFk2KHIocZJm2lJElQ5THNYL-e0HJ9ti7s93M5LQ7Iw5FPr5HUl_EAQMZ78TuRSGiiRbFTrzRniL83LuIQRSixbbEQGL3t7izTgYJv0o3lrgXnwpxMBV6sROiEMEPbPRFmIit2ImGWlEIJ1vM535wGMTuuxeF6LxxkcTuphCDxsAGFNQ1RRmRrkUhKu_wo0YnduLugGGEGKQjE413YBxEjdDIFiH9AiojmyBbUNJBiRCDaRoMWK1NRSE6GaKRVuzE7w43HglaQ2RcIxiFFinKtstRK19N8RPamv_7t1hSNI4uS_Gtoxh6xbfTe_7q6jNt077V3nNEsDYFnxNKlYIWXQ--Q0cgoZMNAmk_8G_YRnkXg7cE0lUZBS9tkT7dkZIdQsDYB0cQ_dHpBqbb2YV3djwTmsbEM6DZ5s7lKYN0SkOHAWqUsQ-cb2hSUaOHVhpXwGCiBuXb1sSEjYxgUVKEFzdQmbrGgC5CJUe62iT2KjlHAhkQesKqgLKP0DLvZ3d8NPHHsssBcX91Nj_0mfxAF000SNdJhFefqYDN1x8NdY8cvdfjIydZyvPhFussdi0JXgL1pbKSCAmeLRcVMDsuYOXoOUQtI5BmnDqflVQAdcFELECbWPp_ClCyS7WbSZgF20qljcPMRpRKg3cI_oAhmAoJFJMfkzCePU9GXJHs-56Q7QjfrwI_s0Bx7C5m6QeNcKtR7QkGH_a19QN0Gb1JprVx0k6EKgBTI6t7l7ScskpBJ_Al_PL-tVdQWq_2GZc4dlhhTRnjCsoRWh-QcXcJr9pYBGsOiadc8Mb6Ulq6qq7iPcI_HmtmPvkWl9AIfICZCFoeEJxfh3euCib9HoHOnCtRy4PxfaAj8DdPC-N_FLDl-ePyuF_HgAhNiokxJ5AqwsGQKe14bCN23CXUB-kqDFSkD0pLBmnQmCteomx5nDgfmQRc9lQpi0hQB98uVg9pHAe_iSLhg-sAvhX3n6wkbU2jY2Zf1ubXoE8jRWzp-uhhAXg-ei3D3iHRn8j4YDiBMwu_Y3gqGfbg-0imwqyUY2TKc2MYtOHun6JJFoMc09_OyhEDO6mlMq7JWtHeVqvBh2kYTGjWPsAPQKi8q2hOmsBkEPqu4ok8_XLeebbKSR5TdNmOs2DVZF98b-UxF53VdWaZ8NI9KaV3fY_mpzl-xz02w0GDiWn2lRgHRDcRushcLhJX1_Socs-mVbPOTZzbVpq7gwNk3FZ4nmC3nqWTnfNlk-dLQFPeXjpZf1TRhwf0_WAsvpPdg-9PMT7D_4eV4-nd7cORp5xrwj0vFKl_5l4-SDstZ3UfnGGoi2VM3tMDVBhRRZpdGbco50Ev-Zj8poug9QdseQViti7aWMiavU5OzyzA595cxto1bE9C_QStbxcBzmIv-8AAJTiUTaydTrRJ28p-0jqpgOhOIl5bo_aYxtKJFu3rvC2nqYF1nepyAYMbL78dwMfgyLtGTnwwjpZn0NQuUdqoIWDawxq4AeTemFb2Y8q_5QcI5zatCZGjyfON3TKdqrT4nZk7uerM3HkZifT1Enwl1b4JvncVtD0ZlfRIS7l5Iw0IlAzmIvKgYJz-epvMlsfEy4QcO-DNgBekDUzvjv6nXWrtlK-57HGJrj-7xfUtPdzwl4cyFesFY_4wH6W4c0cyrWym15G0FgKmDUQhYxd832hIV00PMMfPscYooMjk26LzZr1XuXmY8KNr9rFgtrmborE2mR29Po3ep3__Aw) · Fingerprint `b8b364`

**Team**: Elnara Kanybek · **Total**: 105 / 100

| Type | Item | Pts | Owner | Where | Done when | Partial |
| --- | --- | --- | --- | --- | --- | --- |
| Core | Global state machine | 10 |  | `src/states/` | Every transition in the game state diagram can be triggered in the game | One transition is missing |
| Core | Instructions | 5 |  | `src/states/InstructionsState.js` | Choosing Instructions on the title menu opens a page showing the controls and the goal, and Escape returns to the title | Controls only |
| Core | Git usage | 5 |  |  | One branch per feature merged into main, with commits on at least 10 different days. | Branches are used, but most commits are in the last week. |
| Core | Inheritance | 10 |  | `src/entities/Ghost.js, src/entities/WispGhost.js, src/entities/ShyGhost.js, src/entities/HunterGhost.js` | Ghost has 3 subclasses (WispGhost, ShyGhost, HunterGhost) that share position, sprite, hitbox, capture and the state machine, and each one overrides chooseState() and its sprite | Only 2 subclasses |
| Core | Types & JSDoc | 10 |  |  | The Checks workflow passes on the final commit, every function and class has a JSDoc block, and typedefs shared by more than one file live in src/globals.d.ts. | The Checks workflow passes, but some functions or classes have no JSDoc block. |
| Feature | Ghost behaviours | 10 | Elnara Kanybek | `src/entities/WispGhost.js, src/entities/HunterGhost.js, src/entities/ShyGhost.js` | Three ghost types act visibly differently: one wanders, one chases when the beam is not on it, one flees from the beam | Only two ghost types behave differently |
| Feature | Flashlight and capture | 10 | Elnara Kanybek | `src/systems/Flashlight.js, src/systems/DarknessRenderer.js` | The map is dark outside the flashlight cone, which points the way the player is facing, and holding the cone on a ghost for 4 seconds captures it and updates the counter | The cone lights the map but capturing does not work |
| Technique | Entity state machine | 10 |  | `src/states/ghost/, src/entities/Ghost.js` | Each ghost switches between wander, chase, flee and captured states, and each state has its own enter and update | Only the wander and chase states work |
| Technique | Collision | 10 |  | `src/entities/Actor.js, src/systems/TileMap.js, src/systems/Flashlight.js, src/states/PlayState.js` | The player and ghosts are blocked by walls and furniture, and the flashlight cone detects ghosts inside the beam | Walls block movement but the cone does not detect ghosts |
| Technique | Juice | 10 |  | `src/states/PlayState.js, src/systems/Flashlight.js, src/entities/Ghost.js` | Capturing a ghost bursts particles, a ghost hit shakes the screen, and the flashlight flickers | Only two of the three effects work |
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
    Title --> Warning: Enter on Play
    Warning --> Play: after 5 s, or Enter
    Play --> Win: every ghost captured
    Play --> GameOver: health == 0
    Win --> Title: Enter
    GameOver --> Play: Enter to retry
```

### Ghost entity states

```mermaid
stateDiagram-v2
    [*] --> Wander
    Wander --> Chase: player in range and beam not on ghost (HunterGhost)
    Chase --> Wander: player leaves range
    Wander --> Flee: beam on ghost (ShyGhost)
    Flee --> Wander: beam off ghost for 2 seconds
    Wander --> Captured: beam held on ghost for 4 seconds
    Chase --> Captured: beam held on ghost for 4 seconds
    Flee --> Captured: beam held on ghost for 4 seconds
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
- Game over and win screens (`game-over.jpg`, `win.jpg`): generated with Gemini (Google). 

### ✏️ Fonts

- [Creepster](https://fonts.google.com/specimen/Creepster) by Sideshow (Font Diner, Inc), licensed under the SIL Open Font License, for the title.
- Press Start 2P by Cody "CodeMan38" Boisclair, from Google Fonts and licensed under the SIL Open Font License, for the HUD and menus.

### 🔊 Sounds

- Play music: [Creepy Ambient Loop](https://opengameart.org/node/167286) by epb9000, licensed CC0.
- Play music 2: Dark Ambience Loop by Iwan Gabovitch qubodup.net ([OpenGameArt](https://opengameart.org/content/dark-ambience-loop)), licensed CC-BY 3.0. Converted to .ogg and turned down.
- Win music: [Cathedral in the forest](https://opengameart.org/node/143245) by congusbongus, licensed CC0.
- Title music: [Ambient Horror Track 01](https://opengameart.org/content/ambient-horror-track-01) by Cleyton Kauffman, licensed CC0.
- UI sounds: [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney, licensed CC0.
- Footsteps and other gameplay sounds: [RPG Audio](https://kenney.nl/assets/rpg-audio), [Impact Sounds](https://kenney.nl/assets/impact-sounds) and [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) by Kenney, licensed CC0.
- Ghost moans: [Ghost Monster Voice Moaning & Growling](https://opengameart.org/content/ghost-monster-voice-moaning-growling) by qubodup, CC0.
- Ghost cries: [Ghost Voice Pack](https://opengameart.org/content/ghost-voice-pack) by Sorth, CC0.
- Ghost vanishing: [Ghost](https://opengameart.org/content/ghost) by Ogrebane, CC0.
- Ghost maid's voice: female ghost wails and calls by [AlesiaDavina](https://alesiadavina.itch.io/), royalty-free, no credit required. Trimmed, levelled and converted to .ogg.
- Ghost maid's chase sound: [Scary High-pitched Ghost](https://opengameart.org/content/scary-high-pitched-ghost) by Fupi, CC0. A 6 s stretch, looped.
- Player death sting: `abyss.ogg` from [String and piano horror stings](https://opengameart.org/node/143241) by congusbongus, CC0.
- Ghost maid's death scream: [Screams](https://opengameart.org/node/131040) on OpenGameArt, CC0. Two of the four screams layered, slowed down and given an echo to sound monstrous.
- Ghost maid's lullaby: ["Creepy Lullaby, A.wav"](https://freesound.org/people/InspectorJ/sounds/412224/) by InspectorJ (www.jshaw.co.uk) of Freesound.org, licensed CC BY 4.0.

## 📦 Code Packages

None. Everything outside `lib/` is our own code.

---

## 🎬 Final Submission

> [!note]
> For the final, fill in the **Final evidence** tab of the Contract Builder (video timestamp, code link, and self-assessment for each row), then replace your contract section with the updated Markdown.

Video shared with Vik in Teams on _date_. Our itch.io page is _link_.

## 🧪 Playtest

What our playtesters told us:

- Several players said the flashlight doesn't stay pointed diagonally and is hard to control.

What we're changing because of it:

- Nothing in the contract. Aiming by walking direction is the main challenge of the game, so it stays.
- The beam now keeps its diagonal direction when the player stops. Players never let go of both keys on the same frame, so it used to snap straight the moment they stopped walking.
