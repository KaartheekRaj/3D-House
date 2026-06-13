# Project NDC (Natyam Digital Collection)

**A Production-Ready Full-Stack Web Application for Dance Academy Management**

## Overview

Project NDC is a comprehensive management system designed to streamline operations for dance academies. It handles student management, parent communication, fee collection, online payments, and automated reminders.

## Quick Start

### Clone the Repository
```bash
git clone https://github.com/KaartheekRaj/Project-NDC.git
cd Project-NDC
```

### Using Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Manual Setup

#### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run prisma:migrate
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Features

- ✅ Admin Dashboard with Analytics
- ✅ Student & Parent Management
- ✅ Multi-batch Support (B1-B5)
- ✅ Razorpay Payment Integration
- ✅ WhatsApp Automation
- ✅ Excel Report Generation
- ✅ PDF Receipt Generation
- ✅ Role-Based Access Control
- ✅ JWT Authentication
- ✅ Responsive Design

## Technology Stack

**Frontend:** Next.js + TypeScript + Tailwind CSS + ShadCN UI
**Backend:** Node.js + Express + TypeScript
**Database:** PostgreSQL + Prisma ORM
**Deployment:** Vercel + Render + Supabase

## Documentation

- [Setup Guide](./docs/SETUP.md)
- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## License

MIT
