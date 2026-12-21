# SIFT This - Current Status

## ✅ What's Working

- ✅ **Frontend:** Student interface (index.html) fully functional
- ✅ **Admin Panel:** Authentication, teacher management, password reset
- ✅ **Firebase:** Firestore database, authentication, security rules
- ✅ **Student Submissions:** Links can be submitted and stored
- ✅ **Teacher Management:** Create teachers, assign class codes
- ✅ **Gallery:** Displays approved items
- ✅ **Navigation:** Home/Admin/About pages working

## ⚠️ Known Issues

### AI Analysis Not Working (CRITICAL)

**Problem:** Cloud Function returns 500 error when trying to analyze media

**Error:** 
```
GoogleGenerativeAIError: [404 Not Found] models/gemini-1.5-flash is not found for API version v1
```

**What's Been Tried:**
- Changed model name from `gemini-1.5-flash` to `gemini-1.5-flash-latest` - still 404
- Changed to `gemini-pro` - still 404
- Changed to `models/gemini-1.5-flash` - still 404

**Root Cause:** The Gemini API model naming or endpoint has changed since the code was written. The `@google/generative-ai` npm package version may need updating, or the model names need to be verified against current API documentation.

**Function Location:** `functions/index.js` line ~50

**Workaround:** A simplified version (`index-simple.js`) was created that provides template-based SIFT analysis without AI. This works but doesn't analyze actual content.

## 🔧 How to Fix (For Future Contributors)

### Option 1: Fix Gemini Model Name
1. Check current available models: https://ai.google.dev/models/gemini
2. Update `functions/index.js` line 50 with correct model name
3. May need to update `@google/generative-ai` package version
4. Redeploy: `firebase deploy --only functions`

### Option 2: Use Gemini API Directly (Not SDK)
Instead of using the npm package, call the REST API directly:
```javascript
const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${API_KEY}`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({contents: [{parts: [{text: prompt}]}]})
});
```

### Option 3: Switch to Claude API (Anthropic)
Since the creator has Claude Pro access, could use Claude API instead:
- Endpoint: `https://api.anthropic.com/v1/messages`
- Model: `claude-sonnet-4-20250514`
- Would need Anthropic API key (separate from Claude Pro subscription)

## 📝 Configuration Needed Before Deployment

Before deploying to your own Firebase project, you MUST update:

### 1. Admin Email (3 locations)
- `firestore.rules` - lines 6, 15, 24
- `admin.html` - line ~171

### 2. Firebase Config (2 locations)
- `index.html` - lines ~134-141
- `admin.html` - lines ~167-174

Get your config from: Firebase Console → Project Settings → Your apps → Web app

### 3. Function URL (after deploying function)
- `admin.html` - line ~315

### 4. Gemini API Key
Set as Firebase secret:
```bash
firebase functions:secrets:set GEMINI_API_KEY
```

## 🧪 Testing Checklist

- [ ] Can submit teacher application
- [ ] Admin can sign in
- [ ] Can approve teacher and assign class code
- [ ] Student can submit link with class code
- [ ] Pending link appears in admin panel
- [ ] **[BROKEN]** AI analysis works when clicking "Analyze & Approve"
- [ ] Approved link appears in public gallery with full SIFT analysis

## 💡 Getting Help

**If you're trying to fix the AI analysis issue:**

1. Check the Cloud Function logs:
   ```bash
   firebase functions:log
   ```

2. Look for the exact error message after clicking "Analyze & Approve"

3. Check Gemini API documentation for current model names:
   - https://ai.google.dev/gemini-api/docs/models/gemini
   - https://ai.google.dev/api/rest

4. Verify your API key has access to the Gemini API:
   - Go to: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com
   - Make sure it's enabled for your project

5. Try the Gemini API directly in browser/Postman to verify model name

## 📧 Contact

Creator: Wes Fryer (wesfryer@gmail.com)
- Website: https://www.wesfryer.com
- GitHub: https://github.com/wfryer

---

**Last Updated:** February 3, 2026  
**Status:** Functional for manual approval, AI analysis needs fixing
