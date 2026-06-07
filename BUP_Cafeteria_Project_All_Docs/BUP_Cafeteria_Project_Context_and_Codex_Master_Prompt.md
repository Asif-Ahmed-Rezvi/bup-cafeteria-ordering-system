# BUP Cafeteria Food Ordering & Pickup System — Complete Project Context, Database Design, and Codex Master Prompt

> Use this file as the single source of truth when continuing the project with Codex, ChatGPT, or any developer.
>
> Authoritative decision: build the newer **multi-cafeteria BUP platform** architecture. The older SRS is still useful for functional requirements, workflows, UI pages, security, and non-functional requirements, but the final architecture decisions override the older single-cafeteria assumptions.

---

## 1. Project Identity

Project name:

**BUP Cafeteria Food Ordering & Pickup System**

Project type:

**Progressive Web Application (PWA)**

Primary goal:

Reduce cafeteria queue time by allowing students, teachers, and university staff to browse cafeteria menus, place orders online, submit manual bKash/Nagad payment information, track order progress, and collect food using pickup tokens.

Primary users:

- Customers: students, teachers, university staff
- Cafeteria managers
- Kitchen staff
- Super admins

Target institution:

**Bangladesh University of Professionals (BUP)**

---

## 2. Documents Reviewed and How They Should Be Used

### 2.1 Updated University Cafeteria Food Ordering and Pickup System SRS

Use this for:

- Core functional requirements
- Non-functional requirements
- Original user/admin/kitchen workflows
- UI page ideas
- Order lifecycle concepts
- Notification concepts
- Security requirements
- Initial Firestore collection ideas
- Development roadmap

Important SRS ideas:

- Users register/login with email and password.
- Users browse menu, manage cart, place orders, submit payment details, and track status.
- Admin verifies payments and manages menu/orders.
- Kitchen staff processes paid orders.
- Notifications are sent when food is ready.
- The app should run on modern browsers and mobile devices.
- Stack includes Next.js, React, Tailwind CSS, Firebase Auth, Firestore, and FCM.

### 2.2 BUP Cafeterias — Final Architecture Decisions

This is the **most authoritative architecture document**.

Use this for:

- Multi-cafeteria architecture
- Final role model
- Cart rules
- V1 payment rules
- Pickup token system
- Final order lifecycle
- Firestore collection direction
- Future enhancements

Important decisions:

- The system supports multiple cafeterias/canteens under one BUP platform.
- Every order, menu item, manager, and kitchen staff member belongs to a cafeteria.
- One cart can contain items from only one cafeteria.
- Payment screenshots are excluded from Version 1.
- V1 payment requires only transaction ID and sender number.
- Pickup token is generated only after manager payment approval.
- Order lifecycle is:
  `Pending Payment → Payment Approved → Preparing → Ready → Collected`

### 2.3 Updated_Source.md

Use this as a simplified planning reference aligned with the SRS.

Useful ideas:

- PWA is the selected platform.
- Firebase is the backend platform.
- Manual payment verification is required because official bKash/Nagad API integration requires merchant approval/licensing.
- The system should support authentication, menu browsing, cart, order placement, payment verification, notifications, menu management, kitchen workflow, and reports.

### 2.4 source.md — BUP IT Club Website

This file is **not a cafeteria project specification**.

Do not use its MongoDB, Express, Mongoose, JWT, or club-specific database design for this project.

It may only be used as general inspiration for:

- Admin dashboard organization
- Protected admin routes
- CRUD management pattern
- Reusable navbar/footer/hero component ideas
- General responsive UI principles

---

## 3. Final Architecture Decision

Build a **multi-cafeteria PWA**.

The platform has one central system but many cafeterias.

Example cafeterias:

- Main Cafeteria
- Business Building Cafeteria
- Engineering Cafeteria
- Future cafeterias

Each cafeteria is treated as an independent business unit.

Structure:

```text
Super Admin
└── Cafeterias
    ├── Manager
    ├── Kitchen Staff
    ├── Categories
    ├── Menu Items
    └── Orders
```

Core rule:

```text
Every order, menu item, manager, and kitchen staff member must be associated with a cafeteriaId.
```

---

## 4. Technology Stack

### Frontend

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui or equivalent reusable UI components
- Lucide React icons or similar

### Backend / Cloud Services

- Firebase Authentication
- Firebase Firestore
- Firebase Cloud Messaging

### V1 Storage Decision

Firebase Storage is **not required in Version 1** because payment screenshots are excluded from V1.

Storage can be added later for:

- Payment screenshots
- Food item images uploaded from dashboard
- User profile images

For V1, menu item images can use external URLs, static assets, or placeholder images.

### Development Tools

- VS Code
- Node.js
- npm
- Git/GitHub
- Firebase Console

---

## 5. Final User Roles

Use exactly these role values in the database and code:

```ts
type UserRole = "customer" | "manager" | "kitchen" | "superAdmin";
```

Do not use the older generic `admin` role in new code unless mapping old data.

---

## 6. Role Permissions

### 6.1 Customer

Includes:

- Students
- Teachers
- University staff

Permissions:

- Register
- Login
- Logout
- Reset password
- Manage own profile
- Browse active cafeterias
- Browse menu items
- Search/filter menu items
- Add items to cart
- Update cart quantities
- Remove cart items
- Place order
- Submit payment information
- Track own orders
- View pickup token after approval
- View own order history
- Receive/view notifications

Restrictions:

- Cannot view other users' orders
- Cannot access manager dashboard
- Cannot access kitchen dashboard
- Cannot access super admin dashboard
- Cannot verify payments
- Cannot update menu items

### 6.2 Manager

Represents the manager of one specific cafeteria.

Permissions:

