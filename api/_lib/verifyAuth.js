const admin = require("./firebaseAdmin");

/**
 * Verifies the Authorization: Bearer <idToken> header against Firebase
 * Auth. Returns the decoded token (with .uid) on success, or sends a
 * 401 response and returns null on failure — callers should check for
 * null and return immediately if so.
 */
async function requireAuth(req, res) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json({ error: "Missing Authorization header." });
    return null;
  }

  try {
    return await admin.auth().verifyIdToken(token);
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired sign-in." });
    return null;
  }
}

module.exports = { requireAuth };
