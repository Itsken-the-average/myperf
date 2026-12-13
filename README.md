# MyPerf

**A Performance and Commitment Review Cascader Platform for the Offices of Mindanao State University at Naawan**

MyPerf moves the paper OPCR and IPCR process of the MSUN Strategic Performance Management System (SPMS) into one web app.
The OME enters each office's OPCR, the Dean reviews it, the PMT recommends it, and the University Chancellor approves it.
The Dean then cascades the approved OPCR into each employee's IPCR. The employee agrees, encodes accomplishments and
rates themself. The Dean gives the final Q, E, T rating, and the OHRM validates and releases the ratings.

| | |
|---|---|
| Course | CCC 181 Applications Development and Emerging Technologies, Final Project |
| Scope | Frontend only, aligned with our SRS (MyPerf SRS v0.6) |
| Data | Mock (sample) data only. No backend or database. |
| Live link | _Add the Vercel production link here after the first deployment_ |
| Repository | _Add the GitHub repository link here_ |

## Team

| Member | GitHub | Role | What I did |
|---|---|---|---|
| Gyan Dave B. Tangapa | tangapagyandave-sudo | Project Manager | _to fill in_ |
| Gervy J. Rosario | gervy121404 | UI/UX Designer, QA / Tester | _to fill in_ |
| Kent T. Baloyos | Itsken-the-average | Developer | _to fill in_ |

## Tech stack

| Part | Tool |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS 4 (mobile-first, breakpoints 640 / 768 / 1024 / 1280 px) |
| Routing | React Router (each role sees only its own pages) |
| Icons and font | Lucide icons, Plus Jakarta Sans |
| Data | Mock data in `src/data.ts`, demo state kept in the browser's sessionStorage |
| Container | Docker (multi-stage build, Nginx) |
| CI/CD | GitHub Actions (CI) and Vercel (CD) |

## How the screens follow the SRS

| Role (SRS user class) | Screens | SRS modules |
|---|---|---|
| All users | Login with employee ID, Remember me, Forgot password, My profile, Change password, Appearance (Light mode / Dark mode, saved in the browser), Log out with a Yes / No warning, Notifications | FR-AUTH, FR-USER, FR-NTF |
| OHRM (Administrator) | Dashboard (submission chart), Templates (load and release the fixed OPCR and IPCR templates), Deadlines (OPCR lock date, IPCR deadline, SPMS calendar), Submissions (on time, late, not submitted, reminders), Flagged Items, Appeals, Reports (validate ratings, cap check, release ratings, summary list, office performance, top performers) | FR-TMPL, FR-MON, FR-CONS, FR-REP, FR-RATE |
| OME | Dashboard, OPCR Entry (enter each office's OPCR from the APCR), Check OPCRs (Dean's edits), Office Assessment (office rating that becomes the cap) | FR-OPCR, FR-RATE |
| Dean / Head of Office | Dashboard, Office OPCR, Cascade IPCRs (prepare each IPCR from the OPCR), Requests (task picks and target changes), Rate IPCRs (Q, E, T, feedback, send to the OHRM) | FR-CASC, FR-REV, FR-RATE |
| Faculty / Employee | Dashboard (six IPCR steps), Office OPCR (choose an open task), My IPCR (agree or ask for a change), Accomplishments (result, evidence, self-rating, submit), My Rating (final rating, feedback, appeal) | FR-IPCR, FR-ACCM, FR-REV, FR-RATE |
| PMT | Dashboard, OPCR Review (recommend or return), Appeals (decide within one month), Top Performers (validate and send to the Chancellor) | FR-OPCR, FR-REP |
| University Chancellor | Dashboard, OPCR Approval, Office Ratings, Top Performers (approve the list for the PRAISE awards) | FR-OPCR, FR-RATE, FR-REP |

### Sample data

The sample data uses the fields, roles and statuses from the SRS and the MSUN OPCR/IPCR forms:

- Office A OPCR rows with MFO, PAP, success indicator, target, % distribution and accountable person
  (for example G.1 Updated instructional materials, R.2 Research outputs, INS.1 Instruction, G.12 DRRM-ready campus).
- Juan Dela Cruz's IPCR with targets "From OPCR", "You chose" and "Added by Dean", results, evidence and self-ratings.
- IPCR statuses: For your review, Change requested, Agreed, Submitted, Sent to the OHRM, Released.
- OPCR stages: Not started, OME draft, Dean review, OME check, PMT review, Chancellor approval, Approved.
- Submissions (on time, late, not submitted), flagged items, appeals, office ratings and top performers.
- Empty and error cases: empty lists, wrong login, missing fields, weights that do not add up to 100%, unknown pages.

