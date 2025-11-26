# Email Notifications Setup Guide

## Overview
SubSplitter uses **Supabase Edge Functions** and **Resend API** to send email reminders for upcoming subscription renewals.

## Features
- 📧 Automated email reminders 3 days before renewal
- 🎨 Beautiful HTML email templates
- 🆓 Free tier: 100 emails/day with Resend
- ⚡ Serverless with Supabase Edge Functions

## Setup Instructions

### 1. Get Resend API Key (Free)
1. Go to [Resend.com](https://resend.com)
2. Sign up for a free account
3. Verify your email domain (or use their test domain for development)
4. Go to **API Keys** and create a new key
5. Copy the API key

### 2. Deploy Edge Function to Supabase

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project (get project ref from Supabase dashboard)
supabase link --project-ref YOUR_PROJECT_REF

# Set the Resend API key as a secret
supabase secrets set RESEND_API_KEY=your_resend_api_key_here

# Deploy the edge function
supabase functions deploy send-reminder
```

### 3. Enable Email Reminders in App

The email reminder system is already integrated! It will:
- Check subscriptions daily
- Send emails 3 days before renewal
- Use the user's email from their Supabase Auth profile

### 4. Test the Function

You can test manually by clicking "Check Reminders" in the app menu, or run:

```bash
# Test locally
supabase functions serve send-reminder

# In another terminal, test with curl
curl -X POST http://localhost:54321/functions/v1/send-reminder \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "subscriptionName": "Netflix",
    "daysUntilRenewal": 3,
    "cost": 649,
    "currency": "INR"
  }'
```

## Email Template Preview

The emails include:
- ✨ Branded SubSplitter design
- 📅 Days until renewal
- 💰 Cost and currency
- 🔗 Link back to the app

## Customization

To customize the email template, edit:
`supabase/functions/send-reminder/index.ts`

Change the HTML in the `html` field to match your branding.

## Troubleshooting

**Emails not sending?**
- Check that `RESEND_API_KEY` is set correctly
- Verify your domain in Resend dashboard
- Check Supabase Edge Function logs: `supabase functions logs send-reminder`

**Rate limits?**
- Free tier: 100 emails/day
- Upgrade Resend plan if needed

## Alternative Email Providers

You can replace Resend with:
- SendGrid
- Mailgun
- AWS SES
- Postmark

Just update the API endpoint and authentication in `send-reminder/index.ts`.

---

**Note**: For production, set up a custom domain in Resend to avoid emails going to spam.
