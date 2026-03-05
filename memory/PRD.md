# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth (Arun/arun@1234), QR attendance, calorie calculator with AI food photo scanner, member feedback, notifications, reports, workout management. All amounts in Indian Rupees. Everything admin-controlled.

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth (python-jose) + OpenAI vision (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, hardcoded admin: Arun/arun@1234

## Implemented Features

### Phase 1: Core CRUD
- Dashboard with analytics and charts
- Members, Trainers, Classes, Plans, Payments management

### Phase 2: Enhanced Features
- QR attendance scanner, Workouts, Calorie calculator (BMR/TDEE)
- Reports page, Indian Rupee currency, hero image on dashboard

### Phase 3: Auth + Feedback + AI
- Admin login (Arun/arun@1234) with JWT protection
- Public member feedback form at /member-feedback
- Admin feedback management (view, reply, delete, status tracking)
- Notifications system (new member, payment, feedback alerts)
- AI food photo scanner using OpenAI GPT-4o vision via emergentintegrations
- Enhanced member profiles with health data
- Full admin CRUD control, logout functionality

### Phase 4: Public Portal & Advanced Tools
- Dual attendance system (Member + Trainer tabs with QR scanning)
- QR Code Generator (single + bulk creation) for admin
- Public Portal for non-admin users (workouts, classes, plans access)
- Public Calorie Calculator page
- Feedback reporting endpoints

## Testing Results (Latest - Iteration 4)
- Backend: 100%
- Frontend: 100%
- Integration: 100%
- All 25 API endpoints passing

## Credentials
- Admin Username: Arun
- Admin Password: arun@1234

## Backlog

### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry alerts

### P2
- Razorpay payment integration
- Member self-service portal
- Email/SMS notifications

### Housekeeping
- Refactor server.py into modular route files
