# Sprint 8 — Game Over Screen Design

## Status
Approved by user — 2026-05-24

## Context

Sprint 8 in IDEAS.md covers teacher market controls and game UI redesign. The majority of
Sprint 8 (teacher pause/open/end controls, briefing modal, trading UI redesign) was
implemented as part of Sprint 7. The one remaining piece is the "final rankings screen"
described in the spec:

> "End Stock Market Game button — closes the game permanently for the class, freezes the
> leaderboard, and shows a final rankings screen. Intended for end of term / end of school year."

## What Gets Built

A `GameOverScreen` component rendered on `/play` when a club student's class has
`marketEnded = true`. It replaces the simulator entirely — students who visit `/play`
after the game ends see final rankings instead of the screening/trading flow.

## User Experience

**Trigger:** Teacher clicks "End Stock Market Game" → confirms → `Class.marketEnded = true`
(permanent). Students who subsequently visit `/play` see this screen.

**Screen contents (top to bottom):**

1. Trophy icon
2. Heading: "Game Over — Final Rankings"
3. Subtext: "Congratulations on finishing the course. You're ready to invest in the real world."
4. Ranked leaderboard:
   - #1 — gold treatment (amber border/background, trophy label)
   - #2 — silver treatment (grey/light border)
   - #3 — bronze treatment (warm brown/copper border)
   - #4 onward — standard rows
   - Current user: amber left border + "(you)" tag (matching existing leaderboard style)
   - Each row: rank, username, total portfolio value ($cash + holdings)
5. Two action buttons: "Review your lessons" → `/learn` and "View your stats" → `/account`

**Solo students:** Unaffected. `marketEnded` is always `false` for users with no class
membership. Their `/play` experience is unchanged.

**Teacher:** Already sees "Game ended — leaderboard frozen" in their dashboard. No
change to teacher view in this sprint.

## Technical Design

### API change: `/api/simulator/access`

Add `marketEnded: boolean` to the JSON response. The route already checks for class
membership. When membership exists, also read `class.marketEnded` and include it.

Before (simplified):
```json
{ "accessible": true, "lessonsComplete": 6, "totalLessons": 6 }
```

After:
```json
{ "accessible": true, "lessonsComplete": 6, "totalLessons": 6, "marketEnded": false }
```

For users with no class membership: `marketEnded: false`.

### Client change: `app/play/page.tsx`

Add `marketEnded` state (boolean, default false). Read from the access response.

Render priority (after access check):
1. `!accessible` → `<LockedState />` (existing)
2. `accessible && marketEnded` → `<GameOverScreen />` (new)
3. `accessible && !marketEnded` → normal simulator flow (existing)

### New component: `GameOverScreen`

Inline in `app/play/page.tsx` (consistent with `LockedState`, `DoneState` etc. which
are all inline in the same file).

Fetches `/api/class/leaderboard` on mount. Shows loading skeleton, then the ranked list
with medal treatments. Matches the project's dark navy colour palette.

### Leaderboard API

No changes needed. `/api/class/leaderboard` already returns:
```json
{ "leaderboard": [{ "rank": 1, "username": "...", "cashBalance": 1234 }] }
```
where `cashBalance` is total portfolio value (cash + holdings × prices). This is the
correct value to display as the final score.

## Colour palette for medals

Consistent with the project's existing Tailwind palette:

| Rank | Border | Background | Label colour |
|------|--------|------------|--------------|
| #1 | `border-[#c9a84c]` | `bg-[#2a2010]` | `text-[#f0d98a]` (gold) |
| #2 | `border-[#8aabcc]` | `bg-[#162550]` | `text-[#8aabcc]` (silver) |
| #3 | `border-[#c47a3a]` | `bg-[#231508]` | `text-[#e8a060]` (bronze) |
| 4+ | `border-[#2d4f8a]` | `bg-[#162550]` | `text-[#e8eeff]` |

## What is NOT in this sprint

- No change to teacher dashboard (already complete)
- No change to student account Stats tab (the existing leaderboard there is sufficient)
- No animation or confetti (YAGNI — the colour treatment is celebration enough)
- No change to solo student flow
