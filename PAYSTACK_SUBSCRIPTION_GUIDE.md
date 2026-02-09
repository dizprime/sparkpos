# Paystack Subscription Integration Guide

## Overview
This document describes the Paystack subscription integration implemented in the SagePOS2 application. The integration allows users to subscribe to the Professional Plan using Paystack's secure payment gateway.

## Features Implemented

### 1. **Subscription Management**
- View current subscription status (Free Trial / Subscribed)
- Real-time payment method information
- Subscription expiration tracking
- Next payment due date calculation

### 2. **Payment Processing**
- Secure payment through Paystack popup
- Automatic transaction verification
- Transaction storage in MongoDB
- User subscription status update

### 3. **Payment History**
- View all past transactions
- Transaction details (date, amount, status, payment method)
- Integration with Paystack API for real-time data

## Architecture

### Database Models

#### Transaction Model (`models/Transaction.js`)
```javascript
{
  user: ObjectId (ref: User),
  reference: String (unique),
  amount: Number,
  currency: String (default: 'ZAR'),
  status: Enum ['success', 'failed', 'abandoned', 'pending'],
  authorization_code: String,
  card_last4: String,
  card_brand: String,
  card_type: String,
  bank: String,
  channel: String,
  paid_at: Date,
  plan: String,
  customer_email: String,
  paystack_response: Object
}
```

#### User Model Updates
The User model includes:
- `paymentPlan`: Current payment plan
- `isSubscribed`: Boolean subscription status
- `subscriptionExpireDate`: Date when subscription expires

### API Routes

#### 1. `/api/payments/verify` (POST)
**Purpose**: Verify Paystack transaction and save to database

**Request Body**:
```json
{
  "reference": "string",
  "userId": "string"
}
```

**Response**:
```json
{
  "success": true,
  "transaction": { /* transaction object */ },
  "user": { /* updated user object */ }
}
```

**Workflow**:
1. Receives transaction reference and userId
2. Verifies transaction with Paystack API
3. Extracts payment details (card info, amount, etc.)
4. Saves/updates transaction in database
5. Updates user subscription status
6. Extends subscription by 1 month

#### 2. `/api/payments/mysubscription` (GET)
**Purpose**: Get current user's subscription details

**Authentication**: Required (JWT token in cookie)

**Response**:
```json
{
  "success": true,
  "transaction": { /* transaction object */ }
}
```

**Workflow**:
1. Extracts JWT token from cookies
2. Verifies token and gets userId
3. Fetches user's transaction from database
4. Returns transaction details

#### 3. `/api/payments/all-transactions` (GET)
**Purpose**: Get all transactions (Admin only)

**Response**:
```json
{
  "success": true,
  "transactions": [ /* array of transactions */ ]
}
```

### Frontend Integration

#### Account Page (`src/app/pages/account/page.js`)

**Key States**:
- `mySubscription`: Current subscription transaction
- `plan`: Current plan status ('Free Trial' or 'Subscribed')
- `paymentHistory`: Array of payment transactions
- `subscriptionLoading`: Loading state

**Key Functions**:

##### `handleSubscribe()`
Initiates Paystack payment popup:
```javascript
const handleSubscribe = () => {
  const handler = window.PaystackPop.setup({
    key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
    email: userData.email,
    plan: process.env.NEXT_PUBLIC_PAYSTACK_PLAN_CODE,
    onClose: () => toast.error('Payment closed'),
    callback: async (response) => {
      // Verify transaction
      // Update UI
    }
  })
  handler.openIframe()
}
```

##### `fetchSubscriptionData()`
Loads user's current subscription:
- Fetches from `/api/payments/mysubscription`
- Updates plan status based on transaction
- Sets default values if no subscription exists

##### `fetchPaymentHistory()`
Loads payment history from Paystack:
- Gets customer by email from Paystack API
- Fetches all transactions for customer
- Sorts by payment date (descending)

## Environment Variables

Required environment variables in `.env.local`:

