# Task: Make the Music app's ambient sounds truly ambient

- **Slug:** ambient-sounds
- **Created:** 2026-12-27
- **Status:** ready-to-ship
- **One-line goal:** Every ambience track sounds warm, soft and spacious instead of like raw noise.

---

## 1. Scope  · owner: scope-analyst

- **Problem / request (in plain words):**
  - The user says the Music app's ambient sounds are "very rough", "literally noise", and wants them "really ambient".
  - Causes confirmed in `frontend/lib/ambience.ts`:
    - Noise tracks are white noise through one or two gentle filters, on a 3s loop whose ends do not match.
    - Airplane and bus use sawtooth drones; boat is a bare triangle drone; train clacks are square waves.
    - Night, fire and train events run on fixed `setInterval` periods. Night and fire pick a random period once, then repeat it.
    - Tracks start and stop instantly. There is no reverb.
    - Rain's LFO gain is not connected to anything. Rain also has an extra 0.2 bus gain, so it is likely far quieter than the others.
    - Boat has no water sound, although its summary says "gentle waves".
- **Why it matters (user value):** The app is meant as focus ambience in a portfolio; harsh sound makes visitors turn it off and reflects badly on the work.
- **In scope:**
  - Rework the synthesis of all 10 tracks: softer noise, a quiet evolving pad, a sense of space, irregular events.
  - Fade in, fade out and crossfade on play, stop and track change.
  - Mute / Focus transitions (see acceptance criteria), including `AmbienceSync.tsx` if needed.
  - Balanced loudness across tracks.
  - A short changelog entry in `frontend/data/changelog.ts`, as past features have.
- **Out of scope:**
  - Audio files, new dependencies, new tracks, track mixing, Music app redesign.
  - UI blips (`lib/sounds.ts`) and Piano (`lib/piano.ts`).
  - Changes to track ids, the `jaios-ambience` localStorage format, or the engine's public API (`setVolume`, `setMuted`, `getTrack`, `setTrack`).
- **Acceptance criteria (done = all true):**
  - Measured on an offline render of each track, at least 30s, at default volume (0.38). Numbers are proposed targets; the planner may adjust them with a reason.
  - [ ] Softer: each track has less energy above 4 kHz, relative to its total, than the old version where the old one was noise-based; no track is dominated by it, steam included.
  - [ ] No clipping: peak at or below -3 dBFS, also at volume 1.0.
  - [ ] No loop-seam clicks: sample jumps at loop points are no larger than elsewhere in the signal.
  - [ ] Similar loudness: all tracks within about 3 dB RMS of each other.
  - [ ] Evolving: the level drifts slowly, and event gaps vary rather than repeating one period. Train may keep a rhythm, with slight variation.
  - [ ] Every track has a quiet pad under its main sound, and keeps the feature its name promises (drops, crickets, crackle, waves, rails).
  - [ ] Starting, stopping and switching fade smoothly, with no clicks. Quick repeated switching leaves only the last track playing.
  - [ ] Muting (Sound off or Focus on) fades to silence. Unmuting fades in the selected track; if it changed while muted, the old one is never heard.
  - [ ] Stopped tracks leave no running timers, oscillators or connected nodes.
  - [ ] Saved track and volume still restore after a reload.
  - [ ] `pnpm lint`, `pnpm typecheck` and `pnpm build` pass.
  - [ ] The user listens to all 10 tracks and agrees they sound ambient.
- **Open questions / assumptions:**
  - Assumption: the user wants all 10 tracks kept and improved, not replaced with music.
  - Mute today: the graph and timers keep running silently. Unmuting calls `setTrack` again, which rebuilds the same track from scratch; if the track changed while muted, the old one starts to fade up before being cut. Adding fades without handling this could make it worse.
  - Autoplay: with a saved track, the audio context is created on load before any click, so browsers may keep it suspended. `resume()` is only retried on the next `setTrack`, so the app can say "Now playing" while silent. Found by reading, not tested. Assumption: fix it only if it is a small change; otherwise list it as a follow-up.
  - Background tabs slow down timers, so event scheduling must cope with late callbacks without bunching events.
  - Reverb and long buffers cost CPU and memory; keep them modest for phones.
