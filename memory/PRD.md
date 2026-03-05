# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth (Arun/arun@1234), QR attendance, calorie calculator with AI food photo scanner, member feedback, notifications, reports, workout management. All amounts in Indian Rupees. Everything admin-controlled. Two portals: Admin (protected) and Member (public).

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth (python-jose) + OpenAI vision (emergentintegrations) + Stripe (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, hardcoded admin: Arun/arun@1234
- **Payments**: Stripe via emergentintegrations (test key: sk_test_emergent)

## Two Portals

### Admin Portal (Login Required: Arun/arun@1234)
- Dashboard, Members, Attendance, Trainers, Workouts, Classes, Plans, Payments, Calories, Reports, Feedback, QR Generator

### Member Portal (Public, No Login)
- Workouts, Classes, Plans (with Pay Now), Gym Info, Calories Calculator, Feedback Form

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

### Phase 5: Crystal Glass-Morphism UI Redesign (Feb 2026)
- Dark Crystal Theme for admin, White Crystal Theme for public
- Enhanced all-in-one Dashboard
- Barlow Condensed + Manrope fonts
- Glass-morphism cards, floating orbs, shimmer animations

### Phase 6: Stripe Payments + Animations (Feb 2026)
- Stripe checkout integration (Pay Now on membership plans)
- Payment success page with status polling
- POST /api/stripe/checkout, GET /api/stripe/status/{session_id}
- Webhook endpoint: POST /api/webhook/stripe
- payment_transactions collection in MongoDB
- Micro-animations: animate-slide-up, animate-fade-in, animate-scale-in, crystal-glow
- Hover effects, staggered entrance animations
- Gym Info tab on public portal

## Testing Results (Latest - Iteration 6)
- Backend: 100% (15/15)
- Frontend: 100%
- Stripe: Working for plans >= ₹50

## Credentials
- Admin Username: Arun
- Admin Password: arun@1234
- Stripe Test Key: sk_test_emergent

## Backlog

### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry alerts

### P2
- Razorpay as alternative payment gateway
- Member self-service portal (with login)
- Email/SMS notifications

### Housekeeping
- Refactor server.py into modular route files
