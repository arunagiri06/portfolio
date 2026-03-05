# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth (Arun/arun@1234), QR attendance, calorie calculator with AI food photo scanner, member feedback, notifications, reports, workout management. All amounts in Indian Rupees. Two separate modules: Admin (protected) and User (open access).

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth (python-jose) + OpenAI vision (emergentintegrations) + Stripe (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, admin: Arun/arun@1234 (from env vars)
- **Payments**: Stripe via emergentintegrations (test key: sk_test_emergent)

## Module Structure

### Module Selection Page (/)
- Landing page with two cards: Admin Module, User Module
- Admin → /login → /admin (protected)
- User → /user/workouts (open access)

### Admin Module (/admin/*)
- **Protected**: Requires login (Arun/arun@1234)
- Dashboard: /admin
- Members: /admin/members (CRUD)
- Attendance: /admin/attendance (QR scanning, member + trainer)
- Trainers: /admin/trainers (CRUD)
- Plans: /admin/plans (CRUD)
- Reports: /admin/reports (analytics)
- Also accessible: /admin/payments, /admin/workouts, /admin/classes, /admin/calories, /admin/feedback, /admin/qr-generator

### User Module (/user/*)
- **Open Access**: No login required
- Workouts: /user/workouts (view-only)
- Classes: /user/classes (view-only)
- Calories: /user/calories (BMR calculator + food database)
- Feedback: /user/feedback (submission form)

### Other Routes
- /portal - Public portal (legacy)
- /member-feedback - Public feedback form (legacy)
- /public-calories - Public calorie calculator (legacy)
- /payment-success - Stripe payment success page

## Implemented Features

### Phase 1: Core CRUD
- Dashboard with analytics and charts
- Members, Trainers, Classes, Plans, Payments management

### Phase 2: Enhanced Features
- QR attendance scanner, Workouts, Calorie calculator (BMR/TDEE)
- Reports page, Indian Rupee currency, hero image on dashboard

### Phase 3: Auth + Feedback + AI
- Admin login with JWT protection
- Public member feedback form
- Admin feedback management
- Notifications system
- AI food photo scanner via OpenAI GPT-4o vision
- Full admin CRUD control

### Phase 4: Public Portal & Advanced Tools
- Dual attendance system (Member + Trainer)
- QR Code Generator (single + bulk)
- Public Portal for gym users
- Public Calorie Calculator page
- Feedback reporting endpoints

### Phase 5: Crystal Glass-Morphism UI (Feb 2026)
- Dark Crystal Theme for admin, White Crystal Theme for public
- Enhanced all-in-one Dashboard
- Glass-morphism cards, floating orbs, shimmer animations

### Phase 6: Stripe Payments + Animations (Feb 2026)
- Stripe checkout integration (Pay Now on plans)
- Payment success page with polling
- Micro-animations throughout

### Phase 7: Module Separation (Feb 2026)
- Module Selection landing page at /
- Admin Module (6 nav items): Dashboard, Members, Attendance, Trainers, Plans, Reports
- User Module (4 nav items): Workouts, Classes, Calories, Feedback
- Separate sidebars: Admin (blue accent), User (green accent)
- User module view-only pages for Workouts and Classes
- All backend logic unchanged

## Testing Results (Latest - Iteration 7)
- Backend: 100% (13/13)
- Frontend: 100%

## Credentials
- Admin Username: Arun
- Admin Password: arun@1234
- JWT Secret: ironforge-gym-secret-2026-xK9mP
- Stripe Test Key: sk_test_emergent

## Backlog

### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry alerts

### P2
- Member self-service portal (with login)
- Email/SMS notifications
- Razorpay as alternative payment gateway
