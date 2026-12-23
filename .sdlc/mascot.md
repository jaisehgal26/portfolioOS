# Task: Animated desktop mascot

- **Slug:** mascot
- **Created:** 2026-12-23
- **Status:** ready-to-ship (Lighthouse still unmeasured, see section 6)
- **One-line goal:** A small animated robot, built from the JaiOS logo, lives on the desktop, greets visitors and nudges them towards projects and resume.

---

## 1. Scope  · owner: scope-analyst

- **Problem / request (in plain words):** The user wants an animated mascot on the portfolio and chose a "logo robot". The design below is approved; do not reopen it.
- **Why it matters (user value):** Gives visitors something memorable and a friendly route to the work and resume. (Our reading; the user has not corrected it.)
- **In scope:**
  - Robot built from the `JaiLogo` diamond, about 100px tall, inline SVG, bottom right of the desktop. No new dependencies or image/3D assets.
  - At rest: gentle breathing, blinking, eyes follow the cursor.
  - On arrival: waves and says "Hi, I'm Jai's assistant. Want a look around?" with a button that opens projects (`TourBanner` already offers the tour).
  - On click: hops and shows a new bubble. Some are fun facts; some have a button for Projects, Resume, Contact or the guided tour.
  - Left alone: dozes; wakes when the cursor comes near.
  - Follows accent colour and light/dark theme. Open windows cover it. Makes no sound of its own.
  - Stands still under reduced motion (system setting or in-app preference).
  - Desktop right-click menu item to hide it / bring it back; choice persists across visits.
- **Out of scope:** phones, sounds, dragging, AI chat, Settings page entry.
- **Acceptance criteria (done = all true):**
  - [ ] After login on a supported viewport, the robot (90-110px tall, recognisably the logo diamond) shows at the bottom right of the desktop. It does not render below 1024px wide.
  - [ ] Robot and bubble do not overlap the desktop widgets, dock or `TourBanner` at 1280x650, 1366x768, 1440x790 and 1920x950 viewports (first visit, banner showing), and the bubble stays on screen.
  - [ ] At rest it breathes and blinks, and its pupils move towards the cursor.
  - [ ] On arrival it waves and shows the exact greeting; the greeting's button opens the projects section.
  - [ ] Each click makes it hop and shows a different bubble from the previous one. Across the set there are fun facts and working buttons for Projects, Resume, Contact and the tour.
  - [ ] It dozes before the 60s screensaver starts, and wakes when the cursor comes near.
  - [ ] Changing accent or theme recolours it without a reload; it stays legible on every wallpaper in both themes.
  - [ ] A window placed over it covers it and its bubble and takes the clicks; a maximized window leaves no part of it showing.
  - [ ] It triggers no sound itself. (Opening an app still plays the existing `openApp` sound.)
  - [ ] With either reduced-motion source on: no breathing, blinking, wave, hop, eye tracking or animated doze. Greeting, clicks and buttons still work.
  - [ ] Right-click menu shows a hide item when visible and a bring-back item when hidden; the choice survives a reload. Visitors with older saved preferences see the mascot by default.
  - [ ] The right-click menu stays fully on screen when opened at the bottom edge.
  - [ ] Robot and bubble buttons work by keyboard and have accessible names.
  - [ ] `package.json` dependencies are unchanged; no image files added; `pnpm lint`, `pnpm typecheck` and `pnpm build` pass; Lighthouse does not drop from 100.
- **Conflicts found in the code (planner must resolve):**
  - **Widgets reach the bottom right on laptops.** The column (`top-16`, `right-5`, `w-64`) is about 625-650px tall by class arithmetic (not measured), so it ends near y=700. A robot in the corner needs a viewport roughly 880px tall or more; laptop browser viewports are commonly 650-800px. Suggested: place it just left of the widget column (about 300px from the right).
  - **That slot is too narrow at 1024px.** The banner's right edge can reach 736px and widgets start at 748px. At 1280px the slot is about 140px, enough for the robot, with the bubble above the banner's height. Suggested: show from `xl` (1280px) instead of `lg`.
  - **Maximized windows stop 74px above the bottom** (`DOCK_RESERVE` in `Window.tsx`). Anything lower stays visible under them, so the robot must sit at least 74px up to be fully covered.
