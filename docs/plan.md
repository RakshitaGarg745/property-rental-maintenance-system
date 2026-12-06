# Project Plan

## 1. Project Title

Property Rental and Maintenance Management System

## 2. Project Objective

The objective is to develop a web-based application that simplifies rental property management, rent collection and maintenance operations.

The system provides separate access to managers and contractors and helps reduce manual work through centralized data management.

## 3. Project Requirements

The application is designed to support the following requirements:

1. User authentication with Manager and Contractor roles.
2. Server-side role-based authorization.
3. Rental unit creation, editing, archiving and restoration.
4. Monthly rent payment tracking.
5. Bulk rent payment processing.
6. Payment matching with matched, underpaid, overpaid and unmatched results.
7. Monthly rent report export in CSV format.
8. Overdue rent alerts with dismissal functionality.
9. Maintenance request creation and editing.
10. Maintenance request lifecycle management.
11. Multiple contractor assignments for maintenance requests.
12. Server-side search and filtering of maintenance requests.
13. Maintenance request history and notes.
14. Dashboard metrics and charts.

## 4. Implementation Plan

### Phase 1: Project Setup

- Set up the React frontend.
- Set up the Node.js and Express backend.
- Configure PostgreSQL using Supabase.
- Configure environment variables and database connectivity.

### Phase 2: Authentication and Authorization

- Implement manager and contractor login.
- Hash passwords using bcrypt.
- Generate JWT tokens.
- Protect backend routes using authentication and role-based authorization.

### Phase 3: Units Management

- Implement unit creation and editing.
- Display rental units.
- Implement archive and restore functionality.

### Phase 4: Rent Management

- Store monthly rent payments.
- Implement bulk payment processing.
- Match payments against monthly rent.
- Generate rent alerts after the grace period.
- Support alert dismissal.
- Generate downloadable CSV rent