- Login/logout
- View dashboard for assigned cafeteria only
- Manage categories for assigned cafeteria
- Manage menu items for assigned cafeteria
- View orders for assigned cafeteria
- Verify payments for assigned cafeteria
- Approve/reject orders after checking payment
- View cafeteria-specific reports
- Manage kitchen staff for assigned cafeteria, if implemented in V1

Restrictions:

- Cannot access another cafeteria's data
- Cannot manage global platform settings
- Cannot create cafeterias
- Cannot assign managers to other cafeterias
- Cannot access system-wide reports

### 6.3 Kitchen Staff

Represents cooks and preparation staff assigned to one cafeteria.

Permissions:

- Login/logout
- View approved orders for assigned cafeteria
- View pickup token
- View ordered food items and quantities
- Mark order as preparing
- Mark order as ready
- Mark order as collected

Visible information:

- Pickup token
- Food items
- Quantity
- Order status
- Basic order time

Hidden information:

- Transaction ID
- Sender number
- Financial reports
- User management data
- Other cafeterias' orders

### 6.4 Super Admin

Represents central system administrator.

Permissions:

- Create cafeterias
- Manage cafeterias
- Activate/deactivate cafeterias
- Assign managers
- Manage all users
- View all cafeterias
- View all orders
- View system-wide reports
- Manage global settings

Restrictions:

- Should not perform kitchen workflow actions unless explicitly needed for support/debugging.

---

## 7. Core Business Rules

### 7.1 Authentication

- Users must register with a valid email address.
- Email addresses must be unique.
- Passwords should be at least 8 characters.
- Password reset should be available through Firebase Auth.
- After signup, a `users/{uid}` Firestore document must be created.
- Default role for public signup is `customer`.
- Manager, kitchen, and superAdmin roles should be assigned manually by superAdmin or directly in Firestore during development.

### 7.2 Cafeterias

- Every cafeteria has a unique ID and short code.
- Cafeteria code is used in pickup tokens.
- A cafeteria can be active or inactive.
- Inactive cafeterias should not appear to customers.
- Managers and kitchen staff must be assigned to one cafeteria through `cafeteriaId`.

### 7.3 Menu

- Menu items must belong to one cafeteria.
- Menu items should belong to a category.
- Only managers of that cafeteria and superAdmin can create/edit/delete menu items.
- Unavailable items can remain visible but cannot be added to cart.
- Price changes should apply to future cart additions/orders.
- Existing orders must keep the item name and unit price snapshot from the time of ordering.

### 7.4 Cart

Final rule:

```text
One Cart = One Cafeteria
```

Rules:

- A customer can add items from only one cafeteria at a time.
- If the cart has items from Cafeteria A and the customer tries to add from Cafeteria B, show a warning.
- The user must either keep the current cart or clear it and start a new cart.
- A single order cannot contain items from multiple cafeterias.
- Cart totals must be recalculated automatically.
- Empty cart cannot proceed to checkout.

### 7.5 Payment

V1 does not include payment gateway API integration.

V1 does not include payment screenshot upload.

Required payment information:

- Payment method: bKash or Nagad
- Sender number
- Transaction ID

Customer flow:

```text
Place order
→ Receive order number
→ See payment instructions
→ Pay manually using bKash/Nagad
→ Submit sender number and transaction ID
→ Wait for manager verification
```

Manager flow:

```text
Open payment queue
→ Compare transaction ID and sender number with payment phone SMS/account record
→ Approve or reject payment
```

### 7.6 Pickup Token

Pickup token is generated only after payment approval.

Format:

```text
<CAFETERIA_CODE>-<6_RANDOM_DIGITS>
```

Examples:

```text
MC-529184
BBC-882911
EC-117522
```

Rules:

- No pickup token before payment approval.
- Token must be stored in the order document.
- Token should be visible to customer, manager, and kitchen staff.
- Kitchen staff uses token to identify prepared food.

### 7.7 Order Lifecycle

Use these code values:

```ts
type PaymentStatus = "pending" | "approved" | "rejected";

type OrderStatus =
  | "pending_payment"
  | "payment_approved"
  | "preparing"
  | "ready"
  | "collected"
  | "payment_rejected";
```

Normal lifecycle:

```text
pending_payment
→ payment_approved
→ preparing
→ ready
→ collected
```

Rejected lifecycle:

```text
pending_payment
→ payment_rejected
```

Rules:

- Order starts as `pending_payment`.
- Payment status starts as `pending`.
- Manager approval changes payment status to `approved` and order status to `payment_approved`.
- Manager rejection changes payment status to `rejected` and order status to `payment_rejected`.
- Kitchen can only see orders where payment status is `approved`.
- Kitchen can update only:
  - `payment_approved` → `preparing`
  - `preparing` → `ready`
  - `ready` → `collected`
- Collected orders become read-only for kitchen workflow.

### 7.8 Notifications

- Users should receive in-app notifications for important order status changes.
- Push notifications through FCM can be added after core order flow works.
- At minimum, create an in-app notification when order becomes `ready`.
- Notification failure should not block order processing.

---

## 8. Firestore Database Design

Use flat top-level collections for easier querying and rules.

Final V1 collections:

```text
users
cafeterias
categories
menuItems
carts
orders
notifications
systemSettings
```

Optional later collections:

```text
reports
fcmTokens
auditLogs
coupons
reviews
```

---

## 9. Collection: users

Document path:

```text
users/{uid}
```

Document ID:

```text
Firebase Auth UID
```

TypeScript model:

