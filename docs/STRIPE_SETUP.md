# Stripe Payment Integration Setup

This guide explains how to set up Stripe payment processing for the travel booking website.

## Prerequisites

1. **Stripe Account**: Create a free account at [stripe.com](https://stripe.com)
2. **API Keys**: Get your publishable and secret keys from the Stripe Dashboard

## Environment Variables

Create a `.env` file in your project root with the following variables:

```env
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here

# Other existing variables...
LITEAPI_API_KEY=your_liteapi_key_here
MAPBOX_ACCESS_TOKEN=your_mapbox_access_token_here
```

### Getting Your Stripe Keys

1. Log in to your [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API keys**
3. Copy your **Publishable key** (starts with `pk_test_` for test mode)
4. Reveal and copy your **Secret key** (starts with `sk_test_` for test mode)

## Test Cards

For testing payments, use these test card numbers:

| Card Number      | Brand      | Outcome            |
| ---------------- | ---------- | ------------------ |
| 4242424242424242 | Visa       | Success            |
| 4000000000000002 | Visa       | Card declined      |
| 4000000000009995 | Visa       | Insufficient funds |
| 5555555555554444 | Mastercard | Success            |

- **Expiry**: Use any future date (e.g., 12/25)
- **CVV**: Use any 3-digit number (e.g., 123)
- **ZIP**: Use any valid ZIP code (e.g., 12345)

## Features Implemented

### ✅ Secure Payment Processing

- **Stripe Elements**: Modern, secure payment forms
- **PCI Compliance**: No sensitive data touches your servers
- **3D Secure**: Automatic fraud protection
- **Multi-payment methods**: Cards, wallets, bank transfers

### ✅ Payment Flow

1. **Guest Information**: Collect customer details
2. **Payment Intent**: Create secure payment session
3. **Payment Confirmation**: Process payment with Stripe
4. **Booking Completion**: Confirm hotel reservation

### ✅ Error Handling

- Real-time validation
- Clear error messages
- Automatic retry logic
- Fallback error states

## File Structure

```
app/
├── components/
│   └── StripePaymentForm.vue       # Main Stripe payment component
├── composables/
│   └── useStripe.ts                # Stripe functionality composable
├── pages/
│   └── checkout.vue                # Updated checkout page
├── plugins/
│   └── stripe.client.ts            # Stripe initialization
└── server/api/stripe/
    └── create-payment-intent.post.ts # Payment intent API
```

## Usage Example

The Stripe payment form is automatically integrated into the checkout page:

```vue
<StripePaymentForm
	:amount="totalAmount"
	:guest-info="guestInfo"
	@payment-success="handlePaymentSuccess"
	@payment-error="handlePaymentError"
	@payment-processing="handlePaymentProcessing"
/>
```

## Going Live

When ready for production:

1. **Switch to Live Mode** in your Stripe Dashboard
2. **Get Live API Keys** (start with `pk_live_` and `sk_live_`)
3. **Update Environment Variables** with live keys
4. **Test with Real Cards** (small amounts recommended)
5. **Set up Webhooks** for payment confirmations (optional)

## Security Best Practices

- ✅ **Never log payment data** in your application
- ✅ **Use HTTPS** in production (required by Stripe)
- ✅ **Validate on server-side** all payment amounts
- ✅ **Use webhook signatures** to verify webhook authenticity
- ✅ **Keep API keys secret** - never commit to version control

## Troubleshooting

### Common Issues

**"Stripe not initialized"**

- Check your `STRIPE_PUBLISHABLE_KEY` environment variable
- Ensure the Stripe plugin is loaded properly

**"Payment intent creation failed"**

- Verify your `STRIPE_SECRET_KEY` environment variable
- Check server console for detailed error messages

**"Elements not mounting"**

- Ensure the DOM element exists when mounting
- Check for JavaScript errors in browser console

### Debugging

Enable debug mode by setting in your browser console:

```javascript
localStorage.setItem('stripe_debug', 'true');
```

## Support

- **Stripe Documentation**: [stripe.com/docs](https://stripe.com/docs)
- **Stripe Support**: Available in your Dashboard
- **Test Mode**: Always test thoroughly before going live

## Next Steps

1. **Webhooks**: Set up payment confirmation webhooks
2. **Subscriptions**: Add recurring payment support
3. **Multi-currency**: Support international payments
4. **Saved Cards**: Allow customers to save payment methods
