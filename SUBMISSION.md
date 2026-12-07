# Property Rental & Maintenance Management System

## Demo Login Credentials

The application supports two roles: Manager and Contractor.

### 1. Manager Login
- **Email:** manager@busy-demo.com
- **Password:** Manager@12345
- **Access:** Manage properties and units, assign contractors, record rent payments, view reports, and manage maintenance requests.

### 2. Contractor Login
- **Email:** contractor@busy-demo.com
- **Password:** Contractor@12345
- **Access:** View and manage maintenance requests assigned to the contractor, update request details and status, and add work notes.

### Additional Contractor Accounts

**Electrical Contractor**
- Email: electrical@busy-demo.com
- Password: Electrical@123

**Plumbing Contractor**
- Email: plumbing@busy-demo.com
- Password: Plumbing@123

These are demo accounts provided for project evaluation.

## Links

- **GitHub Repository:** https://github.com/RakshitaGarg745/property-rental-maintenance-system
- **Live Application:** https://property-rental-maintenance-system-alpha.vercel.app/

## Notes for the Reviewer

- Please select the appropriate role (Manager or Contractor) on the login page.
- Demo credentials are also displayed on the login page.
- The application uses a hosted PostgreSQL database through Supabase.
- The backend is deployed on Render and the frontend on Vercel.
- If the backend is waking up after inactivity, the first request may take some additional time.
- Please test both Manager and Contractor accounts to understand the role-based access restrictions.

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Manager | manager@busy-demo.com | Manager@12345 |
| Contractor | contractor@busy-demo.com | Contractor@12345 |
| Electrical Contractor | electrical@busy-demo.com | Electrical@123 |
| Plumbing Contractor | plumbing@busy-demo.com | Plumbing@123 |

## Technology Stack

| Layer | Technology Used | Why |
|---|---|---|
| Frontend | React.js, Vite, CSS | To build a responsive and interactive user interface |
| Backend | Node.js, Express.js | To implement REST APIs and business logic |
| Database | PostgreSQL (Supabase) | To store users, units, rent payments, maintenance requests, assignments and activity history |
| Authentication | JWT, bcrypt | To provide secure login and password hashing |
| Charts | Recharts | To display dashboard metrics and maintenance statistics |
| Hosting | Vercel (Frontend), Render (Backend) | To deploy and make the application publicly accessible |
| Database Hosting | Supabase | To host the PostgreSQL database |

## Goal Checklist

| # | Goal | Status | Notes |
|---|---|---|---|
| 1 | Manager and contractor roles | Done | Role-based access with server-side authorization |
| 2 | Unit management and rent records | Done | Unit creation, editing, archiving, restoring and monthly rent tracking |
| 3 | Maintenance request management | Done | Requests belong to units and support description and priority updates |
| 4 | Maintenance lifecycle | Done | Reported, Triaged, Scheduled and Resolved, with validation before scheduling |
| 5 | Contractor assignments | Done | Many-to-many assignments; only managers can assign or unassign contractors |
| 6 | Search, filters, sorting and pagination | Done | Server-side maintenance request listing and filtering |
| 7 | Bulk rent processing and CSV export | Done | Bulk payment recording, payment matching results and rent roll export |
| 8 | Dashboard and metrics | Done | Dashboard statistics, status breakdown, contractor breakdown and last 7 days resolved chart |
| 9 | Activity timeline | Done | Tracks request creation, status changes, assignments and notes |
| 10 | Rent alerts | Done | Alerts for outstanding rent after the grace period, with dismissal by unit and month |

## How Much Time Did You Actually Spend?

Approximately **7 hours** across development, debugging, testing, deployment and documentation.

## What Would You Do Next, With Another 12 Hours?

With another 5 hours, I would focus on:

1. Add more automated backend API and frontend tests.
2. Improve form validation and error handling across the application.
3. Improve the user interface for smaller screens and mobile devices.
4. Optimize database queries and API response times.
5. Add more detailed reporting and rent payment summaries.

## What Are You Least Happy With in This Codebase, and Why?

I am least satisfied with the limited automated test coverage and some areas of code organization. During development, I focused more on implementing the required functionality and making the application work end to end.

With more time, I would refactor repeated frontend and backend logic, improve error handling, and add automated tests to make the application easier to maintain and more reliable.