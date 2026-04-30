<div align="center">

<img src="frontend/src/assets/invoicemix-logo.svg" alt="InvoiceMix logo" width="96" height="96">

# InvoiceMix

### Finance workflow studio for matching invoice combinations to a target amount.

InvoiceMix helps finance teams reconcile payments, deposits, and grouped invoices by finding every unique invoice mix that reaches a specific total.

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
- [API Reference](#api-reference)
- [Search Limits](#search-limits)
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

## Live Demo

Try InvoiceMix in the browser:

```txt
https://invoice-mix.netlify.app
```

## Features

| Feature | Description |
| --- | --- |
| Exact target matching | Finds every unique invoice combination that adds up to the requested target. |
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
| CSV | `.csv` | Uses the first column as invoice ID and the second column as amount. |
| TSV | `.tsv` | Uses the first column as invoice ID and the second column as amount. |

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
| Testing and checks | Maven tests, ESLint, Vite build |

## Quick Start

### Prerequisites

- Docker Desktop or Docker Engine with the Compose plugin for the one-command setup.
- Java 17+, Node.js 18+/20+/22+, and npm for manual development.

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
npm install
npm run dev
```

The frontend dev server usually starts at:

```txt
http://localhost:5173
```

If the backend runs somewhere else, create `frontend/.env`:

```txt
VITE_API_BASE_URL=http://localhost:8080
```

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## User Workflows

### Home

The home page is intentionally minimal. Users choose between manual entry, file upload, and guidance before entering the full workspace.

### Manual Entry

Manual entry is useful when the invoice list is small or when every ID and amount should be controlled directly. Each invoice needs:

- A unique, non-empty ID.
- A positive numeric amount.

### File Upload

File upload is useful when invoices already exist in a spreadsheet or finance-system export. The parser reads:

- The first worksheet for `.xlsx` and `.xls`.
- The first two columns for `.csv` and `.tsv`.

For CSV files, quote amounts that contain commas:

```csv
Invoice ID,Amount
INV-001,"3,564.00"
```

## Project Structure

```txt
backend/
  src/main/java/.../controller     API endpoints
  src/main/java/.../service        Combination search and file parsing
  src/test/java                    Backend tests

frontend/
  src/pages                        Route-level pages
  src/features/manual              Manual invoice workflow
  src/features/upload              File upload workflow
  src/features/workspace           Shared workspace UI
  src/components                   Shared layout and UI components
```

## API Reference

### `POST /api/combinations`

Find combinations from JSON input.

Request:

```json
{
  "target": 150,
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
    ["INV-003", "INV-004"],
    ["INV-001", "INV-002"]
  ],
  "combinationCount": 2,
  "invoiceAmounts": {
    "INV-001": 70,
    "INV-002": 80,
    "INV-003": 50,
    "INV-004": 100
  }
}
```

### `POST /api/combinations/upload`

Find combinations from an uploaded invoice file.

Multipart fields:

| Field | Required | Description |
| --- | --- | --- |
| `target` | Yes | Numeric value greater than zero. |
| `file` | Yes | `.xlsx`, `.xls`, `.csv`, or `.tsv` file. |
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

For React Router refresh support, add `frontend/public/_redirects`:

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
- Preview table before running the search.
- Custom column mapping instead of requiring ID and amount in the first two columns.
- Multiple worksheet support with sheet selection.
- Currency labels and locale-aware number formatting options.
- User accounts with cloud-saved scenarios.
- Team workspaces for shared saved scenarios.
- Advanced filters such as date range, customer, status, or invoice category.
- Partial-match mode for finding combinations near a target.
- Progress indicators and cancel support for large searches.
- Audit-friendly exports with filters, target, timestamp, and source filename.
- API authentication for production deployments.
- Import validation reports that list skipped or malformed rows.

## License

InvoiceMix is released under the [MIT License](LICENSE).