```ts
export type UserRole = "customer" | "manager" | "kitchen" | "superAdmin";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  cafeteriaId: string | null;
  profileImageUrl: string | null;
  notificationToken: string | null;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

Example customer:

```json
{
  "uid": "auth_uid_123",
  "name": "Asif Ahmed",
  "email": "asif@example.com",
  "phone": "01700000000",
  "role": "customer",
  "cafeteriaId": null,
  "profileImageUrl": null,
  "notificationToken": null,
  "isActive": true,
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Example manager:

```json
{
  "uid": "manager_uid_123",
  "name": "Main Cafeteria Manager",
  "email": "manager.mc@bup.edu.bd",
  "phone": "01800000000",
  "role": "manager",
  "cafeteriaId": "main-cafeteria",
  "profileImageUrl": null,
  "notificationToken": null,
  "isActive": true,
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customers can read/update their own basic profile.
- Users cannot change their own role.
- Users cannot change their own cafeteriaId unless superAdmin.
- Managers/kitchen users must have a cafeteriaId.
- SuperAdmin can manage all users.

---

## 10. Collection: cafeterias

Document path:

```text
cafeterias/{cafeteriaId}
```

Recommended document ID:

```text
slug format, e.g. main-cafeteria, business-building-cafeteria
```

TypeScript model:

```ts
export interface Cafeteria {
  id: string;
  name: string;
  code: string;
  description: string | null;
  location: string | null;
  managerId: string | null;
  payment: {
    bkashNumber: string | null;
    nagadNumber: string | null;
    instructions: string | null;
  };
  active: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

Example:

```json
{
  "id": "main-cafeteria",
  "name": "Main Cafeteria",
  "code": "MC",
  "description": "Main cafeteria inside BUP campus",
  "location": "Main campus",
  "managerId": "manager_uid_123",
  "payment": {
    "bkashNumber": "017XXXXXXXX",
    "nagadNumber": "018XXXXXXXX",
    "instructions": "Send money to the selected number and submit sender number with transaction ID."
  },
  "active": true,
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customers can read active cafeterias.
- Managers can read their own cafeteria.
- SuperAdmin can create/update/deactivate cafeterias.
- Cafeteria code must be unique.

---

## 11. Collection: categories

Document path:

```text
categories/{categoryId}
```

TypeScript model:

```ts
export interface Category {
  id: string;
  cafeteriaId: string;
  name: string;
  description: string | null;
  sortOrder: number;
  active: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

Example:

```json
{
  "id": "cat_breakfast_mc",
  "cafeteriaId": "main-cafeteria",
  "name": "Breakfast",
  "description": "Morning items",
  "sortOrder": 1,
  "active": true,
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customers can read active categories for active cafeterias.
- Managers can manage categories for their own cafeteria.
- SuperAdmin can manage all categories.

Required common query:

```ts
where("cafeteriaId", "==", cafeteriaId),
where("active", "==", true),
orderBy("sortOrder", "asc")
```

---

## 12. Collection: menuItems

Document path:

```text
menuItems/{menuItemId}
```

TypeScript model:

```ts
export interface MenuItem {
  id: string;
  cafeteriaId: string;
  categoryId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
  available: boolean;
  preparationTimeMinutes: number | null;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

Example:

```json
{
  "id": "chicken-burger-mc",
  "cafeteriaId": "main-cafeteria",
  "categoryId": "snacks-mc",
  "name": "Chicken Burger",
  "description": "Chicken burger with sauce and salad",
  "imageUrl": null,
  "price": 80,
  "available": true,
  "preparationTimeMinutes": 10,
  "tags": ["burger", "snacks", "chicken"],
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customer can read available menu items from active cafeterias.
- Customer may see unavailable items if UI wants, but cannot add them to cart.
- Manager can manage menu items only for assigned cafeteria.
- SuperAdmin can manage all menu items.
- Price must be greater than or equal to 0.
- Order documents must copy item name and price to preserve historical accuracy.

Required common queries:

```ts
where("cafeteriaId", "==", cafeteriaId),
where("available", "==", true),
orderBy("name", "asc")
```

```ts
where("cafeteriaId", "==", cafeteriaId),
where("categoryId", "==", categoryId),
where("available", "==", true),
orderBy("name", "asc")
```

---

## 13. Collection: carts

Document path:

```text
carts/{userId}
```

Document ID:

```text
Firebase Auth UID of customer
```

TypeScript model:

```ts
export interface CartItem {
  menuItemId: string;
  cafeteriaId: string;
  categoryId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string | null;
  totalPrice: number;
}

export interface Cart {
  userId: string;
  cafeteriaId: string | null;
  items: CartItem[];
  subtotal: number;
  totalAmount: number;
  updatedAt: Timestamp;
}
```

Example:

```json
{
  "userId": "auth_uid_123",
  "cafeteriaId": "main-cafeteria",
  "items": [
    {
      "menuItemId": "chicken-burger-mc",
      "cafeteriaId": "main-cafeteria",
      "categoryId": "snacks-mc",
      "name": "Chicken Burger",
      "unitPrice": 80,
      "quantity": 2,
      "imageUrl": null,
      "totalPrice": 160
    }
  ],
  "subtotal": 160,
  "totalAmount": 160,
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customers can read/write only their own cart.
- Cart must contain only one cafeteriaId.
- Each item must have the same cafeteriaId as the cart.
- Quantity must be positive integer.
- Empty cart can be deleted or stored with empty items and null cafeteriaId.

Implementation recommendation:

- For simplicity, cart may be stored in local state/localStorage first.
- Firestore cart sync can be added for persistence across devices.
- Even if local cart is used, the same data shape should be used.

---

## 14. Collection: orders

Document path:

```text
orders/{orderId}
```

Recommended document ID:

```text
auto-generated Firestore ID
```

Visible order number:

```text
ORD-100001, ORD-100002, etc.
```

TypeScript model:

```ts
export type PaymentMethod = "bkash" | "nagad";
export type PaymentStatus = "pending" | "approved" | "rejected";
export type OrderStatus =
  | "pending_payment"
  | "payment_approved"
  | "preparing"
  | "ready"
  | "collected"
  | "payment_rejected";

export interface OrderItem {
  menuItemId: string;
  cafeteriaId: string;
  categoryId: string;
  itemName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  cafeteriaId: string;
  cafeteriaName: string;
  cafeteriaCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  items: OrderItem[];
  subtotal: number;
  serviceCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  senderNumber: string;
  transactionId: string;
  paymentStatus: PaymentStatus;
  paymentSubmittedAt: Timestamp;
  paymentVerifiedAt: Timestamp | null;
  paymentRejectedAt: Timestamp | null;
  paymentRejectionReason: string | null;
  pickupToken: string | null;
  orderStatus: OrderStatus;
  approvedBy: string | null;
  rejectedBy: string | null;
  preparedBy: string | null;
  readyBy: string | null;
  collectedBy: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

Example pending order:

```json
{
  "id": "firestore_order_doc_id",
  "orderNumber": "ORD-100001",
  "cafeteriaId": "main-cafeteria",
  "cafeteriaName": "Main Cafeteria",
  "cafeteriaCode": "MC",
  "userId": "auth_uid_123",
  "customerName": "Asif Ahmed",
  "customerEmail": "asif@example.com",
  "customerPhone": "01700000000",
  "items": [
    {
      "menuItemId": "chicken-burger-mc",
      "cafeteriaId": "main-cafeteria",
      "categoryId": "snacks-mc",
      "itemName": "Chicken Burger",
      "unitPrice": 80,
      "quantity": 2,
      "totalPrice": 160
    }
  ],
  "subtotal": 160,
  "serviceCharge": 0,
  "totalAmount": 160,
  "paymentMethod": "bkash",
  "senderNumber": "01712345678",
  "transactionId": "TX987654",
  "paymentStatus": "pending",
  "paymentSubmittedAt": "serverTimestamp",
  "paymentVerifiedAt": null,
  "paymentRejectedAt": null,
  "paymentRejectionReason": null,
  "pickupToken": null,
  "orderStatus": "pending_payment",
  "approvedBy": null,
  "rejectedBy": null,
  "preparedBy": null,
  "readyBy": null,
  "collectedBy": null,
  "createdAt": "serverTimestamp",
  "updatedAt": "serverTimestamp"
}
```

Rules:

- Customer can create an order only for self.
- Customer can read only own orders.
- Customer cannot update paymentStatus/orderStatus after creation.
- Manager can read/update orders only from assigned cafeteria.
- Manager can approve/reject payment only when orderStatus is `pending_payment`.
- Kitchen can read approved orders only from assigned cafeteria.
- Kitchen can update only allowed order status transitions.
- SuperAdmin can read all orders.

Recommended status transition validation in service layer:

```ts
const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["payment_approved", "payment_rejected"],
  payment_approved: ["preparing"],
  preparing: ["ready"],
  ready: ["collected"],
  collected: [],
  payment_rejected: [],
};
```

Recommended common queries:

Customer order history:

```ts
where("userId", "==", uid),
orderBy("createdAt", "desc")
```

Manager payment queue:

```ts
where("cafeteriaId", "==", managerCafeteriaId),
where("paymentStatus", "==", "pending"),
where("orderStatus", "==", "pending_payment"),
orderBy("createdAt", "asc")
```

Kitchen active orders:

```ts
where("cafeteriaId", "==", kitchenCafeteriaId),
where("paymentStatus", "==", "approved"),
where("orderStatus", "in", ["payment_approved", "preparing", "ready"]),
orderBy("createdAt", "asc")
```

---

## 15. Collection: notifications

Document path:

```text
notifications/{notificationId}
```

TypeScript model:

```ts
export type NotificationType = "payment" | "order" | "system";

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  relatedOrderId: string | null;
  isRead: boolean;
  createdAt: Timestamp;
}
```

Example:

```json
{
  "id": "notification_doc_id",
  "userId": "auth_uid_123",
  "title": "Order Ready",
  "message": "Your order MC-529184 is ready for pickup.",
  "type": "order",
  "relatedOrderId": "firestore_order_doc_id",
  "isRead": false,
  "createdAt": "serverTimestamp"
}
```

Rules:

- Users can read their own notifications.
- Users can mark their own notifications as read.
- Managers/kitchen should not read customer notifications unless needed.
- System/service layer creates notifications after important events.

Recommended common query:

```ts
where("userId", "==", uid),
orderBy("createdAt", "desc")
```

---

## 16. Collection: systemSettings

Recommended document path:

```text
systemSettings/global
```

TypeScript model:

```ts
export interface SystemSettings {
  appName: string;
  universityName: string;
  maintenanceMode: boolean;
  notificationsEnabled: boolean;
  defaultServiceCharge: number;
  supportEmail: string | null;
  supportPhone: string | null;
  updatedAt: Timestamp;
  updatedBy: string | null;
}
```

Example:

```json
{
  "appName": "BUP Cafeteria",
  "universityName": "Bangladesh University of Professionals",
  "maintenanceMode": false,
  "notificationsEnabled": true,
  "defaultServiceCharge": 0,
  "supportEmail": null,
  "supportPhone": null,
  "updatedAt": "serverTimestamp",
  "updatedBy": "super_admin_uid"
}
```

Rules:

- Public can read safe settings if needed.
- Only superAdmin can update settings.

---

## 17. Firestore Index Requirements

Create indexes as Firebase asks during development. Expected composite indexes:

### menuItems

```text
cafeteriaId ASC, available ASC, name ASC
cafeteriaId ASC, categoryId ASC, available ASC, name ASC
```

### categories

```text
cafeteriaId ASC, active ASC, sortOrder ASC
```

### orders

```text
userId ASC, createdAt DESC
cafeteriaId ASC, paymentStatus ASC, orderStatus ASC, createdAt ASC
cafeteriaId ASC, orderStatus ASC, createdAt ASC
cafeteriaId ASC, paymentStatus ASC, createdAt DESC
```

### notifications

```text
userId ASC, createdAt DESC
userId ASC, isRead ASC, createdAt DESC
```

---

## 18. Firestore Security Rules — Conceptual V1

These rules are a starting point. Test carefully before production.

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }

    function userDoc() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid));
    }

    function role() {
      return signedIn() ? userDoc().data.role : null;
    }

    function isActiveUser() {
      return signedIn() && userDoc().data.isActive == true;
    }

    function isCustomer() {
      return isActiveUser() && role() == 'customer';
    }

    function isManager() {
      return isActiveUser() && role() == 'manager';
    }

    function isKitchen() {
      return isActiveUser() && role() == 'kitchen';
    }

    function isSuperAdmin() {
      return isActiveUser() && role() == 'superAdmin';
    }

    function myCafeteriaId() {
      return userDoc().data.cafeteriaId;
    }

    match /users/{uid} {
      allow create: if signedIn() && request.auth.uid == uid;
      allow read: if isSuperAdmin() || (signedIn() && request.auth.uid == uid);
      allow update: if isSuperAdmin() || (
        signedIn()
        && request.auth.uid == uid
        && request.resource.data.role == resource.data.role
        && request.resource.data.cafeteriaId == resource.data.cafeteriaId
      );
      allow delete: if isSuperAdmin();
    }

    match /cafeterias/{cafeteriaId} {
      allow read: if true;
      allow create, update, delete: if isSuperAdmin();
    }

    match /categories/{categoryId} {
      allow read: if true;
      allow create, update, delete: if isSuperAdmin() || (
        isManager() && request.resource.data.cafeteriaId == myCafeteriaId()
      );
    }

    match /menuItems/{menuItemId} {
      allow read: if true;
      allow create: if isSuperAdmin() || (
        isManager() && request.resource.data.cafeteriaId == myCafeteriaId()
      );
      allow update, delete: if isSuperAdmin() || (
        isManager() && resource.data.cafeteriaId == myCafeteriaId()
      );
    }

    match /carts/{userId} {
      allow read, create, update, delete: if signedIn() && request.auth.uid == userId;
    }

    match /orders/{orderId} {
      allow create: if isCustomer()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.paymentStatus == 'pending'
        && request.resource.data.orderStatus == 'pending_payment'
        && request.resource.data.pickupToken == null;

      allow read: if isSuperAdmin()
        || (signedIn() && resource.data.userId == request.auth.uid)
        || (isManager() && resource.data.cafeteriaId == myCafeteriaId())
        || (isKitchen() && resource.data.cafeteriaId == myCafeteriaId() && resource.data.paymentStatus == 'approved');

      allow update: if isSuperAdmin()
        || (isManager() && resource.data.cafeteriaId == myCafeteriaId())
        || (isKitchen()
            && resource.data.cafeteriaId == myCafeteriaId()
            && resource.data.paymentStatus == 'approved'
            && request.resource.data.paymentStatus == resource.data.paymentStatus);

      allow delete: if isSuperAdmin();
    }

    match /notifications/{notificationId} {
      allow create: if isSuperAdmin() || isManager() || isKitchen();
      allow read, update: if signedIn() && resource.data.userId == request.auth.uid;
      allow delete: if isSuperAdmin();
    }

    match /systemSettings/{settingId} {
      allow read: if true;
      allow write: if isSuperAdmin();
    }
  }
}
```

Important:

- Firestore rules cannot validate every complex transition easily.
- Enforce business logic in service functions and UI guards too.
- For stronger security, use Cloud Functions for payment approval and pickup token generation in later phases.

---

## 19. Recommended Next.js Folder Structure

```text
src/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── cafeterias/
│   │   ├── page.tsx
│   │   └── [cafeteriaId]/
│   │       ├── page.tsx
│   │       └── menu/page.tsx
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── orders/
│   │   ├── page.tsx
│   │   └── [orderId]/page.tsx
│   ├── notifications/page.tsx
│   ├── profile/page.tsx
│   ├── manager/
│   │   ├── page.tsx
│   │   ├── payments/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── menu/page.tsx
│   │   ├── categories/page.tsx
│   │   └── reports/page.tsx
│   ├── kitchen/
│   │   ├── page.tsx
│   │   ├── preparing/page.tsx
│   │   ├── ready/page.tsx
│   │   └── history/page.tsx
│   └── super-admin/
│       ├── page.tsx
│       ├── cafeterias/page.tsx
│       ├── users/page.tsx
│       ├── reports/page.tsx
│       └── settings/page.tsx
├── components/
│   ├── common/
│   ├── forms/
│   ├── layout/
│   └── ui/
├── constants/
├── contexts/
├── features/
│   ├── auth/
│   ├── cafeterias/
│   ├── menu/
│   ├── cart/
│   ├── orders/
│   ├── payments/
│   ├── notifications/
│   ├── manager/
│   ├── kitchen/
│   └── super-admin/
├── hooks/
├── lib/
│   └── firebase/
│       ├── client.ts
│       ├── auth.ts
│       ├── firestore.ts
│       └── messaging.ts
├── services/
│   ├── auth-service.ts
│   ├── user-service.ts
│   ├── cafeteria-service.ts
│   ├── category-service.ts
│   ├── menu-service.ts
│   ├── cart-service.ts
│   ├── order-service.ts
│   ├── payment-service.ts
│   └── notification-service.ts
├── types/
│   ├── user.ts
│   ├── cafeteria.ts
│   ├── menu.ts
│   ├── cart.ts
│   ├── order.ts
│   ├── notification.ts
│   └── settings.ts
└── utils/
    ├── currency.ts
    ├── dates.ts
    ├── order-number.ts
    ├── pickup-token.ts
    └── validation.ts
```

---

## 20. Required Pages

### Public / Customer Pages

- Landing page
- Login page
- Registration page
- Forgot password page
- Cafeteria listing page
- Cafeteria menu page
- Food/menu item detail UI, optional
- Cart page
- Checkout page
- Payment submission section/page
- Order tracking page
- Order history page
- Notifications page
- User profile page

### Manager Pages

- Manager dashboard
- Payment verification queue
- Order management
- Menu management
- Category management
- Cafeteria reports
- Kitchen staff management, optional for V1

### Kitchen Pages

- Kitchen dashboard
- Incoming approved orders
- Preparing orders
- Ready orders
- Order history/collected orders

### Super Admin Pages

- Super admin dashboard
- Cafeteria management
- User management
- Manager assignment
- Reports
- System settings

---

## 21. Service Layer Responsibilities

### auth-service.ts

- Register user
- Login
- Logout
- Reset password
- Watch auth state
- Create default user document

### user-service.ts

- Get user profile
- Update own profile
- Update roles, only superAdmin path
- Assign cafeteria to manager/kitchen

### cafeteria-service.ts

- List active cafeterias
- Get cafeteria by ID
- Create cafeteria
- Update cafeteria
- Deactivate cafeteria

### category-service.ts

- List categories by cafeteria
- Create category
- Update category
- Delete/deactivate category

### menu-service.ts

- List menu items by cafeteria
- List menu items by category
- Search menu items
- Create/update/delete menu items
- Toggle availability

### cart-service.ts

- Add item to cart
- Enforce one-cafeteria cart rule
- Update quantity
- Remove item
- Clear cart
- Calculate totals

### order-service.ts

- Create order from cart
- Generate order number
- Store item snapshots
- Get customer orders
- Get manager cafeteria orders
- Get kitchen approved orders
- Update kitchen status

### payment-service.ts

- Submit payment information during order creation or checkout
- List pending payments for manager
- Approve payment
- Reject payment
- Generate pickup token on approval

### notification-service.ts

- Create in-app notification
- Mark notification as read
- List user notifications
- FCM setup later

---

## 22. Important Utility Functions

### generatePickupToken

```ts
export function generatePickupToken(cafeteriaCode: string): string {
  const randomNumber = Math.floor(100000 + Math.random() * 900000);
  return `${cafeteriaCode.toUpperCase()}-${randomNumber}`;
}
```

In production, check for collision before saving.

### formatCurrency

```ts
export function formatCurrency(amount: number): string {
  return `৳${amount.toFixed(0)}`;
}
```

### validateBangladeshPhone

```ts
export function isValidBangladeshPhone(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone);
}
```

### validateTransactionId

Use a flexible MVP validation:

```ts
export function isValidTransactionId(trxId: string): boolean {
  return trxId.trim().length >= 6 && trxId.trim().length <= 30;
}
```

---

## 23. UI/UX Guidelines

- Mobile-first design.
- Simple cafeteria selection before menu browsing.
- Clear cart warning when switching cafeterias.
- Clear order status timeline.
- Large pickup token display after approval.
- Manager payment queue should be fast and simple.
- Kitchen UI should show only operational data, not financial details.
- Use loading, empty, and error states everywhere.
- Use confirmation dialogs for destructive actions.
- Use toast messages for success/failure feedback.
- Keep dashboards clean and role-focused.

---

## 24. Error Handling Requirements

Handle these cases:

- Invalid login
- Weak password
- Duplicate email
- Missing user document
- Inactive user account
- Unauthorized role access
- Empty cart checkout
- Mixed cafeteria cart attempt
- Unavailable menu item in cart
- Invalid sender number
- Invalid transaction ID
- Duplicate transaction ID, if validation is added
- Payment rejection
- Network failure
- Firebase permission denied
- Firebase unavailable

User-friendly examples:

```text
You can only order from one cafeteria at a time. Clear your cart to add this item.
```

```text
Your payment information has been submitted. Please wait for manager verification.
```

```text
This page is not available for your account role.
```

---

## 25. Development Roadmap

### Phase 1 — Foundation

- Firebase client setup
- Environment variables
- Type definitions
- Auth service
- User profile creation
- Auth context/provider
- Role guard
- Basic layout/navigation

### Phase 2 — Cafeterias and Menus

- Cafeteria collection/services
- Category collection/services
- Menu item collection/services
- Customer cafeteria/menu browsing
- Manager category/menu CRUD

### Phase 3 — Cart and Checkout

- Cart context/service
- One-cafeteria rule
- Cart page
- Checkout page
- Payment details form

### Phase 4 — Orders and Payment Queue

- Order creation
- Customer order history/tracking
- Manager payment queue
- Payment approval/rejection
- Pickup token generation

### Phase 5 — Kitchen Workflow

- Kitchen dashboard
- Approved orders list
- Mark preparing
- Mark ready
- Mark collected

### Phase 6 — Notifications

- In-app notifications
- Notification page
- Ready order notification
- Optional FCM integration

### Phase 7 — Super Admin

- Cafeteria management
- User management
- Manager assignment
- Global settings

### Phase 8 — Testing and Deployment

- Test all role flows
- Test Firestore rules
- Test mobile responsiveness
- Add indexes
- Deploy to Vercel or Firebase Hosting

---

## 26. MVP Acceptance Criteria

The MVP is complete when:

- Customer can register, login, and logout.
- Customer can browse cafeterias.
- Customer can browse menu items of one cafeteria.
- Customer can add items to cart.
- Cart prevents mixed-cafeteria orders.
- Customer can checkout with bKash/Nagad, sender number, and transaction ID.
- Order is created with `pending_payment` status.
- Manager can view only assigned cafeteria payment queue.
- Manager can approve payment.
- Approval generates pickup token.
- Customer can see pickup token after approval.
- Kitchen staff can view only approved orders for assigned cafeteria.
- Kitchen staff can mark preparing, ready, and collected.
- Customer can track order status.
- Firestore rules prevent obvious unauthorized access.

---

## 27. Do Not Build in V1

Do not build these in Version 1 unless explicitly requested later:

- Online bKash/Nagad payment gateway API
- Payment screenshot upload
- Firebase Storage dependency
- QR code pickup
- Coupons
- Loyalty points
- Reviews/ratings
- Multi-vendor marketplace inside one cafeteria
- Mobile native app
- Advanced analytics
- AI recommendations

---

## 28. Codex Master Prompt

Copy and paste this prompt into Codex when asking it to build or continue the project.

```text
You are the lead senior full-stack engineer building the BUP Cafeteria Food Ordering & Pickup System.

You must build according to this exact project context. Do not invent a different architecture.

PROJECT TYPE

Progressive Web Application for university cafeteria food ordering and pickup.

STACK

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Firebase Authentication
- Firebase Firestore
- Firebase Cloud Messaging later
- No Firebase Storage in Version 1 unless explicitly requested

AUTHORITATIVE ARCHITECTURE

This is a MULTI-CAFETERIA BUP platform.

The system supports multiple cafeterias/canteens under one platform, such as:

- Main Cafeteria
- Business Building Cafeteria
- Engineering Cafeteria
- Future cafeterias

Every order, menu item, category, manager, and kitchen staff member must be associated with a cafeteriaId.

ROLES

Use exactly these role values:

- customer
- manager
- kitchen
- superAdmin

Do not use the older generic admin role in new code.

ROLE RULES

Customer:
- Can register/login
- Can browse cafeterias
- Can browse menus
- Can manage own cart
- Can place orders
- Can submit payment info
- Can track own orders
- Can view own pickup token
- Can view own notifications
- Cannot access management features

Manager:
- Belongs to one cafeteria via cafeteriaId
- Can manage categories/menu items for assigned cafeteria only
- Can view assigned cafeteria orders only
- Can verify payments for assigned cafeteria only
- Can approve/reject payments
- Cannot access another cafeteria's data

Kitchen:
- Belongs to one cafeteria via cafeteriaId
- Can view approved orders for assigned cafeteria only
- Can mark orders as preparing, ready, collected
- Must not see transaction ID, sender number, or financial reports

SuperAdmin:
- Can manage cafeterias
- Can manage users
- Can assign managers/kitchen staff
- Can view all system data
- Can manage global settings

CART RULE

One Cart = One Cafeteria.

A customer can only add items from one cafeteria at a time.
If the customer tries to add an item from another cafeteria, show a warning and require clearing the existing cart before switching.
A single order cannot contain items from multiple cafeterias.

PAYMENT RULES FOR VERSION 1

Do not implement payment gateway integration.
Do not implement payment screenshot upload.
Do not use Firebase Storage for payment screenshots.

Payment methods:
- bkash
- nagad

Required payment fields:
- senderNumber
- transactionId

Customer flow:
Place order → Pay manually via bKash/Nagad → Submit sender number and transaction ID → Wait for manager verification.

Manager flow:
Open payment queue → Check received payment manually → Approve or reject payment.

PICKUP TOKEN RULE

Pickup token is generated only after manager approves payment.

Format:
<CAFETERIA_CODE>-<6_RANDOM_DIGITS>

Examples:
MC-529184
BBC-882911
EC-117522

ORDER STATUS VALUES

Use exactly these paymentStatus values:
- pending
- approved
- rejected

Use exactly these orderStatus values:
- pending_payment
- payment_approved
- preparing
- ready
- collected
- payment_rejected

Normal lifecycle:
pending_payment → payment_approved → preparing → ready → collected

Rejected lifecycle:
pending_payment → payment_rejected

DATABASE COLLECTIONS

Use these Firestore collections:

- users
- cafeterias
- categories
- menuItems
- carts
- orders
- notifications
- systemSettings

DATA MODEL REQUIREMENTS

users/{uid}:
- uid
- name
- email
- phone
- role: customer | manager | kitchen | superAdmin
- cafeteriaId: string | null
- profileImageUrl: string | null
- notificationToken: string | null
- isActive: boolean
- createdAt
- updatedAt

cafeterias/{cafeteriaId}:
- id
- name
- code
- description
- location
- managerId
- payment: { bkashNumber, nagadNumber, instructions }
- active
- createdAt
- updatedAt

categories/{categoryId}:
- id
- cafeteriaId
- name
- description
- sortOrder
- active
- createdAt
- updatedAt

menuItems/{menuItemId}:
- id
- cafeteriaId
- categoryId
- name
- description
- imageUrl
- price
- available
- preparationTimeMinutes
- tags
- createdAt
- updatedAt

carts/{userId}:
- userId
- cafeteriaId
- items[]
- subtotal
- totalAmount
- updatedAt

orders/{orderId}:
- id
- orderNumber
- cafeteriaId
- cafeteriaName
- cafeteriaCode
- userId
- customerName
- customerEmail
- customerPhone
- items[]
- subtotal
- serviceCharge
- totalAmount
- paymentMethod: bkash | nagad
- senderNumber
- transactionId
- paymentStatus
- paymentSubmittedAt
- paymentVerifiedAt
- paymentRejectedAt
- paymentRejectionReason
- pickupToken
- orderStatus
- approvedBy
- rejectedBy
- preparedBy
- readyBy
- collectedBy
- createdAt
- updatedAt

notifications/{notificationId}:
- id
- userId
- title
- message
- type: payment | order | system
- relatedOrderId
- isRead
- createdAt

systemSettings/global:
- appName
- universityName
- maintenanceMode
- notificationsEnabled
- defaultServiceCharge
- supportEmail
- supportPhone
- updatedAt
- updatedBy

CODING RULES

1. Use TypeScript everywhere.
2. Return complete files, not partial snippets.
3. Never use placeholders like TODO or "your code here".
4. Keep code compatible with the Firestore schema above.
5. Use reusable services for Firebase operations.
6. Use reusable hooks for UI data loading.
7. Use clean role guards.
8. Do not trust client-only authorization; write code with Firestore security rules in mind.
9. Keep UI mobile-first and responsive.
10. Use loading, empty, and error states.
11. Handle Firebase errors cleanly.
12. Use serverTimestamp for createdAt/updatedAt.
13. Preserve order item snapshots: itemName, unitPrice, quantity, totalPrice.
14. Do not let menu price changes affect old orders.
15. Do not expose financial data to kitchen users.
16. Do not allow mixed-cafeteria cart/order.
17. Generate pickup token only on payment approval.
18. Create in-app notification when order becomes ready.
19. Keep files organized under src/services, src/types, src/hooks, src/components, and src/app.
20. Explain each new file briefly before giving the complete file.

CURRENT DEVELOPMENT STYLE REQUEST

When I ask for a file to be changed, give the whole updated file.
Make changes compatible with our Firebase database.
Do not provide tiny snippets unless I explicitly ask.

BUILD ORDER

Phase 1:
- Firebase setup
- Types
- Auth service
- User service
- Auth provider/context
- Role guards

Phase 2:
- Cafeteria service
- Category service
- Menu service
- Cafeteria browsing UI
- Menu browsing UI
- Manager menu/category CRUD

Phase 3:
- Cart service/context
- One-cafeteria cart enforcement
- Cart page
- Checkout page

Phase 4:
- Order service
- Payment service
- Order creation
- Manager payment queue
- Payment approval/rejection
- Pickup token generation

Phase 5:
- Kitchen dashboard
- Preparing/ready/collected transitions

Phase 6:
- Notifications
- User notification page
- Ready order notification

Phase 7:
- Super admin dashboard
- Cafeteria management
- User role/cafeteria assignment
- Settings

Phase 8:
- Firestore rules
- Indexes
- Testing
- Deployment

Before writing code, check existing file structure and keep compatibility with existing files.
```

---

## 29. Database Design Prompt for Codex

Use this prompt specifically when asking Codex to implement Firestore models, services, or rules.

```text
Design and implement the Firestore database layer for the BUP Cafeteria Food Ordering & Pickup System.

Use Firebase Auth UID as users/{uid} document ID.
Use flat top-level Firestore collections:

- users
- cafeterias
- categories
- menuItems
- carts
- orders
- notifications
- systemSettings

This is a multi-cafeteria system. Every category, menu item, order, manager, and kitchen staff member must be scoped by cafeteriaId.

Use these roles exactly:
customer, manager, kitchen, superAdmin

Use these payment statuses exactly:
pending, approved, rejected

Use these order statuses exactly:
pending_payment, payment_approved, preparing, ready, collected, payment_rejected

Implement TypeScript interfaces for every collection.
Implement Firestore converters where useful.
Implement service functions for CRUD and common queries.
Use serverTimestamp for timestamps.
Use order item snapshots in orders.
Do not store payment screenshots in Version 1.
Do not add Firebase Storage dependency for payment screenshots.

Enforce:
- Customer can read/write own cart only.
- Customer can create and read own orders only.
- Manager can access only assigned cafeteria data.
- Kitchen can access only approved orders from assigned cafeteria and cannot see financial details in UI.
- SuperAdmin can manage all data.

Create helper utilities:
- generatePickupToken(cafeteriaCode)
- formatCurrency(amount)
- isValidBangladeshPhone(phone)
- isValidTransactionId(trxId)
- validateOrderStatusTransition(current, next)

When providing code, return complete files only.
```

---

## 30. Notes for Continuing Current Implementation

The project has already been discussed as a Firebase-backed Next.js application. Continue carefully and keep compatibility with the final schema above.

Important implementation habit:

- When changing an existing file, provide the whole updated file.
- Keep the existing UI working while migrating demo/static flows to Firebase.
- Do not delete `app/page.tsx` unless the App Router has a replacement landing page.
- Keep demo/cart/order behavior working until the real Firebase-backed version replaces it.
- Build one phase at a time and test after each phase.

---

## 31. Final Source of Truth Summary

Use this priority order whenever documents conflict:

1. **BUP Cafeterias — Final Architecture Decisions**
2. **This generated project context file**
3. **Updated SRS**
4. **Updated_Source.md**
5. **source.md only for general inspiration, not requirements**

Most important final decisions:

- Multi-cafeteria platform
- Roles: customer, manager, kitchen, superAdmin
- One cart = one cafeteria
- V1 payment uses sender number + transaction ID only
- No payment screenshots in V1
- Pickup token generated after payment approval
- Firebase Auth + Firestore first
- FCM after core order flow
- Storage only in future phases
