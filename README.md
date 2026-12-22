<div align="center">

<img src="frontend/src/assets/invoicemix-logo.svg" alt="InvoiceMix logo" width="96" height="96">

# InvoiceMix

### Match a payment to a group of invoices

InvoiceMix helps finance teams reconcile payments, deposits, and grouped invoices by finding exact invoice combinations or matches within an optional amount tolerance.

<p>
  <a href="https://invoice-mix.netlify.app">
    <img alt="Live demo" src="https://img.shields.io/badge/live%20demo-invoice--mix.netlify.app-2563eb?style=for-the-badge">
  </a>
  <a href="https://github.com/mohamed-kadi/invoicemix/actions/workflows/ci.yml">
    <img alt="CI" src="https://img.shields.io/github/actions/workflow/status/mohamed-kadi/invoicemix/ci.yml?branch=main&label=CI&style=for-the-badge">
  </a>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-16a34a?style=for-the-badge">
  <img alt="Java 17" src="https://img.shields.io/badge/Java-17-2563eb?style=for-the-badge">
  <img alt="Spring Boot 3.4" src="https://img.shields.io/badge/Spring%20Boot-3.4-22c55e?style=for-the-badge">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-38bdf8?style=for-the-badge">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-8b5cf6?style=for-the-badge">
</p>

<p>
  <img alt="Upload formats: XLSX XLS CSV TSV" src="https://img.shields.io/badge/uploads-XLSX%20%7C%20XLS%20%7C%20CSV%20%7C%20TSV-f97316?style=for-the-badge">
  <img alt="Backend: Spring Boot API" src="https://img.shields.io/badge/backend-Spring%20Boot%20API-0f766e?style=for-the-badge">
  <img alt="Frontend: React Vite" src="https://img.shields.io/badge/frontend-React%20%2B%20Vite-7c3aed?style=for-the-badge">
</p>

<p>
  <a href="https://invoice-mix.netlify.app">Live Demo</a> |
  <a href="#quick-start">Quick Start</a> |
  <a href="#features">Features</a> |
  <a href="#supported-files">Supported Files</a> |
  <a href="#api-reference">API</a> |
  <a href="#roadmap">Roadmap</a>
</p>

</div>

---

> Upload a spreadsheet or enter invoices manually. InvoiceMix calculates the matching combinations without reusing the same invoice twice.