### Rating rules used

- A4 = average of the rated Q, E, T cells. Ave. score = % distribution × A4. Final rating = sum of the Ave. scores.
- Section weights follow the latest MSUN forms: Strategic 40%, Core 40%, Support 20%.
- Adjectival rating from the MSUN SPMS manual: 5.00 Outstanding, 4.00 to 4.99 Very Satisfactory,
  3.00 to 3.99 Satisfactory, 2.00 to 2.99 Unsatisfactory, 1.00 to 1.99 Poor.
- Cap check: the average of the individual ratings cannot be higher than the office rating.

## Demo accounts (sample data only)

These are fake sample accounts for the prototype. They are not real employees or real passwords.

| Role | Employee ID | Password |
|---|---|---|
| Faculty / Employee (Juan Dela Cruz) | 20240001 | faculty123 |
| Dean / Head of Office (Office A) | 20249005 | dean123 |
| OHRM (Administrator) | 20249001 | ohrm123 |
| OME | 20249002 | ome123 |
| PMT Chair | 20249003 | pmt123 |
| University Chancellor | 20249004 | chancellor123 |

**Demo story:** log in as Juan → My IPCR → Agree to IPCR → Accomplishments → add the 2 missing results → Submit IPCR.
Log out and log in as the Dean → Rate IPCRs → Juan Dela Cruz → rate every row → Send to OHRM.
Log in as the OHRM → Reports → Validate all ready → Release ratings. Log in as Juan → My Rating.
To start over, open the user card at the bottom of the sidebar and choose **Reset demo data**.

## Run locally

Requirements: Node.js 20.19 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

To check the production build (the same check GitHub Actions and Vercel run):

```bash
npm run build
```

## Run with Docker

1. Install Docker Desktop and make sure it shows **Engine running**.
2. In the project folder, build and start the container:

   ```bash
   docker compose up --build -d
   ```

3. Open http://localhost:8080
4. Stop it:

   ```bash
   docker compose down
   ```

Without Docker Compose:

```bash
docker build -t myperf:1.0 .
docker run -d --name myperf -p 8080:80 myperf:1.0
```

After a code change, rebuild with `docker compose up --build -d`
(or `docker rm -f myperf`, then build and run again).

| Docker file | Purpose |
|---|---|
| `Dockerfile` | Two stages: `node:22-alpine` builds the app, `nginx:1.27-alpine` serves the `dist` folder |
| `nginx.conf` | Sends every address to `index.html`, so refreshing an inner page does not show a 404 |
| `.dockerignore` | Keeps `node_modules`, `.git`, `.env` and `dist` out of the image |
| `docker-compose.yml` | Starts the container with one command on port 8080 |

## Deployment

**Live link:** _Add the Vercel production link here after the first deployment._

| Step | What happens |
|---|---|
| 1. Push a feature branch and open a Pull Request | GitHub Actions runs `.github/workflows/ci.yml`: install (`npm ci`), lint and tests if present, then `npm run build` |
| 2. CI turns green | Vercel builds the branch and posts a **Preview** link on the Pull Request |
| 3. Merge into `main` | Vercel builds and publishes the **production** deployment automatically |
| 4. Something breaks after a release | Vercel → Deployments → choose the last working deployment → **Instant Rollback** (or Promote to Production), then fix it on a new branch and Pull Request |

- Hosting: Vercel (framework preset Vite, build command `npm run build`, output folder `dist`).
- `vercel.json` rewrites every address to `index.html`, so inner pages such as `/dashboard` work after a refresh.
- Environment variables: none. MyPerf uses mock data, so there are no API keys. If one is ever needed, it is added in
  Vercel → Settings → Environment Variables, never committed to GitHub. `.env` files are listed in `.gitignore`.

## Project structure

```
.github/workflows/ci.yml   GitHub Actions CI pipeline
src/
  App.tsx                  routes (each role sees only its own pages)
  data.ts                  mock data aligned with the SRS
  types.ts                 shared types
  nav.ts                   sidebar menu per role
  lib/rating.ts            Q-E-T rating math and adjectival rating
  store/                   AuthContext (login), AppStore (demo state), ThemeContext (light / dark mode)
  components/              Layout (sidebar), ui (buttons, tables, dialogs, states), form tables
  pages/                   shared pages and one folder per role
public/                    logo
Dockerfile, nginx.conf, .dockerignore, docker-compose.yml
vercel.json                rewrite rule for page refresh on Vercel
```
