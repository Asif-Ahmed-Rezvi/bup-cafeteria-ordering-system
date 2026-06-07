# Food Ordering & Pickup System (University Cafeteria)

## Source Document (Updated from SRS v1.0)

### Purpose
This document serves as the project planning, architecture, and implementation reference for the University Cafeteria Food Ordering & Pickup System. It has been aligned with the approved SRS document.

### Project Scope
The system allows students, teachers, and staff to:
- Register and log in
- Browse cafeteria menus
- Manage carts
- Place food orders
- Submit manual payments via bKash or Nagad
- Track order status
- Receive notifications when food is ready

Administrators and kitchen staff can:
- Verify payments
- Manage menus
- Process orders
- Update order status
- Monitor cafeteria operations

### User Classes
1. General Users (Students/Teachers/Staff)
2. Admin
3. Kitchen Staff

### Platform Decision
Selected Platform: Progressive Web Application (PWA)

Reasons:
- Single codebase
- Cross-platform support
- No installation required
- Mobile and desktop compatibility
- PWA install capability

### Technology Stack

Frontend:
- Next.js
- React
- Tailwind CSS

Backend:
- Firebase Authentication
- Firebase Firestore
- Firebase Cloud Storage
- Firebase Cloud Messaging

Development Tools:
- VS Code
- Node.js
- Git

### System Architecture

Client (Browser/PWA)
→ Next.js Frontend
→ Firebase Services
  - Authentication
  - Firestore Database
  - Cloud Storage
  - Cloud Messaging

### Core Features
- User registration and authentication
- Password reset
- Session persistence
- Menu browsing and search
- Cart management
- Order placement
- Manual payment submission
- Transaction ID submission
- Payment screenshot upload
- Admin payment verification
- Order status tracking
- Push notifications
- In-app notifications
- Menu management
- Kitchen workflow management
- Reporting and analytics

### Payment Strategy
Because official bKash/Nagad API integration requires merchant approval and licensing, the system uses manual payment verification.

Workflow:
1. User places order
2. Payment instructions shown
3. User sends payment manually
4. User submits TrxID and optional screenshot
5. Order status = Verifying
6. Admin verifies payment
7. Order status = Paid

### Order Workflow
Order Placed
→ Verifying
→ Paid
→ Preparing
→ Ready
→ Completed

### Database Entities

Users:
- id
- name
- email
- role

Menu:
- id
- name
- price
- availability

Orders:
- id
- userId
- items
- totalAmount
- paymentMethod
- trxId
- screenshotUrl
- status
- createdAt

### Operating Environment
Operating Systems:
- Windows 10/11
- Android
- iOS
- Linux

Browsers:
- Chrome
- Firefox
- Edge
- Safari

### Constraints
- Internet connectivity required
- Firebase availability required
- Manual payment verification required
- Responsive design support required
- Push notification permission required

### Notification System
Firebase Cloud Messaging (FCM):
- Ready notification
- Order status updates
- Optional in-app notifications

### Security Requirements
- Encrypted passwords
- Role-based access control
- Secure authentication
- Secure database communication
- Protected payment screenshots

### Non-Functional Requirements
Performance:
- Fast page loads
- Multiple concurrent users
- Responsive mobile experience

Reliability:
- Accurate order processing
- Consistent synchronization

Scalability:
- Future feature expansion
- Increased user capacity

Maintainability:
- Modular architecture

Availability:
- 24/7 operation except maintenance periods

### Future Improvements
- Official payment gateway integration
- Automated payment verification
- QR-based pickup
- Advanced analytics dashboard
- Multi-vendor support