## Table Of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Features](#features)
- [Supported Files](#supported-files)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Docker Compose](#docker-compose)
- [User Workflows](#user-workflows)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Search Limits](#search-limits)
- [API limits and browser origins](#api-limits-and-browser-origins)
- [Local benchmark](#local-benchmark)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [License](#license)

## Overview

InvoiceMix is a full-stack invoice combination finder. It is designed for cases where a payment, deposit, or accounting total must be matched against many possible invoice groups.

The application supports two main workflows:

| Workflow | Best For | Input |
| --- | --- | --- |
| Manual entry | Small invoice sets or precise testing | Invoice IDs and amounts entered in the browser |
| File upload | Spreadsheet exports from finance systems | `.xlsx`, `.xls`, `.csv`, or `.tsv` files |

The backend is a Spring Boot API that validates invoices, parses files, and runs the combination search. The frontend is a React + Vite workspace with manual entry, upload, saved scenarios, and CSV export.

### Guest workspace and data handling

There are no accounts or access controls. Choosing a file immediately sends it to the configured API for preview. Submitting uploads it again for matching. Manual searches send the entered values. Use sample data on public deployments. Run both services locally to keep processing on your machine.

**Save scenario** stores the last completed search inputs, including invoice IDs and amounts, in this browser profile under `invoice-mix-scenarios`. Anyone using that profile can reopen them. Delete individual scenarios in Manual or clear site data to remove them all. Loading a scenario runs the search again. On startup the app removes the previous demo's local user and session records when storage is accessible.

### Account previews

The homepage and `/plans` compare Guest, Free and Pro. Only Guest works today. The `/sign-in` and `/sign-up` screens preview the design with disabled fields. Switching to Pro changes the preview only. No credentials, payments or account data are collected. No account is needed to search or export.

## Live Demo

Try InvoiceMix in the browser:

```txt
https://invoice-mix.netlify.app
```

## Features

| Feature | Description |
| --- | --- |
| Exact target matching | Finds every unique invoice combination that adds up to the requested target. |
| Optional tolerance | Includes totals within a fixed amount above or below the target. Leave blank for exact matching. |
| Import preview | Inspect up to six source rows and select distinct ID and amount columns. |
| Duplicate checks | Highlights duplicate manual IDs and reports conflicting file row numbers during search. |
| No invoice reuse | Prevents the same invoice from appearing twice in one combination. |
| Min and max invoice counts | Restrict results to combinations with a specific number of invoices. |
| Required invoice IDs | Force one or more IDs to appear in every returned combination. |
| Flexible invoice IDs | Supports IDs such as `INV-001`, `N°127-25`, and `James-123`. |
| Formatted amounts | Parses values such as `3,564.00` from spreadsheets and CSV files. |
| Saved scenarios | Stores scenarios locally in the browser for quick reuse. |
| CSV export | Exports matching combinations for reporting or audit work. |

## Supported Files

| Format | Extension | Notes |
| --- | --- | --- |
| Excel workbook | `.xlsx` | Parses the first worksheet. |
| Legacy Excel workbook | `.xls` | Parses the first worksheet. |
| CSV | `.csv` | Select columns in the preview. Defaults to ID first and amount second. |
| TSV | `.tsv` | Select columns in the preview. Defaults to ID first and amount second. |

Apple Numbers files (`.numbers`) are not parsed directly. Export them as `.xlsx`, `.xls`, `.csv`, or `.tsv` before uploading.

Example CSV:

```csv
Invoice ID,Amount
N°127-25,"3,564.00"
James-123,2040.00
INV-009,1320.00
```

## Tech Stack

| Layer | Tools |
| --- | --- |
| Backend | Java 17, Spring Boot 3.4, Maven |
| File parsing | Apache POI, CSV/TSV parser support |
| Frontend | React 19, Vite 6, TypeScript |
| UI | Tailwind CSS, Radix UI, Lucide icons |
| Tooling | Docker Compose, GitHub Actions CI |
| Testing and checks | Maven tests, ESLint, Vite build, Playwright |

## Quick Start

### Prerequisites

- Docker Desktop or Docker Engine with the Compose plugin for the one-command setup.
- Java 17 and Node.js 22 with npm match the CI environment.

### Docker Compose

Run the full application with one command:

```bash
docker compose up --build
```

Then open:

```txt
http://localhost:5173
```

The Compose setup starts:

| Service | Local URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8080` |

Stop the stack:

```bash
docker compose down
```

Use the manual setup below when actively developing backend or frontend code.

### Run The Backend

```bash
cd backend
./mvnw spring-boot:run
```

The API starts at:

```txt
http://localhost:8080
```

Run backend tests:

```bash
cd backend
./mvnw test
```

### Run The Frontend

```bash
cd frontend
npm ci
npm run dev
```

The frontend dev server usually starts at:

```txt
http://localhost:5173
```

If port 8080 is occupied, run `PORT=8197 ./mvnw spring-boot:run` in the backend directory and set `VITE_API_BASE_URL=http://localhost:8197` in the ignored `frontend/.env.local`. Restart Vite or rebuild before using the preview. Keep the public backend URL in Netlify’s build environment.

For a different backend, set the URL in `frontend/.env.local`:

```txt
VITE_API_BASE_URL=http://localhost:8080
```

Run the frontend checks from the repository root. Install Chromium once per Playwright version.

```bash
cd frontend
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright serves the built `dist` directory on port 4189. Rebuild after edits. The default suite checks keyboard navigation and runs axe-core WCAG 2.0/2.1 A and AA rules on all five pages. It stubs search responses and skips the two live tests. Automated checks cover selected page states. Manual screen reader and device testing remain necessary. To use installed Chrome on macOS or Linux, run `PW_CHANNEL=chrome npm test` instead of installing Chromium and running the last command.

The frontend CI job uses Ubuntu 24.04 with Node 22 and Playwright 1.60.0 from the npm lockfile. Check the browser dependency support for the runner image before changing either version.

### Live browser tests

Start the local API in a separate terminal with `cd backend && PORT=8197 ./mvnw spring-boot:run`. From the repository root, run the following in a POSIX shell with Playwright Chromium installed.

```bash
cd frontend
VITE_API_BASE_URL=http://127.0.0.1:8197 npm run build
LIVE_API=1 npm test
npm run build
```

The live tests use synthetic invoice data. They exercise manual entry, exact and tolerance searches, CSV export, mapped uploads and duplicate rejection. The last build restores the usual API configuration. The API URL is compiled into the frontend at build time.

## User Workflows

### Home

The homepage demonstrates how one payment can match several invoices. Select **Next example** to cycle through three sample USD payments. The example runs in the browser without sending any invoice data. Choose **Enter invoices** or **Upload a spreadsheet** to start a real search. The top bar keeps both workflows and the language selector available on every page. Tips and About are in the footer.

For a quick check, enter a target of 150 and three invoices worth 70, 80 and 50 with distinct IDs. The only match is 70 + 80. Open **Optional filters** and require the ID of the 50 invoice to see a completed search with zero matches.

For a payment of 150.00, a tolerance of 0.05 includes 149.95 through 150.05, including both endpoints. Blank or zero means exact. The tolerance is an absolute amount in the same currency. Results retain search order. Saved scenarios retain the tolerance. CSV export reapplies it and lists the actual totals.

Both forms support minimum and maximum invoice counts and comma-separated required IDs. Each numbered combination lists invoice IDs and amounts in separate columns, with the actual total beneath them. Results appear in groups of 25. **Show more** reveals additional matches. **Export CSV** reruns the last successful request and exports all matches, including those outside the visible group. On smaller screens the results and workspace tools follow the form.

**Cancel** aborts the browser request and keeps your inputs. Navigating away also aborts the request. The server may continue processing until completion or its work limit.

### Workspace tools

Manual and Upload share four expandable sections. **Summary** shows the last search in that workspace, including tolerance and required IDs. **Actions** switches input methods and offers Save and Export when available. **Saved scenarios** lists searches stored in this browser. Loading one from Upload opens it in Manual and runs it against the API. Choose **Save scenario** to review the target and invoice count, then enter a name. Enter saves and Escape cancels. A confirmation appears after the browser stores the scenario. Deletion requires confirmation. **Shortcuts** moves focus to the form, results or saved searches. On smaller screens the tools follow the results.

### Manual Entry

Manual entry is useful when the invoice list is small or when every ID and amount should be controlled directly. Each invoice needs:

- A unique, non-empty ID.
- A positive numeric amount.

### File Upload

Choose a file and inspect the preview before submitting. The parser uses the following sources.

- The first worksheet for `.xlsx` and `.xls`.
- One physical line per row for UTF-8 CSV and TSV files.

Set **First row contains headings** as appropriate. Automatic detection recognizes common English ID and amount headings in the first two columns. Map the invoice ID and amount using the numbered selectors. The preview shows the selected cells before amount normalization. Validation of all selected rows runs on submit. IDs must be unique after trimming and are case-sensitive. Equal amounts with distinct IDs are valid.

Keep a consistent column count and quote comma-containing CSV values. Additional numeric fields stay separate. Every nonblank CSV or TSV row must have the same number of columns as the first nonblank row. Save as UTF-8. Use doubled quotes inside quoted fields. Multiline fields are unsupported. An unquoted thousands separator can introduce an unintended extra column. The parser reads `1,234` as 1234 and `1,23` as 1.23. Use `1.234` for one and 234 thousandths. Use plain decimal amounts without grouping whenever possible. Excel imports use formatted cell values, so ensure the displayed amount includes the intended digits.

```csv
Invoice ID,Amount
INV-001,"3,564.00"
```

## Project Structure

```txt
backend/
  src/main/java/.../config         Browser origins and request limits
  src/main/java/.../controller     API endpoints
  src/main/java/.../service        Combination search and file parsing
  src/test/java                    Backend tests

scripts/benchmark.py               Local API benchmark

frontend/
  tests                            Playwright browser regression tests
  src/pages                        Route-level pages
  src/context                      Language, saved scenarios and last request
  src/services                     HTTP requests and CSV download
  src/features/home                Home introduction
  src/features/manual              Manual invoice workflow
  src/features/upload              File upload workflow
  src/features/workspace           Shared fields, cancellation, results and layout
  src/components                   Shared layout and UI components
```

## API Reference

### `POST /api/combinations`

Send the target, invoice amounts and optional non-negative `tolerance` as decimal strings to preserve precision. JSON numbers are accepted for compatibility. The browser uses the response’s `decimalAmounts` strings for totals, scenarios and exports. The legacy `invoiceAmounts` map contains JSON numbers. Use plain decimals with up to 30 integer digits and 12 fractional digits.

Request:

```json
{
  "target": "150",
  "tolerance": "0",
  "minInvoices": 1,
  "maxInvoices": 3,
  "requiredInvoiceIds": ["INV-001"],
  "invoices": [
    { "id": "INV-001", "amount": 70 },
    { "id": "INV-002", "amount": 80 },
    { "id": "INV-003", "amount": 50 },
    { "id": "INV-004", "amount": 100 }
  ]
}
```

Response:

```json
{
  "combinations": [
    ["INV-001", "INV-002"]
  ],
  "combinationCount": 1,
  "decimalAmounts": { "INV-001": "70", "INV-002": "80", "INV-003": "50", "INV-004": "100" },
  "invoiceAmounts": {
    "INV-001": 70,
    "INV-002": 80,
    "INV-003": 50,
    "INV-004": 100
  }
}
```

### `POST /api/combinations/preview`

Send multipart field `file`. Returns `rows` (up to six nonblank rows, including any heading), `columns` (maximum width) and `header` (a suggested boolean). Preview and upload accept up to 1,001 nonblank rows including headings and 256 columns. Search limits still apply to invoice rows.

### `POST /api/combinations/upload`

Find combinations from an uploaded invoice file.

Multipart fields:

| Field | Required | Description |
| --- | --- | --- |
| `target` | Yes | Numeric value greater than zero. |
| `file` | Yes | `.xlsx`, `.xls`, `.csv`, or `.tsv` file. |
| `idColumn` | No | One-based ID column, default 1. |
| `amountColumn` | No | One-based amount column, default 2. |
| `header` | No | Set true to skip the first nonblank row or false to include it. Omit for detection. |
| `tolerance` | No | Absolute amount, default 0. |
| `minInvoices` | No | Positive integer minimum invoice count. |
| `maxInvoices` | No | Positive integer maximum invoice count. |
| `requiredIds` | No | Optional repeated field for required invoice IDs. |

### `POST /api/combinations/export`

Exports combinations as a CSV stream. The request body matches `POST /api/combinations`.

## Search Limits

The backend includes guardrails to prevent very large requests from producing expensive searches:

| Environment Variable | Default | Purpose |
| --- | --- | --- |
| `APP_SEARCH_MAX_INVOICES_PER_REQUEST` | `80` | Maximum invoices accepted in one request. |
| `APP_SEARCH_MAX_COMBINATION_RESULTS` | `10000` | Maximum combinations returned by one search. |
| `APP_SEARCH_MAX_NODES` | `1000000` | Maximum recursive search visits per request, including the root. |

The search skips branches that cannot reach the target or meet the count and required-ID filters. The node budget limits search work, not upload parsing, elapsed time or concurrent requests. Configure positive integers in the backend environment. With Compose, add overrides to the backend service environment and recreate the container.

A completed search with no matches returns HTTP 200 and `combinationCount: 0`. Exceeding the result or work limit returns HTTP 400 with a `message` and no partial results. Narrow the invoice list or filters and retry. The same limits apply to export.

## API limits and browser origins

Each Spring process applies these defaults to POST requests under `/api/**`, including previews and exports.

| Setting | Default | Behavior |
| --- | --- | --- |
| `APP_API_REQUESTS_PER_MINUTE` | 60 | Fixed UTC minute per remote IP. A new window clears the counters. |
| `APP_API_MAX_CONCURRENT` | 4 | Maximum simultaneous synchronous controller requests across clients. |
| `APP_API_ORIGINS` | See below | Comma-separated browser origins. An override replaces the entire list. |

Allowed origins include HTTP localhost and 127.0.0.1 on ports 5173 and 4173, the Playwright preview at `http://127.0.0.1:4189`, and `https://invoice-mix.netlify.app`. For another frontend, set the exact scheme, hostname and port, without a path or trailing slash. CORS controls browser access. The API remains public.

A busy server returns HTTP 429 with a JSON message and a `Retry-After` delay in seconds. Busy requests count against the minute quota. Preflight requests are exempt. Each process tracks up to 10,000 addresses per minute. At capacity, requests from additional addresses wait for the next window.

These limits apply after multipart parsing. Spring limits uploads to 1 MiB per file and 2 MiB per multipart request. Use a gateway to limit incoming bodies, including JSON, and coordinate traffic across replicas. Behind a proxy, clients may share a quota because the app uses the remote address exposed by the servlet container. Configure trusted proxy handling at deployment and verify it before relying on per-client limits.

## Local benchmark

With a fresh API running on port 8197 using default limits, run `python3 scripts/benchmark.py` from the repository root. This sends 40 sequential localhost requests with synthetic invoices. Avoid running twice in the same rate-limit window. Each case discards two warm-ups and reports eight samples, measuring HTTP response time including body transfer.

| Case | Expected outcome | Local median | Local maximum |
| --- | --- | ---: | ---: |
| 80 invoices, target above total | 0 matches | 10.96 ms | 15.22 ms |
| 80 invoices, all pairs | 3,160 matches | 9.51 ms | 21.10 ms |
| Same pairs, one required ID | 79 matches | 2.60 ms | 3.29 ms |
| 32 unit invoices, target 16.50 | HTTP 400, work budget exhausted | 114.42 ms | 126.76 ms |

These figures are a single local run. They exclude UI rendering, spreadsheet parsing and concurrent load. Use them as a smoke check only.

## Deployment

This project can be deployed with Render for the Spring Boot backend and Netlify for the Vite frontend.

### Backend On Render

1. Create a Render Web Service.
2. Connect the GitHub repository.
3. Use Docker as the environment.
4. Set Dockerfile path to `backend/Dockerfile`.
5. Add this environment variable:

```txt
SPRING_PROFILES_ACTIVE=production
```

Render provides `PORT` automatically, and the backend reads it from `application.properties`.

### Frontend On Netlify

Use these Netlify settings:

```txt
Base directory: frontend
Build command: npm run build
Publish directory: dist
```

Set the frontend API URL:

```txt
VITE_API_BASE_URL=https://your-backend-name.onrender.com
```

React Router refresh support is included in `frontend/public/_redirects`:

```txt
/* /index.html 200
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Unsupported file type | Export Numbers files as `.xlsx`, `.xls`, `.csv`, or `.tsv`. |
| Invalid amount | Check that amounts are positive numbers. Formatted values like `3,564.00` are supported. |
| Duplicate ID error | Invoice IDs must be unique in one request. |
| No combinations found | Adjust the target, remove strict filters, or add more invoices. |
| Frontend cannot reach backend | Check `VITE_API_BASE_URL`. |
| Backend changes are not visible | Restart the backend process or redeploy. |

## Roadmap

Planned or possible improvements:

- Drag-and-drop file upload.
- Multiple-file upload with duplicate-ID detection across files.
- Multiple worksheet support with sheet selection.
- Currency labels and locale-aware number formatting options.
- User accounts with cloud-saved scenarios.
- Team workspaces for shared saved scenarios.
- Advanced filters such as date range, customer, status, or invoice category.
- Partial payments and credit notes.
- Server-side job cancellation and progress reporting.
- Audit-friendly exports with filters, target, timestamp, and source filename.
- API authentication for production deployments.
- Import validation reports that list skipped or malformed rows.

## License

InvoiceMix is released under the [MIT License](LICENSE).
