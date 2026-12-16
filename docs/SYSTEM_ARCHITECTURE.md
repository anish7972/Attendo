# Attendo System Architecture

## Overview

Attendo uses a decoupled client-server architecture:

1. **Frontend (`frontend/`)**: Single-Page Application built with React and `react-router-dom`.
   - `services/` encapsulates Axios configuration and domain API calls.
   - `context/` + `hooks/` manage JWT session persistence and role validation.
   - `routes/` handles route mapping and `ProtectedRoute` role enforcement.
   - `layouts/` and `components/` provide reusable role portals and UI building blocks.

2. **Backend (`backend/src/`)**: Layered Express REST API:
   - **Routes**: Define endpoints, attach `protect`/`authorize` and `validate` middleware.
   - **Middleware**: Handle JWT verification, RBAC, input validation, 404 handling, and centralized error responses.
   - **Controllers**: Parse HTTP inputs and return standardized JSON envelopes via `apiResponse`.
   - **Services**: Implement business rules, transaction coordination, and ownership checks.
   - **Models**: Execute parameterized SQL queries against the shared `mysql2` connection pool.

3. **Database (`database/`)**: MySQL relational store with schema (`schema.sql`) separated from development sample data (`seed.sql`).
