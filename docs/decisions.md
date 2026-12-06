# Architecture and Design Decisions

This document explains the major technology and design choices made during the development of the Property Rental and Maintenance Management System.

## 1. React.js for Frontend

**Decision:** Use React.js to develop the frontend.

**Reason:**
- Supports reusable components.
- Makes it easier to manage different application pages.
- Supports interactive dashboards and forms.
- Allows smooth integration with backend APIs.

## 2. Node.js and Express.js for Backend

**Decision:** Use Node.js with Express.js.

**Reason:**
- Supports REST API development.
- Provides a lightweight backend structure.
- Makes frontend and backend integration straightforward.
- Supports middleware for authentication and authorization.

## 3. PostgreSQL for Database

**Decision:** Use PostgreSQL as the relational database.

**Reason:**
- Supports structured and relational data.
- Provides primary key and foreign key constraints.
- Supports complex queries and aggregations.
- Helps maintain data consistency.

## 4. Supabase for Database Hosting

**Decision:** Use Supabase to host the PostgreSQL database.

**Reason:**
- Provides managed PostgreSQL hosting.
- Simplifies database access during development.
- Reduces the need to maintain a separate database server.

## 5. JWT for Authentication

**Decision:** Use JSON Web Tokens for authentication.

**Reason:**
- Supports authenticated API requests.
- Allows the backend to identify logged-in users.
- Works well with protected REST APIs.

## 6. bcrypt for Password Security

**Decision:** Use bcrypt to hash passwords.

**Reason:**
- Passwords should not be stored as plain text.
- Hashing improves protection of user credentials.
- Password verification can be performed during login.

## 7. Role-Based Access Control

**Decision:** Separate users into Manager and Contractor roles.

**Reason:**
- Managers need access to property and rent management.
- Contractors need access to permitted maintenance functionality.
- Server-side authorization prevents unauthorized operations.

## 8. Many-to-Many Contractor Assignment

**Decision:** Use a separate `request_assignments` junction table.

**Reason:**
- One maintenance request may require multiple contractors.
- One contractor may work on multiple requests.
- A junction table represents this relationship clearly.

## 9. Maintenance Request Lifecycle

**Decision:** Use four request statuses:

Reported → Triaged → Scheduled → Resolved.

**Reason:**
- Represents the complete maintenance workflow.
- Helps managers track the progress of repair work.
- Ensures a contractor is assigned before a request is scheduled.
- Allows resolved requests to be reopened as Triaged.

## 10. Immutable Maintenance Events

**Decision:** Store maintenance activity in a separate `maintenance_events` table and prevent modification and deletion through a database trigger.

**Reason:**
- Preserves the history of important activities.
- Improves accountability.
- Helps managers understand how a request progressed.

## 11. Bulk Rent Payment Processing

**Decision:** Support processing multiple rent payments in one operation.

**Reason:**
- Reduces repetitive manual work.
- Makes monthly rent collection more efficient.
- Allows payment matching results to be reviewed together.

## 12. CSV Export

**Decision:** Provide downloadable monthly rent reports in CSV format.

**Reason:**
- Makes payment information easy to export.
- Supports further analysis in spreadsheet applications.
- Helps with monthly record keeping.

## 13. Server-Side Search and Filtering

**Decision:** Implement maintenance request search and filtering in the backend.

**Reason:**
- Avoids loading and filtering all records in the browser.
- Supports scalable data retrieval.
- Allows sorting and pagination to be handled by the server.

## 14. Dashboard Charts

**Decision:** Use Recharts for dashboard visualizations.

**Reason:**
- Helps display business metrics visually.
- Makes maintenance workload and rent collection easier to understand.
- Provides interactive charts within the React application.

## 15. Overall Design Approach

The application uses a modular architecture that separates frontend presentation, backend business logic and database storage.

This makes the system easier to understand, maintain, test and extend in the future.