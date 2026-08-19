const { GoogleGenerativeAI } = require("@google/generative-ai");
const admin = require("./firebaseAdmin");

// TODO verify this is still the current recommended model in Google AI
// Studio before deploying — Google releases new Gemini models
// regularly and a newer one may exist by the time you read this.
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.0-flash";

function getModel() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: MODEL_NAME });
}

/** Strips ```json fences etc. and parses the model's text as JSON. */
function parseJsonResponse(text) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

/** Feeds the "Recommendation Uses" stat card in the Admin Analytics tab. */
async function logRecommendationUse() {
  await admin
    .firestore()
    .doc("adminStats/summary")
    .set(
      { recommendationUses: admin.firestore.FieldValue.increment(1) },
      { merge: true }
    );
}

/** Standard CORS headers so the browser-based React app can call these. */
function setCors(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

module.exports = { getModel, parseJsonResponse, logRecommendationUse, setCors };
