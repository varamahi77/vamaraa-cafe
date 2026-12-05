# VAMARA – Cafe Ordering & Kitchen Management System: Comprehensive Project Documentation

---

## 1. Executive Summary & Project Overview

**VAMARA** is a production-grade, full-stack cafe ordering, kitchen display system (KDS), server delivery portal, and administrative management platform. 

It connects four distinct user roles in real time:
1. **Customers**: Browse artisan menus, manage shopping carts, choose dine-in tables or takeaway, place orders, and track order progression live.
2. **Administrators**: Manage cafe analytics, revenue metrics, menu items, categories, cafe tables, and staff accounts with secure password-only login and admin logout.
3. **Kitchen Staff**: Receive incoming orders instantly, accept orders, start food preparation, and mark items as ready.
4. **Server Staff**: Receive ready order notifications, assign deliveries, mark orders as out for delivery, and complete deliveries (served & paid).

---

## 2. Technology Stack

### Backend Technologies
- **Node.js & Express (`server.ts`)**: Core REST API server powering authentication, database operations, and real-time state management.
- **Java 21 & Spring Boot 3.x**: Enterprise backend specification included for robust Spring Data JPA / Hibernate / Spring Security architecture.
- **Spring Security & JSON Web Tokens (JWT)**: Stateless token authentication ensuring role-based access control (RBAC).
- **BCrypt (`bcryptjs`)**: Secure cryptographic password hashing (never storing plaintext passwords).
- **Socket.io / WebSockets**: Real-time bidirectional event broadcasting for instant kitchen and server updates.

### Frontend Technologies
- **React 19 & TypeScript**: Component-based UI architecture with strict type safety.
- **Vite**: Modern lightning-fast build tool and development server.
- **Tailwind CSS**: Utility-first styling framework providing a rich dark-stone and amber gourmet cafe aesthetic.
- **React Router DOM**: Client-side routing with protected route guards for each user role.
- **Axios**: HTTP client configured with request interceptors to inject JWT bearer tokens.
- **Lucide React**: Modern iconography library.

### Database & Migrations
- **PostgreSQL 17**: Enterprise relational database for robust data persistence.
- **Flyway**: Version-controlled database schema migration scripts (`V1__...` to `V7__...`).

### DevOps & Deployment
- **Docker & Docker Compose**: Multi-container orchestration (`cafeflow_postgres`, `cafeflow_backend`, `cafeflow_frontend`).
- **Persistent Volumes**: Ensuring PostgreSQL database records survive container restarts.

---

## 3. Project Structure & Directory Layout

```text
/
├── .env.example              # Environment variables template
├── .gitignore                # Git ignored files
├── docker-compose.yml        # Multi-container Docker Compose setup
├── index.html                # HTML entry point with VAMARA title & meta tags
├── metadata.json             # Applet capability metadata
├── package.json              # Frontend & backend npm dependencies and scripts
├── README.md                 # Setup & execution instructions
├── PROJECT_DOCUMENTATION.md  # Comprehensive project documentation
├── server.ts                 # Express backend server, API routes, and JSON DB store
├── tsconfig.json             # TypeScript compiler options
├── vite.config.ts            # Vite bundler configuration
├── public/                   # Static assets
└── src/
    ├── App.tsx               # Main React router and role-based protection
    ├── index.css             # Tailwind CSS global styles
    ├── main.tsx              # React DOM render entry point
    ├── types/
    │   └── index.ts          # TypeScript interfaces (User, MenuItem, Category, CafeTable, Order, etc.)
    ├── services/
    │   └── api.ts            # Axios instance with JWT request interceptor
    ├── context/
    │   ├── AuthContext.tsx   # Authentication state management (user, token, login, logout)
    │   └── CartContext.tsx   # Shopping cart state management (items, add, remove, totals)
    ├── components/
    │   └── common/
    │       └── Navbar.tsx    # Navigation bar with cart item badge & role indicators
    └── pages/
        ├── auth/
        │   ├── CustomerAuth.tsx  # Customer login and registration
        │   ├── AdminLogin.tsx    # Password-only admin login
        │   └── StaffLogin.tsx    # Kitchen & Server staff login
        ├── customer/
        │   ├── Home.tsx          # Landing page with running image carousel & featured menu
        │   ├── Menu.tsx          # Full menu browsing, category filtering, search, sorting
        │   ├── CartCheckout.tsx  # Cart items, dine-in table selector or takeaway, payment
        │   ├── OrderTracking.tsx # Real-time order status tracking timeline
        │   └── OrderHistory.tsx  # Customer past order history
        ├── admin/
        │   ├── AdminLayout.tsx   # Shared admin sidebar with navigation & Logout button
        │   ├── AdminDashboard.tsx# Overview analytics, revenue, popular items, recent orders
        │   ├── MenuManagement.tsx# Add/edit/delete menu items & pricing (no category required)
        │   ├── CategoryManagement.tsx # Category management
        │   ├── StaffManagement.tsx    # Create kitchen & server accounts
        │   ├── TableManagement.tsx    # Cafe table numbers and capacities
        │   └── OrderManagement.tsx    # Global order monitoring
        ├── kitchen/
        │   └── KitchenDashboard.tsx   # Kitchen KDS queue (Accept -> Preparing -> Ready)
        └── server/
            └── ServerDashboard.tsx    # Server delivery board (Ready -> Out for Delivery -> Served)
```

