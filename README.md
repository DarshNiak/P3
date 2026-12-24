# Shh… We're Moving! (prototype)

Two clumsy trolls carry a whole house down the road. The family is still inside and must not notice.

The full design, milestones and rules are in [`PRD.md`](PRD.md). **Read it before changing code.**

## Play

Once Pages is on: <https://darshniak.github.io/P3/>

- **Phone:** one thumb each. Hold to walk, slide up or down to lift your side, let go to stop.
- **PC:** the house walks by itself. Left side `W` / `S`, right side `↑` / `↓`, hold `Space` to stop.

## Run it locally

There is no build step. Serve the folder with any static server and open it:

```bash
python3 -m http.server 8000
```

Tests need Node 22 or later and no packages:

```bash
npm test
```

Test hooks: `?debug=1` shows fps, tilt, notice and distance. `?auto=good`, `?auto=average` and `?auto=none` make the
game play itself; add `&seed=3` for a repeatable run.

## Publishing

`.github/workflows/deploy.yml` runs the tests on every push, then copies the game files unchanged to the `gh-pages`
branch. To switch the site on (once): **Settings → Pages → Deploy from a branch → `gh-pages` / root**.
Raise `BUILD` in `src/build.js` on every deploy. The title screen shows it.
