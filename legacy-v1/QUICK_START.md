# SIFT This - Quick Start Checklist ✅

Use this checklist to get your SIFT This platform live quickly!

## ⚡ 15-Minute Setup (Web Files Only)

If you want to get the basic app running NOW (without AI analysis):

### 1. Update Configuration (5 minutes)

- [ ] **Edit `firestore.rules`**
  - Replace `YOUR_ADMIN_EMAIL@gmail.com` with YOUR email (3 places: lines 6, 15, 24)

- [ ] **Edit `admin.html`**
  - Line ~171: Change `const ADMIN_EMAIL = "YOUR_ADMIN_EMAIL@gmail.com";` to YOUR email
  - Lines ~167-174: Replace Firebase config with YOUR project's config

- [ ] **Edit `index.html`**
  - Lines ~134-141: Replace Firebase config with YOUR project's config

**Get your Firebase config:**
1. Go to https://console.firebase.google.com
2. Select your project
3. Click ⚙️ → Project Settings
4. Scroll to "Your apps" → Web app
5. Copy the config object

### 2. Upload Files (5 minutes)

- [ ] Upload `index.html` to your web server
- [ ] Upload `admin.html` to your web server
- [ ] Test: Visit your site - buttons should work!

### 3. Publish Firestore Rules (2 minutes)

- [ ] Go to Firebase Console → Firestore Database → Rules tab
- [ ] Copy content from `firestore.rules`
- [ ] Paste and click "Publish"

### 4. Test Basic Features (3 minutes)

- [ ] Submit a teacher application
- [ ] Sign into admin.html
- [ ] Approve the teacher with a class code
- [ ] Submit a test link (without AI, it won't analyze yet)

**Basic app is now working!** Students can submit, you can approve manually.

---

## 🤖 Full Setup with AI Analysis (30-60 minutes)

Follow this if you want AI-powered SIFT analysis:

### Phase 1: Prepare (10 minutes)

- [ ] Upgrade Firebase to Blaze plan (billing required)
- [ ] Get Gemini API key from https://aistudio.google.com/app/apikey
- [ ] Install Firebase CLI: `npm install -g firebase-tools`
- [ ] Install Node.js if not installed: https://nodejs.org

### Phase 2: Deploy Function (20 minutes)

- [ ] Open terminal in project directory
- [ ] Run: `firebase login`
- [ ] Run: `firebase init functions` (select JavaScript)
- [ ] Run: `cd functions && npm install && cd ..`
- [ ] Run: `firebase functions:secrets:set GEMINI_API_KEY` (paste your key)
- [ ] Run: `firebase deploy --only functions`
- [ ] Copy the function URL from output

### Phase 3: Update & Deploy (10 minutes)

- [ ] Edit `admin.html` line ~315: Paste your function URL
- [ ] Re-upload `admin.html` to your server
- [ ] Test: Approve a pending link - AI analysis should work!

**Full app with AI is now working!**

---

## 📱 GitHub Setup (15 minutes)

- [ ] Create new repo on GitHub: https://github.com/new
- [ ] Name it `sift-this`
- [ ] Don't initialize with README (we have one)
- [ ] In your project folder:
  ```bash
  git init
  git add .
  git commit -m "Initial commit: SIFT This platform"
  git branch -M main
  git remote add origin https://github.com/YOUR_USERNAME/sift-this.git
  git push -u origin main
  ```

---

## 🎯 Priority Order

### Must Do First:
1. ✅ Update admin email in rules and code
2. ✅ Update Firebase config in both HTML files
3. ✅ Upload files and publish rules
4. ✅ Test basic functionality

### Do Next (for AI):
5. ✅ Get Gemini API key
6. ✅ Deploy Cloud Function
7. ✅ Test AI analysis

### Do Later:
8. ✅ Create GitHub repo
9. ✅ Customize About page
10. ✅ Share with other educators

---

## 🔍 Files You MUST Edit

### Critical (App won't work without these):

1. **firestore.rules** → Your admin email
2. **admin.html** → Your admin email + Firebase config
3. **index.html** → Firebase config

### Important (for AI analysis):

4. **admin.html** → Function URL (after deploying function)

### Optional (customization):

5. **index.html** → About page content
6. **functions/index.js** → AI prompt customization
7. **README.md** → Your information

---

## 🆘 Troubleshooting Quick Fixes

### Problem: Can't sign into admin
- Check: Admin email matches in rules AND admin.html
- Check: Rules are published in Firebase Console
- Check: Using correct Google account

### Problem: Can't submit links
- Check: Teacher has a class code assigned
- Check: Class code entered correctly
- Check: Firestore rules are published

### Problem: AI analysis fails
- Check: Function is deployed: `firebase deploy --only functions`
- Check: Function URL in admin.html is correct
- Check: Gemini API key is set: `firebase functions:secrets:access GEMINI_API_KEY`

### Problem: Gallery is empty
- Check: At least one link is approved (status: "approved")
- Check: Browser console for errors (F12)
- Check: Firestore rules allow reading approved items

---

## 📖 Where to Find Help

- **Setup:** Read `FIREBASE_FUNCTIONS_SETUP.md`
- **Deployment:** Read `DEPLOYMENT.md`
- **Everything:** Read `README.md`
- **Issues:** Create GitHub issue in your repo

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ You can sign into admin.html with your email
2. ✅ Teacher applications appear in admin panel
3. ✅ You can approve teachers and assign class codes
4. ✅ Students can submit links with class code
5. ✅ Pending links appear in admin panel
6. ✅ Clicking "Analyze & Approve" shows AI analysis
7. ✅ Approved links appear in public gallery
8. ✅ SIFT analysis displays with all 4 steps

---

## 🎉 Next Steps After Setup

- [ ] Test with a real classroom
- [ ] Gather feedback from students
- [ ] Customize the About page
- [ ] Add more media literacy resources
- [ ] Share your instance with other educators
- [ ] Contribute improvements back to the project

---

**Let's get started!** Follow the checklist from top to bottom, and you'll have SIFT This running in no time! 🚀
