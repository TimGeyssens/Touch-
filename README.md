# Touché · French Touch Studio

Make French touch tracks in your browser. Slice a disco loop, program drums and bass, add vocals and draw a filter sweep across the mix.

**[Open Touché](https://timgeyssens.github.io/Touch-/)** · **[Nederlandse handleiding](docs/handleiding.md)** · **[English user guide](docs/manual.md)** · [Sample credits](docs/manual.md#credits)

[![Touché showing the Pronto, Amore arrangement, sampler and master effects](docs/screenshots/studio.jpg)](docs/screenshots/studio.jpg)

## Try it

Open [Touché](https://timgeyssens.github.io/Touch-/) in a desktop browser and press **Space**. Click the project title to try one of five demos or choose **Nieuwe track** to start fresh. The controls are in Dutch.

- Open [Pronto, Amore](https://timgeyssens.github.io/Touch-/#sp-1200) and play the sampler pads with **1–8**.
- Build a 16-bar track with the walkthrough in [Dutch](docs/handleiding.md#je-eerste-16-maten) or [English](docs/manual.md#your-first-16-bars).
- Save an editable **`.touche`** project from the title menu. Choose **Export WAV** to share the audio.

Audition six [Italo disco loops](https://timgeyssens.github.io/Touch-/#italo-disco) in **Platenbak**. Click **Laad sample** to use a loop in your project.

Open the [1604-VLZ mixer](https://timgeyssens.github.io/Touch-/#mixer) to cut bass from the disco loop, drive the drums and place each track in stereo.

**Geavanceerd** opens the SP-1200, TR-909, Juno-106, TB-303, Vocalist VHM5, MiniWorks 4-Pole or [Alesis 3630 compressor](https://timgeyssens.github.io/Touch-/#3630). Use [Automatisering](https://timgeyssens.github.io/Touch-/#automatisering) to draw curves or record knob movements while the mix plays.

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/TimGeyssens/Touch-.git
cd Touch-
python3 -m http.server 8000 --bind localhost
```

Open `localhost:8000` in your browser to use your local copy.

## Development

Serve the repository root over HTTPS when hosting. No build step or npm dependencies are required. Run `npm test` with Node.js 22 or newer.

Built by [Tim Geyssens](https://github.com/TimGeyssens) with AI assistance.
