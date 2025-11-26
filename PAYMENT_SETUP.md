# Payment Integration Setup Guide

## Overview
SubSplitter supports **Razorpay** payment integration, allowing roommates to pay their share of subscriptions directly through the app.

## Features
- 💳 Secure payment processing
- 🇮🇳 Supports UPI, Cards, Net Banking, Wallets
- ✅ Automatic payment verification
- 📧 Payment receipts
- 🔒 PCI DSS compliant

## Setup Instructions

### 1. Create Razorpay Account (Free for Testing)

1. Go to [Razorpay.com](https://razorpay.com)
2. Sign up for a free account
3. Complete KYC verification (for production)
4. Go to **Settings** → **API Keys**
5. Generate **Test Mode** keys for development
6. Copy **Key ID** and **Key Secret**

### 2. Configure Environment Variables

Create/update `.env.local` in your project root:

```bash
# Razorpay Keys (Test Mode)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_key_here
```

**Important**: Never commit `.env.local` to git!

### 3. Deploy Supabase Edge Functions

```bash
# Set Razorpay secrets in Supabase
supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
supabase secrets set RAZORPAY_KEY_SECRET=your_secret_key_here

# Deploy payment functions
supabase functions deploy create-payment-order
supabase functions deploy verify-payment
```

### 4. Enable Payment Features in App

The payment integration is ready to use! Features include:

- **Pay Now Button**: Roommates can pay their share
- **Payment History**: Track all payments
- **Auto-verification**: Payments are verified server-side
- **Receipt Generation**: Automatic payment receipts

## Usage Example

```typescript
import { useRazorpay, loadRazorpayScript } from '@/lib/useRazorpay';

function PaymentButton() {
  const { initializePayment, loading } = useRazorpay();

  const handlePayment = async () => {
    // Load Razorpay script
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      alert('Failed to load payment gateway');
      return;
    }

    // Initialize payment
    await initializePayment({
      amount: 500, // in INR
      currency: 'INR',
      subscriptionName: 'Netflix',
      roommateEmail: 'roommate@example.com',
      roommateName: 'John Doe'
    });
  };

  return (
    <button onClick={handlePayment} disabled={loading}>
      {loading ? 'Processing...' : 'Pay Now'}
    </button>
  );
}
```

## Testing

### Test Cards (Razorpay Test Mode)

**Successful Payment:**
- Card: 4111 1111 1111 1111
- CVV: Any 3 digits
- Expiry: Any future date

**Failed Payment:**
- Card: 4000 0000 0000 0002

### Test UPI IDs
- success@razorpay
- failure@razorpay

## Production Checklist

Before going live:

1. ✅ Complete Razorpay KYC verification
2. ✅ Switch to **Live Mode** keys
3. ✅ Update environment variables with live keys
4. ✅ Test with small real transactions
5. ✅ Set up webhooks for payment notifications
6. ✅ Configure refund policies
7. ✅ Add terms & conditions

## Webhooks (Optional but Recommended)

Set up webhooks to receive real-time payment updates:

1. Go to Razorpay Dashboard → **Webhooks**
2. Add webhook URL: `https://your-project.supabase.co/functions/v1/payment-webhook`
3. Select events: `payment.captured`, `payment.failed`
4. Save webhook secret

## Alternative Payment Gateways

You can replace Razorpay with:

### Stripe (International)
- Better for global payments
- More features
- Higher fees in India

### PayU (India)
- Popular in India
- Similar pricing to Razorpay

### Paytm (India)
- UPI-focused
- Good for small transactions

## Pricing

**Razorpay Fees:**
- Domestic Cards: 2%
- International Cards: 3%
- UPI: 0% (limited time)
- Net Banking: 2%

**No setup fees or monthly charges**

## Security Best Practices

1. **Never expose Key Secret** in frontend code
2. **Always verify payments** on the server
3. **Use HTTPS** in production
4. **Implement rate limiting** to prevent abuse
5. **Log all transactions** for audit trail

## Troubleshooting

**Payment fails immediately:**
- Check if Razorpay script loaded (`window.Razorpay`)
- Verify API keys are correct
- Check browser console for errors

**Payment succeeds but verification fails:**
- Check webhook signature verification
- Ensure Key Secret is set correctly in Supabase
- Check Edge Function logs

**"Key ID is invalid" error:**
- Verify you're using the correct mode (Test/Live)
- Check environment variables are loaded

## Support

- Razorpay Docs: https://razorpay.com/docs/
- Razorpay Support: support@razorpay.com
- Test Dashboard: https://dashboard.razorpay.com/test/

---

**Note**: Always test thoroughly in Test Mode before switching to Live Mode!
