# Property Rental & Maintenance Management System

## 1. Project Overview

The Property Rental & Maintenance Management System is a web-based application designed to simplify property management, rent collection, and maintenance operations.

The application supports two main roles: Manager and Contractor, with role-based access and permissions.

## 2. Demo Login Credentials

The following demo accounts are available for project evaluation.

### Manager Account

- **Email:** manager@busy-demo.com
- **Password:** Manager@12345
- **Access:** Manage properties and units, assign contractors, record rent payments, view reports, and manage maintenance requests.

### Contractor Account

- **Email:** contractor@busy-demo.com
- **Password:** Contractor@12345
- **Access:** View and manage assigned maintenance requests, update request details and status, and add work notes.

### Additional Contractor Accounts

**Electrical Contractor**
- Email: electrical@busy-demo.com
- Password: Electrical@123

**Plumbing Contractor**
- Email: plumbing@busy-demo.com
- Password: Plumbing@123

These accounts are provided exclusively for project evaluation.

## 3. Project Links

- **GitHub Repository:** https://github.com/RakshitaGarg745/property-rental-maintenance-system
- **Live Application:** https://property-rental-maintenance-system-alpha.vercel.app/

## 4. Notes for the Reviewer

- Select the appropriate role (Manager or Contractor) on the login page.
- Demo credentials are also displayed on the login page.
- The application uses a hosted PostgreSQL database through Supabase.
- The frontend is deployed on Vercel and the backend on Render.
- The backend may take some additional time to respond if it is waking up after inactivity.
- Please test both Manager and Contractor accounts to understand the role-based access restrictions.

## 5. Technology Stack

| Layer | Technology Used | Purpose |
|---|---|---|
| Frontend | React.js, Vite, CSS | Building the user interface |
| Backend | Node.js, Express.js | Developing REST APIs and handling application logic |
| Database | PostgreSQL (Supabase) | Storing users, units, rent payments and maintenance records |
| Authentication | JWT, bcrypt | Authentication and password hashing |
| Charts | Recharts | Displaying dashboard statistics and maintenance analytics |
| Frontend Hosting | Vercel | Deploying the frontend application |
| Backend Hosting | Render | Deploying backend APIs |
| Database Hosting | Supabase | Hosting the PostgreSQL database |

## 6. Goal Checklist

The following table summarizes the implementation of the ten project requirements.

| # | Goal | Status | Implementation Details |
|---|---|---|---|
| 1 | Manager and Contractor Roles | Done | Role-based access with server-side authorization |
| 2 | Unit Management and Rent Records | Done | Unit creation, editing, archiving, restoration and monthly rent tracking |
| 3 | Maintenance Request Management | Done | Requests linked to units with description and priority updates |
| 4 | Maintenance Lifecycle | Done | Reported, Triaged, Scheduled and Resolved, with validation before scheduling |
| 5 | Contractor Assignments | Done | Many-to-many assignments; only managers can assign or unassign contractors |
| 6 | Search, Filters, Sorting and Pagination | Done | Server-side search, filtering, sorting and pagination for maintenance requests |
| 7 | Bulk Rent Processing and CSV Export | Done | Bulk payment recording, payment matching and rent roll CSV export |
| 8 | Dashboard and Metrics | Done | Dashboard statistics, status breakdown, contractor breakdown and last 7 days resolved chart |
| 9 | Activity Timeline | Done | Tracks request creation, status changes, contractor assignments and notes |
| 10 | Rent Alerts | Done | Alerts for outstanding rent after the grace period, with dismissal by unit and month |

## 7. How Much Time Did You Actually Spend?

Approximately **7 hours** across development, debugging, testing, deployment and documentation.

## 8. What Would You Do Next, With Another 12 Hours?

With another 12 hours, I would focus on improving the application's reliability, performance and user experience.

1. Add more automated backend API and frontend tests.
2. Improve form validation and error handling across the application.
3. Improve the user interface for smaller screens and mobile devices.
4. Optimize database queries and API response times.
5. Add more detailed reporting and rent payment summaries.

## 9. What Are You Least Happy With in This Codebase, and Why?

I am least satisfied with the limited automated test coverage and some areas of code organization.

During development, my main focus was implementing the required functionality and making the application work end to end.

With more time, I would refactor repeated frontend and backend logic, improve error handling, and add automated tests. This would make the application easier to maintain, more reliable and easier to extend in the future.