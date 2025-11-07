# Stripe Payment Setup Guide

This guide will help you set up Stripe payment integration for the MinCykel booking system.

## Prerequisites

- A Stripe account (free to create at https://stripe.com)
- Access to your project's `.env` file in the `server` directory

## Step 1: Create a Stripe Account

1. Go to https://stripe.com and sign up for a free account
2. Complete the account setup process
3. Verify your email address

## Step 2: Get Your Stripe API Keys

### For Development/Testing (Test Mode):

1. **Log in to your Stripe Dashboard**: https://dashboard.stripe.com
2. **Make sure you're in Test Mode** (toggle in the top right should say "Test mode")
3. **Navigate to Developers → API keys**
4. **Copy your Secret Key** (starts with `sk_test_...`)
   - ⚠️ **Important**: Never share this key publicly or commit it to version control
   - This is your `STRIPE_SECRET_KEY`

### For Production:

1. **Switch to Live Mode** in Stripe Dashboard
2. **Navigate to Developers → API keys**
3. **Copy your Live Secret Key** (starts with `sk_live_...`)
4. Use this key in your production environment

## Step 3: Set Up Webhook (Optional but Recommended)

Webhooks allow Stripe to notify your server about payment events.

1. **In Stripe Dashboard**, go to **Developers → Webhooks**
2. **Click "Add endpoint"**
3. **Enter your webhook URL**: `http://localhost:8000/api/booking/webhook` (for development)
   - For production, use your production URL: `https://yourdomain.com/api/booking/webhook`
4. **Select events to listen to**:
   - `checkout.session.completed`
   - `checkout.session.expired`
5. **Click "Add endpoint"**
6. **Copy the Signing secret** (starts with `whsec_...`)
   - This is your `STRIPE_WEBHOOK_SECRET`

## Step 4: Configure Environment Variables

1. **Navigate to the `server` directory** in your project
2. **Open or create the `.env` file**
3. **Add the following lines**:

```env
# Stripe Payment Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
APP_URL=http://localhost:3000
```

4. **Replace the placeholder values** with your actual Stripe keys:
   - Replace `sk_test_your_stripe_secret_key_here` with your actual Secret Key
   - Replace `whsec_your_webhook_secret_here` with your Webhook Signing Secret (if you set up webhooks)
   - Update `APP_URL` to match your frontend URL (default: `http://localhost:3000`)

## Step 5: Restart Your Server

After adding the environment variables:

1. **Stop your server** (if it's running) - Press `Ctrl+C` in the terminal
2. **Restart the server**:
   ```bash
   cd server
   npm run dev
   ```

## Step 6: Test the Integration

1. **Go to a bike detail page** (e.g., `http://localhost:3000/bikes/1`)
2. **Select dates and times** for booking
3. **Click "Book Bike Now"**
4. **You should be redirected to Stripe Checkout** (test mode)
5. **Use Stripe test card numbers** to test payments:
   - **Success**: `4242 4242 4242 4242`
   - **Decline**: `4000 0000 0000 0002`
   - Use any future expiry date (e.g., `12/34`)
   - Use any 3-digit CVC (e.g., `123`)
   - Use any ZIP code

## Troubleshooting

### Error: "Stripe payment is not configured"

- **Check**: Make sure `STRIPE_SECRET_KEY` is set in your `.env` file
- **Check**: Make sure you restarted the server after adding the key
- **Check**: Verify the key starts with `sk_test_` (test mode) or `sk_live_` (live mode)
- **Check**: Make sure there are no extra spaces or quotes around the key value

### Error: "Webhook signature verification failed"

- **Check**: Make sure `STRIPE_WEBHOOK_SECRET` is set correctly
- **Check**: Verify the webhook URL matches your server URL
- **Check**: Make sure you're using the correct signing secret for your webhook endpoint

### Payment succeeds but booking status doesn't update

- **Check**: Webhook endpoint is configured correctly
- **Check**: `STRIPE_WEBHOOK_SECRET` is set in `.env`
- **Check**: Server logs for webhook errors
- **Check**: Stripe Dashboard → Webhooks → View logs for delivery status

### Test cards not working

- **Make sure**: You're using Stripe test mode (not live mode)
- **Make sure**: Your `STRIPE_SECRET_KEY` starts with `sk_test_`
- **Try**: Different test card numbers from https://stripe.com/docs/testing

## Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use different keys** for development and production
3. **Rotate keys** if they're accidentally exposed
4. **Use environment variables** in production (not hardcoded values)
5. **Enable webhook signature verification** in production

## Additional Resources

- **Stripe Documentation**: https://stripe.com/docs
- **Stripe Testing**: https://stripe.com/docs/testing
- **Stripe Dashboard**: https://dashboard.stripe.com
- **Stripe Support**: https://support.stripe.com

## Quick Reference: Test Card Numbers

| Card Number | Description |
|------------|-------------|
| `4242 4242 4242 4242` | Visa - Success |
| `4000 0000 0000 0002` | Card declined |
| `4000 0000 0000 9995` | Insufficient funds |
| `4000 0025 0000 3155` | Requires authentication (3D Secure) |

Use any future expiry date and any 3-digit CVC.

