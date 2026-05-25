# IDEAS.md — Future Feature Backlog

---

## Pending Actions (awaiting decisions)

- [ ] **Name** — Pick from shortlist (Falah, Mizan, Barakah, Rizq, Dinar) and rename throughout the codebase
- [ ] **Contact email** — Decide on platform email address; update privacy policy, terms, and footer
- [ ] **Buy Me a Coffee** — Create BMAC account, get profile URL, add support button to `/start-a-club`
- [ ] **Railway cron jobs** — Wire up `POST /api/cron/prices` (every 1 min) and `POST /api/cron/news` (every 30 min) in Railway scheduler. Set `CRON_SECRET` env var in Railway dashboard.

---

## Planned — Sprint 8: Teacher Market Controls + Game UI Redesign

**Goal:** Teacher can open, pause, and end the market. Trading UI is clean and easy to read.

### Teacher market controls
- **Open / Pause toggle** in teacher dashboard — when paused, club students see "Market is closed — your teacher will open it for the next session." Solo students unaffected.
- **End Stock Market Game button** — closes the game permanently for the class, freezes the leaderboard, and shows a final rankings screen. Intended for end of term / end of school year.
- Teacher briefing modal shown the **first time** a teacher opens the market:
  - What the game teaches and why it gets more meaningful over time
  - **24/7 open**: students can trade any time, react to news whenever they log in, good for motivated and self-directed students
  - **Class-time only**: everyone trades simultaneously, enables live in-class discussion ("why did you buy this company?"), more structured
  - **Pause as a teaching tool**: pause before a lesson, teach the concept, then open the market — students immediately apply what they just learned with real stakes in the game
  - **Ending the game**: can be done at any time to lock in final rankings and celebrate results
  - **Continue button is disabled for 12 seconds** — becomes active once timer expires to ensure the briefing is at least skimmed before proceeding

### Game UI redesign
Current UI is dense — too much on screen at once. New layout:
- **Portfolio overview bar at top**: cash, holdings value, total value, change since start
- **Company list** (watchlist — companies student has screened and passed as halal): current price, % change, shares held
- **Buy/sell panel** per company — clean, simple, no clutter
- **News feed** as a collapsible sidebar — shows last 5 events, which companies were affected, and direction
- **Full price chart** available on tap/click per company — detail available but not the default view
- Works at 375px mobile viewport

---

## Planned — Sprint 9: ETF Screening

**Goal:** ETF screening added to the simulator for both solo and club students.

### ETF pool
- ~7 ETFs in the seed data: mix of halal-compliant and non-compliant
- Examples: a Shariah-screened tech ETF (halal), a conventional financial sector ETF heavy in interest income (haram), a halal real estate fund (halal), a broad market ETF with significant alcohol/weapons exposure (haram)
- ETF screening is different from company screening: students evaluate the fund's sector exposure and interest income ratio across the basket, not a single company

### Session draw
- Each session: 10 companies (randomly drawn from pool) + 3 ETFs (randomly drawn from ETF pool)
- Solo students: random draw every time they play, gets a fresh set on restart
- Club students: teacher triggers a session, all students in the class get the same 10 companies + 3 ETFs — shared experience enables group discussion
- ETF screening questions unlock once Lesson 5 is complete

### Visual learning path
- Added to `/learn` page: a horizontal path showing Lesson 1 → 2 → 3 → 4 → 5 → 6 → Market Game, with Lesson 7 as an optional branch
- Also added to homepage for marketing value — shows prospective students and teachers exactly where the journey leads before they sign up

---

## v2 Features (unscheduled)

### Parent Dashboard
Parents can view their child's activity: which companies they screened, what they got right and wrong, and how their understanding is developing over time.

### Zoya / Islamicly API Integration
Replace the static halal screening dataset with live data from Zoya or Islamicly's API. This gives real-time, authoritative halal screening results rather than manually curated seed data.

### Enhanced Teacher Analytics
Time-on-page and section-level engagement data visible in the teacher dashboard. Helps teachers see where students are spending time and where they are struggling.

---

## v3 Features

### School / Masjid Licensing Tier
Institutional accounts for schools and mosques. Bulk student management, branded experience, reporting for administrators. Requires a proper multi-tenancy layer and billing.

---

## Completed / In v1

- Halal screening simulator (gamified, with teaching-moment wrong-answer flows, lesson callback links, ~50 company dataset, GBM price simulation)
- 5-lesson structured curriculum (sections, quizzes with explanatory feedback, progress saved to DB)
- Lesson locking: individual completion lock + teacher lock for club students
- Two sign-up flows: student flow at `/auth/register` (solo or club via class code), teacher flow at `/start-a-club`
- Three user roles: solo student, club student, teacher
- Teacher class management: class code, student engagement view, lesson unlock controls, class leaderboard
- Hard simulator gate: locked until all 5 lessons complete (teacher can unlock early for club)
- Account tabs: Stats (progress + leaderboard position), Profile, Start a Club
- `/start-a-club` public page: session format guide, printable halal ground rules, teacher registration
- Basic user auth (username/email, password, age range — minimal data, COPPA/GDPR-K compliant)
- Legal disclaimer banners on `/learn` and `/play`
- Privacy Policy and Terms of Use pages
- Open Graph / Twitter Card meta tags
- sitemap.xml and robots.txt
- 7-lesson curriculum (Lessons 5-7 new: crypto/ETFs, portfolio building, real estate; Lesson 3 market manipulation added; simulator gate updated to Lesson 6)
- Persistent portfolio architecture: server-side prices (every 30s via in-process scheduler), news events (every 30 min), buy/sell APIs, teacher market pause/end controls, portfolio leaderboard by total value
