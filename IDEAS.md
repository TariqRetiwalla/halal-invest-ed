# IDEAS.md — Future Feature Backlog

---

## Pending Actions (awaiting decisions)

- [ ] **Name** — Pick from shortlist (Falah, Mizan, Barakah, Rizq, Dinar) and rename throughout the codebase
- [ ] **Contact email** — Decide on platform email address; update privacy policy, terms, and footer
- [ ] **Buy Me a Coffee** — Create BMAC account, get profile URL, add support button to `/start-a-club`
- [ ] **Railway cron jobs** — Wire up `POST /api/cron/prices` (every 1 min) and `POST /api/cron/news` (every 30 min) in Railway scheduler. Set `CRON_SECRET` env var in Railway dashboard.

---

## Planned — Sprint 6: New Lesson Content

**Goal:** 7-lesson curriculum live, simulator gate updated, market manipulation added to Lesson 3.

### Lesson restructure

| # | Title | Status |
|---|-------|--------|
| 1 | What is wealth and how does it grow? | Existing — unchanged |
| 2 | Owning a piece of a real business (Musharakah) | Existing — unchanged |
| 3 | The market: why prices move | Existing + **add market manipulation section** |
| 4 | Halal screening: what can you invest in? | Existing — unchanged |
| 5 | Crypto and halal investing | **New** — includes ETFs |
| 6 | Building a halal portfolio | **New** — expanded old Lesson 5, ties together stocks + crypto + ETFs |
| 7 | Real estate — a future consideration | **New** — light/informational, not a blocker for the simulator |

- Lesson 3 addition: market manipulation — pump and dump, coordinated buying, why it violates gharar and zulm. Positioned alongside the existing "why shorting is haram" section.
- Lesson 5 covers: what makes crypto permissible or not, proof-of-work vs proof-of-stake, NFTs, ETFs — what they are, how to screen a fund basket, existing halal ETF products (Wahed, SP Funds).
- Lesson 7 is explicitly framed as "you won't be investing in property yet — here's what to look for when you do." Short lesson, one light quiz. Not a gate for the simulator.
- **Simulator gate**: unlocks after Lesson 6. Lesson 7 is accessible any time after Lesson 5 but not required.
- Update all lesson locking logic for 7 lessons.

---

## Planned — Sprint 7: Persistent Portfolio Architecture

**Goal:** Portfolio lives in the database. Prices and news events run server-side. No more ephemeral sessions.

### How it saves now vs how it should work

**Now:**
- Each play creates a new simulator session starting at $500
- Cash changes within that session; resets on next play
- No holdings persist — there is no portfolio table
- Prices and news are entirely client-side (GBM in the browser), disappear on page close
- Teacher has no market control

**Target:**
- Each student has a persistent cash balance and stock holdings stored in the database
- Prices update server-side every minute (Railway cron job running GBM on `company_prices` table)
- News events fire server-side every 30 minutes, stored in `news_events` table
- Teacher controls trading access for their class (open / paused) — does not affect global prices
- Solo students always have trading access
- Leaderboard shows total portfolio value (cash + current market value of holdings), accumulates indefinitely

### Schema additions

```
company_prices (
  company_id → companies,
  current_price,
  last_updated
)

portfolio_holdings (
  id, user_id → users,
  company_id,
  shares,
  average_cost,
  acquired_at
)

portfolio_cash (
  user_id → users,   -- one row per user
  cash_balance,
  last_updated
)

news_events (
  id,
  headline,
  body,
  affected_companies,  -- JSON: [{ company_id, direction: 'up'|'down', magnitude }]
  created_at
)

-- Add to classes table:
market_paused  BOOLEAN DEFAULT true
market_ended   BOOLEAN DEFAULT false
market_ended_at TIMESTAMPTZ
```

### News event design
- Fire every 30 minutes via Railway cron job
- Each event affects 2–3 companies from the same sector (e.g. "X and Y's joint venture missed targets — their competitor Z just signed a major partnership")
- Companies are tagged by sector in seed data so events make logical sense
- Events apply a larger GBM price shock to affected companies on the next minute tick
- Students see the news feed to understand why prices moved — they are not racing to react in real-time, they are making considered decisions based on available information
- News events reference concepts from all lessons; since the simulator only unlocks after Lesson 6, all students have the full context when they reach the game

### Shared market model
- One global price feed — all classes and solo students see the same prices and the same news
- Classes are not competing against each other; each class has its own leaderboard
- Teacher pausing their class freezes **trading access** for their students, not the global market
- When the market reopens, students see what prices did while they were away — a natural teaching moment

### Portfolio API additions
- `GET /api/portfolio` — holdings, cash, total value, P&L
- `POST /api/portfolio/buy` — buy shares in a screened halal company
- `POST /api/portfolio/sell` — sell holdings
- `GET /api/market/prices` — current prices for all companies
- `GET /api/market/news` — recent news events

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
