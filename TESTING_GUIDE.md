# SubSplitter - Complete Testing Guide

## 🎉 All Features Implemented!

This guide will help you test all the new features we've added to SubSplitter.

---

## ✅ Quick Wins Features

### 1. Auto-detect System Theme
**How to test:**
1. Open your OS settings
2. Change system theme (Dark/Light)
3. Refresh SubSplitter
4. App should match your system theme automatically

**Expected:** App theme matches OS theme on first load

---

### 2. Enhanced Search & Filters
**How to test:**
1. Add several subscriptions
2. Use search bar to find by name
3. Filter by category (Entertainment, Utilities, etc.)
4. Try sorting options:
   - Sort by Date
   - Sort by Name (A-Z)
   - Sort by Cost (High to Low)

**Expected:** Subscriptions filter and sort correctly

---

### 3. Quick Stats Dashboard
**How to test:**
1. Add multiple subscriptions
2. Check the 4 stat cards:
   - 💰 Total Monthly
   - 💸 Most Expensive
   - 📅 Due This Week
   - 📊 Active Subs

**Expected:** Stats update in real-time as you add/edit subscriptions

---

### 4. Subscription Templates
**How to test:**
1. Click "⚡ Templates" button
2. Select a template (Netflix, Spotify, etc.)
3. Modal should pre-fill with template data
4. Adjust if needed and save

**Expected:** Quick add with pre-filled data

---

### 5. Keyboard Navigation
**How to test:**
1. Press **N** → Should open "Add New" modal
2. Press **T** → Should open Templates modal
3. Press **ESC** → Should close any open modal
4. Press **?** → Should show keyboard shortcuts help

**Expected:** All shortcuts work without clicking

---

## 🚀 High-Impact Features

### 1. Real Currency Conversion API
**How to test:**
1. Add subscription in USD/EUR/GBP
2. Check console logs for "Exchange rates updated"
3. View total cost (should convert to INR)
4. Compare with actual exchange rates

**Expected:** Live exchange rates from API

**API Used:** exchangerate-api.com (free tier)

---

### 2. Advanced Analytics
**How to test:**
1. Navigate to Analytics page (📈 in menu)
2. Check all charts:
   - **Pie Chart**: Spending by Category
   - **Bar Chart**: Spending Trends (6 months)
   - **Savings Calculator**: Shows yearly savings if cancelled
   - **Budget Tracking**: Set limits and see progress bars
   - **Share per Person**: Bar chart
3. Click "📥 Export CSV" to download report

**Expected:** All charts render with your data

---

### 3. Email Notifications (Requires Setup)
**How to test:**
1. Follow `EMAIL_SETUP.md` to configure Resend API
2. Deploy Edge Function
3. Click "Check Reminders" in menu
4. Should send emails for subscriptions due in 3 days

**Expected:** Email sent to your inbox

**Setup Required:**
- Resend API account (free)
- Deploy Supabase Edge Function
- See `EMAIL_SETUP.md` for details

---

### 4. Recurring Expense Tracking
**How to test:**
1. Add a subscription with past renewal date
2. Wait for auto-renewal (or refresh page)
3. Check History page for "Auto-renewed" logs
4. Subscription date should update to next cycle

**Expected:** Automatic renewal date updates

**How it works:**
- Checks daily for past-due subscriptions
- Updates renewal date based on cycle (monthly/yearly/weekly)
- Logs renewal in history

---

### 5. Payment Integration (Requires Setup)
**How to test:**
1. Follow `PAYMENT_SETUP.md` to configure Razorpay
2. Add Razorpay keys to `.env.local`
3. Deploy payment Edge Functions
4. Use "Pay Now" feature (when implemented in UI)
5. Test with Razorpay test cards

**Expected:** Payment modal opens, processes payment

**Setup Required:**
- Razorpay account (free test mode)
- Deploy Supabase Edge Functions
- See `PAYMENT_SETUP.md` for details

---

## 🧪 Complete Testing Checklist

### Authentication
- [ ] Sign up with new email
- [ ] Verify email confirmation
- [ ] Log in with existing account
- [ ] Log out redirects to login page
- [ ] Theme persists across sessions

