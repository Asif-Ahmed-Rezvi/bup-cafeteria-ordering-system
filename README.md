# BUP Cafeteria — Food Ordering & Pickup System

A production-ready, **multi-cafeteria** Progressive Web App for Bangladesh University of Professionals. Students, teachers and staff browse cafeterias, order food, pay manually via bKash/Nagad, and collect with a pickup token. Managers verify payments, kitchen staff process orders, and super admins run the platform.

Built with **Next.js (App Router) · React 19 · TypeScript · Tailwind CSS · Firebase (Auth + Firestore)**.

---

## Features

- **Multi-cafeteria architecture** — every menu item, category, order, manager and kitchen staffer belongs to a cafeteria.
- **One cart = one cafeteria** — adding items from another cafeteria prompts to clear the cart.
- **Manual payment flow** — submit bKash/Nagad sender number + transaction ID; manager approves/rejects.
- **Pickup tokens** — generated **only after** payment approval, formatted `CODE-NNNNNN` (e.g. `MC-529184`).
- **Role-based dashboards** — `customer`, `manager`, `kitchen`, `superAdmin`, each with route guards.
- **Live updates** — orders, carts and notifications use Firestore real-time listeners.
- **Firestore security rules** enforcing every permission server-side (`firestore.rules`).
- **Installable PWA** — manifest + service worker, mobile-first responsive UI.

## Roles & workflow

```
Customer:  order → submit payment → (manager approves) → track → collect
Manager:   verify payments · manage menu/categories · kitchen staff · reports
Kitchen:   approved orders → preparing → ready → collected (no payment data shown)
SuperAdmin: cafeterias · manager assignment · users · system reports · settings
```

Order status: `pending_payment → payment_submitted → payment_approved → preparing → ready → collected`
(plus `payment_rejected`, `cancelled`).

---

## Getting started

### 1. Create a Firebase project
- Enable **Authentication → Email/Password**.
- Create a **Cloud Firestore** database.

### 2. Configure environment
```bash
cp .env.local.example .env.local
```
Fill in the `NEXT_PUBLIC_FIREBASE_*` values from your Firebase web app config.

### 3. Install & run
```bash
npm install
npm run dev          # http://localhost:3000
```

### 4. Deploy Firestore rules & indexes
```bash
npm i -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules,firestore:indexes
```

### 5. Seed sample data (optional but recommended)
Download a service account key (Firebase console → Project settings → Service accounts) as `serviceAccountKey.json` in the project root, then:
```bash
npm run seed
```

This creates two cafeterias, menus, and these accounts:

| Role        | Email                    | Password     |
|-------------|--------------------------|--------------|
| Super admin | admin@bup.edu.bd         | Admin@123    |
| MC manager  | manager.mc@bup.edu.bd    | Manager@123  |
| MC kitchen  | kitchen.mc@bup.edu.bd    | Kitchen@123  |
| Customer    | student@bup.edu.bd       | Student@123  |

> Without seeding, register a customer in the UI, then promote it to `superAdmin`
> from the Firestore console (`users/<uid>.role = "superAdmin"`) to bootstrap admin access.

---

## Scripts

| Command            | Description                          |
|--------------------|--------------------------------------|
| `npm run dev`      | Start the dev server                 |
| `npm run build`    | Production build                     |
| `npm run start`    | Run the production build             |
| `npm run lint`     | ESLint                               |
| `npm run typecheck`| `tsc --noEmit`                       |
| `npm run seed`     | Seed Firestore + Auth with demo data |

---

## Project structure

```
src/
  app/
    (auth)/         login · register · forgot-password
    (customer)/     cafeterias · menu · cart · checkout · orders · notifications · profile
    manager/        dashboard · payments · orders · menu · categories · staff · reports
    kitchen/        board · incoming · preparing · ready · history
    admin/          dashboard · cafeterias · managers · users · reports · settings
  components/       ui primitives, shells, guards, status badges
  context/          AuthContext · CartContext
  hooks/            useAuth · useUserRole · useCart · useCafeterias · useMenuItems ·
                    useOrders · useManagerOrders · useKitchenOrders · useNotifications
  lib/              types · firebase config · utils
  services/         auth · user · cafeteria · category · menu · cart · order ·
                    payment · notification · settings · staff · firestore helpers
firestore.rules     Security rules (role + cafeteria scoped)
firestore.indexes.json
scripts/seed.ts     Admin SDK seeding script
```

## Security notes
- UI route guards (`RoleGuard`) are for UX; **all authorization is enforced by `firestore.rules`**.
- Kitchen staff never receive payment fields in their queries or UI.
- Pickup tokens are written only on payment approval.
- Payment **screenshots are intentionally out of scope** for v1 (no Firebase Storage needed).
