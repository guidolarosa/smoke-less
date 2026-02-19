# SmokeLess — Preparation-First Smoking Cessation App

**Technical & Product Specification (v1)**

---

## 1. Product Vision

**SmokeLess** is a minimalist, preparation-first app to help users **quit smoking sustainably**, not heroically.

The app assumes:

* Users are not ready to quit *yet*
* Motivation fluctuates
* Preparation matters as much as quitting itself

The app supports **three phases**:

1. Preparation
2. Transition
3. Cessation & Support

No shame. No streak pressure. No moral language.

---

## 2. Core Principles

* Preparation is a first-class feature
* Reduction ≠ failure
* Habits > willpower
* Calm, neutral language
* Minimal UI, low cognitive load
* Mobile-first

---

## 3. Tech Stack

* **Framework:** Next.js (App Router)
* **Styling:** Tailwind CSS
* **UI Components:** shadcn/ui
* **Database:** Neon (Postgres)
* **ORM:** Prisma
* **Auth:** NextAuth (Email or OAuth)
* **Deployment:** Vercel
* **State:** Server Components + minimal client state

---

## 4. App Phases (Product Logic)

### Phase 1 — Preparation (Default Entry)

User is **not trying to quit yet**.

Goals:

* Awareness
* Pattern recognition
* Emotional detachment from habit
* Gentle reduction (optional)

No quit date required.

---

### Phase 2 — Transition

User begins setting:

* Soft limits
* No-smoke zones or times
* Replacement behaviors

Reduction without pressure.

---

### Phase 3 — Quit & Support

Only unlocked when user explicitly chooses:

> “I want to stop smoking”

Focus:

* Support
* Craving management
* Relapse normalization

---

## 5. Core Features

---

## 5.1 Onboarding (5 screens max)

**Questions (simple, skippable):**

* Cigarettes per day (approx.)
* Rolled or factory-made
* How long smoking
* Main reason for quitting (health, money, freedom, other)
* Readiness level (Not ready / Thinking / Ready soon)

Output:

* Assign starting phase
* Set baseline metrics

---

## 5.2 Daily Log (Core Screen)

Minimal daily interaction (≤ 30 seconds).

User can log:

* Cigarettes smoked (number)
* Optional note (mood / context)

UI:

* Plus / minus buttons
* No alarms
* No red warnings

---

## 5.3 Preparation Tools (Phase 1)

### Pattern Detection

* Show **time-of-day heatmap**
* Identify:

  * Automatic cigarettes
  * Emotional cigarettes
  * Social cigarettes

### Insight Examples

* “40% of your cigarettes are smoked without enjoyment”
* “Most cravings happen after meals”

Generated weekly.

---

## 5.4 Reduction Without Quitting

User can optionally:

* Set **soft caps** (not enforced)
* Mark cigarettes as:

  * “Enjoyed”
  * “Automatic”

Goal:
Detach ritual from pleasure.

---

## 5.5 Quit Readiness Indicator (Passive)

Internal score based on:

* Reduced count
* Awareness
* Skipped cigarettes
* User notes sentiment

Shown as:

> “You’re building readiness”

No numbers, no percentages.

---

## 5.6 Quit Mode (Phase 3)

Unlocked manually.

Features:

* Quit day counter
* Craving timer (urge lasts ~15 min)
* Emergency support screen:

  * Breathing
  * Delay
  * Replacement action

Relapse handling:

* Log cigarette
* No reset
* “Resume quitting” button

---

## 6. UI / UX Guidelines

* One main action per screen
* Neutral color palette
* No red/green moral coding
* Typography > decoration
* Animations minimal and slow

Example components:

* Progress ring (soft gradient)
* Timeline cards
* Calm empty states

---

## 7. Data Model (Prisma)

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  createdAt DateTime @default(now())
  phase     Phase
  baselineCigs Int?
  logs      SmokingLog[]
}

model SmokingLog {
  id        String   @id @default(uuid())
  userId    String
  date      DateTime
  count     Int
  note      String?
  createdAt DateTime @default(now())
}

enum Phase {
  PREPARATION
  TRANSITION
  QUIT
}
```

---

## 8. Core Pages (App Router)

```
/app
  /onboarding
  /dashboard
  /log
  /insights
  /prepare
  /quit
  /settings
```

---

## 9. Dashboard (Mobile-First)

Shows:

* Today’s count
* 7-day trend (soft line)
* Insight card
* Current phase

No streaks by default.

---

## 10. Copy & Tone Rules

Always:

* Observational
* Non-judgmental
* Calm

Examples:

* ❌ “You failed today”
* ✅ “Today was harder than usual”

---

## 11. What This App Explicitly Does NOT Do

* No shame notifications
* No aggressive reminders
* No “cold turkey only” ideology
* No punishment for relapse

---

## 12. Future Extensions (v2+)

* Nicotine replacement tracking
* Stress correlation
* Health recovery timeline
* Therapist / coach mode
* Exportable health report

---

## 13. Success Metric

Success is **not**:

* Longest streak

Success is:

* Increased awareness
* Reduced dependence
* Eventual cessation without rebound

---

## 14. Summary

This app:

* Meets users where they are
* Treats preparation as progress
* Fits real human behavior
* Is simple to build, easy to use
* Respects psychological load
