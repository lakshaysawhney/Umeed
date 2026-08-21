# Umeed — Frontend

## What this is

Umeed is a support platform for children with autism, ADHD, and cerebral
palsy, built around two ideas:

1. **Personalized story videos** — turn a consented photo of the child into
   a gentle video that walks them through an upcoming real-life moment
   (a birthday party, a first day in a new classroom, a doctor visit)
   *before* it happens, so it's familiar rather than frightening.
2. **VR training simulations** — calm, low-stimulation VR scenarios
   (classroom, playground, grocery store, airport) that let a child
   rehearse the same kinds of moments at their own pace, with an
   always-available pause/exit.

Both are tied together by **ATEC-based progress tracking** shared between
a **Parent** and a **Therapist**, so what happens at home, in therapy, and
at school stays visible to everyone on the child's care team.

This repository is the **frontend only** — every screen is built, routed,
and fully clickable, running on realistic mock data in place of a live
backend. There is no real login, no real photo processing, and no real VR
playback yet; see [Known limitations](#known-limitations) for the exact
boundary of what's simulated.

## Who uses it

| Role | What they do |
|---|---|
| **Parent** | Manages their child's profile, creates/watches stories with their child, launches VR sessions, completes ATEC check-ins, and messages the therapist. |
| **Therapist** | Same core screens, but switches between multiple children on their caseload, reviews progress across all of them, and adds notes to each child's shared journal. |

## User flow

1. **Discover & sign up** — a parent or therapist lands on the marketing
   page, signs up, and picks their role.
2. **Set up a child profile** — name, age, diagnosis, sensory preferences,
   and a photo, followed immediately by an explicit **Consent & Data
   Privacy** step that walks through how that photo is protected.
3. **Guided tour** — a short, mascot-led walkthrough introduces the two
   pillars (Stories and VR) before landing on the dashboard.
4. **First story** — pick a scenario, confirm the consented photo, watch
   the generation pipeline animate, then watch it together with the child
   and log a reaction (large emoji picker: happy / okay / not sure /
   uncomfortable).
5. **First VR session** — pair a device, walk through a calm pre-VR
   briefing with the mascot, run the scenario (pause always available),
   then debrief with an emoji check-in plus notes.
6. **Weekly loop** — a periodic ATEC check-in updates the progress
   dashboard, the therapist adds notes to the shared journal, and the
   dashboard surfaces a suggested next activity.

## Pages & functionality

25 screens across 6 modules:

### 1. Auth & Onboarding
| Page | Functionality |
|---|---|
| **Landing** | Marketing/value-prop page for parents evaluating the product; explains the two pillars and ends on a dedicated privacy/trust section. |
| **Login / Signup** | Role selection (Parent / Therapist), mock email+password auth. |
| **Child Profile wizard** | Multi-step form: name & age → diagnosis & sensory preferences → photo upload. |
| **Consent & Data Privacy** | Explains the encryption/processing pipeline for the child's photo in plain language; requires explicit confirmation before continuing. |
| **Guided tour** | Mascot-led introduction to the Stories and VR pillars. |

### 2. Dashboard
| Page | Functionality |
|---|---|
| **Dashboard** | Snapshot of the active child: ATEC trend, latest milestone, quick-launch into Stories or VR, a suggested next activity. |
| **Child switcher** | Switch between multiple children (primarily for therapists managing a caseload). |
| **Activity Library** | Search/filter across every generated story and VR scenario in one place. |

### 3. Personalized Story Videos
| Page | Functionality |
|---|---|
| **Create Story** | Pick a scenario template (birthday, classroom, doctor visit, transport, playground, grocery), confirm the consented photo, start generation. |
| **Generation Progress** | Animates the generation pipeline stage by stage (preprocessing → motion extraction → face animation → identity preservation → lip-sync → rendering) — doubles as a trust-building "watch the AI work" moment. |
| **Story Library** | Manage generated videos: filter by skill area, mark favorites. |
| **Video Player** | Custom player; mascot prompts a reaction (large emoji picker) and a parent-facing feedback note is logged alongside it. |
| **Story Remix** | Swap the location or characters in an existing story without a full re-generation. |

### 4. VR Training
| Page | Functionality |
|---|---|
| **VR Scenario Library** | Browse available scenarios (classroom, airport, playground, grocery store). |
| **Device Pairing** | QR-code pairing flow and Cardboard viewer setup instructions. |
| **Pre-VR Briefing** | Calm walkthrough with the mascot as a companion ("I'll be right here the whole time") before the session starts. |
| **Post-VR Debrief** | Emoji check-in for the child plus a notes field for the parent/therapist. |

### 5. Progress & Care Team
| Page | Functionality |
|---|---|
| **ATEC Assessment** | Periodic structured questionnaire across four domains (speech, sociability, sensory, behavior). |
| **Progress Dashboard** | Domain-wise trend charts built from ATEC history. |
| **Milestones** | Predictable, non-competitive celebrations — same animation every time, no streaks or leaderboards. |
| **Care Team Messaging** | Shared journal/timeline between parent and therapist. |
| **Reports/Export** | Builds a PDF-style summary for clinicians or schools, with selectable sections. |

### 6. Settings
| Page | Functionality |
|---|---|
| **Account & Subscription** | Profile details and freemium/premium plan info. |
| **Accessibility** | Reduced motion, text size, high contrast, and sound toggles — available any time, not forced during onboarding. |
| **Privacy & Security** | Live view of encryption/data-protection status and consent management, mirroring the onboarding Consent screen. |

## Design highlights

- A single recurring **mascot** ("Bloom") guides onboarding, prompts
  reactions, accompanies VR briefings, and celebrates milestones —
  same character, same tone, throughout.
- A **calm, predictable interaction style**: large tap targets, no timers,
  no auto-play sound, no flashing/strobing (a hard rule inside VR), and a
  reduced-motion option that's easy to find in Settings.
- **Privacy is visually distinct from the rest of the product** — trust
  and data-protection moments (Consent, the generation pipeline, Privacy
  settings) use a dedicated blue accent and a persistent "Data protected"
  indicator, so protecting the child's photo/data always reads as its own,
  separate, careful moment rather than blending into everyday screens.

## Tech stack

React 19 + TypeScript, Vite, Tailwind CSS v4, React Router v7, and
[lucide-react](https://lucide.dev) for icons. State is plain React Context
plus `localStorage` — no backend calls, no external state library. See
[`src/mock/data.ts`](src/mock/data.ts) for the mock dataset backing every
screen (three demo children, seeded ATEC history, stories, and milestones).

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

Sign up with any name/email and either role — there's no real
authentication, so any input works.

Other scripts: `npm run build` (type-check + production build),
`npm run preview` (preview the build), `npm run lint` (oxlint).

## Known limitations

- No backend or real persistence beyond `localStorage` — generated
  "stories" and VR "sessions" are simulated, not actually produced.
- VR scenario playback itself (the in-headset Cardboard/WebXR view) isn't
  built; the implemented seam is Device Pairing → Pre-VR Briefing →
  Post-VR Debrief.
- Reports/Export renders a live preview but doesn't produce a real PDF.
- Verified via `tsc -b` and `vite build` succeeding cleanly — no automated
  visual/E2E tests yet.
