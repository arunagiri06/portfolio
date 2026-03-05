# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth (Arun/arun@1234), QR attendance, calorie calculator with AI food photo scanner, member feedback, notifications, reports, workout management. Two modules: Admin (protected) and User (open access). Gym-themed UI with animations and images.

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth (python-jose) + OpenAI vision (emergentintegrations) + Stripe (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, admin: Arun/arun@1234 (from env vars)
- **Payments**: Stripe via emergentintegrations

## Module Structure

### Module Selection Page (/)
- Gym background image, animated logo, two module cards
- Admin Module → /login → /admin (protected)
- User Module → /user/workouts (open access)

### Admin Module (/admin/*)
- Dashboard, Members, Attendance, Trainers, Plans, Reports
- Also accessible: Payments, Workouts, Classes, Calories, Feedback, QR Generator

### User Module (/user/*)
- Workouts (view-only with gym images)
- Classes (view-only)
- Calories (BMR calculator + AI food scanner + food database)
- Feedback (submission form)
- QR Code (generate & download member QR)

## Key Features
- Crystal glass-morphism dark theme
- Gym workout background images
- Micro-animations (slide-up, fade-in, scale-in, glow-pulse)
- QR Code generation for members (public, no auth)
- AI food photo analysis (public, no auth)
- Stripe checkout for membership plans
- Dual QR attendance (member + trainer)

## Testing Results (Latest - Iteration 8)
- Backend: 100% (12/12)
- Frontend: 100%

## Credentials
- Admin Username: Arun
- Admin Password: arun@1234

## Backlog
### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry alerts
### P2
- Member self-service portal with login
- Email/SMS notifications
