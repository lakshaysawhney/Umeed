# Umeed - Frontend

Personalized deepfake story videos + VR training simulation for children with
autism, ADHD, and cerebral palsy, with ATEC-based progress tracking. Two
roles: **Parent** and **Therapist**.

This is a frontend-only build with realistic mock data (no backend) - every
screen from the ideation doc is implemented and clickable end-to-end.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@theme` tokens in [src/index.css](src/index.css))
- React Router v7 (client-side routing)
- lucide-react icons
- Mock data + localStorage-backed session/settings (no backend calls)

## Design system

- **Blue is scoped, not default.** `data-accent="trust"` (blue) is only used
  on Consent, Privacy & Security, and the trust-thread inside Generation
  Progress. Every other screen uses one of coral, yellow, or sage as its
  single active accent - set via `<Screen accent="…">` or `data-accent="…"`
  on the page root, consumed everywhere as `var(--accent)`.
- **Mascot ("Bloom")** - [src/components/Mascot.tsx](src/components/Mascot.tsx)
  - a single soft, round, original SVG character with six mood variants
  (`wave`, `happy`, `calm`, `thinking`, `curious`, `sleepy`), reused across
  onboarding, story/VR reactions, VR briefing, and milestones.
- **Motion & sound** - gentle transitions only, no auto-play sound, no
  strobing. `Settings → Accessibility` exposes a reduced-motion toggle that
  adds `.reduce-motion` to `<html>`; `prefers-reduced-motion` is also
  respected automatically.
- **Motor accessibility** - every interactive control is ≥44px tall
  (`min-h-[44px]`), reaction pickers and milestone tiles are larger still.
- **Typography** - Lexend, loaded via Google Fonts in `index.html`, with
  app-wide size steps in Settings → Accessibility.

## Structure

```
src/
  components/       Mascot, AppShell (sidebar/topbar), shared UI kit (ui.tsx)
  lib/               store.tsx (session/accessibility context), accent.ts (color-map helpers)
  mock/              data.ts - children, story templates, VR scenarios, ATEC history, journal, milestones
  pages/
    auth/            Landing, Login (role select), Child Profile wizard, Consent (blue), Tour
    dashboard/       Dashboard, multi-child switcher, Activity Library
    stories/         Create Story, Generation Progress (blue trust-thread), Story Library, Video Player, Story Remix
    vr/               VR Scenario Library, Device Pairing, Pre-VR Briefing, Post-VR Debrief
    progress/        ATEC Assessment, Progress Dashboard, Milestones, Care Team Messaging, Reports/Export
    settings/        Account & Subscription, Accessibility, Privacy & Security (blue)
```

25 screens total across the 6 modules described in the ideation doc.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

Log in with any name/email (role: Parent or Therapist) - it's a mock
session persisted to `localStorage`, no real account is created. Three
demo children (Aarav, Meher, Ishaan) come preloaded with mock ATEC
history, stories, and milestones.

## Notes / next steps for a real backend

- Replace `src/mock/data.ts` reads with API calls; the page components
  don't otherwise assume a data source.
- `src/lib/store.tsx` is the seam for real auth - swap the mock
  `login`/`logout` for real requests.
- The Generation Progress and Story Remix screens simulate the pipeline
  with timers - wire these to real job status polling/websockets.
- VR scenario playback itself (the actual Cardboard/WebXR view) is out of
  scope for this frontend pass; Pre-VR Briefing → Post-VR Debrief is the
  implemented seam either side of it.