---

## 4. Complete Project Flow & User Workflows

### A. Customer Journey
1. **Registration & Login**: Customer visits `/login`, registers with Full Name, Email, and Password (hashed with BCrypt), or logs in. A JWT token is issued and stored in `localStorage`.
2. **Menu Exploration**: Customer browses `/menu`, filters by category, searches for items, and views pricing in Rupees (`₹`).
3. **Cart & Checkout**: Customer adds items to cart. At checkout (`/cart`), they select **Dine-In** (and pick an available table from the dropdown) or **Takeaway**, enter optional special instructions, select payment method (`CASH`, `CARD`, `ONLINE`), and place the order.
4. **Live Order Tracking**: Upon order placement, the system generates an order number and redirects the customer to `/orders/:id/tracking`. The page polls/listens in real time through WebSocket/polling as the order progresses through:
   `PLACED` → `ACCEPTED` → `PREPARING` → `READY` → `OUT_FOR_DELIVERY` → `SERVED`.

### B. Admin Journey
1. **Secure Login**: Admin navigates to `/admin/login` and logs in using **only** the administrator password (`admin123`).
2. **Dashboard Overview**: Admin views real-time metrics calculated from PostgreSQL/backend data: Total Revenue (₹), Total Orders, Pending Orders, Paid Orders count, Popular Menu Items, and Recent Orders.
3. **Menu Management**: Admin goes to `/admin/menu` to add new menu items (Name, Description, Price in ₹, Image URL, Availability) without needing any category restrictions.
4. **Table & Staff Management**: Admin configures cafe tables (`/admin/tables`) and creates Kitchen or Server staff accounts (`/admin/staff`).
5. **Admin Logout**: Admin clicks the prominent **Logout Admin** button at the bottom of the persistent sidebar to terminate the session securely.

### C. Kitchen Staff Journey
1. **Login**: Kitchen staff log in via `/staff/login` using their assigned staff credentials.
2. **KDS Queue (`/kitchen`)**: Incoming customer orders appear instantly in real time.
3. **Workflow Actions**:
   - Click **Accept Order** (`PLACED` → `ACCEPTED`).
   - Click **Start Preparing** (`ACCEPTED` → `PREPARING`).
   - Click **Mark Ready** (`PREPARING` → `READY`). This triggers an instant notification to the Server dashboard.

### D. Server Staff Journey
1. **Login**: Server staff log in via `/staff/login`.
2. **Delivery Board (`/server`)**: Server views orders marked as `READY` by the kitchen.
3. **Workflow Actions**:
   - Click **Mark Out for Delivery** (`READY` → `OUT_FOR_DELIVERY`).
   - Click **Mark Served & Paid** (`OUT_FOR_DELIVERY` → `SERVED`), which automatically confirms payment, updates table status to `AVAILABLE`, and notifies the customer.

---

## 5. Security & Authentication Architecture

- **Stateless JWT**: All authenticated API requests require the `Authorization: Bearer <token>` header.
- **Role-Based Guards (`requireRole`)**: Backend endpoints verify user roles (`CUSTOMER`, `ADMIN`, `KITCHEN`, `SERVER`).
- **Protected Routes**: Frontend route wrappers redirect unauthorized users to login.
- **Admin Security**: Admin login requires password verification against BCrypt hashes without exposing usernames or public registration endpoints.

---

## 6. Database & Entity Relationship Model

Designed for PostgreSQL 17 with Flyway versioned migrations:
- `users`: Stores user profiles, hashed passwords, roles (`CUSTOMER`, `ADMIN`, `KITCHEN`, `SERVER`), and active status.
- `categories`: Menu item categorization.
- `menu_items`: Food and beverage catalog (name, description, price, image URL, availability).
- `cafe_tables`: Physical cafe tables (table number, capacity, status: `AVAILABLE`, `OCCUPIED`, `RESERVED`).
- `orders`: Order header (order number, customer ID, table ID, assigned server ID, order type, status, subtotal, tax, total, payment status, payment method).
- `order_items`: Snapshot of items purchased per order with historical pricing.
- `payments`: Transaction references and payment tracking.
- `order_status_history`: Audit log of order status transitions.
