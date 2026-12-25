# WT2 Assignment 1 — Charity Campaign Progress Calculator

- **Student:** Ibrahim Zhumagali (`253194`)
- **Variant:** 23 — Charity Campaigns and Volunteering

## How to Run
```bash
npm test
npm start
```
Server runs on `http://localhost:3000` (configurable via `PORT` environment variable).

## Endpoints
| Method | Path | Description |
|---|---|---|
| GET | `/` | Calculation form |
| GET | `/style.css` | Stylesheet |
| POST | `/calculate` | Validates form body, calculates, saves to history, returns HTML |
| GET | `/api/calculate` | Same calculation via query string, returns JSON |
| GET | `/api/history?limit=20` | Returns recent calculations (newest first) |
| DELETE | `/api/history` | Clears history (204 No Content) |
| GET | `/api/history.csv` | Downloads history as CSV |
| GET | `/about` | Student and variant info |

## Decisions
- Used CommonJS and built-in Node.js modules only (`http`, `fs/promises`, `crypto`, `node:test`).
- Used a `Map` route table to handle routing, `404`, and `405` cleanly in one place.
- Kept `lib/calculator.js` pure (no I/O) so it can be unit-tested and reused in later assignments.
- Serialized writes to `data/history.json` with a promise queue to prevent race conditions.
