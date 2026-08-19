const admin = require("firebase-admin");

// FIREBASE_SERVICE_ACCOUNT_KEY_B64 is the service account JSON key file,
// base64-encoded into a single-line string, stored in a Vercel
// environment variable (Project Settings → Environment Variables).
// Base64 avoids quote/newline mangling that raw JSON hits when pasted
// into dashboard text fields. Never commit the actual JSON file to your
// repo.
if (!admin.apps.length) {
  const raw = Buffer.from(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY_B64,
    "base64"
  ).toString("utf-8");
  const serviceAccount = JSON.parse(raw);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = admin;