- **Files & areas likely involved:**
  - `frontend/lib/ambience.ts` (main work)
  - `frontend/components/os/AmbienceSync.tsx` (mute and track sync)
  - `frontend/data/changelog.ts` (new entry); `frontend/data/ambience.ts` (only if a summary needs rewording)
  - Read only: `frontend/components/apps/MusicApp.tsx`, `frontend/components/os/ControlCenter.tsx`, `frontend/store/os-store.ts` (persistence, valid track ids)

---

## 2. Plan  · owner: planner

- **Chosen approach (and why it's the simplest that works):**
  - Two files. `lib/ambience-tracks.ts` = sound design (one class plus one short builder per track, works on any `BaseAudioContext`). `lib/ambience.ts` = playback engine (volume, mute, fades, one timer) with the same public API.
  - Every track is the same recipe: quiet dark noise bed + soft chord pad + irregular events, all through one dark reverb. Builders are then only a few lines of numbers.
  - Events are a **look-ahead queue**, not a `setTimeout` per event. `voice.schedule(until)` queues events on the audio clock up to `until`. The engine calls it every 1s with `currentTime + 3`; an offline render calls `schedule(40)` once. No test-only option is needed and there is one timer per voice.
- **Approaches rejected (and why):**
  - Random `setTimeout` per event: cannot run in an offline render, many timers to clean up, late in background tabs.
  - Separate pink and brown buffers: pink plus a lowpass is already dark enough. One buffer saves about 4.6 MB.
  - Suspending the context on mute: saves some CPU but adds races with resume. The muted track keeps running silently, as today.
  - Audio files / AudioWorklet / libraries: out of scope or not needed.

### Step-by-step plan

**1. Create `frontend/lib/ambience-tracks.ts`** (only `import type`, no runtime imports, so it can be transpiled and rendered alone).

Shared pieces (not exported unless stated):
- `random(min, max)`.
- `getBuffers(ctx)`: `{ noise, impulse }` cached in a `WeakMap<BaseAudioContext, ...>`.
  - `noise`: 12s stereo pink (Paul Kellet filter), channels independent. Generate 12.5s, then for the first 0.5s: `d[i] = raw[i]*sin(x) + raw[len+i]*cos(x)`, x from 0 to PI/2, so the last sample runs into the first. Scale to RMS 0.2.
  - `impulse`: 2.5s stereo white noise times `exp(-t/0.4)`, through a one-pole lowpass whose coefficient falls 0.35 -> 0.05 over the tail; 10ms fade-in. Leave `ConvolverNode.normalize` on.
- `export function createMaster(ctx): GainNode` returns the volume gain. Chain: volume -> lowpass 6000 Hz (Q 0.5) -> `DynamicsCompressor` (threshold -10, knee 0, ratio 12, attack 0.003, release 0.25) -> trim gain 0.53 -> `ctx.destination`. The trim cancels the roughly 5.5 dB make-up gain that Web Audio compressors always add; say so in a comment.

`export class AmbienceVoice`, constructor `(ctx, dest, track: Exclude<AmbienceTrackId, "off">)`:
- Nodes: `out` gain (= `LEVEL[track]`) -> `dest`; `send` gain (1) -> convolver -> `out`. Then runs `BUILDERS[track](this)`.
- `private sources = new Set<AudioScheduledSourceNode>()`. Every source goes through `play(src, at, stopAt?, offset?)`, which starts it, adds it to the set and removes and disconnects it in `onended`.
- `wobble(param, rate, depth)`: sine LFO into an AudioParam; rate randomised +/-15%.
- `bed({ type, freq, q = 0.5, gain, swells })`: looping noise from a random offset -> highpass 40 Hz -> filter -> gain -> `out`. Each `swells` rate adds `wobble(gain, rate, gain * 0.5 / swells.length)`. Also wobble filter frequency by 15% at 0.04 Hz.
- `pad(notes, gain)`: per note, one sine at -3 cents and one triangle at +3 cents -> note gain (`gain / notes.length`, wobbled by 50% at an unrelated rate taken in order from `[0.031, 0.047, 0.071, 0.103]`) -> panner (spread -0.5..0.5) -> shared lowpass 700 Hz -> `out` and, at 0.6, `send`.
- `tone({ at, from, to = from, attack, decay, gain, pan, wet })`: sine event, exponential glide `from` -> `to` over `attack + 3*decay`.
- `hit({ at, type, freq, q, attack, decay, gain, pan, wet })`: filtered noise event from a random buffer offset.
- Both share one envelope: 0 at `at`, linear ramp to `gain` over `attack`, then `setTargetAtTime(0, at + attack, decay)`, stop at `at + attack + 7*decay`. So `decay` is a time constant. Dry part `1 - wet` to `out`, `wet` to `send`.
- `every(minGap, maxGap, fire: (at) => void)`: registers an event stream, first event at `currentTime + random(0, maxGap)`.
- `schedule(until)`: per stream, if `next < ctx.currentTime` set `next = currentTime + random(minGap, maxGap)` (late events are dropped, never bunched); then `while (next < until) { fire(next); next += random(minGap, maxGap); }`.
- `dispose()`: for each source clear `onended`, `stop()`, `disconnect()`; clear the set and streams; disconnect `out`, `send` and the convolver. Once these are cut, upstream nodes are unreachable and get collected.

Builders (starting values; times in seconds, frequencies in Hz, `a-b` = random per event, pan random in +/-0.8 unless given; LP = lowpass, BP = bandpass):

| Track | Bed | Pad notes / gain | Events |
|---|---|---|---|
| rain | LP 650, gain 0.20, swells 0.05/0.083 | 146.8, 220, 329.6, 370 / 0.07 | droplets every 0.05-0.28: tone 700-1800 falling to x0.85, attack 0.004, decay 0.025, gain 0.01-0.05, wet 0.5 |
| stream | LP 500, 0.18, swells 0.06/0.11 | 130.8, 196, 293.7, 392 / 0.06 | bubbles every 0.06-0.3: tone 300-900 rising x1.3, attack 0.01, decay 0.03-0.07, gain 0.01-0.05, wet 0.35 |
| babble | LP 700, 0.12, swells 0.09/0.14 | 174.6, 261.6, 392, 440 / 0.05 | bubbles every 0.03-0.16: tone 500-1600 rising x1.4, attack 0.006, decay 0.015-0.045, gain 0.01-0.05, wet 0.3 |
| night | LP 300, 0.08, swells 0.04/0.07 | 110, 164.8, 246.9, 329.6 / 0.10 | 3 crickets (2700, 3050, 3350; pan -0.7, 0.15, 0.65), each every 0.9-3.2, 20% of calls skipped as a rest. Call = 3-5 tones 0.045 apart, attack 0.008, decay 0.009, gain 0.012-0.025, wet 0.7 |
| fire | LP 280, 0.22, swells 0.08/0.13/0.21 | 110, 164.8, 220, 277.2 / 0.06 | crackle every 0.04-0.6: hit BP 700-2600 q 1.5, attack 0.001, decay 0.005-0.025, gain `0.05 + 0.5*r^3`, wet 0.25. Pop every 2-7: tone 250-450 falling x0.6, attack 0.003, decay 0.03, gain 0.06, wet 0.4 |
| steam | LP 600, 0.13, swells 0.05/0.09 | 174.6, 220, 261.6, 329.6 / 0.09 | breath every 4-9: hit LP 1300, attack 0.8, decay 0.7, gain 0.10, wet 0.5. Distant cup every 5-14: two tones 1200-2000, second x1.5, attack 0.003, decay 0.12, gain 0.010, wet 0.9 |
| airplane | LP 260, 0.26, swells 0.03/0.05 | 98, 146.8, 220, 293.7 / 0.07 | none; slow swells only |
| boat | LP 420, 0.20, swells 0.09/0.13 | 82.4, 123.5, 164.8, 246.9 / 0.09 (low notes are the engine hum) | lapping every 2.5-6: hit LP 550, attack 0.35, decay 0.4, gain 0.18, wet 0.4 |
| bus | LP 220, 0.24, swells 0.07/0.12 | 110, 165, 220, 330 / 0.08 | soft bump every 6-14: tone 80 -> 50, attack 0.03, decay 0.09, gain 0.10, wet 0.3 |
| train | LP 320, 0.20, swells 0.06/0.1 | 98, 146.8, 196, 246.9 / 0.07 | "da-dum" every 1.45-1.65: two beats 0.16-0.19 apart, second at 0.75 gain. Beat = tone 95 -> 60 (attack 0.008, decay 0.05, gain 0.10) + hit LP 350 (same envelope, gain 0.12), pan 0, wet 0.35 |

`LEVEL: Record<track, number>` starts at 1 each and is calibrated in step 5.

**2. Rewrite `frontend/lib/ambience.ts`** (about 100 lines). Fields: `ctx`, `master`, `playing: { voice, fade, timer } | null`, `track`, `volume`, `muted`.
- `ensureCtx()`: create the context and `createMaster(ctx)` once, and set the gain to the volume. Add permanent `window` listeners for `click` and `keydown` (capture) that call `resume()` if the state is `suspended`. The audio clock is frozen until then, so the fade-in still plays from the start. `click` works for touch too, unlike `pointerdown`.
- `start()`: return if `playing`, `muted` or track is `off`. New `fade` gain at 0 -> master; new `AmbienceVoice(ctx, fade, track)`; `voice.schedule(now + 3)`; `fade.gain.setTargetAtTime(1, now, 0.6)` (about 2s); `setInterval` 1000ms calling `voice.schedule(ctx.currentTime + 3)`.
- `stop()`: take `playing` into a local and set the field to null **first**; clear its interval; `fade.gain.setTargetAtTime(0, now, 0.25)`; after 1500ms `voice.dispose()` and `fade.disconnect()`. If muted, do that immediately. Each stopped voice owns its own timeout, so rapid switching cannot leak or cut the new one.
- `setTrack(track)`: return if unchanged; set it; `stop()`; `start()`. Keep it `async` so the signature is unchanged.
- `setMuted(muted)`: return if unchanged; set it; master gain `setTargetAtTime(muted ? 0 : volume, now, 0.25)`; if unmuting, `start()` (does nothing when the same track is still running).
- `setVolume`, `getTrack`: unchanged.
- Use `setTargetAtTime` only. It continues from the current value, so interrupted fades do not click, and it avoids `cancelAndHoldAtTime`, which Firefox lacks.

**3. `frontend/components/os/AmbienceSync.tsx`**: replace the `if/else if` with `ambience.setMuted(blocked); void ambience.setTrack(track);`. Keep this order, so a reload with sound off never builds a track.

**4. Copy**
- `frontend/data/ambience.ts`: steam summary "Kettle hiss and vapor" -> "Warm kettle in a quiet cafe".
- `frontend/data/changelog.ts`, new first entry: id `ambient-sounds-rework`, date `2026-12-27`, version `1.16.1`, title "Music — softer, warmer ambience", tags `["polish", "fix"]`, summary, 3-4 `body` lines (rebuilt tracks, pads and reverb, irregular natural events, smooth fades and mute), `why`, `relatedApp: "music"`.

**5. Calibrate and check** (scripts in the scratchpad, never in the repo; no dev server)
- Transpile `ambience-tracks.ts` with the installed `typescript` (`transpileModule`), inline it in a scratch HTML page and open that in a browser. Node has no `OfflineAudioContext`.
- Per track: `OfflineAudioContext(2, 40*48000, 48000)`; `createMaster`, gain 0.38; `new AmbienceVoice(ctx, master, track)`; `voice.schedule(40)`; render.
- Set each `LEVEL` so RMS is -30 dBFS +/-1 at volume 0.38 (`level *= 10^((-30 - rms)/20)`), then re-render to confirm. Also render at volume 1.0 and check peak <= -3 dBFS.
- Check energy above 4 kHz against the old version: call the old `buildX(ctx, dest)` methods from `git show HEAD:frontend/lib/ambience.ts` the same way. Check the largest sample-to-sample jump, and RMS in 1s windows (should drift, not stay flat).
- Check mix: the pad should sit about 3-6 dB below the bed. If a track still reads as static, lower its bed first.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm build`. The user does the final listening check.

- **Files to create / change:**
  - Create `frontend/lib/ambience-tracks.ts`
  - Change `frontend/lib/ambience.ts`, `frontend/components/os/AmbienceSync.tsx`, `frontend/data/ambience.ts` (one line), `frontend/data/changelog.ts`
- **New dependencies (avoid unless necessary):** none.
- **Risks & tricky bits:**
  - Measurements cannot prove it sounds good. The gains above are untested starting points and need the user's ears.
  - Laptop and phone speakers drop most sound below about 150 Hz. Airplane, bus, boat and train rely on their upper pad notes and the 150-400 Hz part of the bed, so do not darken them further.
  - Random events make RMS vary a little per render; average 3 renders if a level is borderline.
  - The first play builds the noise buffer on the main thread, likely tens of ms. If it is visibly slow, shorten the buffer to 8s.
  - Very fast switching briefly overlaps several reverbs (up to 1.5s each). Acceptable; they are always disposed.
  - `stop()` throws on a source that was never started, so only `play()` may add to `sources`.

---

## 3. Implementation  · owner: implementer

- **What was built (summary):**
  - All 10 tracks rebuilt as: quiet dark pink-noise bed, soft chord pad, irregular events, all through one dark reverb.
  - Playback engine rewritten with the same public API: fades on play, stop and switch, muting that never plays the old track, one timer per voice, and resume on the first click or key press when the browser blocked a restored track.
- **Files changed:**
  - New: `frontend/lib/ambience-tracks.ts`
  - Changed: `frontend/lib/ambience.ts`, `frontend/components/os/AmbienceSync.tsx`, `frontend/data/ambience.ts` (steam summary), `frontend/data/changelog.ts`
- **Notable decisions / deviations from plan:**
  - Noise beds cut by 25-42% from the plan's gains, because the first render had noise about level with the pad. The noise is now 3-14 dB below pad + events in every track (the plan had the pad 3-6 dB *below* the bed).
  - Events raised so they are audible over the pad: rain, stream and brook drops x2 (rain slightly denser), crickets x1.6, cup x2, boat lapping x1.55. Bus bump and train beat are also pitched higher, so small speakers can play more of them.
  - `bed()` has no `type`/`q` options, since every bed is a lowpass. Sources are started by small helpers and tracked by `own()` instead of one `play()`.
- **Measurements** (40s offline renders of the real module in headless Edge, volume 0.38, average of 3; peak is the highest of 3; old = version at HEAD):

| Track | RMS dBFS | Peak | Peak at vol 1.0 | Energy >4 kHz, new | >4 kHz, old | Noise bed vs pad+events | 1s level range |
|---|---|---|---|---|---|---|---|
| rain | -30.3 | -15.5 | -9.4 | -47.7 dB | -27.4 dB | -4.4 dB | 5.1 dB |
| stream | -29.8 | -15.5 | -8.9 | -53.4 | -9.7 | -5.2 | 5.6 |
| brook (babble) | -29.7 | -15.0 | -9.1 | -49.1 | -9.5 | -5.7 | 4.8 |
| night | -28.9 | -16.2 | -9.5 | -70.0 | -131 (tonal hum only) | -14.0 | 6.6 |
| fire | -30.4 | -15.7 | -9.3 | -39.3 | -23.5 (no crackle) | -3.3 | 5.0 |
| steam | -30.0 | -15.5 | -9.6 | -52.2 | -1.0 | -9.8 | 5.8 |
| airplane | -30.1 | -15.4 | -9.3 | -62.6 | -70.1 | -3.3 | 5.2 |
| boat | -30.5 | -16.6 | -9.2 | -56.7 | -62.1 (no noise) | -7.9 | 5.4 |
| bus | -30.2 | -15.4 | -9.0 | -66.9 | -40.7 | -4.8 | 5.4 |
| train | -29.4 | -14.5 | -9.0 | -60.3 | -37.9 (no clacks) | -5.9 | 6.2 |

  - ">4 kHz" is relative to the track's own total. Old night, fire and train are measured without their timer-driven events, which cannot run offline. Balance and peak at volume 1.0 come from one render each.
  - Loudness spread is 1.6 dB (old: about 20 dB, rain -52 to steam -32). Rain is therefore about 22 dB louder than before at the same slider position.
  - Noise loop seam: jump 0.07-0.15, against 0.12 typical and 0.36 largest elsewhere in the buffer, so it is not an outlier.
  - Event gaps over 120s: standard deviation 20-47% of the mean gap; train 3% (steady on purpose, 1.45-1.64s).
  - Live engine run: fade-in climbs over about 2s; 10 switches in 0.3s leave 1 voice and 1 timer after 2s; same track keeps its voice through mute; changing track while muted disposes the old one at once; "off" leaves 0 voices and 0 timers; a click resumes a suspended context.
  - `pnpm lint` and `pnpm typecheck` pass.
- **Harness for the tester:** `C:\Users\sehga\AppData\Local\Temp\claude\s\052853961101\scratchpad\ambience-harness\run.mjs`
  - `node run.mjs 1 engine` (about 25s): live engine checks. `node run.mjs 1 new` (about 2 min): new tracks. `node run.mjs 3 all` (6+ min): 3 renders each plus the old version. It reads the repo files directly, prints tables, and closes its own headless Edge.
  - Last outputs: `final-new.txt` (final levels), `final.txt` (includes old version, levels before the last small trim), `engine.txt`.
- **Anything left as TODO / follow-up:**
  - Not verified: how it actually sounds (needs the user's ears); real browser autoplay blocking, phones, Safari and Firefox; behaviour in a throttled background tab; CPU use and the time to build the noise buffer on first play; the reload restore in the real app; `pnpm build` (left for the tester).
  - Bus bumps (60-110 Hz) will probably be faint on laptop and phone speakers.

---

## 4. Testing  · owner: tester

- **Commands run** (no server was listening on port 3000, so the build ran in place):
  - `pnpm lint`: pass, no warnings. `pnpm typecheck`: pass. `pnpm build`: pass. No tracked file changed.
- **Harness review:** `run.mjs` transpiles the current `lib/ambience.ts` and `lib/ambience-tracks.ts`, so it renders the real module, and its `old` input is identical to HEAD. Limits:
  - "voicesAlive" only shows that `dispose()` ran, not that nodes were freed.
  - Its mute test waits 1s before changing track, which hides bug 1.
  - Balance and peak at volume 1.0 are single renders.
- **Checks performed** (`1 engine`, `1 new`, plus my own script `scratchpad/tester/extra.mjs`):
  - Loudness: -30.0 to -28.8 dBFS, spread 1.2 dB. Pass.
  - Peak: at most -13.7 dBFS at default volume, -8.8 at volume 1.0. Pass.
  - Energy above 4 kHz: -39 dB or lower on every track. Lower than the old version, except airplane (-62.8 against -70.1) and boat (-58.2 against -62.1, old had no noise); both are negligible. Old figures were read from the implementer's `final.txt`, not re-rendered.
  - Loop seam: jump 0.11 / 0.20, against 0.12 RMS and 0.37 largest elsewhere. Pass.
  - Evolving: 1s level range 4.2-8.1 dB; event gaps vary 18-48%, train 4%. Pass.
  - Leaks, counted with the browser's WebAudio inspector after forced GC: brook 210 nodes at about 5s and 250 at about 27s (events in flight vary); after 20 fast switches and "off", only the 5 master nodes remain. Pass.
  - Clicks, real engine on an offline context, 3 runs per case: start of a switch, end of the fade-out, mute, interrupted fades and unmute with a track change are all clean. **Mute followed by a track change is not** (bug 1).
- **Edge cases verified:**
  - Autoplay: with Edge's blocking policy on, a restored track stays suspended at time 0, then a real click resumes it and the fade-in plays from the start. Pass.
  - Late timers: simulated 60s gaps give no events in the past and no bunching. Events pause until the next timer tick; bed and pad continue.
  - Exponential ramps: all start and end values are above zero. Late `onended` / `stop()` calls against `dispose()`: no problem found by reading.
- **Bugs found & status:**
  1. **Open, minor, blocks the "no clicks" criterion.** `frontend/lib/ambience.ts:109`: when muted, `stop()` disposes the voice at once, but the mute fade is still running for about 1s. Repro: play Airplane, turn Sound off or Focus on, pick another track or Off within 1s. The sound is cut dead: sharpest edge 30-150x normal at 0-0.25s after muting, about 25x at 0.5s, 5x at 1s, none at 1.5s. Tested fix (scratch copy only): when muted, also fade with time constant 0.03 and release after 250ms; every case then measures clean.
  2. **Open, not blocking.** First play blocks the main thread for 130-160ms on this PC and about 570ms at 4x CPU slowdown, mostly building the 12s noise buffer (`frontend/lib/ambience-tracks.ts:50`). With a saved track this happens during page load. Later switches: 10-33ms, or 157-273ms slowed. The plan's fallback is an 8s buffer.
- **Not verified:** how it sounds (the user must listen to all 10); reload restore in the real app (code read only); Safari, Firefox and real phones; a truly throttled background tab; audio-thread CPU load.
- **Result:** FAIL, for bug 1 only. Back to the implementer for that small fix, then re-check the mute cases.

---

**Fix round after testing (main session, 2026-12-27):**
- Bug 1 fixed in `ambience.ts`: changing track while muted now fades over 30 ms and disposes after 250 ms. All mute cases re-measured clean (edge ratio at most 0.8, was up to 370).
- Bug 2 reduced: noise buffer is 8 s instead of 12 s, to shorten first-play blocking. Seam, loudness and peaks re-measured fine.
- Lint, typecheck and the engine harness pass again. Build still to be re-run after this fix.

---

## 5. Impact / Regression  · owner: impact-checker

- **Other features that use the changed code:**
  - `lib/ambience.ts`: only `components/os/AmbienceSync.tsx:5`, mounted once in `components/os/DesktopShell.tsx:45`. `getTrack` has no callers (same as before).
  - `lib/ambience-tracks.ts`: only `lib/ambience.ts:2`.
  - `data/ambience.ts` (only the steam summary changed): `components/apps/MusicApp.tsx`, `components/os/ControlCenter.tsx:63` (label only), `store/os-store.ts:15`.
  - `data/changelog.ts`: `components/apps/ChangelogApp.tsx` and the terminal's `changelog` command (`lib/terminal-commands.ts:475`, shows the first 3 entries). The new entry matches the type and is newest first.
  - Search, AI/knowledge text, tour, mascot, notes and the backend do not quote track summaries or describe the sounds.
- **Could anything break? checks done** (by reading the code, unless a command is named):
  - `pnpm build`: pass, after the fix round, with port 3000 free. No tracked file changed. Lint and typecheck were not re-run separately.
  - Store: all 10 ids plus "off" match the store's valid list and the `LEVEL` / `BUILDERS` keys. The `jaios-ambience` format and default volume 0.38 are unchanged, so saved settings still load.
  - `AmbienceSync` now always passes the track on, even when muted. The engine builds nothing while muted, so a reload with Sound off creates no audio context.
  - `sounds.ts` and `piano.ts` use their own audio contexts and are untouched. The new `click` / `keydown` listeners only call `resume()`; they do not block events, so Piano keys and OS shortcuts are unaffected.
  - Encoding: all 5 files are valid UTF-8, no BOM, no garbled characters. `changelog.ts` is 17 added lines, 0 removed. `ambience.ts` and `ambience-tracks.ts` are LF on disk while the other three are CRLF; `.gitattributes` commits all of them as LF, so this is harmless.
- **Shared state / styles / types touched:** none. No store, style, routing, SEO, config or dependency change.
- **Risks noted (none blocking):**
  - Louder at the same slider for returning visitors, most of all Rain (about 22 dB, from Section 3). Intended by the loudness balancing.
  - UI blips (peak 0.03-0.06 in `lib/sounds.ts`) are about as loud as the ambience average (0.03 RMS at default volume), so on tracks that used to be very quiet they will stand out less. Not listened to.
  - First play still blocks the main thread briefly (`lib/ambience-tracks.ts:50`), during page load if a track was saved. Not re-timed with the 8s buffer.
  - Copy, optional: `data/ambience.ts:33` calls Bus "Idle engine rumble", but it now has road bumps. `data/meta-case-study.ts:111` lists an "ambient sound app" as a future idea; that was already out of date before this change.
  - Still open from Section 4: the user listening to all 10 tracks, a reload in the real app, Safari, Firefox and phones.
- **Result:** ✅ no regressions found; minor risks noted above.

---

## 6. Ship  · owner: shipper

- **Final review notes:**
  - Read the full diff and the new tracks file. No blocking problems, debug code, TODOs or dead code. Lint, typecheck, build and audio checks were not re-run here; results are in Sections 4 and 5.
  - Section 4 still ends in FAIL. Its one blocking bug (a click when changing track just after muting) was fixed and re-measured by the main session, not by the tester. The fix is in `frontend/lib/ambience.ts:105-113`.
  - Not verified: **the user has not listened to the 10 tracks yet**, so the last acceptance criterion is open. Also untested: restoring a saved track after a reload in the real app, Safari, Firefox and phones.
  - Known and accepted: the first play briefly blocks the page while the noise buffer is built, and Rain is about 22 dB louder at the same slider position.
  - The work sits uncommitted on `feat/holiday-season`, which is about a different feature. A separate branch would keep the PRs clean.
- **Changelog / summary for humans:**
  - All ten ambience tracks are rebuilt. Each has a soft chord pad and reverb over a quiet, dark noise bed. Most add drops, crickets, crackles or similar sounds at uneven moments.
  - Playing, stopping, switching and muting now fade. Tracks play at about the same loudness.
  - A saved track that the browser blocks on load starts at the first click or key press.
- **Suggested commit message:**

```
Rebuild ambience tracks so they sound ambient, not like noise

The old tracks were mostly lightly filtered white noise and raw drones,
with mismatched loops, fixed event timing and hard starts and stops.

Each track is now a quiet pink-noise bed and a soft chord pad with
reverb, and most add irregular events. Play, stop, switch and mute all
fade, and loudness is balanced across tracks. A restored track that the
browser blocks starts on the first click or key press.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

- **Status:** ready-to-ship (waiting for the user to listen; not shipped)

---

## 7. Follow-up: real recordings (main session, 2026-12-27)

- User asked for real copyright-free sounds, then for small files. This replaces the synthesized tracks from Sections 2-6; `ambience-tracks.ts` is gone.
- Ten public domain field recordings from archive.org, one 40 s loop each, about 0.4 MB, in `frontend/public/audio/ambience/`. Loaded only on play. Sources are in `data/ambience.ts`.
- `lib/ambience.ts` keeps the same public API and fades; a 50 ms blend smooths the loop join.
- Checked: lint, typecheck, build (in a copy), all ten tracks playing in the app, rapid switching, Off.
- Not checked: how it sounds, Safari, Firefox, phones, reload restore.
