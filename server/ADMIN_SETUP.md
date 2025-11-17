# How to Set Up Admin Role

This guide will help you set a user as an admin so you can login with admin privileges.

## Prerequisites

1. Make sure you have a user account registered in the system
2. Make sure your database is running and connected
3. Make sure your `.env` file in the `server` directory has the correct `DATABASE_URL`

## Method 1: Using the Script (Recommended)

### Step 1: Navigate to the server directory

```bash
cd server
```

### Step 2: Run the set-admin script

Replace `<your-email>` with the email address of the user you want to make admin:

```bash
npm run set-admin <your-email>
```

**Example:**
```bash
npm run set-admin admin@example.com
```

### Step 3: Verify

The script will:
- ✅ Connect to the database
- ✅ Find the user by email
- ✅ Set their role to `admin`
- ✅ Display confirmation

If successful, you'll see:
```
✅ Database connected
✅ Successfully set user "admin@example.com" as admin!
   User ID: 1
   Name: Admin User
   Role: admin
```

## Method 2: Using the API (If you're already logged in)

If you're already logged in as a user, you can use the API to update your role:

### Step 1: Get your user ID

First, check your current user info:
```bash
GET http://localhost:8000/api/auth/current
```

### Step 2: Update your role

```bash
PATCH http://localhost:8000/api/users/:id
Content-Type: application/json
Authorization: Bearer <your-access-token>

{
  "role": "admin"
}
```

**Note:** This method requires authentication and may not work if the endpoint has role-based restrictions.

## Method 3: Direct Database Update (Advanced)

If you have direct database access, you can run this SQL query:

```sql
UPDATE "user" 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

## After Setting Admin Role

1. **Logout** from your current session (if logged in)
2. **Login again** with the same email and password
3. Your user object should now have `role: "admin"`

## Troubleshooting

### Error: "User with email not found"
- Make sure the user has registered first
- Check that the email is spelled correctly
- Verify the email exists in your database

### Error: "Database connection failed"
- Check your `DATABASE_URL` in `server/.env`
- Make sure your database server is running
- Verify database credentials are correct

### Error: "ts-node not found"
- Install dependencies: `npm install`
- Or run directly: `npx ts-node scripts/set-admin.ts <email>`

## Verify Admin Role

After setting the admin role, you can verify by:

1. **Check the database:**
   ```sql
   SELECT email, role FROM "user" WHERE email = 'your-email@example.com';
   ```

2. **Check via API:**
   ```bash
   GET http://localhost:8000/api/auth/current
   Authorization: Bearer <your-token>
   ```
   
   The response should include `"role": "admin"`

## Next Steps

Once you have admin role:
- You can now access admin-only endpoints (if implemented)
- You can build admin features that check for `user.role === 'admin'`
- Consider implementing admin middleware to protect admin routes



