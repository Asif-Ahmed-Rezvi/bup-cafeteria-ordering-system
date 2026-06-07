# BUP Cafeterias – Final Architecture Decisions

## System Scope

The system shall support multiple cafeterias/canteens under a single BUP platform.

Examples:

* Main Cafeteria
* Business Building Cafeteria
* Engineering Cafeteria
* Other future cafeterias

The architecture must be scalable so new cafeterias can be added without redesigning the system.

---

# User Roles

## 1. Customer

Includes:

* Students
* Teachers
* University Staff

Permissions:

* Register/Login
* Browse Cafeterias
* Browse Menus
* Add Items to Cart
* Place Orders
* Submit Payment Information
* Track Orders
* View Pickup Token
* View Order History
* Manage Profile

Restrictions:

* Cannot view other users' orders
* Cannot access management features

---

## 2. Manager

Represents the manager of a specific cafeteria.

Examples:

* Main Cafeteria Manager
* Business Building Cafeteria Manager

Permissions:

* Manage Menu Items
* Manage Categories
* Verify Payments
* Approve/Reject Orders
* View Cafeteria Reports
* View Cafeteria Orders
* Manage Kitchen Staff

Restrictions:

* Cannot access another cafeteria's data
* Cannot access system-wide administration

---

## 3. Kitchen Staff

Represents cooks and food preparation staff.

Permissions:

* View Approved Orders
* View Food Items and Quantities
* Mark Orders as Preparing
* Mark Orders as Ready
* Mark Orders as Collected

Visible Information:

* Pickup Token
* Food Items
* Quantity
* Order Status

Hidden Information:

* Transaction ID
* Sender Number
* Financial Reports
* User Management Data

---

## 4. Super Admin

Represents the central system administrator.

Permissions:

* Create Cafeterias
* Manage Cafeterias
* Assign Managers
* Manage Users
* View System Reports
* Activate/Deactivate Cafeterias
* Manage Global Settings

Access Scope:

* All Cafeterias
* All Orders
* All Users
* All Reports

---

# Cafeteria-Based Architecture

Each cafeteria is treated as an independent business unit.

Structure:

Super Admin
↓
Cafeterias
├── Manager
├── Kitchen Staff
├── Menu Items
└── Orders

Every order, menu item, manager, and kitchen staff member must be associated with a cafeteria.

---

# Cart Architecture

Decision:

One Cart = One Cafeteria

Rules:

* A customer can add items from only one cafeteria at a time.
* If the customer selects items from another cafeteria, the current cart must be cleared or a warning must be shown.
* A single order cannot contain items from multiple cafeterias.

Reason:

* Simplifies kitchen workflow.
* Simplifies payment verification.
* Simplifies order management.
* Matches real-world cafeteria operations.

---

# Payment Verification System

Payment screenshots are excluded from Version 1.

Required Payment Information:

* Transaction ID
* Sender Number

Customer Flow:

Place Order
↓
Receive Order ID
↓
Pay via bKash/Nagad
↓
Submit:

* Transaction ID
* Sender Number

Manager Flow:

View Pending Payment Queue
↓
Check SMS received on payment phone
↓
Verify:

* Transaction ID
* Sender Number
  ↓
  Approve or Reject Payment

Reason:

* Eliminates need for Firebase Storage
* Simpler implementation
* Faster development
* Suitable for MVP

---

# Payment Approval Queue

Managers see a dedicated payment queue.

Example:

Order ID: ORD-1042
Amount: ৳180
Sender Number: 017XXXXXXXX
Transaction ID: TX987654

Actions:

* Approve
* Reject

---

# Pickup Token System

Pickup Tokens are generated only after payment approval.

Workflow:

Order Created
↓
Payment Pending
↓
Manager Approves
↓
Pickup Token Generated

Example:

MC-529184

Where:

MC = Main Cafeteria

Benefits:

* Prevents confusion during pickup
* Allows kitchen staff to identify orders quickly
* Supports multiple cafeterias

---

# Order Lifecycle

Pending Payment
↓
Payment Approved
↓
Preparing
↓
Ready
↓
Collected

---

# Customer Order Tracking

Customers can view:

* Order ID
* Payment Status
* Pickup Token
* Order Status

Example:

Order ID: ORD-1042

Payment Status:
Approved

Pickup Token:
MC-529184

Order Status:
Ready

---

# Kitchen Workflow

Kitchen Staff Dashboard displays:

Pickup Token
Food Items
Quantity
Status

Example:

Token: MC-529184

Chicken Burger x2
French Fries x1

Status: Preparing

Actions:

* Mark Preparing
* Mark Ready
* Mark Collected

---

# Firestore Collections (Planned)

users
cafeterias
menuItems
orders
notifications
systemSettings

---

# Order Data Structure (Planned)

Order must contain:

* orderId
* cafeteriaId
* userId
* items
* totalAmount
* senderNumber
* transactionId
* paymentStatus
* pickupToken
* orderStatus
* createdAt

---

# Future Enhancements

Phase 2:

* QR Code Pickup
* Google Sign-In
* Payment Screenshot Upload
* Automated Payment Verification
* Mobile Application
* Advanced Analytics
