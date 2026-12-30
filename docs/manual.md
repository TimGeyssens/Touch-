# Touché · User guide

[Back to README](../README.md) · [Nederlandse handleiding](handleiding.md)

The studio controls are in Dutch. This guide uses the labels you see on screen. Build [your first 16 bars](#your-first-16-bars) or use the [demo projects](#demo-projects) to explore a particular sound.

| I want to… | Go to |
| --- | --- |
| Clear space for bass, pan tracks or set effect sends | [1604-VLZ mixer](#mackie-1604-vlz) |
| Hear one part or loop a section | [Timeline and mixer](#timeline-and-mixer) |
| Repeat a pattern or a complete passage | [Copying bars](#copying-bars) |
| Check what changes for a bar or the whole track | [Instrument overview](#instrument-overview) |
| Cut a loop and play it on pads | [Disco Sampler and SP-1200](#disco-sampler-and-sp-1200) |
| Write drums, chords or a bass line | [TR-909](#tr-909) · [Juno-106](#juno-106) · [TB-303](#tb-303) |
| Record a voice or add harmonies | [Vocal and Vocalist](#vocal-and-vocalist) |
| Build a filter sweep or make the mix pump | [Filter FX and 4-Pole](#filter-fx-and-4-pole) · [Master FX](#master-fx) |
| Compress the mix or record knob movements | [Alesis 3630](#alesis-3630) · [Automation](#automation) |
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

### Mackie 1604-VLZ

Click **Mixer** at the top to mix your own track. The [Pronto, Amore mixer demo](https://timgeyssens.github.io/Touch-/#mixer) opens a separate copy at bar 17. Click **Afspelen** and compare with **Bypass**. The demo rolls off the sample bass, adds drive to the drums and places the Juno a little to the left.

**Make room for the kick and the TB-303**

1. Click **S** on **Disco Sample**, **TR-909** and **TB-303** together.
2. Engage **Low Cut** on the sample. Lower **Lo** to about −6 dB if the original bass still gets in the way. Compare with **Byp** on the first strip.
3. Add a little **Drive** to the TR-909. Match the volume with the fader, then click **Solo uit** to check the whole track.

| Control | What it does |
| --- | --- |
| **Gain** and **Drive** | Gain adjusts the input from −20 to +20 dB. Pushing the preamp rounds off loud peaks. The red lamp warns of high input levels. Drive adds extra saturation. |
| **Low Cut**, **Lo** and **Hi** | Low Cut rolls off frequencies below 75 Hz at 18 dB per octave. Lo and Hi adjust the shelves at 80 Hz and 12 kHz by up to 15 dB in either direction. |
| **Mid** and **Freq** | Set Mid to +6 dB and sweep Freq from 100 Hz to 8 kHz to locate a troublesome sound. Then turn Mid below 0 dB. Freq has no audible effect with Mid at 0 dB. |
| **Delay** and **Reverb** | The gold knobs send part of the channel signal after the fader to each effect. **FX Returns** on the right adjusts the total effect levels and follows **Master FX**. If the effect is silent, check the send, return and Master FX power. |
| **Pan**, **M**, **S** and fader | Balance the stereo signal, mute, solo or adjust the volume. Mute, solo and faders follow the same controls in the arrangement. **Solo uit** clears all solos. |
| **Byp** and **Bypass** | Compare one strip or all five with the neutral settings. Faders, mute, solo and Master FX remain active. By default the drums send nothing and the other four channels send their full signal to both effects. |
| **Main mix** and meters | Main mix controls the master volume. The LED meters follow the signal after the faders. The needles show the stereo output with 0 VU at −9 dBFS RMS. |

Drag vertically, hold **Shift** for fine adjustment or double-click a knob to reset it. Use **Opnemen** during playback and **Curve bewerken** to edit the last movement. Switches keep a fixed setting. Click **Studio** to return to the arrangement.

Touché adapts the 1604-VLZ to the five existing stereo tracks. Filter FX remains an effects lane. Projects store mixer settings and curves. **Export WAV** applies them to the render.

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

## Instrument overview

Select a bar and click **Geavanceerd**. The editor and the panel work on the same project. Pick an instrument below for its instructions or follow a function link to jump straight to its controls.

| Instrument | Per bar | Across the track |
| --- | --- | --- |
| [Disco Sampler / SP-1200](#disco-sampler-and-sp-1200) | [Slice order](#arrange-eight-slices), SP steps and sample filter | Source, pitch, direction and [individual pad settings](#the-eight-sp-1200-faders) |
| [TR-909](#tr-909) | Hits, [accents and fills](#accents-and-fills) | [Drum sounds, punch and shuffle](#drum-sounds-and-timing) |
| [Juno-106](#juno-106) | [Chord, custom notes and length](#chords-and-custom-notes) | [Patch, filter and chorus](#from-waveform-to-chord-sound) |
| [TB-303](#tb-303) | [Notes, root, accent and slide](#edit-a-bass-line-step-by-step) plus any cutoff movement | [Waveform, filter, gate and drive](#shaping-the-tb-303-sound) |
| [Vocal / Vocalist](#vocal-and-vocalist) | [Vocal fragment](#record-and-place-a-voice), melody and panel chord | Recording, [vocal mode](#the-seven-vocal-modes) and [voice mix](#mixing-and-saving-voices) |
| [Filter FX / 4-Pole](#filter-fx-and-4-pole) | [Drawn curve](#draw-an-eight-bar-build) and triggers | Target, resonance and [the six rows of the 4-Pole](#the-six-rows-of-the-4-pole) |

**Want to experiment without changing other bars?** Duplicate a bar to try a different pattern. Save a separate project version for a different sound, recording or pad setting. The tempo control on a device changes the BPM of the entire project. The panel’s **WAV** button exports one bar. [Export WAV](#saving-and-exporting) in the studio renders the track or a section.

## Disco Sampler and SP-1200

### Italo disco in the record crate

Open the [six Italo disco samples](https://timgeyssens.github.io/Touch-/#italo-disco) to start with a 16-bar arrangement containing only the bass break. In an existing project, click **Platenbak** by the record name in the Disco Sampler or SP-1200.

Click a cut to hear it loop at your project tempo. Click again to stop. The BPM beside each cut is the tempo of the edited file. **Laad sample** replaces the sample in your project. Close the crate without loading to keep your current sample. **Basisloops** lists the five existing loops.

| Recording | Cuts | Sleeve |
| --- | --- | --- |
| Gianni Riso · Disco Shy | Basbreak (2 bars), Blazers (4), Strijkers (1), Koor (1) | *Disco Shy* single |
| Pino D’Angiò · Perdoni tenente | Slaggitaar (4 bars with the guitar brought forward), Wah-bas (1) | *…Balla!* album |

Try **Blazers** with **Met beat**. Move the first two slices to the end of the loop and use **A/B** to compare with the original.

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

**Try a different order.** Select **Loop** or **Maat** first. **Variatie** shuffles the slices in that selection. **Patroon… → Origineel** puts them in order again. **Disco cut** brings an early slice back and **Stutter** repeats short sections. While **Inspelen** is active, click a pad to choose the next position to fill. **Stop invoer** leaves the remaining positions untouched.

**Compare A and B.** Keep your first version in **A**, switch to **B** and build an alternative. Both use the same recording. Each can have its own order, pitch, direction, bar overrides, SP pads and step patterns. Switching affects the whole sampler lane. Save a project copy before changing the source.

### Program the SP-1200

[![SP-1200 with eight pads, faders, a waveform and sixteen steps](screenshots/sp-1200.jpg)](screenshots/sp-1200.jpg)

Open [the SP-1200 at bar 17](https://timgeyssens.github.io/Touch-/#sp-1200) in *Pronto, Amore*. Pick a pad and click a step to place it. Click again to remove the hit. Each new hit cuts off the previous one. **Record** captures pad hits on the nearest sixteenth note. Press it again to finish.

**Assign a source to a pad.** Choose a bank with **A–D** and a pad with **1–8**. Click one of the eight slices in the top waveform to assign it to the pad. For example, **B3 · SLICE 05** means that pad B3 plays slice 5. A step refers to B3, so changing the pad affects every occurrence of B3.

Bank **A** starts with the original slices, **B** with short cuts and **C** with reversed slices. **Multi pitch** fills **D** with eight pitches of the selected pad, replacing that bank’s previous contents.

### The eight SP-1200 faders

Choose a function on the left. Each fader controls that parameter for the pad below it. Double-click to reset just that value.

| Function | What to listen for |
| --- | --- |
| **Mix** | Sets one pad’s volume. Bring a loud horn stab down without lowering the rest of the loop. |
| **Tune** | Adds −12 to +12 semitones to the overall **Pitch**. Raising the pitch makes the pad play faster and finish sooner. |
| **Decay** | Controls how fast the sound fades. Lower it for a short stab. At 100 the level holds until the end or the next hit. |
| **Start** and **End** | Trim within the assigned slice. Raise Start to remove a lead-in. Lower End to keep the next attack out of the pad. |
| **Filter** | Lower it to remove treble from one pad. The sampler’s bar filter affects the entire bar. |
| **Reverse** | Flips the selected pad. If the sampler’s global Reverse is on too, this pad plays forwards again. |

**Track sound.** Choose **Clean** for clarity, **12 bit** for grit or **45 / 33** for a darker result. **Drive** adds saturation. **Mix volume** sets the level of the whole sampler. **Bypass** plays the underlying loop in the mix. You can still audition SP pads. Editing a pad or step reactivates the SP.

| Button | What changes |
| --- | --- |
| **Wis maat** | Creates an empty sixteen-step SP pattern. The bar stays silent while the SP is active. |
| **Origineel** | Removes the bar’s SP pattern. The local slice order or the shared loop plays through the current pads. |
| **Reset pad** | Restores the selected pad’s source and basic settings everywhere it plays. The steps stay in place. |
| **Save** | Saves the entire project in this browser. |

**Try a short break.** Work on a copy of a busy bar. Press **Wis maat**, select a pad from bank B and place it on the final step. Use **Met beat** to check its timing against the guide beat. Press **Speel mix** to hear how the next bar starts. Choose **Origineel** to return to the underlying sequence.

## TR-909

Click an instrument name to hear it. Each row has sixteen steps. Repeated clicks cycle through silence, hit, accent and silence again. **Wis** clears the current drum bar. **Reset** restores its default pattern. **Auto FX** can add fills to unedited bars. Manually edited bars retain the rhythm you programmed.

[![TR-909 with eleven drum voices and a sixteen-step sequencer](screenshots/tr-909.jpg)](screenshots/tr-909.jpg)

### Drum sounds and timing

In **Geavanceerd**, select the voice name at the top of a channel. Click the pad at the bottom to hear it as well. The sixteen step keys now show that row. The small **M** and **S** buttons act on a single drum sound. The timeline buttons control the entire kit.

**Pad labels.** BD is the kick, SD the snare, CP the clap and RS the rimshot. CH and OH are the closed and open hats. LT, MT and HT are the low, mid and high toms. CY is the crash and RD the ride.

| Control | Function | Listening tip |
| --- | --- | --- |
| Channel **Level** | Sets the level of one voice | Balance kick and snare first. The separate **Level** under Drum control adjusts the whole kit. |
| **Tune** | Changes the voice’s playback speed and pitch | Tune the toms relative to each other. A higher setting shortens the hit too. |
| **Decay** | Adjusts how long a hit rings out | Shorten the kick if it masks the next bass note. The open and closed hats cut each other off. |
| **BD Attack** | Shapes the initial click of the kick | Raise it until the kick comes through on small speakers. |
| **BD Punch** | Adds weight near the start of the kick and reins in the low tail | This is **Kick Punch** in the studio. Set it while listening to the TB-303. |
| **SD Tone** and **SD Snappy** | Tone controls the lower body of the snare. Snappy controls its noisy top. | Raise Snappy if the snare disappears behind a clap. |
| **Shuffle** | Delays even steps 2, 4, 6 and so on | A four-on-the-floor kick stays put. Add a hat on an even step to hear the timing change. |

### Accents and fills

- **One hit.** Click an ordinary hit again to accent it. Another click turns it off.
- **Several voices.** Press **Accent** under Step write and select the steps to emphasise. Every hit at those positions gets the extra emphasis. **Total accent** sets the strength. Press **Accent** again to return to the kick.
- **Flam.** Select a drum voice, turn on **Flam** and click a step for a double hit. **Flam time** moves the second strike closer or further away. Turn Flam off to enter regular hits again.
- **Clear** clears just the selected row, including the accent row if selected. Under **Pattern select**, **House**, **Disco**, **Acid**, **Break** and **Fill** replace every row of the current bar. Sound settings apply across the track.

**Try a transition.** Duplicate a drum bar and choose **Fill** in the copy. Listen from the preceding bar. If the fill feels busy, select a tom and use **Clear** on that row. You can thin out the transition without reprogramming the remaining drums.

## Juno-106

Choose a chord for the bar under **Akkoord**. Enable a few steps in **Chord**. A second click adds an accent. Try a short **Release** for stabs, then turn up **Chorus** for width.

[![Juno-106 with patch banks, faders, keys and a chord sequence](screenshots/juno-106.jpg)](screenshots/juno-106.jpg)

### Chords and custom notes

Under **Geavanceerd**, click the speaker icon to hear the selected **Akkoord**. **Duur** sets the note length for the active steps of this bar. On **Auto**, accented hits last longer than ordinary hits. For precise timing, pick a fixed length from half a step to sixteen steps. The patch can continue ringing during release.

1. Click **Inspelen** and choose the step to replace. Press one key or play several together. Release them to store the notes and advance one step.
2. **Rust** clears this step and advances. Press **Inspelen** again to stop early. Entry ends automatically after step 16.
3. Other active steps follow **Akkoord**. If you change the chord, notes you entered yourself stay in place. Turn a custom step off and on to make it follow the chord again. **Wis maat** clears the sequence for this bar, including custom notes.

### From waveform to chord sound

Choose **A** or **B** and a number from **1–8**. **Manual** uses the current fader positions. Selecting a patch or moving a fader activates the six-voice Juno for the entire track. The compact **Cutoff**, **Release**, **Sub osc** and **Chorus** controls edit the same sound.

To build a patch, follow the signal across the panel. The **DCO** generates the sound, the **HPF** trims bass, the **VCF** shapes brightness and the **VCA** controls volume. An **envelope** shapes each note over time. The **LFO** cycles a parameter up and down.

| Section | What it controls | How to hear it |
| --- | --- | --- |
| **DCO · Range** | Oscillator octave | 8′ is the reference. 16′ plays an octave lower and 4′ an octave higher. |
| **Wave · Saw / Pulse** | Basic waveforms | Saw sounds bright and rich, pulse more hollow. Turn both on for a fuller tone. |
| **PWM** and **LFO** under Wave | Pulse width | Enable Pulse. Set the width manually with PWM or switch LFO on to make it move. |
| **Sub / Noise** | A lower oscillator and noise | Sub adds weight. A little Noise roughens the attack. |
| **LFO · Rate / Delay** | Speed and onset of the repeating movement | Hold a note. Raise **DCO LFO** for vibrato or **VCF LFO** to cycle the brightness. |
| **HPF · Freq** | Bass before the main filter | 0 boosts bass, 1 is flat, 2 and 3 remove progressively more low end. Use this to make space for the bass line. |
| **VCF · Freq / Res** | Treble cutoff and emphasis at the cutoff | Lower Freq and gradually increase Res to bring out the filter movement. |
| **VCF · Env / Pol / Kybd** | Filter movement per note | Env sets the amount. Pol reverses its direction. Kybd opens the filter more on higher notes. |
| **VCA · Env / Gate / Level** | The volume contour | Env follows the four ENV faders. Gate follows the key or programmed note length. Level sets the patch output. |
| **ENV · A / D / S / R** | The shape of a single hit | Attack is the time to the peak. Decay is the time from the peak to Sustain, the held level. Release controls the fade after you let go. |
| **Chorus · Off / I / II / Mix** | Width and movement | Compare I with the faster, deeper II. Mix blends in the effect. Off lets you hear the dry sound. |

### Voices, keyboard and memory

- **Poly 1** favours free voices. **Poly 2** reuses the voice assigned to the same note. **Uni** stacks all six voices on one pitch. In a pattern you then hear only the first note of each chord.
- **Portamento** glides between pitches. Try it in Uni. **Hold** sustains played keys. **Bender** bends the pitch and springs back. Hold the **LFO** button beside Hold for temporary vibrato. **Z / X** shifts the keyboard by an octave.
- **Write → 1–8** stores the patch in that slot of this project’s **U** bank. Press Write again before choosing a number to cancel. Save the project afterwards. Chords and steps stay in the timeline.

**Try two versions.** Choose **A2 · Disco stab**, set **Duur** to one step and listen with the drums. Compare **A1 · French strings** at four steps. If chord tails overlap, reduce **R** first. Shorten **Duur** to shorten the held part of the note.

## TB-303

Click an empty **Note** step to add the root note. Choose another pitch from the menu. Click the selected step again for a rest. **Grondtoon** transposes the pattern in this bar. **Accent** emphasises a note. **Slide** glides into the next one.

[![TB-303 with tone controls, steps, a keyboard, Accent and Slide](screenshots/tb-303.jpg)](screenshots/tb-303.jpg)

Open [the Miele acid solo at bar 65](https://timgeyssens.github.io/Touch-/#den-dust-acid). Turn on **Solo maat**. Lower **Cutoff**, raise **Resonance** a little and adjust **Env mod**. Use **Decay** to hear how long the filter stays open after each attack.

In this demo, **Cutoff · maat** shows two offsets from the main Cutoff knob. Set **Begin** to −20 and **Einde** to +20. **Vlak** clears that bar’s movement. Switch **Auto FX** off to compare. For a new track without this row, route [Filter FX](#filter-fx-and-4-pole) to the TB-303 alone.

### Edit a bass line step by step

In **Geavanceerd**, select one of the sixteen steps, then a key under **Pitch**. **Down / Up** shifts the note by an octave. **Rest** switches the note off and back on. Accent and Slide become available when the step has a note.

| Control | Function |
| --- | --- |
| Step **Accent** | Adds volume and filter emphasis to that note. The **Accent** knob sets the strength for all marked notes. |
| Step **Slide** | Connects this note to the next. Turn Slide on for the first of two adjacent notes at different pitches. A rest breaks the connection. |
| **Gate** | Sets how long an ordinary note stays open relative to a step. Lower it for short attacks. A slide keeps the connection open. |
| **Pattern** and its arrows | Load a pattern into the selected bar and its associated sound across the whole track. The bar arrows above the panel only move the selection. |
| **Random / Clear** | Random replaces the sequence in this bar. Clear turns all sixteen steps into rests after confirmation. Copy the bar first to keep a variation. |

### Shaping the TB-303 sound

| Control | What changes |
| --- | --- |
| **Wave** | Switches between a bright sawtooth and a more hollow square wave. |
| **Tuning** | Adjusts the entire track by up to one semitone either way. The centre is 0 cents. **Grondtoon** in the compact editor applies to one bar. |
| **Cutoff Freq** | Sets how much treble passes through the filter. Start low to hear the filter movement. |
| **Resonance** | Emphasises the region around the cutoff. Higher values produce the characteristic sharp peak. |
| **Env Mod / Decay** | Env Mod sets the amount of filter movement at each attack. Decay controls how quickly it falls back. Try Decay on an unaccented note. |
| **Drive / Volume** | Drive adds distortion. Volume sets the level of the TB-303 lane. Match the volume when comparing sounds. |

**Try a glide.** Put two different pitches on adjacent steps. Listen without Slide, then switch it on for the first note and accent the second. Shorten Gate on the ordinary notes to hear the difference. Use **← / →** to select steps, **R** for rest, **V** for accent, **B** for slide and **− / +** for octave shifts.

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

### The seven vocal modes

**Program** loads a complete sound. The four variations below the display are editable versions within that program. Use the **Parameter** pad to move left or right between settings and up or down to change a value. Click the fader icon to see all the settings for the current mode.

| Mode | How pitches are chosen | When to use it |
| --- | --- | --- |
| **16 banden** | The voice controls sixteen frequency bands of a synthesizer. **Bron** selects the melody, an added lower octave, the Juno or panel keys. | For a distinctly robotic voice. Raise **Air** if consonants disappear. |
| **Vocoder** | The recording itself follows the target pitches. **Voicing** distributes the voices across the notes. | For a sung chord that follows the Juno or the melody. |
| **Chordal** | Finds chord tones around the singer. Use **Juno-106** or select **Toetsen**, a root and a chord type. | For harmonies that respond to each chord change. |
| **Scalic** | Follows the chosen root and scale. The intervals for **Stem 1–4** count steps of that scale. | For a second voice that follows the melody within the key. |
| **Chromatic** | Shifts each voice by a fixed number of semitones from −12 to +12. | For an octave double or intentionally parallel harmony. |
| **Detune** | Shifts each voice by up to 25 cents in either direction. A hundred cents is one semitone. | For a wider double without introducing another chord. |
| **Pitch Correct** | Pulls the singer towards the nearest note of the chosen scale. **Correctie** sets the strength. | For a tighter melody. Check the root and scale first. |

**What do the keys do?** In Vocoder and 16 banden you can select up to four notes for this bar. Choose **Bron → Juno-106** to follow the synth again. In Chordal, Scalic and Pitch Correct the keys set the root for the sound. In Chromatic and Detune they only give a reference tone when playback is stopped and the tone is enabled.

### Mixing and saving voices

| Control | Function |
| --- | --- |
| **Input / Vocal / Effect** | Input sets the level before processing. Vocal brings in the original voice. Effect controls the processed voices. Loop **Speel zang** and compare regularly with **Bypass**. |
| **Stem 1–4 / Uit** | Give each voice its own interval. Choose Uit to silence an individual voice. Units depend on the mode. |
| **Voicing / Octaaf** | In Vocoder, **Normal** follows individual notes. **Doubled** uses two voices per note. **Mono** starts every voice from the first note. Octaaf shifts the group. |
| **Vibrato / Glide** | Vibrato adds periodic pitch changes. Glide smooths transitions to the next pitch. Lower Glide if quick syllables take too long to reach their notes. |
| **Stereo / Detune** | Stereo spreads harmony voices left and right. In modes that offer it, the Detune control adds small tuning differences between voices. |
| **Release / Air / Spread** | In 16 banden, Release sets how long the bands ring out. Air brings out breath and consonants. Spread slightly detunes the synth voices relative to one another. |
| **Utility → Gate / De-esser** | Gate sets the input level at which harmonies respond. Lower the threshold if softer syllables disappear. Raise De-esser to tame sharp sibilants in the backing voices. |

**Try a subtle double.** Select **Detune**, set two voices to −7 and +7 cents and turn the other two off. Start with Effect down and bring the backing voices in gradually under the original. Use **Speel mix** to check that you can still make out the words. Press **B** to compare with the dry take. **1–4** switches variations.

**Store** saves all four variations together. Name the program, select a free slot from **U001** to **U128** and click **Bewaar programma**. Do this before loading another program. Save your Touché project afterwards. Keys and melody belong to individual bars. The active sound applies to the whole track.

Use **Utility → Verbind MIDI** to choose a keyboard and MIDI channel in browsers with Web MIDI support. Live MIDI notes are temporary. Enter a permanent chord with the panel keys before exporting a WAV.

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
3. Lower **Mix** if the sample loses stereo width. The 4-Pole sums left and right before filtering, then positions the result with **Panning**. Mix blends the original stereo signal back in.

### The six rows of the 4-Pole

Click a row or press **Mode** to advance. The four knobs correspond to the four columns of the selected row. The red knob controls the first column. Click the blue **Shift** button on the unit to select the orange functions. Click it again to return. Double-click a knob to restore its starting value.

| Row | Knobs from left to right | Function |
| --- | --- | --- |
| **1 · VCF** | Attack, Decay, Sustain, Release | Brightness after a trigger. A short Attack opens the filter quickly. Set **VCF Env Cutoff** in row 3 above zero to hear it. |
| **2 · VCA** | Attack, Decay, Sustain, Release | Volume after a trigger. Raise **VCA Env Volume** in row 3 and lower the base volume in row 5 to make short pulses. |
| **3 · Envelopes and LFO** | VCF Env Cutoff, VCA Env Volume, LFO Speed, Speed Mod | The first two set how much the envelopes affect the sound. Negative values reverse the movement. The other two set the rate of repetition and how much it varies. |
| **4 · Modulation** | Cutoff Mod, Reso Mod, Volume Mod, Pan Mod | Sets the depth and direction of movement for each destination. Use **Shift → Src** in the same column to select its source. Zero means no movement. |
| **5 · Filter and output** | Cutoff, Resonance, Volume, Panning | Set the baseline sound here. Cutoff adjusts brightness and Resonance emphasises the cutoff region. Volume and Panning set the processed sound’s level and stereo position. |
| **6 · Trigger and MIDI** | Gate Time, Source, MIDI Control, MIDI Channel | Gate Time sets how soon another audio peak can retrigger the envelopes. Source selects **Audio**, **MIDI** or **All**. Choose a channel or use **Omni** to receive all channels. |

An **envelope** describes movement after a trigger. Attack sets the time to the peak. Decay moves from the peak to Sustain, the level held while the trigger remains active. Release controls the fade after letting go. An **LFO** repeats a movement during playback.

**Sync the filter to the beat.** Select row 4, use Shift to set the first source to **LFO**, turn Shift off and raise **Cutoff Mod**. Select **LFO sync → 1 maat**. Set **Cutoff** in row 5 halfway open to hear the movement clearly. In row 3, use Shift on the third knob to choose a waveform. **Sine** moves smoothly, **Pulse** switches between two levels and **Sample & Hold** picks a new value on each cycle. Turning **LFO Speed** returns the rate to **Vrij**.

**Trigger from the sample itself.** Choose **Audio** in row 6. Set **Gain** for the source level. Lower **Trigger Level** until the loudest hits open the filter. If quieter hits also trigger it, raise the threshold. Under **Shift → Trigger**, **Multi** allows new triggers while a note is held. **Single** waits for the previous gate to close.

**Program a pattern.** **Lus** sets how many bars you hear. The sixteen buttons edit only the selected bar. Toggle a step or choose **Op elke tel**, **Offbeat** or **Funk**. **Wis triggers** clears the steps while preserving the drawn filter curve. **Manual Trigger** or **T** auditions the envelopes. Only programmed steps are included as step triggers in the WAV.

### Storing sounds and using MIDI

- **Compare and Store.** After an edit, choose **Shift + Compare** to hear the stored sound. Turn Compare off again. Press **Shift + Store**, choose slot 01–20 with the arrows and confirm with **Shift + Store**. **Mode** cancels. The original Touché programs remain in 21–40.
- **MIDI → Verbind MIDI** lets you choose an input and output. Both start off. The input receives notes, program changes and controller movements. On the chosen output, **Ctr** transmits knob changes. **CtS** also sends the signal level.
- **Klank .syx** or **Shift + Dump** exports one sound. **Bank .syx** saves twenty user slots. Select **Importeer .syx** to load them. Store a single imported sound with Store. Importing a bank replaces all twenty user slots after confirmation.
- Save the **.touche** project too to preserve trigger steps, LFO sync, Gain, Trigger Level and Mix.

## Master FX

Three switches control different parts of the sound. Check one layer at a time when comparing changes.

| Switch | What changes |
| --- | --- |
| **Auto FX** | Automatic drum fills, bar-level sampler and TB-303 filter movements and programmed mix filter changes |
| **Filter FX** | The drawn curve and 4-Pole on the selected input |
| **Master FX** | The effects rack next to the instrument editor |

| Control | Where to hear the effect |
| --- | --- |
| **Filter / Resonance** | Filter removes treble from the sampler, Juno and TB-303. Resonance emphasises the region near the cutoff. |
| **Sidechain** | Each audible kick briefly lowers the same three tracks. Raise it until you hear the sample swell between kicks. |
| **Delay** | Adds rhythmic repeats to the sampler, synths and vocals. The delay follows the tempo at three sixteenth notes. |
| **Reverb** | Adds a room tail to the same group. Keep it low if short vocal phrases blur together. |
| **Drive** | Adds saturation to the entire mix, including the drums. Compare at the same listening volume. |
| **Master** | Sets the output level. Use the individual track faders to balance the instruments. |

**Listen for sidechain.** Turn **S** on for both sampler and TR-909. Choose a bar with an active kick and sample and play the mix. Compare Sidechain at zero with a higher setting. In the sampler’s **Solo maat** preview, the arrangement’s kick is absent. **Met beat** uses a fixed guide beat there. Turn both S buttons off afterwards.

Drag a knob up or down. Hold **Shift** for smaller changes. Double-click to restore its default.

### Alesis 3630

Open the [3630 at bar 17 of Pronto, Amore](https://timgeyssens.github.io/Touch-/#3630) and click **Speel mix**. Compare with **Power** off and on. In your own project, go to **Master FX → 3630 → Geavanceerd**. The small power button beside 3630 toggles the insert. Choosing a preset enables both the compressor and Master FX. Older projects open with the compressor off.

1. Choose **Disco Glue** for gentle compression or **Paris Pump** for a more audible swell. **Heavy Compression** and **Dirty Club** squeeze harder. A preset resets both channels and restores Stereo Link.
2. In **Detectie**, choose **Hele mix** to compress the combined mix. With **TR-909 kick**, the audible kick controls compression of the other tracks and effect tails. The drums stay outside the compressor. Turn the original **Sidechain** knob to zero to isolate the 3630.
3. Lower **Threshold** until the red meter shows 3 to 6 dB of reduction on the kick. Select **Peak** and try **Release** between 120 and 200 ms. Raise it if the mix recovers too quickly. Adjust **Output** so bypass and processed versions sound equally loud.
4. Use **Dry / Wet** to blend the compressed signal with the original. At 0% you hear the dry signal and at 100% you hear the processed output.

| Control | What it does |
| --- | --- |
| **Threshold / Ratio** | Sets where compression starts and its strength. At 4:1, an extra 4 dB above the threshold becomes about 1 dB at the output. Turn fully clockwise for limiting. |
| **Peak / RMS** | Peak catches peaks. Attack determines how much of the initial hit gets through and Release sets recovery. RMS follows average power and adapts both times automatically. |
| **Hard / Soft** | Hard Knee engages at the threshold. Soft Knee brings compression in gradually. |
| **Stereo Link** | Channel A controls both sides. Unlink to set channel B independently for the right side. B retains its own settings. |
| **Out / In** and **Comp / Bypass** | Display output or input on the coloured level meter. Bypass passes the original signal. The red LEDs and the graph show gain reduction. |
| **Gate / Rate** | Attenuate quiet sounds below the threshold and set how quickly the gate closes. Turn Gate fully anticlockwise to switch it off. |

This is a digital interpretation of the 3630. The four presets, Dry / Wet and the graph are Touché features.

## Automation

Open [the build from bars 49 to 56](https://timgeyssens.github.io/Touch-/#automatisering). Click **Luister lus** in **Automatisering**. Use the buttons below the graph to switch between **Reverb** and **3630 · Stereo · Dry / Wet**. The reverb rises as the compressor becomes more prominent. At bar 57 the original knob positions take over. Both demonstration links use a temporary copy of *Pronto, Amore*.

### Drawing a curve

1. Open **Automatisering** above the timeline. Pick a parameter from the list or click a knob in the compact editor. The list depends on the loaded instruments and their current modes.
2. Select your first bar and a span of 1, 2, 4, 8 or 16 bars. The selection stops at the end of the track. A dot marks parameters with curves. Underlines on the time ruler mark bars that use the selected parameter.
3. Drag in the graph. The dashed line shows the static knob position. Hold **Alt** to restore that value as you draw. Use **← / →** to move and **↑ / ↓** to adjust the value. Hold **Shift** for smaller time steps or larger value changes.
4. **Stijgen** and **Dalen** apply a rise or fall to the whole selection. **Puls** repeats a pulse per bar. **Vlak** writes a constant value. **Wis curve** gives control back to the knob for the selected bars. Other parameters stay intact.

### Recording movements

Click **Opnemen**, start the mix or **Luister lus** and move a knob or fader. You can also start recording during playback. Touché writes from the first movement and holds the last value to the end of the edited bar. Move another control to write a second curve. **Stop opname** leaves the music running.

The advanced panels also have an **Opnemen** button. On the mixer and the 3630, **Curve bewerken** opens the last control you touched. Use **Ctrl/⌘ + Z** to undo a movement. Turn **Lezen** off to bypass all curves temporarily. **Auto FX** and **Filter FX** retain their own switches. Enable the corresponding device to hear its automation.

Copying a single track includes its curves and volume. **Alle sporen** also includes the master fader, Master FX and 3630. Local saves and **.touche** files preserve the curves. **Export WAV** renders the active automation when Lezen is on.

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