- **Open questions / assumptions:**
  - Assumption: the greeting shows once per page load, not again after lock/unlock (`Desktop` remounts on login, so this needs care).
  - Assumption: "Projects" means Finder's `projects` section via `openFinderAt("projects")`; Resume and Contact likewise, matching the right-click menu. The menu's "Use cases" item opens `work`, a different section.
  - Assumption: the hide/show menu item is not offered at widths where the mascot never appears.
- **Files & areas likely involved:**
  - `frontend/components/os/Desktop.tsx`: host. Its root has no z-index, so the mascot must stay below the window layer's z-20 (the secret button there uses z-30 and sits above windows).
  - `frontend/components/os/JaiLogo.tsx`: shape reference. Its mask id `jai-logo` is hard-coded; do not reuse that id.
  - `frontend/components/os/ContextMenu.tsx`: one more item brings it to about 255px (263px with a separator) by class arithmetic, within the hard-coded 280px clamp.
  - `frontend/store/os-store.ts`: `Persisted`, `persist`, `hydrate`; also `openFinderAt`, `startTour`.
  - `frontend/hooks/use-reduced-motion.ts`: `usePrefersReducedMotion`. `globals.css` already stops CSS animations in both cases, but not JS-driven transforms such as eye tracking.
  - `frontend/hooks/use-media-query.ts`, `DesktopWidgets.tsx`, `TourBanner.tsx`, `Screensaver.tsx`: reference only.

---

## 2. Plan  · owner: planner

