# Touché · French Touch Studio

Chop a disco loop into eight slices, put a 909 kick underneath it and open the filter over eight bars. **Touché** is a browser studio for making French touch tracks, built with AI assistance by [Tim Geyssens](https://github.com/TimGeyssens).

[![Touché playing Pronto, Amore with the arrangement, eight sample slices, filter automation and master effects](docs/screenshots/studio.jpg)](docs/screenshots/studio.jpg)

## Run locally

Clone the project and serve its root with Python 3. The studio needs no build step, account or API key.

```sh
git clone https://github.com/TimGeyssens/Touch-.git
cd Touch-
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the studio](http://127.0.0.1:8000/) in a desktop browser. Press **Space** to play. The controls are in Dutch. For hosting, serve the same files over HTTPS so the browser can load the audio processor and request microphone access.

## Waldorf MiniWorks 4-Pole

Select **Filter FX → Geavanceerd** or [open the 4-Pole on Den Dust](http://127.0.0.1:8000/#4-pole). The filter runs after the curve you draw in the compact editor. Both use the same **Input**. Choose one track, **Sample + synths** or **Hele mix** for the whole mix.

[![MiniWorks 4-Pole with Paris Sweep on the disco sample and offbeat triggers on steps 3, 7, 11 and 15](docs/screenshots/4-pole.jpg)](docs/screenshots/4-pole.jpg)

1. **Hear the sweep.** In the linked demo, press **Luister lus** to repeat bars 9–16. **01 · Paris Sweep** filters just the disco sample. Toggle **4-Pole** to hear the drawn curve on its own. The **Filter FX** switch at the top bypasses both filters.
2. **Shape the sound.** Click a row or press **Mode**, then drag a knob up or down. Try **Cutoff** and **Resonance** first. **Shift** selects the orange functions. The 24 dB/octave low-pass filter has separate filter and volume envelopes and a tempo-syncable LFO. Use **Mix** to blend the panned, filtered signal with the original stereo input.
3. **Play the offbeat.** Choose **19 · Déclencheur**, set **Lus** to **1 maat** and select **Patroon… → Offbeat**. Steps 3, 7, 11 and 15 trigger the envelopes between the kicks. Toggle steps to change the rhythm. Each bar has its own triggers and the whole track shares one sound.

<details>
<summary>Save a sound, connect MIDI or export a pattern</summary>

- **Programs** · Slots 01–20 start as editable copies of the 20 Touché presets in 21–40. Use **Shift + Compare** to check an edit against the saved sound. Press **Shift + Store**, select a user slot with the arrows and press **Shift + Store** again. Save the studio project to keep your changes.
- **MIDI** · Choose **MIDI → Verbind MIDI** in a browser with Web MIDI support. The same panel imports and exports a single program or a 20-slot bank as a `.syx` file. Save the project to keep sync, gain, trigger level, mix and steps.
- **WAV** · Use **Manual Trigger** or **T** to audition the envelopes. Program the steps for export. The render includes the programmed triggers and leaves out live MIDI and manual presses.

</details>

## Try Pronto, Amore

1. Choose **Pronto, Amore** in the project menu or open [the arrangement](http://127.0.0.1:8000/#pronto-amore). The SP-1200 is active. Its **Bypass** button lets you hear the original loop.
2. Open [the SP-1200 at bar 17](http://127.0.0.1:8000/#sp-1200). Press **Solo maat** to loop just the sampler. Play the eight pads with **1–8**. Bank **B** shortens the slices and **C** plays them backwards.
3. Pick a pad, then click a step to place it. Click that step again to clear it. **Speel mix** plays the arrangement from the selected bar.
4. Return to **Studio** and click the gold **Filter FX** lane. Draw below the centre line to cut highs or above it to cut bass. **Luister lus** repeats the selection with the rest of the mix.

## Try Den Dust · Zottegem

Open [the 3:44 acid mix](http://127.0.0.1:8000/#den-dust). The 112-bar arrangement runs at 120 BPM. The sampler, TR-909, Juno-106, TB-303 and vocal are independently editable.

Press **Vanaf zang** to start at bar 7 or [open the vocal editor](http://127.0.0.1:8000/#den-dust-vocal). Choose **Korte zang…** to hear a cut in the mix, then **Speel zang** to hear it on its own. The two Miele takes appear in three forms.

| Vocal | Starting bars |
| --- | --- |
| Short “Oh oh oh” | 7, 24, 31, 40, 47, 61, 107 |
| Two-bar phrase ending on “geboren” | 13, 43, 91 |
| Full chorus (**Refrein** 1–4) | 17, 53, 81, 97 |

[![Den Dust vocal editor at bar 7 with the short vocal menu, four chorus buttons and the sliced Miele takes](docs/screenshots/den-dust-vocal.jpg)](docs/screenshots/den-dust-vocal.jpg)

Use **Vanaf acid** to hear the 16-bar bass solo, or [open the TB-303 at bar 65](http://127.0.0.1:8000/#den-dust-acid) and press **Space**. With **Auto FX** on, **Begin** and **Einde** set the filter movement relative to the Cutoff knob for each bar. **Vlak** clears that bar’s sweep. The [short mix](http://127.0.0.1:8000/#den-dust-kort) is still available by direct link.

The project menu also includes *Lady (Hear Me Tonight)* and *I Feel For You*. Choose **Nieuwe track** to start with a blank arrangement.

## Instrument panels

Select a track and click **Geavanceerd**. The compact editor and the full panel edit the same bar. Click any screenshot to inspect the controls.

| [SP-1200](1200/) · Sampler | [TR-909](909/) · Drums |
| --- | --- |
| [![SP-1200 with a waveform, eight faders, four pad banks and a step sequencer](docs/screenshots/sp-1200.jpg)](docs/screenshots/sp-1200.jpg) | [![TR-909 with eleven drum voices, kick controls and a sixteen-step pattern](docs/screenshots/tr-909.jpg)](docs/screenshots/tr-909.jpg) |
| Trim, tune or reverse individual pads. Record a pattern and switch between clean and 12-bit playback. | Shape the kick with **BD Punch**, tune each voice and add shuffle, flam or accents. |
| **[Juno-106](106/) · Chords** | **[TB-303](303/) · Bass** |
| [![Juno-106 showing the oscillator, filter, envelopes, chorus, keyboard and chord sequence](docs/screenshots/juno-106.jpg)](docs/screenshots/juno-106.jpg) | [![TB-303 with resonant filter, scope, step buttons and pitch keyboard](docs/screenshots/tb-303.jpg)](docs/screenshots/tb-303.jpg) |
| Play six voices, start with one of 16 patches and save your own sounds in the U bank. | Set pitch, accent and slide per step. Adjust cutoff and resonance while the pattern loops. |

## Filter automation

[![Pronto, Amore showing the eight-bar filter sweep and Master FX controls](docs/screenshots/filter-fx.jpg)](docs/screenshots/filter-fx.jpg)

Open [the eight-bar sweep](http://127.0.0.1:8000/#pronto-filter) and press **Luister lus**. Between bars 49 and 56 the filter opens, then cuts the low end. The kick and vocal stay dry because the route is set to **Sample + synths**. Click **Wah** to compare the preset, then use **Ongedaan maken** to restore the sweep.

## From a loop to a track

- **Arrangement** · Each block is one bar. Click to edit, Shift-click to toggle it, or use **Aan/uit** to paint several bars. Click a section name to loop it. **Volg** follows the playhead.
- **Disco Sampler** · Import a file, trim a loop and reorder its slices. **Loop** edits the shared pattern and **Maat** changes one bar. The YouTube button opens a separate tab for browser-approved tab audio capture in desktop Chrome.
- **Vocal** · Record with the microphone or import a take. Assign phrases to bars and blend the dry vocal with a 16-band vocoder following a melody or the Juno chords.
- **Master FX** · Adjust filter, resonance, sidechain, drive, delay and reverb. Hold **Shift** while dragging a knob for finer control.
- **Save and export** · The disk icon saves the project and imported audio in this browser’s IndexedDB. Reopen it from the project menu on the same origin. **Export WAV** renders the mix or a section in 44.1 kHz, 16-bit stereo. Each instrument panel also exports the selected bar.

## Audio and credits

The five hardware panels are independent software interpretations of the E-mu SP-1200, Roland TR-909, Juno-106 and TB-303, and [Waldorf MiniWorks 4-Pole](4pole/). The studio uses the Web Audio API. [Live playback](processor.js) and [WAV export](bounce.js) share the same [audio engine](music.js).

*Den Dust* pairs Gianni Riso’s *Disco Shy* with two vocal takes from Miele’s *Zottegem blues*. *Pronto, Amore* pairs Pino D’Angiò’s *Perdoni tenente* with Jocelyn Brown’s *Love’s Gonna Get You*. The *Lady* demo uses excerpts from Chic’s *Soup for One* and Modjo’s *Lady (Hear Me Tonight)*. The Bob Sinclar edit combines a sampled riff from *I Feel For You* with additional instrumentation. Open **?** in the studio for source details. Use audio you have permission to share when publishing a mix.

The Disco Sampler and SP-1200 share four record-based loops. Older synthetic loops remain in [samples](samples/) so saved sessions can still load them. The [fonts](fonts/) are included locally. Each typeface has a matching Open Font License file.

## Tests

With Node.js 22 or newer, run `npm test` from the repository root. The tests cover the instruments, bar editing, sample timing, filter automation, 4-Pole routing and triggers, MIDI and SysEx, vocal cuts, demo arrangements and WAV rendering. No npm dependencies are required.