```env
# Paystack Configuration
PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_PAYSTACK_PLAN_CODE=PLN_xxxxxxxxxxxxx

# MongoDB
MONGODB_URI=mongodb+srv://...

# JWT
JWT_SECRET=your_jwt_secret
```

## User Flow

### New User (Free Trial)
1. User signs up and gets 17-day free trial
2. Account page shows "Free Trial" status
3. "Subscribe Now" button is displayed
4. User clicks "Subscribe Now"
5. Paystack popup opens
6. User enters card details and pays
7. Payment is verified automatically
8. Subscription status updates to "Subscribed"
9. User gets access to premium features

### Subscribed User
1. Account page shows "Subscribed" status
2. Displays current payment method details
3. Shows last payment date and amount
4. Displays next payment due date
5. Options to upgrade, change, or cancel plan
6. Full payment history is visible

## Security Considerations

### Backend Security
1. **JWT Authentication**: All subscription endpoints require valid JWT token
2. **Environment Variables**: Sensitive keys stored in environment variables
3. **Server-side Verification**: Payment verification done on server
4. **Mongoose Schema Validation**: Data validation at database level

### Frontend Security
1. **Public Keys Only**: Only public Paystack key exposed to client
2. **No Direct DB Access**: All database operations through API routes
3. **XSS Prevention**: React automatically escapes output
4. **HTTPS**: Use HTTPS in production

## Payment Gateway Integration

### Paystack Script
Added to main layout (`src/app/layout.js`):
```html
<script src="https://js.paystack.co/v1/inline.js"></script>
```

### Paystack Popup
The payment popup is triggered using `PaystackPop.setup()` which:
- Opens secure payment iframe
- Handles card collection
- Returns transaction reference on success
- Provides callback for verification

## Testing

### Test Cards (Paystack Test Mode)
- **Success**: 4084084084084081
- **Insufficient Funds**: 5061020000000000063
- **Invalid CVV**: 4084080000000409

### Test Workflow
1. Use test API keys
2. Create test account
3. Click "Subscribe Now"
4. Use test card details
5. Complete payment
6. Verify transaction saves correctly
7. Check subscription status updates
8. Verify payment history displays

## Error Handling

### Common Errors and Solutions

1. **"No cookie found"**
   - User not authenticated
   - Solution: Redirect to login page

2. **"Verification failed"**
   - Invalid payment reference
   - Network error
   - Solution: Retry payment or contact support

3. **"No transaction found"**
   - User has not subscribed yet
   - Solution: Display "Free Trial" status

4. **Payment popup not opening**
   - Paystack script not loaded
   - Invalid public key
   - Solution: Check script tag and environment variables

## Future Enhancements

1. **Subscription Cancellation**: Implement cancel subscription flow
2. **Plan Upgrades**: Allow users to upgrade between plans
3. **Proration**: Handle mid-cycle plan changes
4. **Webhook Integration**: Implement Paystack webhooks for automatic renewal
5. **Invoice Generation**: Automatically generate PDF invoices
6. **Failed Payment Handling**: Send notifications for failed payments
7. **Subscription Pause**: Allow users to pause subscription
8. **Multiple Payment Methods**: Save multiple cards for user

## Maintenance

### Regular Tasks
1. Monitor failed transactions
2. Check subscription expiration dates
3. Review payment history for anomalies
4. Update Paystack keys when needed
5. Test payment flow monthly
6. Monitor API rate limits

### Monitoring Endpoints
- `/api/payments/all-transactions` - View all transactions
- Database: Check Transaction collection
- Paystack Dashboard: Monitor payments

## Support

For issues or questions:
1. Check error logs in terminal
2. Review Paystack dashboard
3. Check MongoDB transaction collection
4. Verify environment variables
5. Test with different browsers

## Conclusion

This Paystack integration provides a complete subscription management system with:
- Secure payment processing
- Automatic verification
- Real-time status updates
- Comprehensive payment history
- User-friendly interface

The system is production-ready and can be deployed with proper environment configuration.
