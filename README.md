# Elite Cricket 3D

HTML5 + Three.js (r128, bundled in `lib/`) cricket game. No build step, no external requests.

## Run locally
Serve the folder (`python3 -m http.server`) and open `http://localhost:8000`.

## Deploy to GitHub Pages
1. Push this folder's contents to a repo. 2. Settings > Pages > deploy from branch `main`, root. 3. Open the Pages URL.

## Embed in Blogger
`<iframe src="https://YOUR-USER.github.io/YOUR-REPO/" width="100%" height="560" style="border:0" allow="fullscreen" allowfullscreen></iframe>`

## Controls
Touch: tap = drive, swipe left = pull, right = cover, up = loft, down = defend, or use the buttons.
Keyboard: Space drive, A pull, D cover, E cut, W loft, S defend, C camera, hold arrows to aim.
Press when the timing bar turns green. Settings and best score are saved in localStorage.

## Not yet built
Tournament and World Cup modes, team selection, toss, bowling as the player, replays, run-outs, wide/no-ball variety, skeletal animation, and a photoreal face. Models are procedural Three.js geometry.
