const admin = require("firebase-admin");

// FIREBASE_SERVICE_ACCOUNT_KEY is the full JSON key file content, stored
// as a single-line string in a Vercel environment variable (Project
// Settings → Environment Variables). Never commit the actual JSON file
// to your repo.
if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = admin;
