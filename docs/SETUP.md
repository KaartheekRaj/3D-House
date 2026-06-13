# Project NDC - Complete Setup Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Database Setup](#database-setup)
5. [Environment Configuration](#environment-configuration)
6. [Running the Application](#running-the-application)

## Prerequisites

### Required Software
- **Node.js**: v18+ ([Download](https://nodejs.org/))
- **npm** or **yarn**: Comes with Node.js
- **PostgreSQL**: v14+ ([Download](https://www.postgresql.org/download/))
- **Git**: For version control

### External Services (Optional for Development)
- **Razorpay Account**: For payment processing
- **Meta WhatsApp Business API**: For WhatsApp notifications
- **Supabase**: For cloud PostgreSQL hosting
- **Vercel**: For frontend deployment
- **Render**: For backend deployment

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Create Environment File
```bash
cp .env.example .env
```

### 4. Configure Environment Variables
Edit `.env` with your configuration:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ndc_db"

# JWT
JWT_SECRET="your_super_secret_jwt_key_change_in_production"
JWT_EXPIRY="7d"

# Razorpay
RAZORPAY_KEY_ID="your_razorpay_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"

# WhatsApp
WHATSAPP_BUSINESS_ACCOUNT_ID="your_account_id"
WHATSAPP_ACCESS_TOKEN="your_access_token"
WHATSAPP_PHONE_NUMBER_ID="your_phone_number_id"

# Application
NODE_ENV="development"
PORT=5000
FRONTEND_URL="http://localhost:3000"
```

### 5. Setup Prisma and Database
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed sample data
npm run prisma:seed
```

### 6. Start Backend Server
```bash
npm run dev
```
Server will run on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Create Environment File
```bash
cp .env.example .env.local
```

### 4. Configure Environment Variables
Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
NEXT_PUBLIC_APP_NAME=Project NDC
```

### 5. Start Frontend Development Server
```bash
npm run dev
```
Application will run on `http://localhost:3000`

## Database Setup

### Using Docker (Recommended)
```bash
# Start PostgreSQL container
docker run --name ndc_postgres -e POSTGRES_PASSWORD=ndc_password_secure -d -p 5432:5432 postgres:15-alpine

# Create database
docker exec -it ndc_postgres psql -U postgres -c "CREATE DATABASE ndc_db;"
```

### Using Local PostgreSQL
```bash
# Create database
createdb ndc_db

# Connect and create user
psql ndc_db

# Inside psql:
CREATE ROLE ndc_user WITH LOGIN PASSWORD 'ndc_password_secure';
GRANT ALL PRIVILEGES ON DATABASE ndc_db TO ndc_user;
```

### Update DATABASE_URL
```env
DATABASE_URL="postgresql://ndc_user:ndc_password_secure@localhost:5432/ndc_db"
```

## Environment Configuration

### Get Razorpay API Keys
1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Go to Settings → API Keys
3. Copy Key ID and Key Secret
4. Update `.env` in backend

### Get WhatsApp Business API Credentials
1. Set up Meta Business Account
2. Create WhatsApp Business App
3. Get Business Account ID and Phone Number ID
4. Generate Access Token
5. Update `.env` in backend

## Running the Application

### Using Docker Compose (Recommended)
```bash
# From root directory
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Running Locally

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Database (if not using Docker):**
Make sure PostgreSQL is running

## Access Application

### Admin Portal
- URL: `http://localhost:3000/login`
- Demo Email: `admin@example.com`
- Demo Password: `password123`

### Parent Portal
- URL: `http://localhost:3000/pay/{studentId}`

## Verify Setup

### Check Backend Health
```bash
curl http://localhost:5000/health
```

Expected Response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### Check Database Connection
```bash
# In backend directory
npm run prisma:studio
```
This opens Prisma Studio at `http://localhost:5555`

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure credentials are correct

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Create Admin Account**: Use the admin portal to create your admin account
2. **Create Batches**: Set up batches (B1-B5) with monthly fees
3. **Add Students**: Enroll students and their parent information
4. **Configure WhatsApp**: Set up notification reminders
5. **Test Payments**: Use Razorpay test mode to test payment flow

## Performance Tips

- Use `.env` files to manage environment variables
- Enable database query logging for debugging
- Use Prisma Studio for database inspection
- Monitor API response times
- Cache frequently accessed data

## Support

For issues and questions:
1. Check the documentation
2. Review error logs
3. Check GitHub issues
4. Contact support team
