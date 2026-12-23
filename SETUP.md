# Setting up SIFT This version 2

These steps connect the new site to the existing Firebase project **sift-this** (project ID `sift-this`) and put it on siftthis.wesfryer.com. Do them one at a time, and check each result before going on.

Never paste a password, API key or secret into a chat or a GitHub file. When a command asks for a secret, type or paste it into the terminal only.

## Part 1: Check the Google side (in a browser)

### Step 1: Confirm billing is current

**Why:** Google sent notices in 2026 about a past-due payment on this project's billing account and about a suspended billing account. Cloud Functions and Cloud Storage stop working if billing is not active.

1. Open the [Firebase console](https://console.firebase.google.com) and choose **sift-this**.
2. Click the gear icon, then **Usage and billing**, then **Details and settings**.
3. Check that the plan says **Blaze** and that the billing account shows no warning. If there is a warning, follow its link to fix the payment method.

### Step 2: Confirm Google sign-in still works

**Why:** Google cleaned up unused sign-in clients in this project in October and November 2026, and later said some were listed by mistake. The quickest test is to sign in on the current site before replacing it.

1. Go to `https://siftthis.wesfryer.com/admin.html` and sign in with Google.
2. If sign-in works, you are done with this step.
3. If it fails, open **Authentication**, then **Sign-in method** in the Firebase console, and check that **Google** is enabled. Then open **Settings**, then **Authorized domains**, and check that `siftthis.wesfryer.com` and `localhost` are listed.

### Step 3: Turn on Cloud Storage

**Why:** Screenshots are saved in Cloud Storage. It must exist before the server code is deployed, because one function runs whenever a screenshot is uploaded.

1. In the Firebase console, open **Build**, then **Storage**, then **Get started**.
2. Choose **production mode** (the project's own rules replace the defaults in Step 10).
3. For the location, choose the **No cost location** option and change it to **US-CENTRAL1**, the same region as the server code. No-cost buckets get 5 GB stored and 100 GB downloaded each month.

## Part 2: Deploy from your laptop (in Terminal)

### Step 4: Check Node.js

**What it does:** shows which version of Node.js is installed. The Firebase tools and the server code need version 22 or newer.

```
node -v
```

If it prints `v22` or higher, go on. If not, install the current LTS version from [nodejs.org](https://nodejs.org).

### Step 5: Install the Firebase tools and sign in

**What it does:** the first command installs the `firebase` command. The second opens a browser so you can sign in with the Google account that owns the project.

```
npm install -g firebase-tools
firebase login
```

### Step 6: Get the new code

**What it does:** downloads the repository and switches to the branch with version 2. The live site does not change until you upload files in Step 15.

```
git clone https://github.com/wfryer/sift-this.git
cd sift-this
git switch v2-ad-library
```

If you already have a copy of the repository, run `git fetch` and `git switch v2-ad-library` inside it instead.

### Step 7: Point the tools at the project

**What it does:** tells the Firebase tools which project to deploy to, so nothing goes to the wrong place.

```
firebase use sift-this
```

### Step 8: Install the server packages

**What it does:** downloads the packages the server code uses. The deploy tool reads them on your laptop before it uploads the code.

```
npm ci --prefix functions
```

### Step 9: Check the Gemini key

**What it does:** lists the saved versions of the Gemini key without showing the key itself. Version 1 already saved it as a secret named `GEMINI_API_KEY`, and version 2 uses the same name.

```
firebase functions:secrets:get GEMINI_API_KEY
```

If it lists at least one enabled version, go on. If it says the secret was not found, run `firebase functions:secrets:set GEMINI_API_KEY` and paste the key from [Google AI Studio](https://aistudio.google.com/apikey) when the terminal asks for it.

If Google AI Studio shows the key's billing tier as suspended, the "Draft the write-up with AI" button will show an error, but everything else on the site still works and contributors can write the fields themselves.

### Step 10: Deploy the security rules

**What it does:** uploads the rules that decide who can read and write each kind of data, plus the indexes that searches need.

```
firebase deploy --only firestore,storage
```

* If it asks to let Storage rules read Firestore, answer **yes**. The screenshot rules check that the uploader is an approved contributor.
* This replaces the version 1 rules, so the old site stops saving new submissions. Its old data stays in Firestore untouched.

### Step 11: Deploy the server code

**What it does:** uploads the six Cloud Functions (AI drafting, class activities, vote counts and the screenshot check).

```
firebase deploy --only functions
```

* If it asks to turn on Google Cloud services, answer **yes**.
* If it asks whether to delete the old version 1 function, answer **No** for now. You can remove it later.
* On a first deploy, the screenshot check sometimes fails with a permissions message while Google sets up its service accounts. Wait five minutes and run the same command again.

### Step 12: Create the site settings file

**What it does:** gives the web pages the project's public connection settings. This file is listed in `.gitignore`, so it never goes to GitHub.

1. Copy `public/config.example.js` to a new file named `public/config.js`.
2. In the Firebase console, click the gear icon, then **Project settings**. Under **Your apps**, choose the web app, then **SDK setup and configuration**, then **Config**.
3. Paste those values into `public/config.js` in place of the placeholders.

If no web app is listed, the current site's `admin.html` on your server already contains these settings.

### Step 13: Try the site on your laptop

**What it does:** runs a small web server so you can test before anything goes live. The pages use JavaScript modules, which do not load from a file opened directly.

```
python3 -m http.server 8000 --directory public
```

Open `http://localhost:8000` in a browser. You should see the library with a note that no fact checks are published yet. Press Control and C in the terminal to stop the server when you are done.

### Step 14: Make yourself the first moderator

**Why:** only a moderator can approve people, and the first one has to be set by hand.

1. On the test site, click **Sign in**, then **Add an ad**, fill in the request form and send it.
2. In the Firebase console, open **Firestore Database**, then the **users** collection, then the document with your account.
3. Change the `role` field from `pending` to `moderator`.
4. Reload the test site. A **Review** link appears.
5. Optional: on the Review page, click **Load sample entries** to fill the library with the six invented examples. You can hide them later with one click.

### Step 15: Put it on siftthis.wesfryer.com

**What it does:** replaces the old pages on your server with the new ones.

1. On your server, move the old `index.html` and `admin.html` into a new folder named `v1-backup`, so you can go back if needed.
2. Upload these files from `public/` into the site's folder: `index.html`, `app.js`, `data.js`, `lists.js`, `samples.js` and `config.js`.
3. Open `https://siftthis.wesfryer.com` on your phone and your laptop and try signing in.

## Costs to watch

* Firestore, Cloud Functions and Cloud Storage each have a monthly no-cost allowance on the Blaze plan. A classroom-sized site should stay inside it.
* Gemini drafting is the part most likely to cost money. The project already has a monthly spending cap for the Gemini API. The server code also limits each function to five copies running at once.
* To get an email before costs grow, set a budget alert in the Google Cloud console under **Billing**, then **Budgets and alerts**.

## Updating the site later

Your server lets browsers keep `.js` files for a year, so each update gives the code files a new version number in `public/index.html`. The version is already set in every update pushed to GitHub. If you change a code file yourself, run `node tools/stamp.mjs` before uploading.

1. In the `sift-this` folder, run `git pull` to get the update.
2. Copy the files to your holding folder on the Linode: `scp public/* wesadmin@173.230.132.110:sift-v2-upload/`
3. Put them live:

```
ssh -t wesadmin@173.230.132.110 'S=/sites/siftthis.wesfryer.com; U=~/sift-v2-upload; sudo install -o siftthis -g siftthis -m 644 $U/index.html $U/404.html $U/app.js $U/data.js $U/lists.js $U/jpeg.js $U/rosie.js $U/rosie-180.png $U/rosie-192.png $U/sift-this-how-it-works.jpg $U/samples.js $U/config.js $S/files/ && sudo ls -la $S/files'
```

If an update changes the server code or rules, its notes will include the `firebase deploy` command to run as well.
