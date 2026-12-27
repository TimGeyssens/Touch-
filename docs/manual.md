# Touché · User guide

[Back to README](../README.md) · [Nederlandse handleiding](handleiding.md)

The studio controls are in Dutch. This guide uses the labels you see on screen. Build [your first 16 bars](#your-first-16-bars) or use the [demo projects](#demo-projects) to explore a particular sound.

| I want to… | Go to |
| --- | --- |
| Hear one part or loop a section | [Timeline and mixer](#timeline-and-mixer) |
| Repeat a pattern or a complete passage | [Copying bars](#copying-bars) |
| Cut a loop and play it on pads | [Disco Sampler and SP-1200](#disco-sampler-and-sp-1200) |
| Write drums, chords or a bass line | [TR-909](#tr-909) · [Juno-106](#juno-106) · [TB-303](#tb-303) |
| Record a voice or add harmonies | [Vocal and Vocalist](#vocal-and-vocalist) |
| Build a filter sweep or make the mix pump | [Filter FX and 4-Pole](#filter-fx-and-4-pole) · [Master FX](#master-fx) |
| Move a project or share the audio | [Saving and exporting](#saving-and-exporting) |
| Find a key or fix a problem | [Keyboard shortcuts](#keyboard-shortcuts) · [Troubleshooting](#troubleshooting) |

## Your first 16 bars

Open [Touché](https://timgeyssens.github.io/Touch-/) in a desktop browser. The demo links in this guide open the corresponding project or panel on GitHub Pages.

Start with a muffled disco loop, bring the drums in at bar 5 and open the filter all the way by bar 9.

1. **Start fresh.** Click the project title at the top left and choose **Nieuwe track**. Set the length beside **Arrangement** to **16 bars**. Leave the tempo at 124 BPM. Each bar contains four beats, each divided into four steps.
2. **Add the sample.** Choose **Disco Sample → Loop**. Click **Speel loop** to hear the loaded record, then **Stop solo**. In the loop view, click **In track** to fill the empty sampler lane. If the lane already has coloured blocks, the sample is already in the arrangement.
3. **Write a beat.** Click the first block in the **TR-909** row. Press **Solo maat** and click each step in the table below once. Listen as the beat takes shape, then press **Stop solo**.
4. **Repeat it.** Click **Kopiëren** above the timeline. Choose **TR-909** and set both **Vanaf maat** and **Aantal maten** to 1. Click **Kopieer**. Set **Naar maat** to 2 and **Aantal keer** to 15. Click **Plak** and close the copy panel.
5. **Leave space for the intro.** Choose **Aan/uit**. Drag across drum bars 1–4 to switch them off. Return to **Bewerk**.
6. **Open the filter.** Click bar 1 in the gold **Filter FX** row. Choose **Disco Sample** as the target, set the length to **8 maten** and click **Openen**. Press **Vanaf hier** to hear the transition into bar 9.

| TR-909 row | Steps in bar 1 | Listen for |
| --- | --- | --- |
| Kick | 1, 5, 9, 13 | A kick on every beat |
| Clap | 5, 13 | A clap on beats two and four |
| Closed hat | 3, 7, 11, 15 | A short tick between kicks |

**Try a variation.** Save your track with the disk icon first. Use **Aan/uit** to switch off just the drums in bar 8. Listen from bar 7. The kick drops out for one bar and comes back as the filter opens fully. Save this version under a different name.

## Timeline and mixer

The first five rows produce sound. The sixth, **Filter FX**, processes the sound you route to it. Click a block to edit it below the timeline. Click the **bar number** to move the playhead as well.

| Control | What it does |
| --- | --- |
| **Bewerk** | Select a block. Shift-click to toggle it. |
| **Aan/uit** | Paint along a single track. The first block determines whether you switch the following blocks on or off. Patterns are preserved. |
| **In track** | In bar view, include or exclude this bar of this instrument. An enabled block can still contain an empty pattern. |
| **Solo maat** | Loop one instrument for one bar, even if the lane is muted or the block is off. **Stop solo** returns to the previous playback position. |
| **M** and **S** | Mute or solo a track in the mix. Click **S** on both drums and bass to hear how they work together. |
| **Volg** | Let the editor follow playback. Click a block to stay on that bar. |
| **Ga naar…** | Jump to a section. Click a section name above the timeline to loop it. Click again to release the loop. |

Set the tempo between 75 and 165 BPM. Available lengths are 16, 32, 64, 96, 106 and 112 bars. Shortening a track hides the later bars. Increase the length to restore them.

**Geavanceerd** opens the corresponding hardware panel at the same bar. Use **Solo maat** to hear a pattern or **Speel mix** to play the arrangement from that bar. Choose **Studio** to return. Your edits carry over.

## Copying bars

Use **Kopiëren** above the timeline to preserve silences as well as notes. The source is gold. After **Kopieer**, the destination appears in blue.

1. Drag across the blocks of one instrument, or across the bar numbers for **Alle sporen**. In copy mode you can also click the first bar and Shift-click the last. For a precise range, enter the start in **Vanaf maat** and the length in **Aantal maten**.
2. Choose **Dupliceer** for one copy immediately after the selection. The new copy becomes the selection, ready for another duplicate.
3. To place it elsewhere, click **Kopieer**. Click the first destination bar or enter it in **Naar maat**. **Aantal keer** repeats the entire block. Check the highlighted range and click **Plak**.

| Goal | Selection | Action | Result |
| --- | --- | --- | --- |
| Repeat a bass bar | TB-303, bar 3, length 1 | Dupliceer | Bar 4 receives the same bass line |
| Use four drum bars twice | TR-909, bar 9, length 4 | Naar maat 17, 2 repeats | Only drums in bars 17–24 change |
| Repeat a whole passage | Alle sporen, bar 1, length 8 | Dupliceer | Bars 9–16 receive all instruments, silences and Filter FX |
| Reuse a sweep | Filter FX, bar 1, length 4 | Naar maat 13, 1 repeat | The curve and 4-Pole triggers appear in bars 13–16 |

**Pasting replaces the destination bars.** Later bars stay in place. Edit a copy independently of its source. Undo every repeat in one operation with **Ctrl/⌘ + Z**. If **Plak** is disabled, choose an earlier bar, fewer repeats or a longer track.

The small copy and paste icons **inside an instrument editor** copy a single pattern within that lane and switch the destination bar on. Use these to bring back a pattern from a disabled block.

## Disco Sampler and SP-1200

### Cut a loop

Click the record name to choose a built-in sample or the sleeve to enlarge its artwork. For your own audio, click **Import**. Try a WAV, MP3 or M4A under 150 MB. Supported formats depend on your browser.

1. Place **Start** on the first clear downbeat. Choose 1, 2, 4 or 8 bars. **Auto-loop** suggests a cut.
2. If you know the original tempo, enter it in **Bron-BPM** and click **Op maat**. At 120 BPM two bars last four seconds.
3. Click **Luister** and listen across the loop boundary. If the kick plays twice, move **Einde** slightly earlier. If there is a gap, check **Start** and the bar count.
4. Click **Gebruik sample** to commit the loop. Revisit the boundaries with **Trim**.

For tab audio you own or have permission to use, choose **YouTube** in desktop Chrome. Open the video in a separate tab. Click **Tabgeluid opnemen**, select that tab and enable **Tabbladaudio delen**. Play the video and return to stop recording. The limit is 45 seconds. The link opens the video. Recording starts when you share the tab’s audio.

### Arrange eight slices

Touché divides the source into eight slices. **Loop** edits their shared order. **Maat** overrides it for one bar. A standard two-bar loop has four slices per bar.

- Click the waveform or press **1–8** to audition slices. Drag a slice onto a pad to replace it. Drag between pads to swap positions.
- **Inspelen** enters a sequence one position at a time. Try **Patroon… → Disco cut** or **Stutter**. Compare versions with **A** and **B**. **Met beat** adds a 909 beat to the preview.
- **Pitch**, **Reverse** and **Trim** affect the whole source. **Reverse** plays each slice backwards. **Achterstevoren** in the pattern menu reverses the order.
- In a regular bar, **Reset** restores the shared order. In an SP bar it first removes the individual step pattern. Use **Begin** and **Einde** to sweep the sample filter in that bar. Listen in the mix with **Auto FX** enabled.

### Program the SP-1200

[![SP-1200 with eight pads, faders, a waveform and sixteen steps](screenshots/sp-1200.jpg)](screenshots/sp-1200.jpg)

Open [the SP-1200 at bar 17](https://timgeyssens.github.io/Touch-/#sp-1200) in *Pronto, Amore*. Pick a pad and click a step to place it. Click again to remove the hit. Each new hit cuts off the previous one. **Record** captures pad hits on the nearest sixteenth note. Press it again to finish.

Bank **A** starts with the original slices, **B** with short cuts and **C** with reversed slices. **Multi pitch** replaces bank **D** with eight pitches of the selected pad. Select a parameter on the left to assign the eight faders. **Start** and **End** trim one pad. **Tune** changes its pitch. The changes apply everywhere that pad plays.

Compare **12 bit**, **45 / 33** and **Clean** on the same pattern. **Bypass** plays the underlying sampler. Editing the SP reactivates it.

## TR-909

Click an instrument name to hear it. Each row has sixteen steps. Repeated clicks cycle through silence, hit, accent and silence again. **Wis** clears the current drum bar. **Reset** restores its default pattern. **Auto FX** can add fills to unedited bars. Manually edited bars retain the rhythm you programmed.

[![TR-909 with eleven drum voices and a sixteen-step sequencer](screenshots/tr-909.jpg)](screenshots/tr-909.jpg)

Under **Geavanceerd**, choose a voice at the top. Adjust **Level**, **Tune** and **Decay**. The small **M** and **S** buttons act on a single drum sound. **Clear** clears just the selected row.

- **BD Punch** controls the same setting as **Kick Punch** in the studio. Increase it while listening to the bass. If the low end becomes muddy, shorten the kick’s **Decay** first.
- **Shuffle** adjusts timing. **Flam** places a double hit. **Flam time** sets the separation.
- **Accent** selects a separate accent row. **Total accent** sets its strength. Sound settings apply across the track.

## Juno-106

Choose a chord for the bar under **Akkoord**. Enable a few steps in **Chord**. A second click adds an accent. Try a short **Release** for stabs, then turn up **Chorus** for width.

[![Juno-106 with patch banks, faders, keys and a chord sequence](screenshots/juno-106.jpg)](screenshots/juno-106.jpg)

Under **Geavanceerd**, choose bank **A** or **B** and a number from **1–8**. Selecting a patch or moving a fader activates the six-voice synth for the entire track. Press **Write** and a number to save the sound in bank **U**. Save the project afterwards.

To change the chord on **one step**, press **Inspelen** and choose the step. Play one or more keys together and release them. The notes are stored and the editor advances. **Rust** enters a rest. Active steps without their own notes follow the bar’s chord.

## TB-303

Click an empty **Note** step to add the root note. Choose another pitch from the menu. Click the selected step again for a rest. **Grondtoon** transposes the pattern in this bar. **Accent** emphasises a note. **Slide** glides into the next one.

[![TB-303 with tone controls, steps, a keyboard, Accent and Slide](screenshots/tb-303.jpg)](screenshots/tb-303.jpg)

Open [the Miele acid solo at bar 65](https://timgeyssens.github.io/Touch-/#den-dust-acid). Turn on **Solo maat**. Lower **Cutoff**, raise **Resonance** a little and adjust **Env mod**. Use **Decay** to hear how long the filter stays open after each attack.

In this demo, **Cutoff · maat** shows two offsets from the main Cutoff knob. Set **Begin** to −20 and **Einde** to +20. **Vlak** clears that bar’s movement. Switch **Auto FX** off to compare. For a new track without this row, route [Filter FX](#filter-fx-and-4-pole) to the TB-303 alone.

In **Geavanceerd**, choosing a pattern from the **Pattern** display replaces the selected bar. Sound settings affect the whole track. Use **R** for a rest, **V** for accent, **B** for slide and **−** or **+** for octave shifts.

## Vocal and Vocalist

### Record and place a voice

1. Choose a bar in **Vocal**. Click **Import** for a file or **Opnemen → Start opname** for the microphone. Wear headphones to keep the beat out of the take. Recording stops after 30 seconds at most.
2. Select the full phrase and allow enough bars. **Behoud toonhoogte** preserves pitch and pads short takes with silence. Long takes can be trimmed. Check the final syllable with **Luister**, then choose **Gebruik zang**.
3. Click a numbered section of the waveform to assign that fragment to the selected bar. This also enables the block. Hear the phrase with **Speel zang** or a single bar with **Solo maat**.
4. To repeat a two-bar phrase, copy both **Vocal** blocks together. Place just one fragment later for a short response.

[![Miele vocal editor with the short vocal menu and four chorus buttons](screenshots/den-dust-vocal.jpg)](screenshots/den-dust-vocal.jpg)

### Turn one voice into a choir

Choose **16 banden** in the compact editor for the classic vocoder. **Melodie** follows eight pitches per bar. **Juno** follows the chords even when the synth is muted. **Mix** controls how much of the original voice remains audible.

Open [the Vocalist at bar 17](https://timgeyssens.github.io/Touch-/#vocalist) or choose **Vocal → Geavanceerd**. The direct link loads **002 · Paris Choir**. Click **Speel zang** and compare the four buttons under the display.

[![DigiTech Vocalist VHM5 with Paris Choir and four variation buttons](screenshots/vocalist.jpg)](screenshots/vocalist.jpg)

| Variation | Listen for |
| --- | --- |
| 1 · Vocoder | Up to four voices follow the Juno notes. |
| 2 · Chordal | Harmonies move around the singer within the current chord. |
| 3 · Detune | Slight pitch differences widen the voice. |
| 4 · 16 banden | The voice shapes the sound of a synth chord. |

Balance the original with **Vocal** and the added voices with **Effect**. Use **Bypass** to hear the dry take. Click **Speel mix** and check whether you can still make out the words.

- In **Vocoder**, play up to four keys on the panel to set a chord for the current bar. Set **Bron** to **Juno-106** to follow the synth again.
- **Scalic** follows a scale, **Chromatic** uses fixed intervals and **Pitch Correct** moves the voice towards the selected scale. The **Parameter** pad selects and changes settings.
- Each of the twelve programs has four variations. **Store** saves them together in one of 128 user slots. Save the project afterwards.
- **Utility → Verbind MIDI** connects a keyboard in browsers with Web MIDI support. Live MIDI notes are temporary. Enter chords with the panel keys to keep them in the WAV export.

## Filter FX and 4-Pole

### Draw an eight-bar build

Open [the Pronto, Amore filter sweep](https://timgeyssens.github.io/Touch-/#pronto-filter) or click bar 49 in **Filter FX** in that project. Select **8 maten** and **Luister lus**. You hear bars 49–56 with all active parts. **Vanaf hier** continues past the selection so you can check the transition.

[![Filter FX displaying the eight-bar curve beside Master FX](screenshots/filter-fx.jpg)](screenshots/filter-fx.jpg)

The centre line passes the sound through. **Below centre**, a low-pass filter removes highs. **Above centre**, a high-pass filter removes bass. Drag to draw. Hold **Alt** while drawing to return to the centre line. With the graph focused, **← / →** selects a beat and **↑ / ↓** adjusts its value.

Choose 1, 2, 4, 8 or 16 bars and apply a shape.

| Control | Result |
| --- | --- |
| **Openen** / **Sluiten** | Gradually restore or remove treble. |
| **Bas weg** / **Bas terug** | Remove or restore bass. |
| **Wah** | Repeat a filter movement in every selected bar. |
| **Wis** | Clear the drawn curve in the selection. |

The target and **Resonantie** apply across the filter lane. **Sample + synths** leaves drums and vocals outside this processing. Choose **Hele mix** to include the kick. For a sharp drop, apply **Bas weg** in the bars leading up to it, then leave the first bar of the drop clear.

### Waldorf MiniWorks 4-Pole

Open [the 4-Pole at bar 9](https://timgeyssens.github.io/Touch-/#4-pole) or choose **Filter FX → Geavanceerd**. The unit runs after the drawn curve and shares its input. The **4-Pole** switch bypasses the hardware panel alone. The main **Filter FX** switch controls both stages.

[![MiniWorks 4-Pole controls, program memory and trigger pattern](screenshots/4-pole.jpg)](screenshots/4-pole.jpg)

1. Start with **01 · Paris Sweep**. Choose a row with **Mode** or click it. Drag **Cutoff** and **Resonance**. **Shift** selects the orange functions. **Mix** blends the filtered signal with the original input.
2. Choose **19 · Déclencheur**, set **Lus** to **1 maat** and select **Patroon… → Offbeat**. Steps 3, 7, 11 and 15 trigger the filter and volume envelopes between kicks. Edit the steps per bar. The sound is shared.
3. **Shift + Compare** lets you check the saved sound. Press **Shift + Store**, select slot 01–20 and confirm with **Shift + Store**. Factory programs remain in 21–40.

**MIDI → Verbind MIDI** connects a controller. The MIDI panel also exchanges a program or a bank of twenty sounds as a SysEx file. **Shift + Dump** exports the current sound. Save the project as well to keep steps and settings such as sync, gain and mix. **Manual Trigger** or **T** auditions the envelopes. Program the steps you want to hear on export.

## Master FX

Three switches control different parts of the sound. Check one layer at a time when comparing changes.

| Switch | What changes |
| --- | --- |
| **Auto FX** | Automatic drum fills, bar-level sampler and TB-303 filter movements and programmed mix filter changes |
| **Filter FX** | The drawn curve and 4-Pole on the selected input |
| **Master FX** | The effects rack next to the instrument editor |

Start with **Sidechain** low. Raise it while the kick and sample play together. The sample and synths briefly dip with each kick. **Filter** and **Resonance** shape the same group. Add **Delay** or **Reverb** for space. **Drive** colours the mix. Compare with the **Master FX** power switch and set the output level with **Master**.

Drag a knob up or down. Hold **Shift** for smaller changes. Double-click to restore its default.

## Saving and exporting

| What do you need? | Choose | Result |
| --- | --- | --- |
| A session for later on this computer | Disk icon or **Ctrl/⌘ + S** | Project and custom audio in this browser’s storage at the current web address |
| An editable arrangement | Project title → **Projectbestand → Exporteren** | A `.touche` file with bars, tempo, sounds, mixer and effects, without audio |
| A finished mix or section | **Export WAV → Volledige track** or a section → **Maak WAV** | Stereo 44.1 kHz, 16-bit WAV of audible tracks and active effects |
| A single bar of audio | **Geavanceerd → WAV** | The selected instrument bar. From Filter FX this exports one bar of the filtered mix. |

### Save locally

Click the disk icon, name the project and choose **Opslaan**. Reusing the name replaces the previous save. Pick a different name for each version. Reopen a session from the title menu under **In deze browser**. Export a copy before clearing your browser data.

### Move to another computer

1. Click the project title and choose **Exporteren**. You can also use **Export WAV → Arrangement als .touche**.
2. If you used custom audio, download the WAV files offered under **Eigen fragmenten**. Keep them with the project. Touché recognises the exact trimmed clips. A longer original or a recompressed file can differ.
3. Open Touché on the other computer. Drop the project into the studio or click the title and select **Importeren**. Built-in samples load automatically.
4. If **Koppel eigen fragmenten** appears, select the matching WAV for **Disco Sample** and/or **Vocal**. Wait for each to show **Gekoppeld**, then click **Open arrangement**.
5. Check the result and save it locally if desired. If you opened the wrong project, immediately use **Ongedaan maken** to return to the previous session.

Before rendering a WAV, check **M** and **S** on the lanes and inside the TR-909. Select the section explicitly in the export window. Program any live notes or triggers you want to hear in the file.

## Demo projects

Click a link to open a demo, then press play to hear it.

| Demo | BPM | Bars | Try this |
| --- | ---: | ---: | --- |
| [Lady (Hear Me Tonight)](https://timgeyssens.github.io/Touch-/) | 126 | 112 | Open [the first vocal](https://timgeyssens.github.io/Touch-/#lady-vocal) at bar 13. Compare **Speel zang** with the mix. |
| [Pronto, Amore](https://timgeyssens.github.io/Touch-/#pronto-amore) | 124 | 96 | Compare the SP-1200 with **Bypass**, then hear the filter in bars 49–56. |
| [Miele - Dust acid mix](https://timgeyssens.github.io/Touch-/#miele-dust-acid-mix) | 120 | 112 | Compare [short vocals](https://timgeyssens.github.io/Touch-/#den-dust-vocal) with [chorus 2](https://timgeyssens.github.io/Touch-/#miele-dust-hook). **Vanaf acid** starts the bass solo at bar 65. |
| [Hot For You · Disco Edit](https://timgeyssens.github.io/Touch-/#hot-for-you) | 126 | 112 | Jump from [the first build](https://timgeyssens.github.io/Touch-/#hot-for-you-build) to [drop 1](https://timgeyssens.github.io/Touch-/#hot-for-you-drop) and compare [the second build](https://timgeyssens.github.io/Touch-/#hot-for-you-build-2) with [drop 2](https://timgeyssens.github.io/Touch-/#hot-for-you-drop-2). |
| [Bob Sinclar – I Feel For You](https://timgeyssens.github.io/Touch-/#i-feel-for-you) | 130 | 106 | Choose bar 7 and alternate between soloing the vocal and hearing it in the mix. |

In **Miele**, short cuts appear at bars 7, 24, 31, 40, 47, 61 and 107. Two-bar phrases start at 13, 43 and 91. **Refrein** jumps to 17, 53, 81 or 97. There is also a [short version](https://timgeyssens.github.io/Touch-/#den-dust-kort).

In **Hot For You**, the disco loop plays through 109 of the 112 bars. The vocal occupies twelve. Listen at bars 25 and 73 for the filter builds leading into the drops at 33 and 81.

## Keyboard shortcuts

Click outside any input field first. Use **⌘** on Mac or **Ctrl** on Windows and Linux.

| Key | In the studio |
| --- | --- |
| Space | Play or pause. In a hardware panel, start or stop the selected loop. |
| Esc | Exit copy mode or the enlarged sampler first. In the regular studio view, stop playback. |
| ← / → | Previous or next bar |
| L | Start or stop the selected bar, sampler loop or filter range |
| 1–8 | Play slices or pads from the active SP bank |
| Ctrl/⌘ + C or V | Copy or paste a selection. Outside copy mode, act on a single instrument bar. |
| Ctrl/⌘ + D | Duplicate the selection or current bar immediately after it |
| Ctrl/⌘ + Z | Undo |
| Ctrl/⌘ + Shift + Z | Redo |
| Ctrl/⌘ + S | Save locally |

On the Juno-106 and TB-303 play notes with **A W S E D F T G Y H U J K**. Use **Z** and **X** to change octave on the Juno.

## Troubleshooting

| Problem | First check |
| --- | --- |
| The studio loads but I hear nothing | Open [Touché on GitHub Pages](https://timgeyssens.github.io/Touch-/). Wait for the samples to load and click play. Check **Master**. |
| A bar plays solo but disappears in the mix | Check **In track**, the fader, **M** and all active **S** buttons. For drums, check the TR-909 as well. |
| One section keeps repeating | Click the highlighted section name again. Stop any active solo or filter loop. |
| My new slice order has no effect in some bars | Check for local slices or SP steps in those bars. Compare with **Bypass** and listen in bar view. |
| I still hear filtering with Auto FX off | Check **Filter FX**, the 4-Pole and **Master FX** separately. |
| The last word of a take is missing | Check **Einde**, select more bars and preview the entire phrase before choosing **Gebruik zang**. |
| My project is missing from the list | Use the same browser, profile and web address, including the port. Or import your `.touche` file. |
| My project file is rejected | Select a Touché-exported `.touche` file of up to 4 MB. Audio files use **Import** on the corresponding lane. |

## Credits

The panels are independent software interpretations of the E-mu SP-1200, Roland TR-909, Juno-106 and TB-303, DigiTech Vocalist VHM5 and Waldorf MiniWorks 4-Pole. [Live playback](../processor.js) and [WAV rendering](../bounce.js) share the same [audio engine](../music.js).

| Demo | Recordings used |
| --- | --- |
| Lady (Hear Me Tonight) | Chic’s *Soup for One* and the title phrase from Modjo’s *Lady (Hear Me Tonight)* |
| Pronto, Amore | Pino D’Angiò’s *Perdoni tenente* and Jocelyn Brown’s *Love’s Gonna Get You* |
| Miele - Dust acid mix | Gianni Riso’s *Disco Shy* and two vocal takes from Miele’s *Zottegem blues* |
| Hot For You · Disco Edit | Aretha Franklin’s *Get It Right* and Karen Young’s *Hot For You* |
| I Feel For You | A sampled riff from Bob Sinclar’s *I Feel For You* with additional instrumentation |

The [sleeve credits](covers.md) list each release and artwork source. Older synthetic loops remain in [samples](../samples/) for compatibility with saved sessions. The bundled [fonts](../fonts/) include their Open Font License files. Use audio you have permission to share when publishing a mix.

[Back to contents](#touché--user-guide) · [README](../README.md)
