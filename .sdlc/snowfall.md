# Task: Holiday snowfall on the desktop

- **Slug:** snowfall
- **Created:** 2026-12-25
- **Status:** ready-to-ship
- **One-line goal:** Visitors get a light seasonal snowfall behind the desktop windows, with an off switch.

---

## 1. Scope

- **Problem / request (in plain words):** Add snow for the holiday season.
- **Why it matters (user value):** A small festive surprise that still looks professional.
- **In scope:** Snow over the desktop wallpaper, a saved Control Center switch, a yearly date window.
- **Out of scope:** Login screen, resume window, resume PDF.
- **Acceptance criteria (done = all true):**
  - [x] Snow falls behind icons, widgets and windows, and never blocks clicks.
  - [x] Visible in both light and dark themes.
  - [x] Shows from December 1 to January 31 only (visitor's local date).
  - [x] Control Center switch turns it off and the choice survives a reload.
  - [x] No snow when reduced motion is on (device or Settings).
  - [x] No new dependencies.

---

## 2. Plan

- **Chosen approach (and why it's the simplest that works):** About 60 plain elements moved by one CSS animation. No drawing loop to write, and browsers pause it in hidden tabs.
- **Approaches rejected (and why):** Canvas needs a frame loop plus resize, theme and visibility handling. A snow library adds a dependency for one effect.
- **Files to create / change:** `components/os/Snowfall.tsx`, `lib/holiday-season.ts` (new); `store/os-store.ts`, `ControlCenter.tsx`, `DesktopShell.tsx`, `tailwind.config.ts` (changed).
- **New dependencies:** none.
- **Risks & tricky bits:** White snow is invisible on the default light wallpaper, so light theme uses blue-grey.

---

## 3. Implementation

- Built as planned. The Snow tile is hidden out of season and under reduced motion, where it would do nothing.
- Season end moved from January 5 to January 31 at the owner's request.

---

## 4. Testing

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: pass.
- Season dates checked: Nov 30 off, Dec 1 on, Jan 31 on, Feb 1 off.
- In the browser: both themes, switch, saved choice after reload, Settings motion preference, resume window clean.
- Phone layout checked at 375px. Lighthouse runs on the pull request preview.

---

## 5. Impact / Regression

- Shared code touched: saved preferences (one new field, defaults to on) and Control Center's top row (four tiles in season, three otherwise).

---

## Follow-up: Santa hat for the mascot

- Same dates as the snow, using the shared `lib/holiday-season.ts`. It replaces the antenna and is not tied to the Snow switch.
- Changed: `lib/mascot-model.ts`, `components/os/MascotCanvas.tsx`.

## Follow-up: snow bank

- A 40px bank rises along the bottom over 60 seconds, then stops. It lives in `Snowfall.tsx`, so it follows the same dates, switch and reduced-motion rule.

## Follow-up: greeting and tour banner

- The mascot's first line is "Happy holidays!" in December and "Happy new year!" in January (`data/mascot.ts`).
- The tour banner covered the mascot's bubble from 1024px to about 1330px wide, so it now sits on the left there (`TourBanner.tsx`).
