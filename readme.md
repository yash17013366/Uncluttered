# Uncluttered

Uncluttered is a lightweight, student-focused task and project management system that brings Jira‑style workflows to student teams without the usual enterprise complexity. It focuses on just the essential features students need to plan, track, and complete coursework and projects together.

---

## Features

| Area | What you get |
|------|----------------|
| **Authentication** | Secure registration and login with JWT-based sessions |
| **Project workspaces** | Separate projects for subjects, clubs, or teams |
| **Issue tracking** | Tasks, bugs, and stories with statuses: `todo`, `in-progress`, `peer-review`, `done` |
| **Team collaboration** | Project members, owners, contributors, and per-project roles |
| **Comments** | Threaded discussion on issues in context |
| **Attachments** | Screenshots, documents, and other files on issues |
| **Search & filters** | Full-text search with saved filters by status, priority, type, assignee, and project |
| **Analytics & reporting** | BI-style dashboards for throughput, workload, trends, and team appraisals |
| **Student-friendly UX** | Minimal interface, dark mode, collapsible sections, and interactive chart controls |

---

## Analytics & Reporting

The **Reports** page (`Sidebar → Reports`) turns issue activity into actionable insights for team leads, faculty mentors, and coordinators. It combines live MongoDB aggregations with rich Recharts visualizations and HR-oriented performance scoring.

```mermaid
flowchart LR
  subgraph Data
    Issues[(MongoDB Issues)]
  end
  subgraph API
    S["/reports/summary"]
    T["/reports/throughput"]
  end
  subgraph Dashboard
    LB[Contributor Leaderboard]
    PC[Project Charts]
    PT[Performance Trends]
    TO[Team Overview]
    EA[Employee Appraisals]
  end
  Issues --> S & T
  S & T --> Dashboard
  LB & PC & PT & TO & EA --> HR[HR / mentor decisions]
```

### How it helps BI and HR

In a classroom or small-team setting, Uncluttered acts as a lightweight **Business Intelligence** layer for people management—not just task counts:

| Stakeholder | What the visuals answer |
|-------------|-------------------------|
| **Team lead** | Who is overloaded? Is the sprint on track? Are we creating more issues than we close? |
| **Faculty / mentor** | Which students exceed or miss the team target? Who needs support before grades or reviews? |
| **Coordinator / HR-style reviewer** | Fair contribution evidence: resolved issues, resolution speed, collaboration (comments), and trend direction |
| **Individual contributor** | Personal efficiency score, monthly trend, and radar breakdown across speed, volume, quality, engagement, and consistency |

Charts use **semantic color coding** (green = healthy, amber = developing, red = at risk) so mentors can scan a room of cards in seconds instead of reading spreadsheets.

---

### Dashboard sections

#### 1. Contributor leaderboard

Ranks members by delivery and collaboration signals:

- Issues resolved, average resolution time, comment count
- **Weekly trend sparkline** — green if the last week is ≥ the first; red if declining
- Badges: **Top performer**, **Needs support**
- Team summary pills (e.g. total resolved, team avg resolution, relative speed vs average)

#### 2. Project charts

Sprint-level delivery metrics with **toggleable chart series**:

| KPI | Formula |
|-----|---------|
| Total resolved | `Σ resolved per week` |
| Avg per week | `totalResolved ÷ numberOfWeeks` |
| Sprint progress | `openAtStart − openAtEnd` closed of `openAtStart` |
| Behind schedule | `true` when any day has `actualOpen > idealBurndown` |

- **Weekly throughput** — grouped bar chart: created vs resolved (legend buttons show/hide each series)
- **Sprint burndown** — actual open issues vs ideal line, with a **Behind schedule** badge when actual exceeds ideal

#### 3. Performance trends

Multi-line chart of **monthly efficiency scores** per member.

| Control | Options |
|---------|---------|
| Time range (segmented buttons) | **3 months** · **6 months** · **All time** |
| Reference line | Team target at **75** |
| Annotations | **Exceeds target** (> 90) · **Needs review** (< 65) on the latest data point |

#### 4. Team overview

Workload and portfolio distribution:

- **Stacked horizontal bar chart** — to do / in progress / peer review per member (toggle each status via pill buttons)
- **Overloaded** callout when open count is high
- **Donut charts** — status distribution and issue types with center totals and percentage legend

#### 5. Employee performance & appraisals

HR-style cards for each team member with expandable detail:

| UI element | Purpose |
|------------|---------|
| **Range dropdown** | This month · Last 3 months · All time |
| **Circular score ring** | Efficiency score 0–100 with color bands |
| **Category pill** | Outstanding (≥ 90) · Strong (≥ 75) · Developing (≥ 60) · At risk (< 60) |
| **Monthly spark bars** | Click a month to inspect that score |
| **Priority / type bars** | Stacked breakdown of work mix |
| **View full appraisal** button | Expands a **radar chart** (Speed, Volume, Quality, Engagement, Consistency) |

**Team summary cards** (for the selected range): average efficiency, average resolution time, total issues resolved.

---

### Scoring formulas

All scores are clamped to **0–100** unless noted.

#### Efficiency score (composite)

```
efficiency = round(
  (issuesResolved / issuesAssigned) × 0.5 × 100
  + (1 / avgResolutionDays) × 10 × 0.3 × 100
  + (1 − bugRate / 100) × 0.2 × 100
)
```

| Component | Weight | Meaning |
|-----------|--------|---------|
| Completion rate | 50% | Share of assigned work finished |
| Speed | 30% | Faster resolution → higher score |
| Quality | 20% | Lower bug rate → higher score |

#### Radar chart axes

