# Setting Up Your SIFT This GitHub Repository

## Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `sift-this`
3. Description: `A media literacy education platform using the SIFT method`
4. Choose: **Public** (so others can use it)
5. **DO NOT** initialize with README (we have one)
6. Click "Create repository"

## Step 2: Prepare Your Local Files

Your local working directory has sensitive info. We need TWO versions:

### Version A: GitHub (Sanitized - No Secrets)
Use the files from the outputs folder - they have placeholders instead of real credentials

### Version B: Your Production (With Real Credentials)
Keep your current `~/Desktop/sift-this` folder with real Firebase config for your live site

## Step 3: Push to GitHub

```bash
# Navigate to a NEW folder for GitHub version
cd ~/Desktop
mkdir sift-this-github
cd sift-this-github

# Copy the SANITIZED files from outputs
# (Download them from Claude or copy from ~/Downloads if you saved them)

# Initialize git
git init

# Add all files
git add .

# Make first commit
git commit -m "Initial commit: SIFT This media literacy platform

- Student submission interface
- Admin dashboard with teacher management  
- Firebase backend (Firestore + Authentication)
- Cloud Function for AI analysis (needs debugging)
- Complete documentation

Known issue: AI analysis Cloud Function returns 500 error.
See STATUS.md for details and how to fix."

# Connect to GitHub (replace YOUR_USERNAME)
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sift-this.git

# Push to GitHub
git push -u origin main
```

## Step 4: Add GitHub Topics/Tags

On your GitHub repo page:
1. Click the⚙️ gear icon next to "About"
2. Add topics: `media-literacy`, `education`, `firebase`, `gemini-ai`, `sift-method`, `misinformation`, `javascript`, `alpine-js`
3. Add website: `https://siftthis.wesfryer.com`
4. Save changes

## Step 5: Enable GitHub Issues

1. Go to Settings → Features
2. Check "Issues"
3. This allows others to report bugs or ask questions

## Step 6: Add a License (Optional but Recommended)

```bash
# In your sift-this-github folder
curl -o LICENSE https://raw.githubusercontent.com/licenses/license-templates/master/templates/mit.txt

# Edit LICENSE to add your name and year
nano LICENSE

# Commit
git add LICENSE
git commit -m "Add MIT license"
git push
```

## What's Safe to Share on GitHub?

### ✅ Safe (Already Sanitized)
- index.html (with placeholder Firebase config)
- admin.html (with placeholder Firebase config and admin email)
- firestore.rules (with placeholder admin email)
- functions/index.js (no secrets in code)
- functions/package.json
- All documentation files
- firebase.json, firestore.indexes.json
- .gitignore, .env.example

### ❌ Never Commit These
- Your actual Firebase API keys
- Your Gemini API key
- Your admin email (use placeholder)
- `.env` files with real values
- `node_modules/` folder
- `.firebaserc` file (has your project ID)

The `.gitignore` file already excludes these!

## For Gemini to Help Fix the AI Issue

You can share your GitHub repository link with Gemini and say:

> "I have a Cloud Function that's supposed to use the Gemini API to analyze media links, but it's returning a 500 error. The issue seems to be with the model name. Can you help me fix `functions/index.js` to use the correct Gemini API endpoint and model name? See STATUS.md for details on what I've already tried."

Then Gemini can:
- See your full code on GitHub
- Suggest the correct model name
- Provide a fixed version of `functions/index.js`
- No private credentials exposed!

## Maintaining Two Versions

### Your Production Site (~/Desktop/sift-this)
- Has your real Firebase credentials
- Has your real admin email
- This is what's deployed to siftthis.wesfryer.com
- **Never push this to GitHub!**

### GitHub Version (~/Desktop/sift-this-github)  
- Has placeholder credentials
- Public for others to learn from
- Others can fork and deploy their own version

### When You Update Code

1. Make changes in your production folder
2. Test on your live site
3. Copy the **code changes** (not credentials) to GitHub folder
4. Commit and push to GitHub

```bash
# Example: You fixed something in index.html
cp ~/Desktop/sift-this/index.html ~/Desktop/sift-this-github/index.html

# But then replace the Firebase config with placeholders again!
nano ~/Desktop/sift-this-github/index.html
# (Replace your real config with YOUR_FIREBASE_API_KEY, etc.)

# Then commit
cd ~/Desktop/sift-this-github
git add index.html
git commit -m "Fix: Description of what you fixed"
git push
```

## README Badges (Optional but Cool!)

Add these to the top of your README.md:

```markdown
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Firebase](https://img.shields.io/badge/Firebase-Ready-orange)
![AI](https://img.shields.io/badge/AI-Gemini-blue)
![Status](https://img.shields.io/badge/Status-Beta-yellowgreen)
```

## Next Steps After GitHub Push

1. **Share with other educators** - Tweet the link, share on LinkedIn
2. **Ask for help with AI issue** - Create a GitHub Issue or ask in a forum
3. **Get it working with Gemini** - Use Gemini Pro to debug the Cloud Function
4. **Add to your resume/portfolio** - You built a full-stack AI-powered education platform!

---

**Questions?** Open an issue on GitHub or email: wesfryer@gmail.com
