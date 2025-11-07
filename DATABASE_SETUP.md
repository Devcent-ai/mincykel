# Database Setup Guide for MinCykel

This guide will help you set up PostgreSQL database using pgAdmin4 and run migrations.

## Prerequisites
- PostgreSQL installed and running
- pgAdmin4 installed
- Node.js and npm installed

## Step 1: Create Database in pgAdmin4

1. **Open pgAdmin4** and connect to your PostgreSQL server (usually localhost)

2. **Right-click on "Databases"** → **Create** → **Database**

3. **Fill in the database details:**
   - **Database name**: `mincykel` (or any name you prefer)
   - **Owner**: `postgres` (or your PostgreSQL username)
   - **Template**: `template0`
   - **Encoding**: `UTF8`
   - Click **Save**

## Step 2: Enable UUID Extension

The migration requires the `uuid-ossp` extension for UUID generation.

1. **Right-click on your newly created database** → **Query Tool**

2. **Run this SQL command:**
   ```sql
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   ```

3. **Click Execute** (or press F5)

## Step 3: Configure Environment Variables

1. **Navigate to the `server` directory** in your project

2. **Create a `.env` file** (if it doesn't exist) with the following content:

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Database Configuration
# Format: postgresql://username:password@host:port/database_name
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/mincykel

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Email Configuration (Optional - for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# AWS S3 Configuration (Optional - for file uploads)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your_bucket_name

# Google OAuth (Optional)
GOOGLE_WEB_CLIENT_ID=your_google_client_id

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Stripe Payment Configuration (Required for bookings)
# Get your keys from: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
APP_URL=http://localhost:3000
```

**Important:** Replace the following values:
- `your_password` - Your PostgreSQL password
- `mincykel` - Your database name (if different)
- `your_super_secret_jwt_key_change_this_in_production` - A secure random string
- Other optional values as needed

## Step 4: Install Dependencies

Navigate to the `server` directory and install dependencies:

```bash
cd server
npm install
```

## Step 5: Run Migrations

Run the migration to create all database tables:

```bash
npm run migration:run
```

This will:
- Create all necessary tables (user, bike, booking, review, etc.)
- Set up foreign key relationships
- Create necessary indexes

## Step 6: Verify Database Setup

1. **In pgAdmin4**, refresh your database
2. **Expand your database** → **Schemas** → **public** → **Tables**
3. You should see the following tables:
   - `booking`
   - `bike`
   - `refresh_token`
   - `review`
   - `settings`
   - `user`
   - `user_address`

## Step 7: Start the Server

```bash
npm run dev
```

The server should start on `http://localhost:8000` (or the PORT you specified in `.env`)

## Troubleshooting

### Error: "relation does not exist"
- Make sure you ran the migration: `npm run migration:run`
- Check that the `DATABASE_URL` in `.env` points to the correct database

### Error: "function uuid_generate_v4() does not exist"
- Make sure you enabled the UUID extension (Step 2)
- Run: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";` in your database

### Error: "password authentication failed"
- Check your PostgreSQL password in `DATABASE_URL`
- Verify PostgreSQL is running: `pg_isready` (on Linux/Mac) or check services (Windows)

### Connection refused
- Make sure PostgreSQL is running
- Check that the port in `DATABASE_URL` matches your PostgreSQL port (default: 5432)
- Verify firewall settings aren't blocking the connection

## Additional Commands

### Revert last migration
```bash
npm run migration:revert
```

### Generate a new migration (after changing entities)
```bash
npm run migration:generate MigrationName
```

### Create empty migration file
```bash
npm run migration:create MigrationName
```

## Database Connection String Format

The `DATABASE_URL` uses this format:
```
postgresql://username:password@host:port/database_name
```

Examples:
- Local with default port: `postgresql://postgres:mypassword@localhost:5432/mincykel`
- Custom port: `postgresql://postgres:mypassword@localhost:5433/mincykel`
- Remote server: `postgresql://user:pass@192.168.1.100:5432/mincykel`

## Next Steps

After setting up the database:
1. **Set up Stripe payment** (see `STRIPE_SETUP.md` for detailed instructions)
   - Get your Stripe API keys from https://dashboard.stripe.com/apikeys
   - Add `STRIPE_SECRET_KEY` to your `.env` file
2. Configure frontend environment variables (see `frontend/.env.local`)
3. Start the frontend server: `cd frontend && npm run dev`
4. Access the application at `http://localhost:3000`

## Stripe Setup Quick Start

For detailed Stripe setup instructions, see `STRIPE_SETUP.md`. Quick steps:

1. Create a Stripe account at https://stripe.com
2. Get your test API key from https://dashboard.stripe.com/test/apikeys
3. Add to `.env`: `STRIPE_SECRET_KEY=sk_test_your_key_here`
4. Restart your server

