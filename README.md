# Swingverse • Free swing

A free-roam adaptation of [Swingverse](https://github.com/earthtojake/swingverse) by Thompson Labs LLC. This version uses the supplied browser build's city, shaders, camera, and movement code with a new skinned character, revised rope dynamics, and aerial moves. It uses a sunset gradient in place of the missing painting. There are no races, music tracks, or server dependencies.

## Play locally

Run `python3 -m http.server 4173 --bind 127.0.0.1 --directory swing.earthtojake.com/repaired` and visit http://127.0.0.1:4173 in a WebGL 2 browser.

- Hold **W + E** to launch. The starting roof is above most of the city. Keep holding through the first descent until a building comes within reach.
- Use **A / D** to steer. Hold **Shift** as the rope loads near the low point for one short pull per catch.
- Release **E** before the low point to keep diving, near the bottom for speed, or on the rise for height. Hold **E** again to catch a new line.
- A rising release can trigger an automatic flip. Press **F** for a front flip or **B** for a backflip while on the line to choose your next trick, or press either in free flight. The character needs enough clearance and time to rotate. A dive or a new catch interrupts the trick.
- **Q** dives, **Space** jumps or zips, **R** returns to the summit, and **Esc** opens the menu.

## Deployment and assets

Run `bash build.sh` to check the static files. Render can serve the static directory using render.yaml on master. Set up the Blueprint and verify swing.sajiid.me in Render.

The local suit mesh uses the CC0 MakeHuman [base mesh, morph targets and rig data](https://github.com/makehumancommunity/mpfb2/tree/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/src/mpfb/data). The mask, fabric panels, rig controller and movement poses are custom. The MIT game license and Barlow font license are in the static directory.
