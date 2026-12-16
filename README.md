<p align="center">
  <img src="docs/banner.svg" alt="Chiến Binh Volt" width="100%">
</p>

<p align="center">
  <b>A run-and-gun with boss weaknesses. Beat a boss, take its weapon, and use it against the next one.</b>
</p>

<p align="center">
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-0-3f9a2f?style=flat-square"> <img alt="tests" src="https://img.shields.io/badge/tests-126%20passing-3f9a2f?style=flat-square"> <img alt="bosses" src="https://img.shields.io/badge/bosses-4-d83a2a?style=flat-square"> <img alt="heroes" src="https://img.shields.io/badge/heroes-2-2a9d8f?style=flat-square"> <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES%20modules-f6c445?style=flat-square">
</p>

<p align="center">
  <img src="docs/screens/boss-frost.png" alt="Vệ Binh Băng, with its weakness shown on the boss bar" width="88%">
</p>

An original browser game in the classic **run-and-gun action platformer** genre. Run, jump, dash
and climb walls through three stages, charge your arm cannon, defeat each boss and **take its
weapon**, then storm the final fortress.

- 2 playable heroes: **Volt** (arm cannon, charge shots) and **Lam Phong** (energy blade: 3-hit combo,
  spin slash in the air, charged wide slash and blade wave, slashes cut enemy shots). Pick on the title screen
- Volt takes each boss's weapon as a new shot; Lam Phong learns it as a **new blade technique** instead:
  **Hỏa Long Kiếm** (rising flame slash), **Băng Thứ Kiếm** (long ice thrust), **Lôi Toàn Kiếm** (lightning spin, both sides)
- 4 stages: lava foundry, glacier, storm tower and the fortress core, each with checkpoints and a boss arena
- Movement: variable jump, dash, dash-jump, wall slide and wall jump, coyote time and jump buffer
- Buster with two charge levels plus 3 boss weapons. Each boss is weak to another boss's weapon
- 4 enemy types and 4 bosses with telegraphed attack patterns (the final boss has 2 phases)
- Keyboard, touch buttons and gamepad · saved progress and best score · synthesised sfx and chiptune music
- All art and sound are generated in code: zero dependencies, no build step, no asset files

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screens/title.png" alt="Title screen"><br><b>Title screen</b><br><sub>Choose Volt the gunner or Lam Phong the swordsman.</sub></td>
    <td width="50%"><img src="docs/screens/boss-ember.png" alt="Hỏa Thần Lò Rèn"><br><b>Hỏa Thần Lò Rèn</b><br><sub>The forge golem. Weak to frost.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screens/boss-frost.png" alt="Vệ Binh Băng"><br><b>Vệ Binh Băng</b><br><sub>The ice guard. Weak to storm.</sub></td>
    <td width="50%"><img src="docs/screens/boss-storm.png" alt="Ong Chúa Bão"><br><b>Ong Chúa Bão</b><br><sub>The storm wasp. Weak to ember.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screens/boss-core.png" alt="Lõi Tối Thượng"><br><b>Lõi Tối Thượng</b><br><sub>The final core. No weakness.</sub></td>
  </tr>
</table>

## Play

```bash
npm start      # http://127.0.0.1:5173
```

| Key                   | Action                                   |
|-----------------------|------------------------------------------|
| `←` `→`               | Move                                     |
| `Z` / `Space`         | Jump (hold = higher; press on a wall = wall jump) |
| `X`                   | Shoot / slash (hold to charge)           |
| `C` / `Shift`         | Dash (jump while dashing = dash-jump)    |
| `Q` / `E`             | Previous / next weapon                   |
| `P` / `Esc`           | Pause                                    |
| `M` / `N`             | Sound / music on/off                     |

Gamepad: D-pad/stick to move, A to jump, X/Y to shoot, B/RT to dash, LB/RB to switch weapons, Start to pause.

## Test

```bash
npm test       # 126 tests, ~2 s
```

The suite includes two proofs. A **route search over the real player physics** shows every stage can
be finished from the start and from every checkpoint, and a **scripted bot** beats every boss with
the starting weapon, for both heroes (Lam Phong with the blade alone).

## Project layout

```text
index.html, styles.css        UI shell
src/main.js                   loop, HUD, menus, events → sound/particles, storage
src/ui/                       render.js (canvas, procedural art) · audio.js · input.js · themes.js · storage.js
src/core/                     pure game rules (no DOM), fully unit-tested
  constants.js, rng.js        screen size, fixed step, seeded RNG
  level.js, stages.js         ASCII tile maps, chunk joiner, boss arena, the 4 stages
  physics.js                  AABB vs tiles, one-way platforms, hazards
  player.js                   movement, shooting, charge, damage
  heroes.js                   the two heroes, Lam Phong's blade attacks
  weapons.js                  buster + 3 boss weapons
  enemies.js, bosses.js       enemy and boss AI
  game.js                     state machine: select, stage, door, boss, death, clear, victory
tests/                        node:test suites + support/ (route search, boss bot)
scripts/serve.mjs             zero-dependency static dev server
```

## Engineering process

1. [Spec](docs/01-SPEC.md): rules and requirements
2. [Design](docs/02-DESIGN.md): architecture, physics tuning, level rules, bosses, weapon economy
3. [Tasks](docs/03-TASKS.md): traceable task list and backlog
4. Implementation: `src/`
5. [Testing](docs/04-TESTING.md): unit suites, route search, boss bot, browser e2e, bugs found
6. [Deploy](docs/05-DEPLOY.md): GitHub Pages, CI

## Credits & license

Game design, characters, levels, art and music are original. It's a tribute to the genre, not a
copy of any specific game. Licensed under MIT.

## Analytics

Optional, anonymous play counts via [GoatCounter](https://www.goatcounter.com): no cookies and no
personal data. It is off until you set `GOATCOUNTER_CODE` in `src/ui/analytics.js`. Events are
sent when a game starts and when it ends; see the `track(...)` calls in `src/main.js`.


## Visual finish

The game uses a shared visual kit in `src/ui/fx/`, with no dependencies:

- **`post.js`:** post-processing over the game canvas.
  - Bloom: only real lights glow, using an exposure and threshold setting.
  - A soft light spill around bright things.
  - Colour grade, vignette and film grain.
  - Screen flashes for big moments.
  - It runs on the GPU through CSS filters, at the cost of one small `drawImage` per frame. On slow machines it updates the glow every other frame.
- **`fx.css` and `ui.js`:** the menu skin, kept quiet so the pixel art carries the colour.
  - A still perspective floor grid behind the menus.
  - A solid wordmark with a pixel offset shadow.
  - Solid panels, one amber call-to-action with a hard ledge, flat keycaps and line icons (`src/ui/icons.js`).
  - Stage title banners that wipe in once.
  - With `prefers-reduced-motion`, panels and banners appear without motion.
Each stage has its own air: rising heat, cold mist, storm charge or core glow. Hits, boss warnings and boss kills flash the screen.
