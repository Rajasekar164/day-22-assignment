# Grandway – Admin Spend Analytics Dashboard

A responsive, admin-only travel spending analytics dashboard built with **Next.js 16, React, TypeScript, Recharts and Lucide React**.

Grandway helps administrators monitor company travel expenses, analyze spending patterns, filter booking records and export financial data through an interactive dashboard.

## Dashboard Preview

![Grandway Admin Spend Dashboard](docs/screenshots/dashboard.png)

## Features

### 1. Financial Overview
- Total Spend
- Total Bookings
- Average Booking
- Paid Bookings
- Indian Rupee (₹) currency formatting

### 2. Interactive Charts
- **Monthly Spending:** Line chart showing monthly travel expenditure.
- **Spend by Category:** Bar chart showing spending across Flights, Hotels, Cabs, Meals and Other.
- **Department Spending:** Donut chart showing department-wise spending, with additional departments grouped into Other when necessary.
- Interactive tooltips and readable chart data summaries.

### 3. Advanced Filters
- Filter bookings by start and end date.
- Filter by expense category.
- Filter by department.
- Store filter selections in URL query parameters.
- Reset filters and return pagination to page one.

### 4. Booking Transactions
- View booking records in a structured table.
- Search by traveller name or booking ID.
- Sort records by date and amount.
- Server-side pagination.
- Display booking status: Paid, Pending or Cancelled.
- Empty state when no records match the selected filters.

### 5. CSV Export
- Export filtered booking records.
- Include booking ID, date, traveller, department, category, amount and status.
- Download records as a CSV file.

### 6. Admin Authentication
- Admin login and logout.
- Session stored using an HttpOnly cookie.
- Protected dashboard access.
- Protected spending APIs.
- Unauthenticated users are redirected to the admin login page.
- Unauthorized API requests receive HTTP 403 Forbidden.

### 7. Accessibility and Responsive Design
- Keyboard-accessible table sorting and pagination.
- Accessible labels for form controls.
- Screen-reader descriptions for charts.
- Expandable text summaries for chart data.
- Responsive dashboard layout.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack React framework |
| React | User interface |
| TypeScript | Type safety |
| Recharts | Data visualization |
| Lucide React | Icons |
| CSS | Dashboard styling |
| Next.js Route Handlers | Backend API endpoints |
| Browser URL API | URL-based filter state |

## Dashboard Widgets

| Widget | Type | Data displayed |
|---|---|---|
| Total Spend | KPI Card | Total eligible spending |
| Total Bookings | KPI Card | Matching booking records |
| Average Booking | KPI Card | Average booking expenditure |
| Paid Bookings | KPI Card | Number of paid bookings |
| Monthly Spending | Line Chart | Monthly spending trend |
| Spend by Category | Bar Chart | Category-wise expenditure |
| Department Spending | Donut Chart | Department-wise expenditure |
| Booking Transactions | Data Table | Individual booking records |
| Filters | Filter Controls | Date, category and department |
| Export CSV | Action | Downloads filtered booking data |

## API Documentation

### 1. Spending Summary API

**Endpoint**

`GET /api/admin/spend/summary`

**Purpose**

Calculates dashboard metrics on the server.

**Query Parameters**

| Parameter | Description |
|---|---|
| from | Starting date |
| to | Ending date |
| category | Expense category or All |
| dept | Department or All |

**Response Includes**
- KPI values
- Monthly spending trend
- Category spending summary
- Department spending summary

### 2. Booking Rows API

**Endpoint**

`GET /api/admin/spend/rows`

**Purpose**

Returns filtered, sorted and paginated booking records.

**Query Parameters**

| Parameter | Description |
|---|---|
| from | Starting date |
| to | Ending date |
| category | Expense category |
| dept | Department |
| search | Traveller name or booking ID |
| page | Current page |
| pageSize | Number of records per page |
| sort | Date or amount |
| order | Ascending or descending |

**Response Includes**
- Booking records
- Current page
- Page size
- Total records
- Total pages
- Display range

### 3. Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/login` | Authenticate administrator |
| POST | `/api/admin/logout` | End administrator session |

Protected spending endpoints return **403 Forbidden** when the administrator session is invalid or missing.

## Project Structure

```text
dashboard/
├── docs/
│   └── screenshots/
│       └── dashboard.png
├── public/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   │   ├── layout.tsx
│   │   │   │   └── page.tsx
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   └── admin/
│   │   │       ├── login/
│   │   │       │   └── route.ts
│   │   │       ├── logout/
│   │   │       │   └── route.ts
│   │   │       └── spend/
│   │   │           ├── rows/
│   │   │           │   └── route.ts
│   │   │           └── summary/
│   │   │               └── route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── admin-logout-button.tsx
│   │   └── chart-summary.tsx
│   └── lib/
│       ├── admin-auth.ts
│       └── bookings.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Rajasekar164/day-22-assignment.git
```

### 2. Navigate to the Project

```bash
cd day-22-assignment/dashboard
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the administrator authentication configuration required by:

- `src/lib/admin-auth.ts`
- `src/app/api/admin/login/route.ts`

Use the exact environment variable names expected by your implementation.

Keep secret values private. Never commit `.env.local` to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open the application:

`http://localhost:3000`

Admin dashboard:

`http://localhost:3000/admin/dashboard`

Admin login:

`http://localhost:3000/admin/login`

### 6. Build for Production

```bash
npm run build
```

## Testing Checklist

- [x] Admin login with valid credentials.
- [x] Invalid login displays an error.
- [x] Unauthenticated dashboard access redirects to login.
- [x] Protected API requests return 403 without a valid session.
- [x] Logout ends the administrator session.
- [x] Date filters update dashboard information.
- [x] Category and department filters work correctly.
- [x] URL query parameters reflect active filters.
- [x] Sorting works for date and amount.
- [x] Pagination works and resets after filter changes.
- [x] Empty state appears when there are no matching records.
- [x] CSV export downloads filtered records.
- [x] Chart summaries are accessible.
- [x] Production build completes successfully.

## Key Implementation Concepts

### Server-Side Aggregation

The summary API calculates totals and chart datasets on the server instead of relying on browser-side aggregation.

### Server-Side Pagination

The rows API handles filtering, sorting and pagination before returning records to the client.

### URL-Driven State

Dashboard filters, sorting and pagination are reflected in URL query parameters, making dashboard states easier to reproduce.

### Protected Resources

Administrator authentication is checked on the server before dashboard access and API data retrieval.

### Accessible Visualizations

Charts include descriptive labels and expandable text summaries so users can understand the information beyond the visual representation.

## Author

**Rajasekar**

GitHub Profile: [Rajasekar164](https://github.com/Rajasekar164)

Project Repository: [Day 22 – Admin Spend Analytics Dashboard](https://github.com/Rajasekar164/day-22-assignment)

---

*Grandway – Turning Travel Spending Data into Decisions.*