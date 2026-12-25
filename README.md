# WT2 A2: Charity Campaigns (Variant 23)
Ibrahim Zhumagali, 253194

## Run
    npm install
    npm test
    npm start        # http://localhost:3000, PORT is optional

## Routes
| Method | Path | Purpose |
|---|---|---|
| GET | /, /about | Home, student info |
| GET | /campaigns?q=&category=&sort=&order= | List |
| GET | /campaigns/new, /campaigns/:id, /campaigns/:id/edit | Form, details, edit |
| POST | /campaigns, /campaigns/:id, /campaigns/:id/delete | Create, update, delete (303) |
| GET | /calculator | A1 calculator |
| GET | /api/campaigns, /api/campaigns/:id, /api/calculate | JSON |

## Business rules (service layer)
- Title is unique (409).
- A completed campaign cannot be reopened (409).
- End date must be after start date (400).

## Decisions
Layers are route, controller, service and repository, so A3 can replace only the data layer. One schema is used for create and update. One error handler serves HTML and JSON. Writes go through a queue so parallel requests do not lose data.

## Screenshots
Add to docs/: list with filters, form with errors, details, 404, script test.
![List](docs/list.png)
![Details](docs/details.png)
![Errors](docs/errors.png)
![404](docs/404.png)
![XSS test](docs/xss.png)
