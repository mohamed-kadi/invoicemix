# Invoice Combination Finder

Full-stack application that calculates every unique combination of invoices which sum to a target amount. The backend is powered by Spring Boot and exposes an API consumed by a React + Tailwind CSS frontend.

## Tech stack

- Java 17, Spring Boot 3.4
- Maven wrapper for build + tests
- React (Vite) with TypeScript and Tailwind CSS

## Getting started

### Prerequisites

- Java 17+
- Node.js 20.19+ (or 22.12+)
- npm

### Backend

```bash
cd invoicemix/backend
./mvnw spring-boot:run
```

The service starts on `http://localhost:8080`.

Run the backend test suite:

```bash
./mvnw test
```

### Frontend

```bash
cd invoicemix/frontend
npm install
npm run dev
```

The dev server runs on `http://localhost:5173`. If the backend runs on a different host/port, create a `.env` file in the `frontend` directory and set:

```
VITE_API_BASE_URL=http://localhost:8080
```

What you can do in the UI:

- Fine-tune the combination search with minimum/maximum invoice counts and required invoice ids.
- Upload `.xlsx` spreadsheets or enter invoices manually.
- Save frequently used scenarios locally and reload them later.
- Export matching combinations as a CSV for further analysis.

Frontend checks:

```bash
npm run lint
npm run build
```

The UI supports both manual entry and Excel uploads:

- **Manual mode** – type invoice ids and amounts in the form and submit to see matching combinations.
- **Excel mode** – upload a `.xlsx` file (first sheet, columns for invoice id and amount) and provide a target. The frontend streams the file to the new upload endpoint and renders the returned combinations.

## Deployment

This project can be deployed with:

- `Render` for the Spring Boot backend
- `Netlify` for the Vite frontend

### Backend on Render

1. Push the repository to GitHub.
2. In Render, create a new `Web Service`.
3. Connect the GitHub repository.
4. Use these settings:
   - Environment: `Docker`
   - Dockerfile path: `backend/Dockerfile`
   - Branch: `main`
5. Add this environment variable:

```txt
SPRING_PROFILES_ACTIVE=production
```

6. Deploy the service.
7. After deployment, copy the Render backend URL, for example:

```txt
https://your-backend-name.onrender.com
```

Notes:

- Render provides `PORT` automatically, and the backend already reads it from `application.properties`.
- Optional backend tuning variables:
  - `APP_SEARCH_MAX_INVOICES_PER_REQUEST`
  - `APP_SEARCH_MAX_COMBINATION_RESULTS`

### Frontend on Netlify

1. In Netlify, create a new site from Git.
2. Connect the same GitHub repository.
3. Use these build settings:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add this environment variable in Netlify:

```txt
VITE_API_BASE_URL=https://your-backend-name.onrender.com
```

5. Deploy the site.

### Netlify SPA redirect

Because the frontend uses React Router, direct visits to routes like `/about` or `/upload` should be redirected to the app entry point.

Create `frontend/public/_redirects` with:

```txt
/* /index.html 200
```

### Deployment checklist

1. Open the Netlify site URL.
2. Verify the homepage loads correctly.
3. Test manual entry and Excel upload flows.
4. Confirm API requests reach the Render backend.
5. Refresh a non-home route such as `/about` to confirm SPA routing works.

### Common deployment mistakes

- Setting `VITE_API_BASE_URL` in Render instead of Netlify.
- Forgetting `SPRING_PROFILES_ACTIVE=production` in Render.
- Using the wrong Netlify base directory. It must be `frontend`.
- Using the wrong Netlify publish directory. It must be `dist`.
- Forgetting the Netlify `_redirects` file for client-side routing.

## API reference

### `POST /api/combinations`

Request body:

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

Each invoice id must be unique and paired with a positive amount. Validation or processing issues return `400` with a message and error details.

Search safeguards:

- Maximum invoices per request is controlled by `APP_SEARCH_MAX_INVOICES_PER_REQUEST` (default `80`).
- Maximum combination matches generated is controlled by `APP_SEARCH_MAX_COMBINATION_RESULTS` (default `10000`).

### `POST /api/combinations/upload`

Multipart form fields:

- `target` – numeric value greater than zero.
- `file` – `.xlsx` spreadsheet. The first worksheet is parsed and rows should provide invoice id in the first column and amount in the second (a header row is optional).
- Optional `minInvoices`, `maxInvoices`, and repeated `requiredIds` values apply the same filters as the JSON endpoint.

The response structure matches the manual endpoint. Errors (unsupported file type, unreadable sheet, malformed rows, validation issues) return `400` with a descriptive message.

### `POST /api/combinations/export`

Send the same JSON payload used for `POST /api/combinations`; the service responds with a CSV stream listing each combination, its invoices, and the summed amount. The frontend calls this when you click **Export CSV**.
