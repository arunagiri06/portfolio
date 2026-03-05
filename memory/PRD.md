# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth (Arun/arun@1234), QR attendance, calorie calculator with AI food photo scanner, member feedback, notifications, reports, workout management. All amounts in ₹. Everything admin-controlled.

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth (python-jose) + OpenAI vision (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, hardcoded admin: Arun/arun@1234

## Implemented Features
### Phase 1: Core CRUD
- Dashboard, Members, Trainers, Classes, Plans, Payments

### Phase 2: Enhanced Features
- QR attendance scanner, Workouts, Calorie calculator, Reports, ₹ currency, hero image

### Phase 3: Auth + Feedback + Security
- Admin login (Arun/arun@1234) with JWT protection on all endpoints
- Public member feedback form at /member-feedback
- Admin feedback management (view, reply, delete, status tracking)
- Notifications system (new member, payment, feedback alerts)
- AI food photo scanner using OpenAI GPT-4o vision
- Enhanced member profiles with health data
- Full admin control over all CRUD operations
- Logout functionality

## Testing Results
- Backend: 98.2% (55/56 tests)
- Frontend: 95% (all core flows working)

## Backlog
### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry

### P2
- Razorpay integration
- Member self-service portal
- Email/SMS notifications
