# Lightwake · Generative art from robot routes

Take the same three paths through Tidal silk, Lunar drift and Copper soundings. The projection changes while the underlying run stays at 54 moves.

**[Try Lightwake](https://walidsharif-dev.github.io/lightwake/)** · [Watch the 36-second film](https://walidsharif-dev.github.io/lightwake/watch.html) · [Transcript](media/TRANSCRIPT.md) · [Release notes](RELEASE.md)

[![Three threads of blue, gold and turquoise light sweeping across a dark field](media/cover.jpg)](https://walidsharif-dev.github.io/lightwake/)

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

The seeded generator uses the [Mulberry32 algorithm described by Tommy Ettinger](https://gist.github.com/tommyettinger/46a874533244883189143505d203312c).

## What does a brighter print mean?

In [Detour](https://walidsharif-dev.github.io/detour/), start with Bay 04. Send three shifts to Lightwake. Keep Tidal silk, seed 207 and the full duration of each run.

| Lane change | Moves | Cells visited more than once |
| --- | ---: | ---: |
| Open | 48 | 0 |
| Close (6, 4) | 54 | 5 |
| Also close (6, 1) | 72 | 12 |

The last shift includes one wait. The artwork records a second visit even when a robot stays still. To distinguish a wait from two different vehicles passing through one cell, replay the shift in Detour.

[Innovation Laboratory](https://walidsharif.com/lab/)

## Run and verify

Use Node.js 24. The build needs no package downloads, hosted model or API key.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

[The model](engine.mjs) calculates the result. [The interface](app.mjs) reads inputs and draws the view. [The build](build.mjs) combines both with the styles and shell into `dist/index.html`. Open that file directly for a single experiment. For the full journey, serve sibling project folders under their repository names. [Setup and feedback](CONTRIBUTING.md) explains how.

[Full screenshot](preview.jpg) · [Animated excerpt](media/preview.webp) · [Download MP4](media/demo.mp4) · [English captions](media/demo.vtt)

## What comes next

Send an open and a closed shift from Detour. Hold the seed at 207 and record moves and revisited cells for both. Describe what the print conceals.

[Roadmap](ROADMAP.md) · [Issues](https://github.com/walidsharif-dev/lightwake/issues) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [Editorial Policy](https://walidsharif.com/editorial-policy/)

## Credits

This fictional experiment is part of [Night Shift](https://walidsharif-dev.github.io/night-shift/), a portfolio by [Walid Sharif](https://walidsharif.com/) in Perth, Western Australia. The project uses simulated data. The GitHub mark identifies the profile link and belongs to GitHub. The recording shows the local application with simulated inputs. The code and artwork have no general reuse licence.
