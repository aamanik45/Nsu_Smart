const admin = require("./_lib/firebaseAdmin");
const { requireAuth } = require("./_lib/verifyAuth");
const { getModel, parseJsonResponse, logRecommendationUse, setCors } = require("./_lib/gemini");

module.exports = async (req, res) => {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const { courts } = req.body || {};
  if (!Array.isArray(courts) || courts.length === 0) {
    return res.status(400).json({ error: "courts is required." });
  }

  const scheduleDoc = await admin.firestore().doc(`schedules/${decoded.uid}`).get();
  const courses = scheduleDoc.exists ? scheduleDoc.data().courses || [] : [];
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todaysClasses = courses.filter((c) => c.day === today);

  const prompt = `You are a campus facility booking assistant. Recommend exactly ONE court and time slot for a student today (${today}).

Available courts and slots:
${courts.map((c) => `- ${c.name}: ${c.slots.join(", ")}`).join("\n")}

The student's classes today (avoid recommending a slot that overlaps with these):
${todaysClasses.length === 0 ? "None." : todaysClasses.map((c) => `- ${c.name}, ${c.startTime}-${c.endTime}`).join("\n")}

Reply with ONLY raw JSON, no markdown fences, in this exact shape:
{"facility": "<court name from the list above>", "slot": "<slot from that court's list>", "reason": "<one short, friendly sentence, under 25 words>"}`;

  try {
    const result = await getModel().generateContent(prompt);
    const parsed = parseJsonResponse(result.response.text());
    await logRecommendationUse();
    res.status(200).json(parsed);
  } catch (err) {
    console.error("suggestSportsSlot failed:", err);
    res.status(500).json({ error: "Couldn't get a suggestion right now." });
  }
};
