# IronForge Gym Management - PRD

## Original Problem Statement
Build a gym management web application.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn/UI + Recharts
- **Backend**: FastAPI + Motor (async MongoDB driver)
- **Database**: MongoDB
- **Design**: Dark theme "Performance Pro" archetype

## User Personas
- Gym owners/admins managing their fitness facility

## Core Requirements
- Dashboard with analytics
- Member management (CRUD)
- Trainer management (CRUD)
- Class/session scheduling (CRUD)
- Membership plans management (CRUD)
- Payment & billing tracking

## What's Been Implemented (Feb 2026)
- Full backend API with CRUD for all entities
- Dashboard with stat cards, bar chart (plan distribution), pie chart (membership status), recent members/payments
- Members page with table, search, add/edit/delete dialogs
- Trainers page with table, search, add/edit/delete dialogs
- Classes page with card grid, search, add/edit/delete dialogs, capacity bars
- Plans page with pricing cards, add/edit/delete dialogs
- Payments page with summary cards, table, search, add/delete dialogs
- Seed data for demo (8 members, 4 trainers, 5 classes, 3 plans, 7 payments)
- Dark theme with Barlow Condensed + Manrope fonts
- All interactive elements have data-testid attributes

## Prioritized Backlog
### P0 (Critical)
- None remaining

### P1 (Important)
- Member attendance tracking
- Auto membership expiry detection
- Export reports (CSV/PDF)

### P2 (Nice to Have)
- Authentication (admin login)
- Member self-service portal
- Email notifications for membership expiry
- Stripe payment integration
- AI-powered workout plan generator

## Next Tasks
1. Add member attendance tracking
2. Add auto membership status management
3. Add authentication
4. Add report export functionality
