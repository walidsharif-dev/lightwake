# Lightwake

What would a night of robot movement look like as art?

**[Try Lightwake](https://walidsharif-dev.github.io/lightwake/)** · [Night Shift portfolio](https://walidsharif-dev.github.io/night-shift/) · [Walid Sharif](https://github.com/walidsharif-dev)

[![Lightwake running in a desktop browser](preview.jpg)](https://walidsharif-dev.github.io/lightwake/)


## How the print works

Each robot travels one cell per simulated second or waits in place. The example uses a real run of the Detour simulator with the central lane closed. Its three tracks cover 54 moves in 22 seconds. Five cells receive repeat visits.

A local, versioned URL fragment passes three tracks from Detour. Lightwake checks the starting cells, legal lane geometry, step letters and a 40-second cap per track. A malformed link opens the example and displays a notice. Nothing is uploaded.

The time slider trims all three histories at the same simulated second. A Catmull–Rom spline smooths each track. A seeded generator draws 92 threads per robot, with extra density where cells receive multiple visits. The same field bends the harbour contours and the thread bundles.

- **Tidal silk** wraps each route around two currents.
- **Lunar drift** projects the grid into a set of orbits.
- **Copper soundings** turns each lane into a skyline.

The print seed changes the shape and texture of the currents. It leaves the robot histories intact. Reset restores seed 207, Tidal silk and the full duration of the route that opened the page.

## Reading the result

A lit ring marks a repeat visit. A wait counts as a visit to the same cell. The counts below the print refer to the selected portion of the shift. The field can bend distant tracks across one another, so proximity in the artwork cannot establish a physical encounter. Seeded geometry repeats across renders. Pixel-level antialiasing can vary by browser.

Use **Download PNG** to export a 3,600 × 2,400 image with the current controls. The export is redrawn at full resolution on the visitor’s device.

## Next experiment

Compare two identical print seeds with and without a lane closure. Record where the extra visits occur and whether a viewer can locate those changes in each projection.

## Run and verify

Use Node.js 24. There are no package downloads, API keys or runtime dependencies. Run these commands from this repository.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

Open `dist/index.html` directly for this experiment. To follow links between projects, serve sibling folders under their repository names or use the published sites. The preview in the release bundle includes all six pages in one file.

The build checks syntax, runtime data types and model behaviour before producing a self-contained HTML page. The Pages workflow tests pull requests. It publishes successful builds from main when Pages uses GitHub Actions. The standalone browser entry point is `app.mjs`, and `engine.mjs` contains the calculation model.

## Credits

Part of Walid Sharif’s Night Shift, developed with AI assistance from OpenAI Codex. The fictional data, graphics and interface were created for this project. The GitHub mark identifies the profile link and belongs to GitHub. No third-party runtime libraries, tracking scripts or hosted fonts are included.