| Axis | Formula |
|------|---------|
| **Speed** | `clamp(round((1 / avgResolutionDays) × 10 × 10))` |
| **Volume** | `clamp(round((issuesResolved / 40) × 100))` |
| **Quality** | `clamp(round((1 − bugRate / 100) × 100))` |
| **Engagement** | `clamp(round((commentCount / 80) × 100))` |
| **Consistency** | Latest monthly efficiency score |

#### Range-adjusted stats

When the appraisal range changes, metrics scale from a 6-month baseline:

```
ratio = selectedMonths / 6
throughputPerWeek = issuesResolved / max(selectedMonths × 4, 1)
trendDelta = (recentMonthlyAvg − overallMonthlyAvg) / 100
```

Resolution time and bug rate are nudged by `trendDelta` to reflect improving or declining trajectories.

#### Other derived metrics

| Metric | Formula |
|--------|---------|
| Completion rate | `(completed / totalAssigned) × 100` |
| Bar chart bar width | `(value / maxValue) × 100%` |
| Donut segment % | `round((segment / total) × 100)` |
| Avg resolution (issues) | `round(Σ days(updated − created) / count)` |

---

### Interactive controls & visual design

The reporting UI is built for clarity and quick exploration:

| Control type | Where used |
|--------------|------------|
| **Collapse / expand** (chevron buttons) | Each major section: Project charts, Performance trends, Team overview, Employee performance |
| **Segmented button groups** | 3m / 6m / All time on performance trends |
| **Dropdown selects** | Appraisal time range (This month, Last 3 months, All time) |
| **Legend pill toggles** | Show/hide Resolved vs Created, Actual vs Ideal burndown, workload status stacks |
| **Expandable cards** | View full appraisal → radar chart |
| **Clickable spark bars** | Select a month on employee cards |

**Visual system**

- **Recharts** for bar, line, area, and pie charts with custom tooltips
- **Tailwind CSS** cards: rounded-xl borders, shadow-sm, responsive grids
- **Dark mode** throughout (`dark:` variants on all report surfaces)
- **Inter** font stack on appraisal and chart sections
- **Locale-aware dates** — e.g. `en-IN` formatting on team overview timestamps
- **Accessible labels** — `aria-label` on collapse toggles, semantic `<button type="button">` everywhere

---

### Reports API

| Endpoint | Method | Query params | Returns |
|----------|--------|--------------|---------|
| `/api/reports/summary` | GET | `projectId` (optional) | Issue counts grouped by `status` |
| `/api/reports/throughput` | GET | `projectId` (optional) | Daily issue creation counts (`YYYY-MM-DD`) |
| `/api/reports/appraisals` | GET | (planned) | Per-member appraisal aggregates |

**Summary aggregation (MongoDB):**

```javascript
Issue.aggregate([
  { $match: { projectId } },           // optional filter
  { $group: { _id: '$status', count: { $sum: 1 } } }
])
```

**Throughput aggregation:**

```javascript
Issue.aggregate([
  { $match: { projectId } },
  { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      created: { $sum: 1 }
  }},
  { $sort: { _id: 1 } }
])
```

Frontend helpers live in `frontend/src/api/reports.ts`. Chart components are under `frontend/src/components/Reporting/`.

---

## Project structure

```
Uncluttered/
├── backend/          Node.js + Express + TypeScript API (MongoDB)
└── frontend/         React + TypeScript + Vite + Tailwind SPA
    └── src/components/Reporting/
        ├── ReportingDashboard.tsx
        ├── ContributorLeaderboard.tsx
        ├── ProjectCharts.tsx
        ├── PerformanceTrends.tsx
        ├── TeamOverviewCharts.tsx
        ├── EmployeeAppraisalCard.tsx
        └── RadarChart.tsx
```

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, React Big Calendar, Recharts, Lucide icons |
| **Backend** | Node.js, Express, TypeScript, MongoDB, Mongoose |
| **Auth & security** | JWT, bcrypt, helmet, rate limiting, validation & XSS protection |

---

## Setup and installation

### Prerequisites

- Node.js (LTS recommended)
- MongoDB (local instance or Atlas connection)

### Backend setup

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example`):

   ```bash
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/uncluttered
   JWT_SECRET=replace-me
   CORS_ORIGIN=http://localhost:5173
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   API: `http://localhost:4000`

### Frontend setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

   App: `http://localhost:5173` → open **Reports** from the sidebar to view analytics.

---

## API overview

Key routes (under `/api`, JWT-protected where applicable):

| Group | Routes |
|-------|--------|
| **Auth** | `/auth/register`, `/auth/login`, `/auth/me` |
| **Users** | `/users`, `/users/:id`, `/users/search/email`, `/users/seed` |
| **Projects** | `/projects`, `/projects/:id`, `/projects/:id/members` |
| **Issues** | `/projects/:id/issues`, `/issues/:id`, `/issues/:id/status`, `/issues/:id/assignee`, `/issues/:id/comments`, `/issues/timeline` |
| **Search** | `/search/issues`, `/search/saved` |
| **Reports** | `/reports/summary`, `/reports/throughput` |
| **Files** | `/uploads`, `/issues/:id/attachments` |

---

## Intended users and roles

| Role | Typical use |
|------|-------------|
| **Students** | Organize assignments, sprints, and group tasks in shared projects |
| **Team leads / coordinators** | Create projects, assign work, and use Reports for sprint and people insights |
| **Faculty / mentors** | Review boards and analytics to track team activity, fairness, and who needs support |

---

## About

A lightweight, free, student-focused task management system that simplifies team collaboration by eliminating unnecessary enterprise complexity—while still giving mentors and leads the BI-style visibility they need for fair, data-informed reviews.
