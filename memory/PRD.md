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

## Testing Results (Latest - Iteration 11)
- Backend: 100% (6/6)
- Frontend: 100% (22 total tests)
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
- Member self-service portal with login
- Email/SMS notifications
