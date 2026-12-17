# MyPerf

OPCR and IPCR platform for MSU at Naawan. This version follows the four prototypes (OHRM Admin, OME, Head of Office, Employee).

## How it works
1. Log in with an employee ID and password (the login page from MyPerf).
2. MyPerf opens the prototype that belongs to your role, with its own UI and flow.
3. "Log out" inside a prototype brings you back to the login page.

The prototypes are in `public/prototypes/` (`ohrm.html`, `ome.html`, `head.html`, `employee.html`). Edit them there.

## Sample accounts (demo only)
| User | Employee ID | Password |
|---|---|---|
| OHRM Admin | 20249001 | ohrm123 |
| OME | 20249002 | ome123 |
| Head of Office (Delyn M. Bucay) | 20249005 | dean123 |
| Employee (Alfredo C. Vestas Jr.) | 20240001 | faculty123 |

## Run
```
npm install
npm run dev
```
Build: `npm run build`.
