# Firebase Cloud Functions Deployment Guide

This guide walks you through deploying the AI analysis function to Firebase.

## Prerequisites

✅ You have completed the main README setup
✅ Firebase CLI is installed: `npm install -g firebase-tools`
✅ You have a Google Cloud account
✅ Your Firebase project exists

## Step 1: Upgrade to Blaze Plan

Cloud Functions require the Blaze (pay-as-you-go) plan.

1. Go to https://console.firebase.google.com
2. Select your "sift-this" project
3. Click the ⚙️ gear icon → Usage and billing
4. Click "Modify plan"
5. Select "Blaze (Pay as you go)"
6. Add a billing account (credit card required)

**Don't worry about costs:**
- 2 million function invocations/month are FREE
- Gemini API is FREE within rate limits (1500 requests/day)
- A typical classroom costs $0-5/month

## Step 2: Enable Required APIs

Go to Google Cloud Console: https://console.cloud.google.com

1. Select your Firebase project from the dropdown
2. Go to "APIs & Services" → "Enable APIs and Services"
3. Enable these APIs:
   - **Cloud Functions API**
   - **Cloud Build API**
   - **Generative Language API** (for Gemini)

## Step 3: Get Gemini API Key

1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API key"
3. Select your Firebase project
4. Copy the API key (keep it secure!)

## Step 4: Set Up Firebase Functions

In your project directory:

```bash
# Make sure you're in the project root
cd sift-this

# Login to Firebase (if not already)
firebase login

# Initialize functions (if not already done)
firebase init functions

# Select:
# - JavaScript
# - ESLint: No (or Yes if you prefer)
# - Install dependencies: Yes
```

## Step 5: Install Dependencies

```bash
cd functions
npm install
cd ..
```

This installs:
- `firebase-admin` - Firebase SDK
- `firebase-functions` - Cloud Functions framework
- `@google/generative-ai` - Gemini API client

## Step 6: Store API Key as Secret

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

When prompted, paste your Gemini API key.

**Why secrets?**
- API keys are never in your code
- Secrets are encrypted at rest
- Only your deployed functions can access them

## Step 7: Deploy the Function

```bash
firebase deploy --only functions
```

This takes 2-5 minutes. You'll see:

```
✔  functions[us-central1-analyzeSiftMedia] Successful create operation.
Function URL: https://us-central1-sift-this.cloudfunctions.net/analyzeSiftMedia
```

**Copy this URL!** You'll need it in the next step.

## Step 8: Update admin.html

Edit `admin.html` and find line ~315:

```javascript
const functionUrl = `https://us-central1-sift-this.cloudfunctions.net/analyzeSiftMedia`;
```

Replace with YOUR function URL from Step 7.

## Step 9: Re-deploy Your Website

**If using Firebase Hosting:**
```bash
firebase deploy --only hosting
```

**If using your own server:**
Upload the updated `admin.html` via FTP/cPanel/SSH.

## Step 10: Test It!

1. Go to your admin panel
2. Sign in with Google
3. Find a pending submission
4. Click "🤖 Analyze & Approve"
5. Wait 10-30 seconds
6. Check the gallery - the AI analysis should appear!

## Troubleshooting

### Error: "Billing account not configured"
**Solution:** Make sure you upgraded to Blaze plan in Step 1

### Error: "Function not found"
**Solution:** 
- Verify deployment succeeded: `firebase deploy --only functions`
- Check function URL matches in admin.html
- Wait 2-3 minutes after deployment

### Error: "GEMINI_API_KEY not found"
**Solution:**
```bash
# List secrets to verify it exists
firebase functions:secrets:access GEMINI_API_KEY

# If missing, set it again
firebase functions:secrets:set GEMINI_API_KEY
```

### Error: "API not enabled"
**Solution:** Go to Google Cloud Console and enable:
- Cloud Functions API
- Cloud Build API  
- Generative Language API

### Function takes too long / times out
**Solution:** Functions have a 60-second timeout by default. If analyzing complex content takes longer, increase the timeout in `functions/index.js`:

```javascript
exports.analyzeSiftMedia = onRequest({
  cors: true,
  secrets: ["GEMINI_API_KEY"],
  timeoutSeconds: 120, // ← Add this line
}, async (req, res) => {
  // ... rest of function
});
```

Then redeploy: `firebase deploy --only functions`

### "Permission denied" when calling function
**Solution:** The function has CORS enabled and should accept requests from any origin. If issues persist, check Cloud Functions logs:

```bash
firebase functions:log
```

## View Function Logs

To see what's happening inside your function:

```bash
# Stream live logs
firebase functions:log --follow

# View recent logs
firebase functions:log --limit 50
```

Logs show:
- When function is called
- Gemini API responses
- Errors and warnings
- Performance metrics

## Update the Function

When you modify `functions/index.js`:

```bash
firebase deploy --only functions
```

Changes take effect immediately (no need to restart anything).

## Function Performance

Monitor your function at:
https://console.firebase.google.com → Functions → analyzeSiftMedia

See:
- ⚡ Invocation count
- ⏱️ Average execution time
- 💰 Estimated costs
- ❌ Error rate

## Cost Management

Set up budget alerts:

1. Go to Google Cloud Console → Billing
2. Click "Budgets & alerts"
3. Create budget: $10/month (plenty for classroom use)
4. Set email alerts at 50%, 90%, 100%

## Backup & Version Control

Your function code should be in Git:

```bash
git add functions/
git commit -m "Add AI analysis function"
git push
```

This way you can:
- Roll back if needed
- Track changes
- Share with other developers

## Next Steps

✅ Function is deployed and working!

Now you can:
- Analyze media submissions with AI
- Customize the SIFT analysis prompt in `functions/index.js`
- Add more function capabilities (email notifications, etc.)
- Monitor usage and costs

## Getting Help

- **Firebase Functions Docs:** https://firebase.google.com/docs/functions
- **Gemini API Docs:** https://ai.google.dev/docs
- **Project Issues:** https://github.com/wfryer/sift-this/issues

---

**Deployment Complete! 🎉**

Your SIFT This platform now has AI-powered media analysis!
