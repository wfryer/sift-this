# SIFT This 🧠

A media literacy education platform that helps students analyze viral content using the SIFT method: **Stop, Investigate, Find trusted sources, and Trace claims**.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Firebase](https://img.shields.io/badge/Firebase-enabled-orange.svg)
![AI](https://img.shields.io/badge/AI-Gemini-purple.svg)

**Live Demo:** [siftthis.wesfryer.com](https://siftthis.wesfryer.com)

---

## 🎯 What is SIFT This?

SIFT This is an educational tool for teaching media literacy in middle and high school classrooms. Students submit links to viral content they encounter online, and AI analyzes it using the SIFT framework to help identify potential misinformation.

### The SIFT Method

- **🛑 STOP** - Don't share or believe content immediately
- **🔍 INVESTIGATE** the source - Who created this?
- **📰 FIND** trusted coverage - What do reliable sources say?
- **🔗 TRACE** claims to the original context - Where did this come from?

---

## ✨ Features

### For Students
- Submit viral media links (TikTok, YouTube, social media posts)
- Learn from AI-powered SIFT analysis
- View gallery of analyzed content
- See credibility flags and teaching moments

### For Teachers
- Get a class code to manage student submissions
- Review and approve submissions before they go live
- Build a curated gallery of examples for discussion
- Reset student passwords
- Full admin dashboard

### For Administrators
- AI-powered content analysis using Google Gemini
- Secure teacher authentication
- Manage all submissions and users
- Firebase backend for scalability

---

## 🏗️ Tech Stack

- **Frontend:** HTML, Alpine.js, Tailwind CSS
- **Backend:** Firebase (Firestore, Authentication, Cloud Functions)
- **AI:** Google Gemini API (free tier)
- **Hosting:** Any static host (VPS, GitHub Pages, Netlify, etc.)

---

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **Firebase CLI** - Install with: `npm install -g firebase-tools`
3. **Google Cloud Account** - [Sign up](https://console.cloud.google.com/)
4. **Git** - [Download](https://git-scm.com/)

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/wfryer/sift-this.git
cd sift-this
```

#### 2. Set Up Firebase Project

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Select these options:
# - Firestore
# - Functions
# - Hosting (optional)

# Choose "Use an existing project" and select your Firebase project
```

#### 3. Configure Firebase

Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com):

1. **Create Project** named "sift-this"
2. **Enable Firestore Database:**
   - Go to Firestore Database → Create Database
   - Start in production mode
   - Choose location (us-central or closest to you)

3. **Enable Google Authentication:**
   - Go to Authentication → Get Started
   - Enable Google sign-in provider
   - Add your domain to authorized domains

4. **Set Firestore Security Rules:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Teachers - public read, admin write
    match /teachers/{teacherId} {
      allow read: if true;
      allow create, update, delete: if request.auth != null 
        && request.auth.token.email == 'YOUR_ADMIN_EMAIL@gmail.com';
    }
    
    // Media items - public reads approved, anyone creates pending, admin manages all
    match /media_items/{itemId} {
      allow read: if resource.data.status == 'approved';
      allow create: if request.resource.data.status == 'pending';
      allow read, update, delete: if request.auth != null 
        && request.auth.token.email == 'YOUR_ADMIN_EMAIL@gmail.com';
    }
    
    // Teacher applications - anyone creates, admin manages
    match /teacher_applications/{appId} {
      allow create: if true;
      allow read, update, delete: if request.auth != null 
        && request.auth.token.email == 'YOUR_ADMIN_EMAIL@gmail.com';
    }
  }
}
```

**Important:** Replace `YOUR_ADMIN_EMAIL@gmail.com` with your actual admin email in BOTH the security rules AND in `admin.html` (line ~171).

#### 4. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create an API key (free tier: 15 requests/min, 1500/day)
3. Save it securely

#### 5. Configure Firebase Functions

```bash
cd functions
npm install
cd ..
```

Set your Gemini API key as a Firebase secret:

```bash
firebase functions:secrets:set GEMINI_API_KEY
# Paste your API key when prompted
```

#### 6. Update Configuration in HTML Files

Edit `index.html` and `admin.html` - replace the Firebase config with your project's config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

Find your config at: Firebase Console → Project Settings → General → Your apps → Web app

#### 7. Deploy Firebase Functions

```bash
# Upgrade to Blaze plan (required for Cloud Functions)
# You'll only pay for usage beyond free tier

firebase deploy --only functions
```

After deployment, note the function URL (will be like: `https://us-central1-YOUR_PROJECT.cloudfunctions.net/analyzeSiftMedia`)

Update the URL in `admin.html` (line ~315):
```javascript
const functionUrl = `https://us-central1-YOUR_PROJECT.cloudfunctions.net/analyzeSiftMedia`;
```

#### 8. Deploy Web Files

**Option A: Firebase Hosting**
```bash
firebase deploy --only hosting
```

**Option B: Your Own Server**
Upload `index.html` and `admin.html` to your web server via FTP, cPanel, or SSH.

---

## 🎓 Usage Guide

### For Teachers

1. **Sign Up:**
   - Go to your SIFT This site
   - Click "Teacher Sign-up"
   - Fill in your information
   - Wait for admin approval

2. **Get Your Class Code:**
   - After approval, you'll receive a class code
   - Share this code with your students

3. **Review Submissions:**
   - Click "🔧 Admin" (sign in with Google)
   - See pending submissions
   - Click "🤖 Analyze & Approve" to run AI analysis
   - Approved items appear in public gallery

### For Students

1. **Submit a Link:**
   - Click "Submit Link"
   - Paste the URL of viral content
   - Enter where you found it
   - Select your teacher and enter class code
   - Submit!

2. **Learn from the Gallery:**
   - Browse approved submissions
   - Read AI SIFT analysis
   - Look for credibility flags
   - Discuss in class

### For Admins

1. **Manage Teachers:**
   - Approve teacher applications
   - Assign class codes
   - Reset passwords
   - Delete teachers

2. **Manage Content:**
   - Review pending submissions
   - Run AI analysis
   - Approve or reject content
   - Build educational gallery

---

## 🔧 Configuration

### Admin Email

Update in TWO places:

1. **Firestore Rules** (`firestore.rules`)
2. **admin.html** (line ~171): `const ADMIN_EMAIL = "your@email.com";`

### Gemini API

Free tier limits:
- 15 requests per minute
- 1,500 requests per day
- 1 million tokens per month

Perfect for classroom use! Upgrade to paid tier if needed.

### Firebase Costs

**Free Tier (Spark Plan):**
- ✅ Firestore: 50k reads, 20k writes/day
- ✅ Authentication: Unlimited
- ❌ Cloud Functions: Not available

**Blaze Plan (Pay-as-you-go):**
- ✅ Cloud Functions: 2M invocations/month free
- ✅ Gemini API: Free within rate limits
- 💰 Only pay if you exceed free limits

For a typical classroom (30 students, 50 submissions/month):
- **Cost: ~$0-5/month** (usually $0 with free tiers)

---

## 📂 Project Structure

```
sift-this/
├── index.html              # Public student interface
├── admin.html              # Admin dashboard
├── functions/
│   ├── index.js           # Cloud Function for AI analysis
│   └── package.json       # Function dependencies
├── firestore.rules        # Security rules
├── firebase.json          # Firebase config
├── .firebaserc           # Firebase project ID
└── README.md             # This file
```

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

### Development Guidelines

- Keep code simple and educational
- Comment liberally for teacher-developers
- Test with student accounts
- Follow existing code style
- Update README for new features

---

## 🐛 Troubleshooting

### "Missing or insufficient permissions"
- Check Firestore rules are published
- Verify admin email matches in rules AND code
- Make sure you're signed in with correct Google account

### "Cloud Function not found"
- Verify function is deployed: `firebase deploy --only functions`
- Check function URL in admin.html matches deployed URL
- Ensure Blaze plan is enabled

### "Gemini API error"
- Verify API key is set: `firebase functions:secrets:access GEMINI_API_KEY`
- Check you haven't exceeded rate limits
- Confirm API key has Gemini API enabled

### Index building stuck
- Wait 5-10 minutes - indexes can take time
- Check Firebase Console → Firestore → Indexes tab
- Create missing indexes manually if needed

### Students can't submit
- Verify teacher has a class code
- Check class code matches exactly
- Confirm Firestore rules allow creates

---

## 📚 Resources

### Media Literacy
- [SIFT Method by Mike Caulfield](https://www.mediaeducationlab.com/sift)
- [News Literacy Project](https://newslit.org/)
- [Media Literacy Week](https://medialiteracyweek.us/)

### Technical Documentation
- [Firebase Documentation](https://firebase.google.com/docs)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Alpine.js Documentation](https://alpinejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

---

## 📝 License

MIT License - see LICENSE file for details

---

## 👨‍🏫 About the Creator

Created by [Wes Fryer](https://www.wesfryer.com), a middle school STEM and media literacy teacher at Providence Day School in Charlotte, NC. Wes teaches coding, Minecraft, and media literacy in 13 IDEAS summer camps.

**Connect:**
- Website: [wesfryer.com](https://www.wesfryer.com)
- GitHub: [@wfryer](https://github.com/wfryer)
- Twitter: [@wfryer](https://twitter.com/wfryer)

---

## 🙏 Acknowledgments

- Mike Caulfield for the SIFT method
- Students at Providence Day School for testing
- The media literacy education community
- Firebase and Google AI teams

---

## ⚠️ Important Notes

- **AI Disclaimer:** AI analysis can make mistakes. Always verify important information with trusted sources.
- **Privacy:** This is an educational tool. Don't collect unnecessary student data.
- **Age Restrictions:** Follow COPPA guidelines if using with students under 13.
- **Content Moderation:** Review all submissions before making them public.

---

## 🗺️ Roadmap

- [ ] Student authentication (optional mode)
- [ ] Export gallery as PDF/CSV
- [ ] Email notifications for teacher approvals
- [ ] Multi-language support
- [ ] Mobile app version
- [ ] Integration with Google Classroom
- [ ] Advanced analytics dashboard
- [ ] Batch AI analysis

---

## 💬 Support

- **Issues:** [GitHub Issues](https://github.com/wfryer/sift-this/issues)
- **Discussions:** [GitHub Discussions](https://github.com/wfryer/sift-this/discussions)
- **Email:** wes@wesfryer.com

---

Made with ❤️ for media literacy education
