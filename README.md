# SiteStock: Angular 21 + Tailwind CSS 4 + PrimeNG 21

Slides 7 to 20 of the Construction Material Tracking Portal deck as a working front end (demo data in memory).

    npm install
    npm start          # http://localhost:4200

Use the Owner / Site Manager switch in the header to change role.

| Slide | Screen | File |
|---|---|---|
| 7 | Owner dashboard | src/app/owner/dashboard.ts |
| 8 | Create site | src/app/owner/sites.ts |
| 9 | Material master | src/app/owner/materials.ts |
| 10 | Site manager home (and mobile) | src/app/manager/home.ts |
| 11, 17 | Request material (shortage shown) | src/app/manager/request-form.ts |
| 12, 17 | Owner approval | src/app/owner/request-review.ts, requests.ts |
| 13 | Receive material | src/app/manager/receive.ts |
| 14 | Record usage (area and per sq ft) | src/app/manager/usage.ts |
| 15 | Stage-wise consumption | src/app/shared/stage-wise.ts |
| 16 | Stock calculation | src/app/shared/stock.ts |
| 18 | Reports and analytics | src/app/owner/reports.ts |
| 19 | Transfer idle material | src/app/owner/transfer.ts |
| 20 | History and audit trail | src/app/owner/history.ts |

Business rules live in src/app/core/store.ts. Replace its methods with Spring Boot REST calls.
