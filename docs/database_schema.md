# Database Schema

## 1. Overview

The application uses PostgreSQL as its relational database, hosted on Supabase.

The database stores information about users, rental units, rent payments, maintenance requests, contractor assignments, maintenance events and rent alert dismissals.

The database contains seven main tables.

## 2. Database Tables

### 2.1 users

**Purpose:** Stores information about application users.

It supports two roles:
- Manager
- Contractor

User information is used for login, authentication and role-based access control.

### 2.2 units

**Purpose:** Stores rental property information.

It maintains details about:
- Unit number
- Property address
- Monthly rent
- Tenant name
- Archive status

Managers can add, update, archive and restore units.

### 2.3 rent_payments

**Purpose:** Stores rent payment records for rental units.

It is used to:
- Record monthly rent payments.
- Calculate total rent received.
- Compare payments with monthly rent.
- Identify matched, underpaid and overpaid payments.
- Generate monthly rent reports.

Each payment is associated with a rental unit and a rent month.

### 2.4 maintenance_requests

**Purpose:** Stores maintenance complaints and their current status.

A maintenance request is associated with a rental unit.

Important information includes:
- Unit associated with the issue
- Problem description
- Priority
- Current status
- Request creation and update information

The request follows this lifecycle:

Reported → Triaged → Scheduled → Resolved

A resolved request can be reopened and moved back to Triaged.

### 2.5 request_assignments

**Purpose:** Manages contractor assignments for maintenance requests.

This table supports a many-to-many relationship between maintenance requests and contractors.

This means:
- One maintenance request can have multiple contractors.
- One contractor can be assigned to multiple maintenance requests.

Managers can assign and remove contractors.

### 2.6 maintenance_events

**Purpose:** Maintains the history and timeline of maintenance requests.

It records important activities such as:
- Request creation
- Status changes
- Contractor assignments
- Contractor removals
- Notes added to requests

A database trigger prevents modification and deletion of existing maintenance events, helping preserve the activity history.

### 2.7 rent_alert_dismissals

**Purpose:** Stores dismissed rent alerts.

Dismissals are associated with a rental unit and a particular rent month.

This ensures that dismissing an alert for one month does not permanently dismiss future month's alerts.

## 3. Relationships Between Tables

The main relationships are:

1. A user can be associated with multiple maintenance activities.
2. A rental unit can have multiple rent payment records.
3. A rental unit can have multiple maintenance requests.
4. A maintenance request can have multiple contractor assignments.
5. A contractor can be assigned to multiple maintenance requests.
6. A maintenance request can have multiple maintenance events.
7. A rental unit can have rent alert dismissals for different months.

## 4. Many-to-Many Relationship

The relationship between maintenance requests and contractors is many-to-many.

The `request_assignments` table acts as a junction table.

It connects:
- `maintenance_requests`
- `users` (contractors)

This design allows multiple contractors to work on the same maintenance request.

## 5. Data Integrity

The database uses relational constraints and relationships to maintain consistent data.

Important integrity features include:
- Primary keys to identify records.
- Foreign keys to connect related records.
- Database-level protection for maintenance event history.
- Separate rent alert dismissal records for each unit and month.

## 6. Database Technology

- Database: PostgreSQL
- Hosting: Supabase
- Backend database library: `pg`
- Connection management: PostgreSQL connection pool