- **Chosen approach (and why it's the simplest that works):** One SVG component, one behaviour component, one data file, one persisted boolean. Movement is CSS keyframes (already neutralised by `globals.css` for both reduced-motion sources); only the eyes use framer-motion values. One fixed spot, no layout measuring, no new dependency.
- **Resolved scope conflicts (these override section 1 where they differ):**
  - Shown from **1280px**, not 1024px. Below that nothing mounts.
  - Position: `absolute bottom-20 right-[300px]` inside the Desktop root, **no z-index**, so the z-20 window layer covers it.
  - Greeting: once per page load, held back while the tour is open.
  - Under reduced motion the robot never dozes (it has no pointer listener to wake it).
- **Layout check (calculated from classes, not measured in a browser):**

  | Item | Value |
  |---|---|
  | Widget column left edge | viewport width - 276px (`right-5` + `w-64`) |
  | Robot | 93 x 108px box, art about 100px tall; right edge at width - 300px, so 24px from the widgets |
  | At 1280px wide | robot spans x 887-980; banner's right edge is at most 864 |
  | Dock top | about 70px from the bottom; robot starts at 80px |
  | Maximized window bottom | 74px from the bottom, so the robot is fully covered |
  | Banner top | about 162px from the bottom, about 178px if its text wraps |
  | Bubble bottom | 196px from the bottom (80 + 108 + 8), so it clears the banner even though it overlaps it horizontally |

- **Approaches rejected (and why):**
  - Bottom-right corner: collides with the widgets on laptop heights.
  - framer-motion for every movement: needs reduced-motion handling in each place; CSS gets it for free.
  - Reusing `<JaiLogo>` inside the robot: hard-coded mask id. Plain layered diamonds need no mask.
  - Separate state for current line, gesture and "greeted" flags: one `turn` counter covers line and gesture.

- **Step-by-step plan:**
  1. **`frontend/tailwind.config.ts`**: add keyframes and animations. All start and end at the rest pose; no `forwards`.
     - `mascot-breathe`: translateY 0 to -1.5px and back, about 4s, infinite.
     - `mascot-blink`: scaleY 1, with a quick dip to 0.1 near 95%, about 5s, infinite.
     - `mascot-wave`: rotate between 0 and about -25deg a few times, about 1.6s, once.
     - `mascot-hop`: translateY 0, -10px, 0, about 0.45s, once. Do not exceed 10px or the antenna hits the bubble.
  2. **`frontend/store/os-store.ts`**: add `mascotVisible: boolean` to `Persisted`, default `true`, include it in `persist()`, and read it in `hydrate()` as `p.mascotVisible !== false` (same as `hour12`). Add `toggleMascot`, written like `toggleDnd` (set, persist, no sound).
  3. **`frontend/data/mascot.ts`**: export `MASCOT_MEDIA_QUERY = "(min-width: 1280px)"` and `MASCOT_LINES`, typed `{ text: string; action?: { label: string; target: "projects" | "resume" | "contact" | "tour" } }[]`:

     | # | Text | Button |
     |---|---|---|
     | 0 | Hi, I'm Jai's assistant. Want a look around? | See projects → `projects` |
     | 1 | Jai has ${profile.experience} of experience building production web apps. I mostly stand here. | none |
     | 2 | Short on time? The resume is the quick version. | Open resume → `resume` |
     | 3 | I'm made of the JaiOS logo. Look at my chest. Subtle, right? | none |
     | 4 | There's a 60-second tour. I'd walk you through it, but I don't really walk. | Start the tour → `tour` |
     | 5 | There's a hidden folder on this desktop. Bottom left. You didn't hear it from me. | none |
     | 6 | Want to talk to Jai? He's better at it than I am. | Contact Jai → `contact` |

  4. **`frontend/components/os/MascotFigure.tsx`** (`"use client"`): presentational SVG, `viewBox="0 0 120 140"`, `h-[108px] w-auto`, `aria-hidden`. Props: `eyeX`, `eyeY` (`MotionValue<number>`), `isDozing`, `gesture?: "wave" | "hop"`.
     - Fills: head tile `fill-ink`; eye = `fill-bg` diamond with a smaller `fill-ink` diamond pupil; smile `stroke-bg`; antenna `stroke-ink` with `fill-accent` tip; body `fill-accent`; chest logo = `fill-surface` diamond, `fill-accent` diamond, `fill-surface` core; arms and legs `stroke-ink`, round caps; ground shadow `fill-ink/10`.
     - Nesting, outside in: hop group (everything except the shadow), then breathe group (head, body, arms; legs stay still), then blink group per eye, then one `motion.g style={{ x: eyeX, y: eyeY }}` per pupil.
     - Wave goes on the raised arm's group only.
     - Every rotated or scaled group needs `[transform-box:fill-box]` and an origin class. Put static `transform` attributes on a separate outer `<g>`, because a CSS transform replaces the attribute.
     - Dozing: two short curved lines instead of the eyes, plus a small "z" `<text>` in `fill-muted` with the existing `animate-pulse-dot`.
  5. **`frontend/components/os/Mascot.tsx`** (`"use client"`):
     - Module-level `let hasGreeted = false`, because Desktop remounts on every login.
     - State: `turn` (0), `isTalking` (false), `isDozing` (false). `line = MASCOT_LINES[turn % MASCOT_LINES.length]`. Gesture: `hop` when `turn > 0`, `wave` when `turn === 0 && isTalking`. `key={turn}` on the figure replays the hop.
     - **Greeting effect:** return if `hasGreeted` or `tourOpen`; otherwise after about 1.2s set `hasGreeted = true` and `isTalking = true`. Set the flag inside the timeout and clear the timeout on cleanup, so Strict Mode's double effect still greets.
     - **Click:** `turn + 1`, `isTalking = true`, `stayAwake()`. Lines go in order, so none repeats back to back.
     - **Hide effect** (deps `turn`, `isTalking`): while talking, a 10s `setInterval` sets `isTalking` false unless `bubbleRef.current?.matches(":hover, :focus-within")`. No hover or focus state needed.
     - **Eyes and doze:** `useMotionValue` x and y, each through `useSpring`. `stayAwake` (`useCallback`) returns early if reduced; otherwise it sets `isDozing` false and restarts a 20s timeout held in a ref. One effect: if reduced, zero the eyes, set `isDozing` false and return. Otherwise call `stayAwake()` and add one passive window `pointermove` listener that points the eyes at the cursor (at most about 2.5 SVG units) and calls `stayAwake()` within about 160px of the robot's centre. Clean up the listener and timeout.
     - **Markup:** positioned wrapper containing, in order, the robot `<button type="button" aria-label="Talk to the JaiOS robot">` (click, and `onFocus={stayAwake}`), then the bubble. Button first, so Tab goes from robot to action.
     - **Bubble:** always mounted, `sr-only` when not talking, so the live region exists before its text changes. When talking: `absolute bottom-full right-0 mb-2 w-56`, `card` surface, existing `animate-fade-in`. Inside: `<p role="status">` with the text (empty when silent), then the action button outside it, rendered only while talking. Style the button like the TourBanner's `bg-ink text-bg` pill.
     - **Action:** `tour` calls `startTour()`, anything else `openFinderAt(target)`; then `isTalking = false`.
     - No `onContextMenu` handler: right-click bubbles to Desktop's menu.
  6. **`frontend/components/os/Desktop.tsx`**: call `useMediaQuery(MASCOT_MEDIA_QUERY)` and read `mascotVisible` **above** the `isMobile` early return. Render `{canShowMascot && mascotVisible && <Mascot />}` after the widgets.
  7. **`frontend/components/os/ContextMenu.tsx`**: after "Toggle Dark Mode", conditionally spread one item (lucide `Bot` icon, "Hide mascot" or "Show mascot", `toggleMascot`) when the same media query matches. No extra separator; the menu is then about 256px tall, inside the 280px clamp.
  8. Run `pnpm lint`, `pnpm typecheck`, `pnpm build` from the repo root.

- **Files to create / change:**
  - Create: `frontend/data/mascot.ts`, `frontend/components/os/MascotFigure.tsx`, `frontend/components/os/Mascot.tsx`
  - Change: `frontend/tailwind.config.ts`, `frontend/store/os-store.ts`, `frontend/components/os/Desktop.tsx`, `frontend/components/os/ContextMenu.tsx`
- **New dependencies (avoid unless necessary):** none.
- **Risks & tricky bits:**
  - Bubble-to-banner clearance is only about 18px when the banner text wraps. Check at 1280px wide on a first visit.
  - Any z-index of 20 or more on the mascot would put it above windows.
  - Turning on reduced motion mid-session may let the eyes spring back to centre once; acceptable.
  - Windows restored from the last session can cover the greeting; acceptable, a click brings up the next line.
  - `profile.experience` is worked out when the module loads. The mascot renders only on the client, so there is no hydration mismatch.
  - Needs eyes on it in the running app: SVG transform origins, all four accents in both themes, and the four viewport sizes in section 1.

---

## 3. Implementation  · owner: implementer

- **What was built (summary):** The robot, its bubble and seven lines, and the right-click "Hide mascot" / "Show mascot" item, following section 2. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass.
- **Files changed:**
  - Created: `frontend/data/mascot.ts`, `frontend/components/os/MascotFigure.tsx`, `frontend/components/os/Mascot.tsx`
  - Changed: `frontend/tailwind.config.ts`, `frontend/store/os-store.ts`, `frontend/components/os/Desktop.tsx`, `frontend/components/os/ContextMenu.tsx`
- **Notable decisions / deviations from plan:**
  - Addition: the greeting also calls `stayAwake()`. Otherwise a visitor who finishes a tour longer than 20s could be greeted by a dozing robot.
  - The SVG is `overflow-visible` so the hop and hand are not clipped.
  - The antenna tip is a small diamond, to echo the logo. The bubble's bottom-right corner is tighter, pointing at the robot.
  - The bubble's button is unmounted while silent, so nothing hidden can take focus.
- **Anything left as TODO / follow-up:**
  - Not seen in a browser. Only a static render of the drawing was checked (all four accents, both themes, wave at full raise, dozing eyes).
  - Still to check live: animations and pivots, eye tracking, doze and wake, greeting in dev (Strict Mode), window coverage, the four viewport sizes, keyboard use, reduced motion, hide/show after reload, Lighthouse.

---

## 4. Testing  · owner: tester

- **Commands run (by the tester, from the repo root):**
  - `pnpm lint`: exit 0, no warnings or errors (only the `next lint` deprecation notice).
  - `pnpm typecheck`: exit 0.
  - `pnpm build`: exit 0, 21/21 pages; `/` is 124 kB, 284 kB first load (no baseline build taken to compare).
  - `git status` / `git diff --stat`: `package.json` files unchanged, no image files added.
- **Manual checks performed (by the main session, not the tester; live dev server at 1280x760, since stopped):**
  - PASS: greeting with wave after login. Layout clear of tour banner, dock and widgets: robot x 887-980, y 572-680; bubble x 756-980, y 457-564; banner right edge about 860, top about 598. Light and dark render well.
  - PASS: all 7 lines cycle in order; Projects, Resume and Contact open the right Finder section; the tour button starts the tour.
  - PASS: eyes follow the cursor; bubble hides itself; dozes with closed eyes and "z" after about 20s; wakes on proximity.
  - PASS: a Finder window covers the robot. Right-click on it opens the desktop menu, fully on screen. Hide and Show work; the hidden choice survives a reload.
  - PASS: with the `rm-off` class applied, all mascot CSS animations compute to 1e-06s x1. Absent at 1279px wide.
  - Console: only `ERR_CONNECTION_REFUSED`, consistent with the backend not running.
- **Edge cases reviewed (by the tester, by reading code only; none of these was seen running):**
  - Reduced motion: with either source on at load, no pointer listener or doze timer is set, eyes stay at 0, and CSS animations are neutralised in `globals.css`. Greeting, clicks and buttons do not depend on motion. Looks correct.
  - Reduced motion changed in the OS mid-session: framer-motion's `useReducedMotion` reads the setting once, so CSS motion stops but eye tracking and dozing continue until the mascot remounts. Existing limitation of the shared hook. The in-app setting does update live.
  - Maximized window: spans 8px from each side and stops 74px from the bottom; the robot starts at 80px and has no z-index. Looks fully covered.
  - Greeting after a tour started from login: held while the tour is open, then fires 1.2s after it ends. See finding 1.
  - Keyboard: native buttons, the robot has an `aria-label`, the global focus ring applies, Tab goes robot then action, and focus in the bubble stops it hiding. After the action button is used it unmounts, so focus falls back to the page.
  - Accents: colours come from the `--accent` variable, so they should change without a reload. Calculated contrast: head on page background about 16:1 in both themes. Body on light background: terracotta 3.07, blue 4.01, violet 3.21, mint 2.58; dark is 6.67 or higher.
  - Other viewports in section 1 (1280x650, 1366x768, 1440x790, 1920x950): the robot is anchored bottom right and stays 24px left of the widgets, so the layout should hold.
  - Older saved preferences: a missing `mascotVisible` reads as `true`.
- **Bugs found & status:**
  1. Low, open, found by reading: the greeting can play unseen. Start the tour from the login screen and leave it at "Experience" (step 4) or later. The tour has opened Finder, whose default rectangle at 1280x760 (x 90-1050, y 60-656) covers the bubble and most of the robot. The greeting still counts as shown and does not return until a page reload. Clear at 1920px wide. Similar to the restored-windows case section 2 accepted, but tour users are the target visitors, so worth a decision.
  2. Very low, cosmetic: the mint body is faint on the light background (2.58:1); the dark head, limbs and eyes still carry the shape.
- **Not verified live:** Lighthouse (the "does not drop from 100" criterion is open), OS-level reduced motion, eye tracking and doze with the real reduced-motion preference, maximized windows, greeting after a login-started tour, keyboard use, other accents, the other viewport sizes and wallpapers, other browsers.
- **Result:** pass, with the unverified items above still open. No blocking bug found. Header status left unchanged, as this pass was limited to section 4.

---

## 5. Impact / Regression  · owner: impact-checker

Method: code reading plus the existing build output. Nothing was run in a browser and nothing was measured.

- **Other features that use the changed code:**
  - `Desktop` and `ContextMenu`: each rendered once, in `JaiOS.tsx`; no props changed.
  - `os-store.ts`: change is additive (`mascotVisible`, `toggleMascot`); no existing field or action altered.
  - `jaios-prefs`: only `os-store.ts` and the theme script in `app/layout.tsx` use it. The script only reads `theme`, `accent` and `reducedMotionPref`.
- **Could anything break? checks done:**
  - **RISK, open: the PWA install prompt can cover the greeting's button.** `InstallPrompt` in `components/pwa/SerwistRegister.tsx` (`bottom-36`, `z-[115]`, `max-w-md`, centred) was not in the section 1 or 2 layout checks. It shows after login when the browser fires `beforeinstallprompt` (Chromium, where the site is installable) until dismissed. The service worker is off in dev, and the live check in section 4 did not report the prompt.
    - Calculated: prompt spans about 144-234px from the bottom, right edge at width/2 + 224. The bubble starts 196px from the bottom with its button at about 210-238px, left edge at width - 509.
    - At 1280px the prompt covers nearly all of "See projects"; at 1366px about half; at 1440px a sliver. Clear from about 1470px. Other bubbles with a button are affected too. The robot itself is clear.
    - Fix options: raise the bubble to clear about 234px (for example `mb-2` to `mb-14` in `Mascot.tsx`), or move the prompt. Then check a production build at 1280px and 1366px with the prompt showing.
  - Stored preferences: older data without the field reads as visible; malformed data still falls back to defaults. `hydrate` runs when `JaiOS` mounts, before the desktop can appear.
  - Context menu: about 256px tall with the new item, 224px without (class arithmetic), inside the 280px clamp. Width clamp unaffected. Below 1280px the items are the same as before.
  - Mobile and below 1280px: new hooks run before the `isMobile` return, so hook order is stable. The mobile markup is unchanged and `Mascot` never mounts.
  - Guided tour: all `data-tour` targets unchanged. The hidden-folder button keeps its position and z-30, far from the robot. The tour overlay (z-200) covers the mascot.
  - Other overlays: service worker update bar (about 96-138px from the bottom) and toasts are centred and clear of the robot; stacked toasts may briefly touch the bubble's lower edge.
  - Tab order: icons, widgets, robot, bubble button when shown, hidden folder. One added stop at 1280px and wider, otherwise unchanged.
  - Tailwind: the four `mascot-*` keyframes are new names, and each keyframe name appears once in the built CSS.
- **Performance (reasoning, not a measurement):**
  - The mascot is bundled in the `/` page chunk (about 102 kB gzipped in total). Its three source files gzip to about 3.6 kB, a rough guide to the added size; no baseline build exists.
  - `Mascot` mounts only after boot and a manual login, so a default Lighthouse page load should not run its animations. Only the small JS and CSS increase applies there.
  - On the desktop, breathing and blinking run continuously on SVG groups, which may repaint a small area on the main thread, also when a window covers the robot. Expected to be minor; not profiled.
- **Shared state / styles / types touched:** `Persisted` and `OSState` types, `jaios-prefs`, Tailwind `keyframes` and `animation`. No routing, SEO, layout or `globals.css` change.
- **Result:** ⚠️ risk noted: no existing feature found broken, but the install prompt overlap should go back to the implementer before shipping. Header status left unchanged.

---

## 6. Ship  · owner: shipper

- **Final review notes:**
  - Re-run by the shipper after the install prompt change: `pnpm lint` exit 0 (no warnings or errors), `pnpm typecheck` exit 0, `pnpm build` exit 0 (21/21 pages; `/` still 124 kB, 284 kB first load).
  - **Section 5 risk addressed.** The main session changed `frontend/components/pwa/SerwistRegister.tsx`: both notice wrappers now let clicks through (`pointer-events-none`, cards `pointer-events-auto`), and from `xl` the install prompt sits at the left (`xl:bottom-44 xl:justify-start`).
    - Checked by the main session on the dev server (since stopped) at 1280x760 with a synthetic `beforeinstallprompt` event: prompt shown, robot head and bubble button both clickable, no overlap.
    - Not checked in a production build, with a real install event, or at other widths.
  - Read the full diff: no debug code, TODOs or dead code. No source changed in this phase.
- **Open before calling every criterion met:**
  - **Lighthouse is unmeasured.** "Does not drop from 100" is an acceptance criterion; the reasoning in section 5 is not a measurement. Run it on a production build.
  - The other items under "Not verified live" in section 4 also stay open, including maximized windows, keyboard use, OS-level reduced motion, other accents and wallpapers, and the four listed viewport sizes.
  - Known, not fixed (section 4): the greeting can play behind the Finder window after a tour started from login (low); the mint body is faint on the light background (cosmetic).
- **Changelog / summary for humans:**
  - A small robot built from the JaiOS logo now stands on the desktop at 1280px and wider. It waves and greets visitors, follows the cursor with its eyes, dozes when left alone, and hops with a new line on each click. Some lines link to Projects, Resume, Contact or the tour.
  - Right-click the desktop to hide it or bring it back; the choice is remembered.
  - On wide screens the install prompt moves to the left so it does not cover the robot's bubble. Empty space around the install and update notices no longer blocks clicks.
- **Suggested commit message:**

  ```
  Add a logo robot mascot to the desktop

  Give visitors a friendly route to the projects, resume, contact and
  tour. The robot shows from 1280px, stands still under reduced motion,
  and can be hidden from the desktop right-click menu.

  Move the install prompt left on wide screens so it does not cover the
  robot's speech bubble, and let clicks pass around the PWA notices.

  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  ```

  Files: `frontend/components/os/{Mascot,MascotFigure,Desktop,ContextMenu}.tsx`, `frontend/data/mascot.ts`, `frontend/store/os-store.ts`, `frontend/tailwind.config.ts`, `frontend/components/pwa/SerwistRegister.tsx`. Leave out `AGENTS.md`, `CLAUDE.md` and `.claude/`, which were untracked before this work.
- **Status:** ready-to-ship, with Lighthouse still unmeasured. Not committed; the user has not asked for it.

---

## Follow-up (2026-12-23, main session)

- The user's window was 1126px wide, so the mascot never appeared. It now shows from **1024px** (`lg`), which replaces every 1280px threshold above.
- To keep the slot clear, `TourBanner` sits left between `lg` and `xl`, and the install prompt sits left from `lg`.

---

## Follow-up 2: 3D robot (2026-12-23, main session)

- **Request:** a proper 3D mascot in a soft clay style (the user's monkey picture was a style example only; the character stays a robot).
- **Built:** `lib/mascot-model.ts` (robot modelled in code), `components/os/MascotCanvas.tsx` (renderer and animation). `MascotFigure.tsx` and the `mascot-*` Tailwind keyframes are gone. Speech, dozing, hide/show and placement rules are unchanged.
- **New dependency:** `three` (and `@types/three`), about 140 kB gzipped, in its own chunks loaded after login. This replaces the "no new dependencies / inline SVG" scope decision.
- **Without WebGL** the mascot does not render.
- **Checked live:** 1280x760 light and 1024x700 dark/mint/reduced motion; greeting, click, head turn, doze. Lint, typecheck and a production build of a copy pass.
- **Not checked:** Lighthouse, frame rate, battery use, the no-WebGL path, other browsers. The separate tester, impact-checker and shipper agents were not re-run.

---

## Follow-up 3: random moods and moves (2026-12-23, main session)

- **Request:** arms not always raised; random expressions and hand movements; a little naughty; victory sign only sometimes.
- **Built:** `lib/mascot-acts.ts` (the list of moves and faces), `lib/mascot-performer.ts` (picks and blends them). `lib/mascot-model.ts` gained jointed arms, four hand shapes, five eye shapes and six mouths.
- **Behaviour:** rests with arms down for 1.5 to 4 seconds, then plays one of ten acts, never the same one twice in a row, randomly mirrored. A click plays one straight away. Reduced motion shows one still, smirking pose.
- **Checked live:** every act posed side by side; greeting, random play and click at 1280x760; about 6 ms per frame. Lint, typecheck and a production build of a copy were run.
- **Not checked:** Lighthouse, slower computers, other browsers, the new still pose under reduced motion.

## Follow-up 4: drag and drop (2026-12-23, main session)

- **Request:** the robot can be dragged and dropped, always landing on the bottom level, anywhere across the width.
- **Built:** framer-motion drag in `Mascot.tsx`, a gravity-timed fall, and "held" and "landed" acts. The position is not saved, so a reload puts it back.
- **Checked live:** drops at both edges and the middle, fall to the floor, click and Enter after a drag, window resize after a drop. Lint, typecheck and a production build of a copy pass.
- **Not checked:** touch screens, dragging under reduced motion.

## Follow-up 5: mouths and thought cloud (2026-12-23, main session)

- No white in the mouths any more: coral lines, dark red inside, coral tongue.
- `DreamCloud.tsx` (white thought cloud with a moon) replaces the "z" while the robot sleeps.
- Removed the "grin" mouth and the double narrow-eyed face after user feedback; the hand-rubbing act now uses open eyes, one raised brow and a smirk.

## Follow-up 6: snoring (2026-12-23, main session)

- `DreamCloud.tsx` removed at the user's request. The robot now snores while asleep: head lifts and mouth opens on a rattling breath in, then both settle (`snore` in `mascot-acts.ts`). No sound.

## Follow-up 7: tour guide (2026-12-23, main session)

- `TourGuide.tsx` shows the robot beside the tour card from 1024px up (hidden if the mascot is hidden). It points at each target by default; `act` in `tour-steps.ts` overrides that. The desktop robot is not drawn during the tour.
- Tour text no longer speaks as Jai ("Want to hire Jai?").
- Checked live: all nine steps at 1280x760, positions at 1024x640, skip, phone size.

## Follow-up 8: default spot (2026-12-23, main session)

- The robot stands in the bottom-right corner, centred on the widget column, 16px above the screen edge. In front of the dock area it peeks out from behind the dock.
- While the mascot is visible, "Thought of the day" hides below 920px window height and "Uptime" below 740px, because they would sit behind it.
- The speech bubble opens beside the robot. The TourBanner position change was reverted, no longer needed.
- framer-motion moves draggables on resize; `settle` in `Mascot.tsx` undoes that for the default spot.

## Follow-up 9: GitHub contribution calendar (2026-12-23, main session)

- `/api/github-contributions` reads the public profile calendar HTML (no token), cached for an hour. If GitHub changes that HTML the widget shows an empty calendar and no count.
- It shows public counts only, unless private contributions are switched on in the GitHub profile.
- The card is 36px taller, so the hide points are now 776px (Uptime) and 960px (Thought of the day).

## Follow-up 10: calendar matches GitHub (2026-12-23, main session)

- `ContributionCalendar` has the border, outlined cells, month names, Mon/Wed/Fri and the Less/More legend. The full year scrolls sideways and opens at the latest weeks.
- The card is taller again: Uptime hides at 800px window height, Thought of the day at 1030px, and the robot is drawn at 75% up to 850px.

## Follow-up 11: calendar shows three months (2026-12-23, main session)

- The calendar shows this month and the two before it, no scrolling. It starts on the Sunday of the week holding the 1st of the first month, so a few days of the month before can appear.
- Hide points are now 816px (Uptime) and 1046px (Thought of the day); the robot is drawn at 75% up to 866px.

## Follow-up 12: calendar shows the last 30 days (2026-12-23, main session)

- Replaces the three-month view. The route now returns 30 days, each with date, count and level, and the widget adds up the count, so number and squares cover the same period.
- Daily counts come from the tooltip text in the same GitHub page.

## Follow-up 13: calendar shows the last 90 days (2026-12-23, main session)

- `CONTRIBUTION_DAYS` is 90 (at most 14 weeks). Month names are back on top, dates and colour key underneath.
- If the calendar is ever wider than the card it scrolls sideways, opening on the latest days.

## Follow-up 14: new logo and GitHub card fix (2026-12-23, main session)

- Logo is now a browser window with a prompt: `JaiLogo.tsx`, `app/icon.svg` (then `pnpm generate:icons`, which also writes `app/apple-icon.png`), the share image, and the robot chest badge.
- The GitHub card asked api.github.com every minute, which uses up the 60 anonymous requests an hour. It now asks once per visit; the picture comes from github.com/<user>.png and the profile address shows if the request is refused.

## Follow-up 15 — speed and SEO

- **Speed:** apps load when opened (`appRegistry.tsx`, `WindowManager.tsx`); the desktop loads during boot (`DesktopShell.tsx`); the watch ticks 8 times a second; the robot draws at about 30 fps and stops behind a maximised window; boot steps are 320 ms instead of 620 ms; the mono font is not preloaded.
- **SEO:** server-rendered `/about`, `/work/[id]` and `/notes/[id]` built from `data/`, linked from the boot and login screens, with their own titles, descriptions and canonical links (`lib/page-metadata.ts`), all listed in the sitemap.
- **Checks:** lint, typecheck and build pass; all 35 apps open; all 22 sitemap pages return 200 with no duplicate titles and no dead internal links.
