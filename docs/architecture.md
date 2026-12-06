# System Architecture

## 1. Project Overview

The Property Rental and Maintenance Management System is a web-based application developed to simplify rental property operations, rent collection and maintenance management.

The application provides separate access for two user roles:

- **Manager:** Manages rental units, rent payments, maintenance requests, contractors and dashboard reports.
- **Contractor:** Accesses permitted maintenance-related functionality.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| Database Hosting | Supabase |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcrypt |
| API Communication | Axios |
| Charts | Recharts |

## 3. Architecture

The application follows a three-layer architecture.

### Frontend Layer

The React frontend provides the user interface for managers and contractors.

Main modules include:
- Dashboard
- Units Management
- Rent Management
- Maintenance Management

### Backend Layer

The Node.js and Express.js backend handles:
- REST API requests
- User authentication
- Role-based authorization
- Business logic
- Rent payment processing
- Maintenance request management
- Contractor assignments
- Request history and timeline

### Database Layer

PostgreSQL stores application data.

The main database tables are:

- users
- units
- rent_payments
- maintenance_requests
- request_assignments
- maintenance_events
- rent_alert_dismissals

## 4. Authentication and Authorization

The application uses JWT-based authentication.

Passwords are hashed using bcrypt.

After successful login, the backend generates a token that is used to access protected APIs.

Role-based authorization separates manager and contractor permissions. Authorization is enforced on the server side.

## 5. Main Application Modules

### Units Management
Supports adding, editing, viewing, archiving and restoring rental units.

### Rent Management
Supports monthly rent payment records, bulk payment processing, payment matching, overdue rent alerts and CSV rent reports.

### Maintenance Management
Supports creating, editing, searching, filtering and tracking maintenance requests.

### Contractor Assignment
Allows managers to assign multiple contractors to a maintenance request and remove assignments.

### Request History
Maintains a timeline of important maintenance activities, including status changes, assignments and notes.

### Dashboard
Displays rent collection metrics, overdue rent information, maintenance request statistics and contractor workload.

## 6. Security and Data Integrity

- Passwords are stored as hashes.
- Protected APIs require authentication.
- Manager-only operations use server-side role authorization.
- Maintenance events are protected against modification and deletion using a database trigger.

## 7. Data Flow

1. A user logs in through the React frontend.
2. The backend verifies the credentials.
3. A JWT token is returned after successful authentication.
4. The frontend sends authenticated API requests.
5. The backend checks authentication and permissions.
6. The backend reads or updates PostgreSQL data.
7. The response is returned to the frontend and displayed to the user.