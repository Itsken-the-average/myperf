# MyPerf

OPCR and IPCR cascader platform for MSU at Naawan.
Frontend only, with sample data saved in your browser (no backend yet).
Follows the low-fi wireframe flow.

## Run it on your computer

Needs **Node.js 20 or newer** (Node 22 recommended; `node -v` to check).

```
npm install
npm run dev
```

Open the link it prints (usually http://localhost:5173).

Build check: `npm run build` (type check + production build into `dist`).

## Run with Docker

1. Install Docker Desktop and make sure it shows **Engine running**.
2. In this folder, run:

```
docker compose up --build -d
```

3. Open http://localhost:8080
4. Stop: `docker compose down`

Without Compose:

```
docker build -t myperf:1.0 .
docker run -d --name myperf -p 8080:80 myperf:1.0
```

After a code change, rebuild: `docker compose up --build -d`
(or `docker build ...`, then `docker rm -f myperf`, then `docker run ...` again).

| File | What it does |
|---|---|
| `Dockerfile` | Stage 1 (`node:22-alpine`) installs packages with `npm ci` and builds the app. Stage 2 (`nginx:1.27-alpine`) serves only the built `dist` files. |
| `nginx.conf` | Sends every page address to `index.html`, so refreshing an inner page (e.g. `/dean/office-opcr`) does not show 404. |
| `.dockerignore` | Keeps `node_modules`, `dist`, `.git` and `.env` out of the image. |
| `docker-compose.yml` | Starts the container with one command, laptop port 8080 → container port 80. |

No passwords or API keys are in the image or the repository. The app uses sample data only.

## Deployment

**Live site:** myperf-taupe.vercel.app 

**Repository:** https://github.com/Itsken-the-average/myperf 

### How it works (CI/CD)

- **CI, GitHub Actions** (`.github/workflows/ci.yml`): on every push and pull request to `main`,
  GitHub installs the packages (`npm ci`), runs lint and tests if they exist, builds the app (`npm run build`),
  then builds the Docker image to make sure it still works.
- **CD, Vercel**: Vercel builds the app from GitHub. A pull request gets a **preview** link;
  a merge or push to `main` updates the **production** site by itself.
- `vercel.json` tells Vercel to use Vite, `npm run build` and the `dist` folder, and sends every page
  address to `index.html` (no 404 on refresh).

### What happens after `git push`

1. Push a feature branch and open a pull request to `main`.
2. GitHub Actions runs the CI checks (green ✓ or red ✗).
3. Vercel posts a preview link on the pull request.
4. When CI is green, merge. Vercel deploys `main` to production in 1–2 minutes.

### Roll back a bad deployment

Vercel → project → **Deployments** → pick the last working deployment marked **Ready** →
**⋯** → **Instant Rollback** (or **Promote to Production**). Then fix the bug on a new branch and pull request.

### Environment variables

None are needed (sample data only). If one is ever added, put it in Vercel → Settings →
Environment Variables, never in GitHub.

## Sample accounts

Type the employee ID and password on the login page. Tick "Remember me" to stay logged in after closing the browser.

| User | Employee ID | Password |
|---|---|---|
| OHRM Admin | 20249001 | ohrm123 |
| OME (Alonzo) | 20249002 | ome123 |
| Dean, CBIT (Coronel) | 20249010 | dean123 |
| Chairperson, BSIT (Jehanie) | 20249011 | chair123 |
| Chairperson, Marketing (Mendoza) | 20249012 | chair123 |
| Faculty (Juan Dela Cruz) | 20240001 | faculty123 |
| Faculty, already graded (Mark Villanueva) | 20240004 | faculty123 |
| Head, OHRM (Gonzales) | 20249020 | head123 |
| Staff, OHRM (Grace Lim) | 20240011 | staff123 |

New accounts added in **Add account** (OHRM) log in with the employee ID as the first password. Try IDs 20240031 to 20240036.
**Forgot password** sends a 6-digit code to the campus email (…@msunaawan.edu.ph). There is no email server yet, so the demo shows the code on screen.
| OVCAA (Aquino) | 20249030 | ovcaa123 |

To start over, click your name at the bottom left, then **Reset sample data**.

## Demo story (try this order)

1. **Juan:** in My IPCR, mark "Attend flag ceremonies" done and upload a file for "Serve in college committees". Then press **Submit IPCR**.
2. **Dean Coronel:** in Grade IPCRs, give Juan Q, E, T grades, then **Submit grades**.
3. **Juan:** in Graded IPCR, press **I agree** or **Appeal**.
4. **Dean:** in Appeals, reply, then **Keep rating** or **Re-grade IPCR**.
5. **OHRM:** see the appeal in the Appeals log.
6. **Dean:** in Submit office OPCR, add evidence to the last task (Upload > Attach evidence from employees' IPCRs), then **Submit to OVCAA**.
7. **OVCAA:** in Grade OPCRs, grade CBIT. Then the **Dean** agrees or appeals.

The demo clock starts on **Jul 8, 2027, 10:00 AM** so the sample dates make sense.
You can change it in `src/lib/clock.ts`.

## Where things are (for changes)

| What | File |
|---|---|
| Sample data (people, tasks, grades) | `src/data/seed.ts` |
| Data shapes | `src/data/types.ts` |
| Every change to the data (submit, grade, appeal…) | `src/store/actions.ts` |
| Numbers worked out from the data | `src/store/selectors.ts` |
| Rating rules (A, score, adjectival) | `src/lib/rating.ts` |
| Excel layout of the IPCR / OPCR / APCR (same as the MSUN template) | `src/lib/forms.ts` |
| Excel view on screen and the .xlsx download (no outside package) | `src/components/SheetView.tsx`, `src/lib/sheet.ts`, `src/lib/xlsx.ts` |
| Form view / Excel view pop-ups | `src/components/IpcrViewModal.tsx`, `src/components/OpcrViewModal.tsx` |
| Evidence button (☰ with the file list) | `src/components/EvidenceButton.tsx` |
| Left menu for each role | `src/components/Layout.tsx` |
| Buttons, cards, pills, pop-ups | `src/components/ui.tsx` |
| Colors and font | `src/index.css` |
| Logo (also the tab icon) | `src/components/Logo.tsx`, `public/logo.svg` |
| Vercel settings | `vercel.json` |
| Docker | `Dockerfile`, `nginx.conf`, `.dockerignore`, `docker-compose.yml` |
| CI pipeline (GitHub Actions) | `.github/workflows/ci.yml` |
| Login | `src/pages/Login.tsx`, background `public/login-bg.svg` |
| Forgot password | `src/components/ForgotPassword.tsx` |
| Add account (OHRM) | `src/pages/ohrm/AddAccount.tsx`, HR list in `src/data/seed.ts` (`DIRECTORY`) |
| OHRM pages | `src/pages/ohrm/` |
| OME pages | `src/pages/ome/` |
| Dean and Head pages (same screens) | `src/pages/head/` |
| Chairperson | `src/pages/chair/` (Monitoring and My IPCR are shared) |
| Employee | `src/pages/employee/` |
| OVCAA | `src/pages/ovc/` (Appeals is shared with `head/`) |


## Team

| Member | GitHub | Role | What I did |
|---|---|---|---|
| Kent T. Baloyos | Itsken-the-average | Developer | Built the MyPerf frontend (React, TypeScript, Vite) with mock data for all 6 user types. Set up Docker, the GitHub Actions CI pipeline and the Vercel deployment. Replaced the code with the new version (PR: feat/myperf-new-version). |
| Gyan Dave B. Tangapa | tangapagyandave-sudo | Project Manager | Planned the schedule and tasks, checked the screens against the SRS, and added the live Vercel and GitHub links to the README (PR: docs/readme-links-tangapa). |
| Gervy J. Rosario | gervy121404 | UI/UX Designer, QA / Tester | Tested every page on phone, tablet and desktop, checked the live site (Incognito, page refresh, console), and added this Team section (PR: docs/readme-team-rosario). |

## How we worked

1. Each change is made on its own branch (never directly on `main`).
2. The branch is pushed and a Pull Request is opened to `main`.
3. GitHub Actions (CI) checks and builds the code; Vercel posts a Preview link.
4. When CI is green and the preview works, the Pull Request is merged.
5. Vercel deploys `main` to the live site automatically.