### Subscriptions
- [ ] Add new subscription manually
- [ ] Add subscription from template
- [ ] Edit existing subscription
- [ ] Delete subscription
- [ ] Upload receipt image
- [ ] View receipt
- [ ] Search subscriptions
- [ ] Filter by category
- [ ] Sort by name/cost/date

### Roommates
- [ ] Add roommate
- [ ] Edit roommate details
- [ ] Delete roommate
- [ ] Share subscription with roommates
- [ ] Toggle paid status

### Dashboard
- [ ] Quick stats show correct numbers
- [ ] Spending breakdown displays
- [ ] Category spending accurate
- [ ] Theme toggle works (light/dark)

### Analytics
- [ ] Pie chart renders
- [ ] Bar charts render
- [ ] Savings calculator shows correct amounts
- [ ] Budget tracking works
- [ ] CSV export downloads

### Calendar
- [ ] Shows all subscriptions
- [ ] Correct renewal dates
- [ ] Visual indicators for upcoming renewals

### Settlement
- [ ] Shows who owes whom
- [ ] Correct split calculations
- [ ] Mark as paid functionality

### History
- [ ] Shows all activity logs
- [ ] Correct timestamps
- [ ] Filter by type (payment/update/system)

### Backup/Restore
- [ ] Backup data to cloud
- [ ] Restore data from cloud
- [ ] Data persists after logout

---

## 🐛 Known Issues & Limitations

### Current Limitations:
1. **Email Notifications**: Requires manual setup (see EMAIL_SETUP.md)
2. **Payment Integration**: Requires Razorpay account (see PAYMENT_SETUP.md)
3. **Spending Trends**: Uses simulated data (can be enhanced with real historical data)
4. **Currency Conversion**: Updates every 24 hours (not real-time)

### Future Enhancements:
- Mobile app (React Native/Capacitor)
- Push notifications
- In-app chat between roommates
- AI-powered subscription recommendations
- Duplicate subscription detection
- Bill splitting with photos (OCR)

---

## 📊 Performance Testing

### Load Testing:
1. Add 50+ subscriptions
2. Check dashboard load time
3. Test search/filter performance
4. Verify analytics charts render

**Expected:** App should remain responsive

### Mobile Testing:
1. Test on mobile browser
2. Check responsive design
3. Verify touch interactions
4. Test modals on small screens

---

## 🔒 Security Testing

### Test Security Features:
- [ ] Can't access dashboard without login
- [ ] Can't view other users' data
- [ ] RLS policies working in Supabase
- [ ] API keys not exposed in frontend
- [ ] Payment verification on server-side

---

## 📝 Test Scenarios

### Scenario 1: New User Onboarding
1. Sign up as new user
2. See demo tour (if no subscriptions)
3. Add first subscription from template
4. Add roommate
5. Share subscription with roommate
6. Check analytics

### Scenario 2: Monthly Workflow
1. Log in at start of month
2. Check upcoming renewals (Calendar)
3. Review spending (Analytics)
4. Mark roommates as paid (Settlement)
5. Export report (CSV)

### Scenario 3: Subscription Management
1. Add new subscription
2. Upload receipt
3. Share with roommates
4. Edit cost/date
5. Delete old subscription

---

## 🎯 Success Criteria

All features working correctly if:
- ✅ No console errors
- ✅ Data persists in Supabase
- ✅ Theme switching works
- ✅ All charts render
- ✅ Search/filter/sort functional
- ✅ Keyboard shortcuts work
- ✅ Mobile responsive
- ✅ Auto-renewal working

---

## 📞 Need Help?

If you encounter issues:
1. Check browser console for errors
2. Verify Supabase connection
3. Check environment variables
4. Review setup guides (EMAIL_SETUP.md, PAYMENT_SETUP.md)
5. Clear browser cache and retry

---

## 🚀 Ready to Deploy?

Before deploying to production:
1. ✅ Test all features thoroughly
2. ✅ Set up email notifications (optional)
3. ✅ Configure payment gateway (optional)
4. ✅ Update environment variables for production
5. ✅ Enable Supabase RLS policies
6. ✅ Set up custom domain
7. ✅ Configure SSL certificate

---

**Happy Testing! 🎉**
