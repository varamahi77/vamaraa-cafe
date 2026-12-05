# CafeFlow – Cafe Ordering & Kitchen Management System

CafeFlow is a production-grade, full-stack cafe ordering, kitchen display system (KDS), server delivery portal, and administrative management platform.

## Architecture

- **Backend**: Spring Boot 3.x, Java 21, Spring Security, JWT, Spring Data JPA, Flyway, WebSocket, PostgreSQL 17.
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React icons, Axios.
- **Database**: PostgreSQL 17 with Flyway version-controlled migrations.
- **DevOps**: Docker, Docker Compose, multi-stage Dockerfiles.

---

## Features & Workflows

1. **Customer Portal**:
   - Customer registration & secure login (BCrypt password hashing & JWT).
   - Dynamic artisan menu browsing with category filters, search, and sorting.
   - Shopping cart management (add, remove, quantity update).
   - Checkout with Dine-in (table selection) or Takeaway options.
   - Real-time order status tracking timeline.
   - Order history.

2. **Admin Portal**:
   - Secure admin login using admin password.
   - Comprehensive dashboard overview with database-driven sales analytics, revenue metrics, popular items, and recent orders.
   - Menu management (CRUD, pricing, categories, image URLs, availability).
   - Category management.
   - Table management (table numbers, seating capacity, availability).
   - Staff account management (create Kitchen and Server accounts, activate/deactivate).
   - Full order monitoring.

3. **Kitchen Display System (KDS)**:
   - Real-time incoming order queue.
   - Workflow: `PLACED` → `ACCEPTED` → `PREPARING` → `READY`.
   - Special customer instructions and notes.

4. **Server Delivery Portal**:
   - Real-time ready order feed.
   - Workflow: `READY` → `OUT_FOR_DELIVERY` → `SERVED`.
   - Table assignment and cash/counter payment confirmation.

---

## Getting Started with Docker Compose

1. Clone the repository.
2. Ensure Docker and Docker Compose are installed.
3. Run the following command:
   ```bash
   docker-compose up --build
   ```
4. Access the application:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:8080
   - **PostgreSQL**: port 5432

---

## Default Credentials

- **Admin Password**: `admin123` (Configured via `ADMIN_LOGIN_PASSWORD`)
- **Customer**: Register a new account directly from the Sign In page.
- **Staff**: Created by Admin in the Admin Portal Staff Management tab.
