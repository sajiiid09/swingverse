# Swingverse • Free swing
Adaptation of [Swingverse](https://github.com/earthtojake/swingverse) by Thompson Labs LLC from a supplied browser build. Uses the supplied city, shaders, and movement with a single custom spider-themed avatar and a sunset gradient fallback. No racing, leaderboard, music tracks or server dependencies.

Run `python3 -m http.server 4173 --bind 127.0.0.1 --directory swing.earthtojake.com/repaired` and visit http://127.0.0.1:4173 in a WebGL 2 browser.

Hold W and E to launch, release E to let go, and press E again to catch another line. Move with WASD, jump with Space, dive with Q and restart on the rooftop with R. Esc opens the menu.

Render can serve the static directory using render.yaml on master. Set up the Blueprint and verify swing.sajiid.me in Render. No scene server or external models are required.
