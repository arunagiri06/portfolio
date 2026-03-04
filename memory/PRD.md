# IronForge Gym Management - PRD

## Original Problem Statement
Build a gym management web application with admin module, member details with health data, QR attendance scanner, workout/trainer management, membership & fee management in ₹, reports, calorie calculator, hero background image.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn/UI + Recharts + html5-qrcode + qrcode.react
- **Backend**: FastAPI + Motor (async MongoDB driver)
- **Database**: MongoDB
- **Design**: Dark "Performance Pro" theme (IronForge brand)

## What's Been Implemented (Feb 2026)
### Phase 1 (MVP)
- Dashboard with hero image, stat cards, charts, ₹ currency
- Members CRUD with health profiles (height, weight, blood group, fitness goal)
- Trainers CRUD with salary in ₹
- Classes scheduling CRUD with capacity tracking
- Membership plans CRUD with pricing in ₹
- Payments tracking with ₹ currency

### Phase 2 (Enhancements)
- QR code attendance scanner (webcam + manual entry)
- Quick check-in/check-out for active members
- Member QR code generation and display
- Workout plans CRUD with exercise lists and member assignments
- Calorie Calculator (BMR/TDEE with activity levels)
- Food calorie database (20 Indian foods with macros)
- Daily calorie tracking with localStorage cart
- Reports page (financial, attendance, member analytics)
- All amounts in Indian Rupees (₹)
- Hero background image on dashboard

## Testing Results
- Backend: 100% (39 API tests passed)
- Frontend: 100% (all pages, navigation, forms, charts working)

## Prioritized Backlog
### P1
- Google Sheets auto-sync for attendance
- Admin authentication
- CSV/PDF report export
- Auto membership expiry detection

### P2
- Member self-service portal
- Email/SMS notifications
- Stripe/Razorpay payment integration
- Workout progress tracking with photos
