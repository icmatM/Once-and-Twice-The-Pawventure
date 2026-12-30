# Once & Twice · The Pawventure

## 🎮 [PLAY THE GAME](https://icmatm.github.io/Once-and-Twice-The-Pawventure/)

Click the link above to play directly in your browser. No download or installation required.

**Recommended:** Desktop or laptop with a keyboard, mouse, and WebGL 2 support.

---
A single-player, third-person puzzle adventure built with native WebGL 2 and JavaScript for Individual Lab 3.

![Once in her teal collar and Twice with her pink bow in the garden](cover.png)

Two pups have wandered away from home. Nhaieah Once is the cautious black-and-white explorer who can sniff out buried bones. Whishieah Twice, the fluffy white pup with the pink bow, clears the way with a bark and a determined shove. Switch between them to find 12 golden bones and bring both girls home.

## Run the game

1. Extract the complete project. Keep the files together.
2. Open `index.html` in a desktop browser. Enable graphics acceleration for the full WebGL 2 version. Use a keyboard and mouse.
3. Select **Start adventure**. Follow the gold paw to the first sparkling mound. Press **Q** as Once, then **E** to collect the bone.

All game assets are local. No framework, build tool, account or API key is required. If a browser restricts local assets or file-based saves, run a local server from this directory with Python 3.

```sh
python -m http.server 8000
```

Open [the local game](http://localhost:8000/) and use the same address when returning. Stop the server with Ctrl+C. The separately distributed single-file HTML edition embeds the same code, music, font and font license.

## Controls

| Input | Action |
| --- | --- |
| W A S D or arrow keys | Move relative to the view |
| Left mouse drag | Orbit and tilt the camera |
| R | Reset the camera toward the gate |
| Space | Jump while moving |
| Tab or the dog button | Swap which dog leads at the current position |
| Q | Sniff as Once or bark as Twice |
| E | Collect, push, light a lantern or enter a gate |
| Esc | Pause, return or resume |
| Speaker button | Toggle music and effects |

The colored diamond identifies the leader. The second dog follows the recent path automatically. Both share their discoveries. A gold paw marks the next target. During the lantern puzzle, the dots above each light are the clue.

## Chapters

| Chapter | Challenge |
| --- | --- |
| Enchanted Garden | Learn to sniff and collect, then bark at the thorns on the bridge. |
| Mysterious Forest | Push a crate along its rail until it rests on the gold pad. |
| Haunted Mansion | Jump over the fallen log and work out the order of the three lanterns. |
| Journey Home | Combine the crate, thorns, jump and lantern puzzles to unlock the final gate. |

Each area contains two buried bones and one loose bone. Collect all three and solve the local obstacles. Approach the flower gate and press E. The last gate opens the victory screen.

<details>
<summary>Hints if you get stuck</summary>

- Stand by the sprout and sparkling soil. Once must sniff first. Either dog can collect the exposed bone.
- With the default camera, stand to the right of the crate as Twice. Press E, walk toward the crate, and push again. The pad is on the left.
- Approach the thorns from the starting bank and press Q as Twice.
- To clear the log, hold the movement key toward the opposite bank and press Space just before the log.
- Start with the lantern that has one dot, then two, then three. The mansion sequence is Sun, Rose, Sky. The journey home sequence is Sky, Sun, Rose. An incorrect unlit lantern resets the sequence.
- Esc opens the restart option for the current chapter.

</details>

## Saving

The game stores the current chapter, active dog, discovered and collected bones, obstacles and lantern progress under `pawventure-v1` in browser local storage. The mute preference has its own key. Continue resumes at the chapter entrance with the saved puzzle state. Finishing the final gate clears the run. No data is sent to a server. Saves are local to a particular browser and origin. They may be unavailable in private mode or when opening files directly.

## Graphics and simulation
 
Version 2 uses WebGL 2 by default. If the browser cannot create that context, a JavaScript triangle rasterizer presents the same scenes via Canvas 2D. It shares the models, camera, controls and rules. The software mode uses simpler lighting, caches the stationary background and reduces resolution on slow devices. Its canvas label identifies the renderer. The software path does not demonstrate WebGL itself, so use a WebGL 2 capable browser for the graphics lab demo.

- **Geometry** — The renderer generates indexed spheres, cylinders, cones and boxes. Nested transforms assemble the dog models. A seeded landscape generator places trees, flowers, buildings and fences.
- **WebGL 2** — A vertex array object holds the mesh attributes. Each instance supplies a model matrix and color. The renderer groups matching meshes into instanced draw calls. Static scenery is generated once per chapter and moving pieces are appended each frame.
- **Shaders** — The first pass writes a directional shadow map into a depth texture. The second pass projects vertices with the perspective and view matrices, transforms normals, samples the shadow map and blends diffuse light with distance fog. A separate shader draws the gradient sky.
- **Movement** — The animation loop uses short time steps for gravity and collision checks. Axis-separated movement lets the leader slide along fences. The river, bridge, log, crate and gate each have collision rules. A short trail guides the companion.
- **Animation and audio** — Local rotations drive footsteps, tail wags, head tilts, blinking and ability poses. The music starts after input. Short synthesized effects accompany actions.

## Project files

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Canvas, title, controls, dialogs and in-game interface |
| `renderer.js` | Matrix math, camera, mesh construction, shaders and draw calls |
| `dogs.js` | Articulated dogs, bones and sparkles |
| `garden.js` | Chapter palettes, buildings, foliage, bridge and particles |
| `game.js` | Input, rules, animation loop, UI, sound and local progress |
| `test.cjs` | Optional headless playthrough using Node.js |
| `garden.mp3` | Original instrumental soundtrack generated with OpenAI Sound |
| `nunito.ttf`, `OFL.txt` | Nunito Bold by the Nunito Project Authors, SIL Open Font License 1.1 |
| `cover.png` | A render of the two in-game models for this README |

## Verification

With a recent Node.js installation, run the optional test from the project directory.

```sh
node test.cjs
```

The test drives keyboard handlers and movement across all four maps. It checks blocked crossings, dog abilities, collecting, jumping, the pause menu, continuing a run, incorrect lantern inputs and the final victory. It substitutes lightweight objects for the DOM and GL interface. It cannot check browser rendering, actual keyboard focus, audio playback or persistent storage across sessions.

For a desktop check, start a game, rotate and reset the camera, toggle sound, collect a bone, reload and continue. Confirm the saved count, then play through to the victory screen. If WebGL 2 is unavailable, the game selects its software renderer automatically. Check graphics acceleration and the graphics driver to restore WebGL 2. For a slow device, reduce the browser window size. The game is designed for landscape desktop play.

## Repository setup

Place the extracted files in the repository root so GitHub displays the README and its cover image. Keep filename capitalization intact. The game can be served by a static host using the root `index.html`. No server-side application is needed.
