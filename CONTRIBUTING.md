\# Contributing to MyPerf



\## Branches

\- Never commit straight to main.

\- Make a short branch from the latest main: feature/..., fix/..., docs/..., ci/...

\- Add your last name at the end, for example: docs/readme-tangapa



\## Commit messages

\- Format: type: short summary (feat, fix, docs, ci, style, refactor)

\- Example: fix: add vercel.json so inner pages do not 404 on refresh

\- One idea per commit, about 72 characters or fewer.



\## Pull requests

\- Open a pull request into main and explain what changed and why.

\- Wait for the green CI check and test the Vercel Preview link.

\- A teammate reviews it. The Vercel account owner merges it.

\- After every merge, everybody runs: git checkout main, then git pull.



\## Never commit

\- .env files, passwords, or API keys. MyPerf uses mock data only.

