# InvoiceMix

InvoiceMix is a full-stack finance workflow tool for finding invoice combinations that add up to a target amount. It is useful when reconciling payments, matching deposits, checking grouped invoices, or exploring possible invoice mixes without manually testing every combination.

The app supports two workflows:

- **Manual entry** - enter invoice IDs and amounts directly in the browser.
- **File upload** - upload `.xlsx`, `.xls`, `.csv`, or `.tsv` invoice files and let the backend parse the invoice list.

The backend is a Spring Boot API. The frontend is a React + Vite application styled with Tailwind CSS.

## What It Does

- Finds every unique invoice combination that matches a target amount.
- Prevents reuse of the same invoice within one combination.
- Supports optional minimum and maximum invoice counts.
- Supports required invoice IDs that must appear in every returned combination.
- Parses formatted amounts such as `3,564.00`.
- Supports invoice IDs such as `INV-001`, `N°127-25`, or `James-123`.
- Saves scenarios locally in the browser.
- Exports matching combinations as CSV.

## Supported Upload Files

The upload endpoint accepts:

| Format | Extension | Notes |
| --- | --- | --- |
| Excel workbook | `.xlsx` | First worksheet is parsed. |
| Legacy Excel workbook | `.xls` | First worksheet is parsed. |
| CSV | `.csv` | First column is invoice ID, second column is amount. |
| TSV | `.tsv` | First column is invoice ID, second column is amount. |

A header row is optional. Apple Numbers files (`.numbers`) are not parsed directly; export them as `.xlsx`, `.xls`, `.csv`, or `.tsv` first.

Example CSV:

```csv
Invoice ID,Amount
N°127-25,"3,564.00"
James-123,2040.00
INV-009,1320.00
```

## Tech Stack

- Java 17
- Spring Boot 3.4
- Apache POI for Excel parsing
- React, Vite, TypeScript
- Tailwind CSS
- Maven wrapper for backend builds and tests
- npm for frontend builds and checks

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

## Getting Started

### Prerequisites

- Java 17+
- Node.js 20.19+ or 22.12+
- npm

### Run The Backend

```bash
cd backend
./mvnw spring-boot:run
```

The API starts on:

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

The frontend dev server usually starts on:

```txt
http://localhost:5173
```

If the backend is running somewhere else, create `frontend/.env`:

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

The home page is intentionally minimal. It lets users choose between file upload, manual entry, and tips instead of showing the full workspace immediately.

### Manual Entry

Use manual entry when the invoice list is small or when you want full control over every ID and amount. Each invoice needs:

- A unique, non-empty ID.
- A positive numeric amount.

### File Upload

Use file upload when invoice data is already in a spreadsheet or exported from another finance system. The parser reads:

- The first worksheet for `.xlsx` and `.xls`.
- The first two columns for `.csv` and `.tsv`.

For CSV files, quoted values are recommended when amounts contain commas:

```csv
Invoice ID,Amount
INV-001,"3,564.00"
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

- `target` - numeric value greater than zero.
- `file` - `.xlsx`, `.xls`, `.csv`, or `.tsv`.
- `minInvoices` - optional positive integer.
- `maxInvoices` - optional positive integer.
- `requiredIds` - optional repeated field.

### `POST /api/combinations/export`

Exports combinations as a CSV stream. The request body matches `POST /api/combinations`.

## Search Limits

The backend includes guardrails to prevent very large requests from producing expensive searches:

- `APP_SEARCH_MAX_INVOICES_PER_REQUEST` - default `80`.
- `APP_SEARCH_MAX_COMBINATION_RESULTS` - default `10000`.

These can be configured as environment variables.

## Deployment

This project can be deployed with:

- Render for the Spring Boot backend.
- Netlify for the Vite frontend.

### Backend On Render

1. Create a Render Web Service.
2. Connect the GitHub repository.
3. Use Docker as the environment.
4. Set Dockerfile path to `backend/Dockerfile`.
5. Add:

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

- **Unsupported file type** - export Numbers files as `.xlsx`, `.xls`, `.csv`, or `.tsv`.
- **Invalid amount** - make sure amounts are positive numbers. Formatted values like `3,564.00` are supported.
- **Duplicate ID error** - invoice IDs must be unique in one request.
- **No combinations found** - adjust the target, remove strict filters, or add more invoices.
- **Frontend cannot reach backend** - check `VITE_API_BASE_URL`.
- **Changed backend code but old behavior remains** - restart the backend process or redeploy.

## Future Ideas

- Add drag-and-drop file upload.
- Add a preview table before running the search.
- Let users map custom file columns instead of requiring ID and amount in the first two columns.
- Support multiple worksheets and let the user choose which sheet to parse.
- Add currency labels and locale-aware number formatting options.
- Add user accounts with cloud-saved scenarios.
- Add team workspaces for shared saved scenarios.
- Add advanced filters such as date range, customer, status, or invoice category.
- Add partial-match mode for finding combinations near a target.
- Add progress indicators and cancel support for large searches.
- Add audit-friendly exports with filters, target, timestamp, and source filename.
- Add API authentication for production deployments.
- Add import validation reports that list skipped or malformed rows.
