# IronForge Gym Management - PRD

## Original Problem Statement
Gym management app with admin auth, QR-based attendance, calorie calculator with AI food scanner, member feedback, notifications, reports, workout management. Two modules: Admin (protected) and User (open access). Gym-themed UI with animations.

## Architecture
- **Frontend**: React + Tailwind + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor + JWT auth + OpenAI vision (emergentintegrations) + Stripe (emergentintegrations)
- **Database**: MongoDB
- **Auth**: JWT-based, admin: Arun/arun@1234

## Module Structure

### Module Selection Page (/)
- Gym background image, animated dumbbell logo, two module cards

### Admin Module (/admin/*) — Requires Login
- Dashboard, Members, Attendance (QR scanner), Trainers, Plans, Reports
- Also: Payments, Workouts, Classes, Calories, Feedback, QR Generator

### User Module (/user/*) — Open Access
- Workouts (view-only with gym images)
- Classes (view-only)
- Calories (BMR calculator + AI food scanner + food database)
- Feedback (submission form)
- My QR Code (generate & download member QR for attendance)
- My Portal (member self-service dashboard with login)

## QR Attendance System
- **Generate**: User enters name → system creates IRONFORGE-MEMBER-XXXXXXXX QR code → stored in qr_registry
- **Scan**: Admin opens Attendance → scans QR → validates against database
- **Valid QR**: "Attendance Marked Successfully! {name} checked in"
- **Invalid QR**: "Invalid QR Code - not registered in the system"
- **Security**: Only system-generated QR codes accepted, external QR rejected

## QR Download Feature (Feb 2026)
- **User QR Page** (/user/qr-code): Save Image (PNG for gallery) + Save PDF (document)
- **Admin QR Generator** (/admin/qr-generator): Download icons on each card + dialog download buttons
- Utility: /frontend/src/utils/qrDownload.js — styled card with branding, Canvas API + jsPDF

## Member Self-Service Portal (Mar 2026)
- **Location**: /user/portal (accessible via "My Portal" in sidebar)
- **Login**: Email-based authentication (no password, uses registered member email)
- **Token**: JWT stored in localStorage as `member_token` (7-day expiry)
- **Dashboard Features**:
  - Stats cards: Total Visits, This Month, Current Streak, Workouts Logged
  - Weekly Activity chart (last 7 days)
  - Recent Attendance records with check-in/out times
  - Profile Info (email, phone, plan, height, weight, blood group, fitness goal)
  - Workout History (logged workouts)
- **Backend APIs**:
  - POST /api/member/login - Email-based login
  - GET /api/member/profile - Member profile data
  - GET /api/member/attendance - Attendance history with stats
  - GET /api/member/stats - Comprehensive stats with weekly activity
  - GET/POST /api/member/workout-logs - Workout logging
- **Test Credentials**: alex@email.com (Alex Johnson - Elite Annual member)

## Testing Results (Latest - Iteration 12)
- Backend: 100% (15/15 tests passed)
- Frontend: 100% (all flows verified)
- Member Portal: Verified (login, dashboard, stats, attendance, profile, logout)
- QR Download: Verified (PNG + PDF on both pages)
- Bug Fix Verified: Scanner crash (JS error) + Invalid QR rejection — both FIXED (Feb 2026)

## Credentials
- Admin: Arun / arun@1234

## Backlog
### P1
- Google Sheets attendance sync
- CSV/PDF report exports
- Auto membership expiry alerts
### P2
- ~~Member self-service portal with login~~ ✅ DONE (Mar 2026)
- Email/SMS notifications (SendGrid/Twilio integration)
