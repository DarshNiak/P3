# PRD: Shh… We're Moving! (prototype)

Two clumsy trolls carry a whole house down the road. The family is still inside and must not notice.

**Purpose of this prototype:** find out whether carrying the house together makes two people laugh and want another go. Nothing else matters yet.

---

## 0. Instructions for Claude Code

1. Read this whole file before writing code.
2. Build the milestones in section 11 in order. Commit after each one.
3. **Stop at the two owner checkpoints** and wait for the owner's answer.
4. Copy the code in Appendix A and Appendix B as written. Both were run and tested. Change the numbers only when a playtest gives you a reason, and note the reason in the commit message.
5. If something here is impossible or contradicts itself, say so and propose the smallest change. Do not quietly drop it.
6. Do not add anything from "Out of scope" (section 3).

### Hard constraints

| # | Constraint |
|---|---|
| C1 | Runs in a normal browser on phone and PC. No install. |
| C2 | Hosted on GitHub Pages as static files, from the root of the `gh-pages` branch. A GitHub Actions workflow tests each push and copies the files there unchanged (owner's choice, same as Rooftop Acres). |
| C3 | **No server of any kind.** No backend, no signalling service, no STUN or TURN, no CDN, no analytics, no web fonts. The game only ever contacts its own GitHub Pages address and, in Mode C, the other player's device. |
| C4 | No build step. Plain HTML, CSS and JavaScript modules that run exactly as committed. |
| C5 | Portrait phone first. PC must also be fully playable. |
| C6 | Every feature works with one thumb per player. |

---

## 1. The game in one minute

The house is tall and narrow, like a doll's house with its back wall missing. One player holds the left side and the other holds the right side. The road is uneven, so each player keeps raising and lowering their side to keep the house level.

Tilt it and everything inside slides: the bathtub, the soup, the goldfish. The family gets suspicious. Now and then someone walks to the window, and both players must stop dead until they go away.

Tip it too far, or let the family notice too much, and it all goes wrong in slow motion. Then you try again within a second or two.

### Why it should be fun (keep these intact)

1. **Neither player can level the house alone.** Tilt is always the difference between both sides.
2. **Blame is shared.** The game never says whose fault a crash was.
3. **Players know different things.** On two phones, one sees the family and the other sees the road, so they have to talk.
4. **Failure is the best part.** The crash must be funnier than winning, and never cost much time.

---

## 2. Ways to play

| Mode | Players | Devices | How it works |
|---|---|---|---|
| **A. Together** | 2 | 1 phone or 1 PC | Both views on one screen. One thumb each, or keys for each player. |
| **B. Solo** | 1 | 1 phone or 1 PC | You hold the left side. A clumsy robot holds the right. Both views on one screen. |
| **C. Two phones** | 2 | 2 devices on the same Wi-Fi | Host sees the family, guest sees the road. They connect by scanning QR codes. |

**Limit of Mode C:** both devices must be on the same local network. Playing from different homes would normally need an outside helper server, which C3 rules out. Say this plainly on the Mode C screen: "Both phones need to be on the same Wi-Fi."

---

## 3. Scope

**In scope:** one house, one road, three rooms, one family, three modes, crash replay, sound, best result saved on the device.

**Out of scope:** more houses or levels, the street of delivered homes, coins, shop, upgrades, accounts, leaderboards, chat, voice, play over the internet, strangers, ads, app-store builds, settings beyond sound on/off, languages other than English.

---

## 4. Controls

### Touch and mouse

- **Hold** your thumb down: your side walks.
- **Slide** up or down while holding: your side rises or lowers.
- **Let go:** your side stops. Its height stays where it was.
- The house walks only while **both** sides are held.

Details:

- Dragging is **relative** to where the thumb landed. A drag of 22% of the screen height covers the full lift range (0 to 1.0 m).
- Mode A: a touch that starts on the left half controls the left side, and one that starts on the right half controls the right side. A thumb keeps its side until it lifts, even if it crosses the middle.
- Mode B and Mode C: the whole screen controls your own side.
- Treat `pointercancel`, `blur` and the page being hidden as letting go.

### Keyboard (PC)

| Action | Left side | Right side |
|---|---|---|
| Raise / lower | W / S | ↑ / ↓ |
| Stop walking | Hold Space (either player) | Hold Space (either player) |

With the keyboard, the house walks by default. Keys move the lift at 1.2 m per second. In Mode B and Mode C, either pair of keys controls your own side.

---

## 5. Rules

All values live in `CFG` in Appendix A.

### Tilt

- Tilt is the angle between the left and right carrying heights, where each height is ground plus lift.
- The house follows that angle like a heavy spring, so it sways a little past level.
- Positive tilt means the **right side is higher**.

### The notice meter (0 to 100)

| Cause | Effect |
|---|---|
| Tilt over 4° | Rises by 3.2 per second for each degree over 4° |
| Something inside knocks hard | +5 |
| House hits a branch or a rock | +25 |
| Moving while someone looks out of the window | +45 per second |
| Tilt under 3° | Falls by 4 per second |

### Obstacles on the test road (90 m, about 75 to 80 seconds)

| Where | What | What players must do |
|---|---|---|
| 10 to 23 m | Right bump, then left bump | Lower the side that is going up |
| 27 to 29.5 m | Low branch | Both go low (under 0.3 m) |
| 34 to 39 m | Dip on the right | Right side goes high |
| 42 m | **Grandma goes to the window** | Both let go |
| 46 to 51 m | Left up while right drops | Opposite moves together |
| 54 m | Wind for 3 seconds | Lean against it |
| 60 to 63 m | Rocks in the road | Both go high (over 0.65 m) |
| 69 to 77 m | Fast ruts, right, left, right | Quick alternating moves |
| 80 m | Wind from the other side | Lean against it |
| 85 m | **Dad goes to the window** | Both let go |

The window moment: a 1.5-second warning while the person walks over, then a 2-second look. Stopping during the warning is safe.

### Losing

- The notice meter reaches 100, **or**
- Tilt stays over 17° for 0.4 seconds.

### Winning

Reach 90 m. The trolls set the house down by the sea, Grandma opens the door and says, "Have we always had a sea view?"

Three stars:
1. You delivered the house.
2. The goldfish bowl is still upright on its shelf.
3. The notice meter never went above 50.

---

## 6. The house and family

### Rooms

Three rooms stacked vertically. Each is 3.0 m wide, 2.3 m high and 2.2 m deep inside. The house is 3.2 m wide and about 8.9 m tall with its roof. The open side faces the camera behind the house.

| Room | Who | Key objects |
|---|---|---|
| Top: bathroom | Dad in the bathtub | Tub, rubber duck, shelf with goldfish bowl, stool |
| Middle: kitchen | Grandma making soup | Table with soup pot and cup, dresser with plates, chair |
| Bottom: living room | Kid asleep on the sofa, plus the cat | Sofa, lamp, chair, books, cat |

### Objects

Starting values from the physics test. Sizes are half-extents in metres. "On" is the height of the surface the object starts on.

| Room | Object | Size (x, y, z) | Mass kg | Friction | Start x, z | On |
|---|---|---|---|---|---|---|
| Living | sofa | .55 .35 .35 | 35 | .24 | -.80, -.60 | 0 |
| Living | lamp | .12 .65 .12 | 4 | .35 | 1.10, -.60 | 0 |
| Living | chair | .20 .45 .20 | 5 | .16 | .30, .30 | 0 |
| Living | cat | .18 .12 .12 | 4 | .30 | -.70, .40 | 0 |
| Living | books | .12 .14 .10 | 2 | .22 | 1.00, .40 | 0 |
| Kitchen | table | .45 .35 .35 | 18 | .22 | 0, 0 | 0 |
| Kitchen | soup pot | .13 .11 .13 | 3 | .14 | -.15, 0 | .70 |
| Kitchen | cup | .05 .06 .05 | .4 | .12 | .25, .10 | .70 |
| Kitchen | dresser | .25 .80 .30 | 25 | .45 | -1.15, -.70 | 0 |
| Kitchen | plates | .12 .08 .12 | 2 | .12 | -1.15, -.70 | 1.60 |
| Kitchen | chair | .20 .45 .20 | 5 | .16 | .80, .20 | 0 |
| Bathroom | tub | .65 .30 .35 | 60 | .09 | 0, -.20 | 0 |
| Bathroom | duck | .07 .07 .07 | .3 | .10 | .90, .50 | 0 |
| Bathroom | shelf | .40 .45 .18 | 14 | .30 | -1.00, -.85 | 0 |
| Bathroom | goldfish bowl | .13 .12 .13 | 2 | .15 | -1.00, -.85 | .90 |
| Bathroom | stool | .16 .22 .16 | 3 | .17 | 1.05, -.40 | 0 |

### People

People are animated, not physics bodies. Dad is attached to the tub, so he slides around with it. Grandma holds the table and follows it. The kid stays asleep on the sofa through almost anything. The cat is a physics body with a "claws out" pose while it slides.

| State | When | What you see |
|---|---|---|
| Calm | Tilt under 4° | Normal activity |
| Wobble | 4° to 8° | Arms out, a puzzled look |
| Slide | Over 8° | Clinging on, wide eyes |
| Window | Window moment | Walks over, looks out, walks back |
| Caught | Crash | Everyone stares at the players |

### Speech bubbles

The joke is that the family explains everything away. One bubble at a time, 2 seconds each, at least 4 seconds apart, no repeats until all have been used.

- **Wobble:** "Drafty in here." / "That cup has legs." / "Nice wave." / "Who's rocking the bath?"
- **Slide:** "This table is getting away from me." / "I appear to be sailing." / "The cat's gone past again."
- **Window warning:** "I'll just check the weather."
- **Window, all clear:** "Same old street."
- **Caught at the window:** "…Why is the street walking?"
- **After a crash, family:** "Evening." **Trolls:** "…Hello."

---

## 7. Crash, replay and restart

1. The house tips to 38° in the direction it was leaning, at about 72° per second. Physics keeps running for 2.5 seconds, so everything slides and piles up. The roof pops off.
2. The family stares straight at the players. The trolls wave awkwardly. Hold for 1 second.
3. Replay the last 3 seconds from **inside** the house at one-third speed.
4. Show the distance, the best distance and one large button: **Again**.

Rules:

- A tap from 1.5 seconds after the crash begins skips straight to a new round.
- From that tap to walking takes under 1 second. Nothing reloads.
- The result text is about the house, never a player. Use "The house noticed gravity." Never use "Left player dropped it."

For the replay, keep a rolling 3-second buffer of object positions and rotations at 30 frames per second. Do not try to re-simulate.

---

## 8. Screens and layout

### Both views share one direction

Both cameras sit **behind** the house and look the way it is walking. Left on screen is always the left side of the house, in every view. Do not mirror either view.

- **Family view:** looks at the open back of the house. It follows about 30% of the tilt and zooms out slightly as tilt grows, so the house never leaves the frame.
- **Road view:** looks ahead down the road from above the carriers. The house itself is hidden here except for its base beam, both carriers and a faint outline, so it never blocks the road. Players must see at least 8 m ahead.

### Layouts

| Situation | Layout |
|---|---|
| Phone portrait, Mode A or B | Family view on the top 62%, road view on the bottom 38% |
| PC or landscape, Mode A or B | Family view on the left 45%, road view on the right 55% |
| Mode C | Each device shows one view, full screen |

### On-screen elements

- **Spirit level:** a bubble in a tube on the line between the two views. In Mode C, on both devices.
- **Notice meter:** a small curtained window at the top centre. The curtain opens as the meter rises, and an eye shows above 75.
- **Progress:** a thin line at the top with a house marker.
- **Hands:** a small marker on each side showing its lift height.
- In Mode C the **guest gets no window warning on screen**. The host has to say "stop!" out loud. This is deliberate.

### Title screen

The game name, three large buttons (Together, Solo, Two phones), sound on/off and the build number in small text. The house stands behind them with its lights on. The first tap also unlocks audio.

### First-round teaching

No tutorial screen. During the first 10 m, which is flat, show "Hold to walk" and then "Slide to lift". Hide each hint once it is done.

---

## 9. Look and sound

### Look

- **Mood:** dusk outside, warm lamps inside. The rooms glow against a cool evening, so the eye goes to the family.
- **Shapes:** chunky, rounded, toy-like. Bevelled edges, no thin details.
- **Characters:** two round, mossy trolls in moving-company caps, and a dented removals robot for Solo. All original. Do not imitate any existing character, film or game.
- **All models are built in code.** No downloaded models or textures, so there are no licences to track.

| Use | Colour |
|---|---|
| Sky top / horizon | `#27335C` / `#E7A9A0` |
| Grass / road | `#3F6B5C` / `#8A7F8D` |
| House walls / roof | `#F2C14E` / `#C8443C` |
| Living room / kitchen / bathroom walls | `#3E7C8A` / `#F3E3B3` / `#9AD1C9` |
| Trolls / caps | `#6C8F4E` / `#C8443C` |

Use one shadow-casting light for the dusk sky, and one shadowless warm light per room. Interface text uses `ui-rounded, system-ui, sans-serif`.

### Sound

Generate everything with Web Audio. No audio files.

- A wooden creak that rises in pitch with tilt. It is the main warning, so make it clear.
- Soft footsteps, clinks and thuds scaled by knock strength, wind, and a heartbeat while someone is at the window.
- At the crash: a big clatter, then complete silence for the stare.

Vibrate briefly on a bonk where the device supports it. Do not rely on it, since iPhones do not.

---

## 10. Technical design

### Libraries

Commit these into `/lib`. Do not load them from a CDN.

| Library | Version tested | Licence | Files |
|---|---|---|---|
| three | 0.188.0 | MIT | `three.module.js`, `three.core.js` (both needed) |
| @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | `rapier.mjs` |
| qrcode-generator | 2.0.4 | MIT | `qrcode.mjs` |
| jsqr | 1.4.0 | Apache-2.0 | `jsQR.js` |

Together these are about 2.2 MB compressed, and Rapier is 1.7 MB of that. Show the title screen before Rapier has finished loading. Load the two QR libraries only when Mode C opens. Keep each library's licence text beside it.

```html
<script type="importmap">
{ "imports": { "three": "./lib/three.module.js" } }
</script>
```

Import Rapier by relative path (`../../lib/rapier.mjs`), not through the import map. Node cannot read import maps, and the same `sim/` files must run in the Node tests.

### Files

```
index.html
.nojekyll                 empty file; stops GitHub Pages filtering folders
package.json              { "type": "module", "scripts": { "test": "node --test" } }, no dependencies
PRD.md
src/
  main.js                 start-up, screens, main loop
  build.js                export const BUILD = '1'  (raise it on every deploy)
  sim/walk.js             Appendix A. No three.js, no DOM.
  sim/furniture.js        Rapier rooms and objects
  sim/round.js            one round: rules, furniture and the crash together. No three.js, no DOM.
  style.css               screens and on-screen elements
  view/kit.js             small shared drawing helpers
  view/family.js          family camera and rooms
  view/road.js            road camera and scenery
  view/people.js          people, trolls, robot
  input.js                touch, mouse, keyboard
  net/signal.js           Appendix B
  net/link.js             Mode C messages
  replay.js  audio.js  hud.js
lib/                      libraries and their licences
test/                     Node tests
tools/play.js             plays whole rounds with bots, for the tests
```

### Main loop

- Fixed 60 steps per second for `stepWalk` and the physics. Render with interpolation. Run at most 5 catch-up steps per frame.
- Order in each step: input → `stepWalk` → furniture → knocks go into the next `stepWalk`.

### Furniture physics: use this approach

**Do not rotate the house inside the physics world.** Keep the rooms still and rotate gravity instead. It is stable and cheap.

```js
const a = walk.tilt * 1.55;               // exaggerated so things slide sooner than real life
world.gravity.x = -9.81 * Math.sin(a);
world.gravity.y = -9.81 * Math.cos(a);
world.step();
```

Then rotate the visible house group by `walk.tilt` around the centre of its base, and place the object meshes inside that group.

Rules that came out of testing:

- **Call `setCanSleep(false)` on every object.** With sleeping allowed, objects never move when gravity changes. In the test, nothing moved even at 30°.
- Use `CoefficientCombineRule.Min` for friction on both objects and walls. Give walls a friction of 1.
- Use one physics world per room, with six fixed walls 0.2 m thick. **Include an invisible wall on the open side** so nothing falls out.
- Set `world.numInternalPgsIterations = 4`. With the default of 1, the 60 kg tub squashed the 0.3 kg duck through the wall in M3 testing.
- Set linear damping to 0.05, angular damping to 0.6 and restitution to 0.1. Turn on CCD for objects with a half-width under 0.15.
- A **knock** is a change in an object's velocity of more than 0.5 m/s in one step (x and y only), at most once per object every 0.5 seconds.
- Let the objects settle for 60 steps before the round starts. Run those steps at once, not in real time, so restarts stay instant.

### Mode C: two phones with no server

The phones connect directly with WebRTC, using `iceServers: []`. The connection details that a server would normally pass along travel by QR code instead.

| Step | Host phone | Guest phone |
|---|---|---|
| 1 | Taps **Two phones**. Allows the camera, with the text: "The camera reads your friend's code. Video never leaves this phone." | |
| 2 | Shows a QR code containing the game link plus `#j=<BUILD>.<offer code>` | |
| 3 | | Scans it with the normal camera app. The game opens in the browser and reads the code. |
| 4 | Taps **Next**. The in-game camera opens. | Shows its own QR code (the answer code) |
| 5 | Scans the guest's code | |
| 6 | Both show "Connected" and the round starts | Same |

Requirements:

- Ask for the host's camera **before** creating the offer. Without that permission, browsers hide the phone's local address, which makes connecting less reliable.
- If the camera is refused, offer **Paste code instead**, with a copy button on each side.
- The guest compares `BUILD` with its own. If they differ, show "One phone has an older version. Refresh both and try again."
- Split the link at the **first** dot only, because codes contain dots.
- If there is no connection after 10 seconds, show "Couldn't connect. Check that both phones are on the same Wi-Fi. Guest networks in cafés and hotels often block this."
- `jsQR.js` is not a module. Load it with a normal `<script>` tag and use the global `jsQR`.
- The camera needs HTTPS, so test Mode C on the real GitHub Pages address.

**Who does what.** The host runs all the rules and furniture and holds the left side. The guest holds the right side. The guest never simulates furniture, because it never shows any until the replay.

| Channel | Direction | Rate | Contents |
|---|---|---|---|
| `s` (fast, may drop) | Guest → host | 30 per second | held, lift target |
| `s` | Host → guest | 20 per second | sequence number, distance, speed, tilt, both lifts, notice, gust, phase |
| `e` (reliable) | Host → guest | As needed | start, bonk, knock, crash with reason, replay data, win with stars |
| `e` | Guest → host | As needed | ready, again |

- The guest draws 100 ms behind and smooths between updates, but shows its own hand marker immediately.
- The replay is about 30 KB. Send it in 16 KB pieces on `e`.
- If nothing arrives for 2 seconds, pause and show "Waiting for the other phone…". After 8 more seconds, offer the host **Let the robot take over**.
- If either page is hidden, pause both.

### Phone details that are easy to miss

- CSS: `touch-action: none; overscroll-behavior: none; user-select: none; -webkit-touch-callout: none;`. Use `100dvh` and the safe-area insets.
- Ignore touches that start in the bottom 24 px, where the phone's own home gesture lives.
- Keep the screen awake with `navigator.wakeLock` inside a try/catch.
- Use relative paths only. The site lives at `/<repo-name>/`, not `/`.
- GitHub Pages can serve an old copy for several minutes after a deploy. The build number on the title screen shows which version is running.
- Wrap `localStorage` in try/catch. It stores only the best distance, best stars and sound setting.

### Performance

| Target | Value |
|---|---|
| Frame rate on a mid-range phone from the last 4 years | 60 fps typical, never under 45 in Mode A |
| Download | Under 3 MB compressed |
| Title screen visible on 4G | Under 3 seconds |
| Draw calls | Under 150 per view |

Cap the pixel ratio at 2. If the average frame time stays over 20 ms for 2 seconds, lower the pixel ratio in steps to 1.25, then turn shadows off. Merge or instance the scenery.

### Test hooks

- `?auto=good`, `?auto=average` and `?auto=none` make the game play itself in Mode A with the bots from Appendix A. Add `&seed=3` for a repeatable run.
- `?debug=1` shows fps, tilt, notice and distance, and exposes `window.__game`.

---

## 11. Milestones

### M1. Skeleton online
The page loads three and Rapier from `/lib`, shows a spinning box and the build number, and works on GitHub Pages. If Pages is not switched on yet, tell the owner: repo **Settings → Pages → Deploy from a branch → `gh-pages` / root**.
- **Done when:** the public address works on a phone and a PC with no console errors, and the network tab shows no requests to any other site.

### M2. Rules
Appendix A in place, with Node tests.
- **Done when** `node --test` passes these checks, using 50 seeds each and no furniture: `good` wins every run, `none` loses every run, `careless` loses at least 90%.

### M3. Playable grey boxes, Mode A
Plain boxes for everything. Both views, touch and keyboard, all obstacles, sliding furniture, the notice meter, both ways to lose, winning, and instant restart.
- **Done when:** two people can finish or fail a round on one phone. With furniture in Node over 40 seeds, `good` wins at least 95%, `average` wins 50% to 90%, and `none` wins 0%. No object ever leaves its room.

> ### ✋ Owner checkpoint 1: is it funny?
> Stop here. The owner plays with a few people using grey boxes. If the tilting is not funny now, art will not fix it. Tune the slide, speed and crash first.

### M4. Make it a comedy
The crash sequence, replay, family states, speech bubbles, sound, the full look, title screen and stars.
- **Done when:** a crash runs from section 7 step 1 to step 4, a tap restarts in under 1 second, and the performance targets hold.

### M5. Solo
Mode B, with the robot using `SKILL.robot`.
- **Done when:** with furniture over 40 seeds, `soloGood` with the robot wins at least 95%, and `none` with the robot wins 0%.

### M6. Two phones
Mode C as described in section 10.
- **Done when:** an iPhone and an Android phone on one home Wi-Fi connect and finish a round in both host/guest arrangements. The network tab shows no other site contacted. Turning Wi-Fi off mid-round shows the waiting message, not a freeze.

> ### ✋ Owner checkpoint 2: the real playtest
> See section 12.

---

## 12. How we decide if it worked

Test with at least 5 pairs who have not seen it. Say only "Get the house to the end." Then watch.

| Question | Good sign |
|---|---|
| Do they laugh at the first crash? | At least 4 of 5 pairs |
| Do they start another round without being asked? | At least 3 of 5 pairs |
| Do they talk to each other while playing? | At least 4 of 5 pairs |
| Do they understand the controls within 20 seconds? | At least 4 of 5 pairs |

If the first two fail, change the tilt and the crash before adding anything else. If they pass, the next step is a second house and the street of delivered homes.

---

## 13. What has and hasn't been tested

**Tested while writing this PRD:**

- Appendix B connected two separate pages with no servers configured, in desktop Chromium 159 on one machine. Each code was 92 characters. Both QR codes were generated and read back correctly.
- The furniture values ran in Rapier with 16 objects over 40 simulated rounds per skill level. Nothing escaped a room, including during a 38° crash.
- Three and Rapier loaded from `/lib` with no build step, and drew two views on one page.
- The code in both appendices was copied out of this file and run. It passes the M2 checks and the win-rate checks for M3 and M5.

Win rates from those simulated rounds, with furniture:

| Players | Won |
|---|---|
| Two careful players | 100% |
| Two average players | about 75% |
| One careful, one careless | about 70% |
| Two careless players | 0% |
| Nobody steering | 0%, failing at about 45 m |
| Solo with the robot, average player | about 90% |
| Solo with the robot, not steering | 0%, failing at about 36 m |

These are computer bots, not people. They show the difficulty is in a sensible range, not that the game is fun.

**Not tested. Check early:**

| Risk | What to do |
|---|---|
| Mode C on real iPhones and Android phones, Safari and Firefox | Try Appendix B alone on two real phones before building the rest of M6 |
| Wi-Fi that blocks devices from seeing each other | Clear error message. Suggest a home network or one phone's hotspot. |
| Frame rate with two views on a mid-range phone | Measure at M3, before the art goes in |
| Whether tilting is funny | Owner checkpoint 1 |

---

## Appendix A: `src/sim/walk.js`

Pure rules and bots. It runs in Node and in the browser.

```js
// src/sim/walk.js
const DEG = Math.PI / 180;

export const CFG = {
  dt: 1 / 60, width: 3.2,
  liftMax: 1.0, liftStart: 0.5, liftTau: 0.12,       // metres, seconds
  swayFreq: 5, swayDamp: 0.32,                       // how the heavy house sways
  speed: 1.25, speedTau: 0.35,                       // m/s, seconds
  noticeFrom: 4, noticeRate: 3.2, calmBelow: 3, calmRate: 4,
  knockNotice: 5, bonkNotice: 25, bonkKick: 0.25,
  lowMax: 0.3, highMin: 0.65,                        // branch and rock limits, metres
  windowWarn: 1.5, windowLook: 2.0, windowRate: 45, windowSpeed: 0.15,
  tipDeg: 17, tipHold: 0.4,
};

export const LEVEL_1 = {
  length: 90,
  bumps: [ // side, from, to, height
    ['R', 10, 15, 0.35], ['L', 18, 23, 0.45], ['R', 34, 39, -0.45],
    ['L', 46, 51, 0.50], ['R', 46, 51, -0.30],
    ['R', 69, 72, 0.45], ['L', 71.5, 74.5, 0.45], ['R', 74, 77, 0.45],
  ],
  low: [[27, 29.5]], high: [[60, 63]],               // from, to
  wind: [[54, 3, 6], [80, 3, -6]],                   // at, seconds, degrees
  windows: [[42, 'Grandma'], [85, 'Dad']],           // at, who
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function ground(level, side, s) {
  let h = 0;
  for (const [k, a, b, top] of level.bumps) {
    if (k === side && s > a && s < b) h += top * 0.5 * (1 - Math.cos((2 * Math.PI * (s - a)) / (b - a)));
  }
  return h;
}

export function createWalk(level = LEVEL_1) {
  return {
    level, phase: 'walk', reason: null, t: 0, s: 0, v: 0,
    L: CFG.liftStart, R: CFG.liftStart, tilt: 0, spin: 0, gust: 0,
    notice: 0, peakNotice: 0, maxTilt: 0, tipTime: 0,
    window: null, nextWindow: 0, wind: null, nextWind: 0, hit: new Set(),
    events: [],                                      // what happened in this step
  };
}

// input: { heldL, heldR, targetL, targetR, knocks }   targets are lift heights in metres
export function stepWalk(w, input) {
  const { dt } = CFG, lv = w.level;
  w.events = [];
  if (w.phase !== 'walk') return w;
  w.t += dt;

  w.L += ((clamp(input.targetL, 0, CFG.liftMax) - w.L) * dt) / CFG.liftTau;
  w.R += ((clamp(input.targetR, 0, CFG.liftMax) - w.R) * dt) / CFG.liftTau;
  const go = input.heldL && input.heldR;
  w.v += (((go ? CFG.speed : 0) - w.v) * dt) / CFG.speedTau;
  w.s += w.v * dt;

  if (!w.window && w.nextWindow < lv.windows.length && w.s >= lv.windows[w.nextWindow][0]) {
    w.window = { t: 0, who: lv.windows[w.nextWindow++][1], looking: false };
    w.events.push('window-warn');
  }
  if (w.window) {
    w.window.t += dt;
    if (!w.window.looking && w.window.t > CFG.windowWarn) { w.window.looking = true; w.events.push('window-look'); }
    if (w.window.looking && w.v > CFG.windowSpeed) w.notice += CFG.windowRate * dt;
    if (w.window.t > CFG.windowWarn + CFG.windowLook) { w.window = null; w.events.push('window-clear'); }
  }

  if (!w.wind && w.nextWind < lv.wind.length && w.s >= lv.wind[w.nextWind][0]) {
    const [, secs, deg] = lv.wind[w.nextWind++];
    w.wind = { t: 0, secs, deg };
    w.events.push('wind');
  }
  w.gust = 0;
  if (w.wind) {
    w.wind.t += dt;
    if (w.wind.t >= w.wind.secs) w.wind = null;
    else w.gust = w.wind.deg * DEG * Math.sin((Math.PI * w.wind.t) / w.wind.secs);
  }

  const left = ground(lv, 'L', w.s) + w.L, right = ground(lv, 'R', w.s) + w.R;
  const rest = Math.atan((right - left) / CFG.width) + w.gust;
  w.spin += (CFG.swayFreq ** 2 * (rest - w.tilt) - 2 * CFG.swayDamp * CFG.swayFreq * w.spin) * dt;
  w.tilt += w.spin * dt;
  const deg = Math.abs(w.tilt) / DEG;
  w.maxTilt = Math.max(w.maxTilt, deg);

  const bonk = (id, bad, kick) => {
    if (!bad || w.hit.has(id)) return;
    w.hit.add(id); w.notice += CFG.bonkNotice; w.spin += kick; w.events.push('bonk');
  };
  lv.low.forEach(([a, b], i) => bonk('low' + i, w.s > a && w.s < b && Math.max(w.L, w.R) > CFG.lowMax, CFG.bonkKick));
  lv.high.forEach(([a, b], i) => bonk('high' + i, w.s > a && w.s < b && Math.min(w.L, w.R) < CFG.highMin, -CFG.bonkKick));

  if (deg > CFG.noticeFrom) w.notice += CFG.noticeRate * (deg - CFG.noticeFrom) * dt;
  else if (deg < CFG.calmBelow) w.notice -= CFG.calmRate * dt;
  w.notice = Math.max(0, w.notice + (input.knocks || 0) * CFG.knockNotice);
  w.peakNotice = Math.max(w.peakNotice, w.notice);

  w.tipTime = deg > CFG.tipDeg ? w.tipTime + dt : 0;
  if (w.notice >= 100) { w.phase = 'crash'; w.reason = 'noticed'; }
  else if (w.tipTime > CFG.tipHold) { w.phase = 'crash'; w.reason = 'tipped'; }
  else if (w.s >= lv.length) w.phase = 'win';
  return w;
}

// ---------- bots: used for tests, ?auto= and the Solo robot ----------

export function makeRandom(seed) { // small repeatable random generator (mulberry32)
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// lag: seconds late. gain: how much of a bump is corrected. noise: shaky hands, metres.
// freeze: seconds until letting go at a window. level: how strongly it reacts to seeing tilt.
export const SKILL = {
  good: { lag: 0.12, gain: 0.9, noise: 0.035, freeze: 0.9 },
  average: { lag: 0.35, gain: 0.75, noise: 0.07, freeze: 1.5 },
  careless: { lag: 0.6, gain: 0.55, noise: 0.12, freeze: 2.2 },
  none: { lag: 0, gain: 0, noise: 0.01, freeze: 99, blind: true },
  robot: { lag: 0.4, gain: 0.3, noise: 0.09, freeze: 1.0 },
  soloGood: { lag: 0.12, gain: 0.9, noise: 0.035, freeze: 0.9, level: 0.5, levelLag: 0.35 },
  soloAverage: { lag: 0.35, gain: 0.75, noise: 0.07, freeze: 1.5, level: 0.25, levelLag: 0.6 },
};

export function makeBot(side, skill, random) {
  let wobble = 0;
  const seen = [];
  const gauss = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(2 * Math.PI * random());
  return function bot(w) { // returns { held, target }
    const { dt } = CFG, at = w.s - w.v * skill.lag, ahead = at + 1.6;
    wobble += (-1.2 * wobble + gauss() * skill.noise * Math.sqrt(2.4 / dt)) * dt;
    let base = CFG.liftStart;
    if (!skill.blind) {
      if (w.level.low.some(([a, b]) => ahead > a && at < b)) base = 0.12;
      if (w.level.high.some(([a, b]) => ahead > a && at < b)) base = 0.85;
    }
    let target = base - skill.gain * ground(w.level, side, at) + wobble;
    if (skill.level) {
      seen.push(w.tilt);
      const old = seen[Math.max(0, seen.length - 1 - Math.round(skill.levelLag / dt))];
      target += (side === 'L' ? 1 : -1) * skill.level * Math.tan(old) * CFG.width;
    }
    return { held: !(w.window && w.window.t > skill.freeze), target };
  };
}
```

---

## Appendix B: `src/net/signal.js`

Connects two browsers directly, with no server. Codes are short enough for an easy QR scan.

```js
// src/net/signal.js
const toB64 = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const find = (sdp, re) => (sdp.match(re) || [])[1];

// Keep only what the other side needs: type, two keys, fingerprint, up to 4 local addresses.
export function pack(desc) {
  const sdp = desc.sdp;
  const hosts = [...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)]
    .map((m) => [m[1], m[2]])
    .filter(([ip]) => !/^(127\.|::1$)/.test(ip))
    .sort((a, b) => a[0].includes(':') - b[0].includes(':')) // IPv4 and .local names first
    .slice(0, 4);
  const print = Uint8Array.from(find(sdp, /a=fingerprint:sha-256 (\S+)/i).split(':').map((h) => parseInt(h, 16)));
  return [
    desc.type === 'offer' ? 'O1' : 'A1',
    find(sdp, /a=ice-ufrag:(\S+)/), find(sdp, /a=ice-pwd:(\S+)/),
    toB64(print), hosts.map((h) => h.join('!')).join(','),
  ].join('~');
}

export function unpack(code) {
  const [kind, ufrag, pwd, print, hosts] = code.trim().split('~');
  const type = { O1: 'offer', A1: 'answer' }[kind];
  if (!type || !hosts) throw new Error('That code is not from this game.');
  const hex = [...fromB64(print)].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':');
  const sdp = [
    'v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    ...hosts.split(',').map((h, i) => {
      const [ip, port] = h.split('!');
      return `a=candidate:${i + 1} 1 udp ${2113937151 - i} ${ip} ${port} typ host`;
    }),
    `a=ice-ufrag:${ufrag}`, `a=ice-pwd:${pwd}`, `a=fingerprint:sha-256 ${hex}`,
    `a=setup:${type === 'offer' ? 'actpass' : 'active'}`,
    'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', '',
  ].join('\r\n');
  return { type, sdp };
}

function open() {
  const pc = new RTCPeerConnection({ iceServers: [] }); // no servers, on purpose
  const fast = pc.createDataChannel('s', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 });
  const sure = pc.createDataChannel('e', { negotiated: true, id: 1 });
  const ready = new Promise((ok, fail) => {
    let left = 2;
    const up = () => { if (--left === 0) ok(); };
    fast.addEventListener('open', up); sure.addEventListener('open', up);
    pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed') fail(new Error('failed')); });
  });
  ready.catch(() => {}); // the caller handles it
  return { pc, fast, sure, ready };
}

const gathered = (pc) => new Promise((done) => {
  if (pc.iceGatheringState === 'complete') return done();
  const timer = setTimeout(done, 2500);
  pc.addEventListener('icegatheringstatechange', () => {
    if (pc.iceGatheringState === 'complete') { clearTimeout(timer); done(); }
  });
});

// Host: const link = await host();  show link.code;  later: await link.accept(answerCode);  await link.ready;
export async function host() {
  const link = open();
  await link.pc.setLocalDescription(await link.pc.createOffer());
  await gathered(link.pc);
  link.code = pack(link.pc.localDescription);
  link.accept = (answer) => link.pc.setRemoteDescription(unpack(answer));
  return link;
}

// Guest: const link = await join(offerCode);  show link.code;  await link.ready;
export async function join(offer) {
  const link = open();
  await link.pc.setRemoteDescription(unpack(offer));
  await link.pc.setLocalDescription(await link.pc.createAnswer());
  await gathered(link.pc);
  link.code = pack(link.pc.localDescription);
  return link;
}
```

QR codes, using the bundled libraries:

```js
import qrcode from '../../lib/qrcode.mjs';
const qr = qrcode(0, 'M'); qr.addData(text, 'Byte'); qr.make();
// qr.getModuleCount(), qr.isDark(row, col). Draw it with a white border 4 modules wide.

const found = jsQR(imageData.data, imageData.width, imageData.height); // found?.data is the text
```
