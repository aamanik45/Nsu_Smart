const { requireAuth } = require("./_lib/verifyAuth");
const { getModel, parseJsonResponse, logRecommendationUse, setCors } = require("./_lib/gemini");

// TODO verify and fill in a currently-active Bangladesh crisis helpline
// before shipping. Do not guess this number — verify it's correct and
// still operating.
const CRISIS_HELPLINE = "<verify and fill in a currently-active Bangladesh crisis helpline>";
const NATIONAL_EMERGENCY_NUMBER = "999";

const CRISIS_KEYWORDS = [
  "suicide", "kill myself", "end my life", "self harm", "self-harm",
  "hurt myself", "want to die", "don't want to live",
];

module.exports = async (req, res) => {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const message = (req.body?.message || "").trim();
  if (!message) return res.status(400).json({ error: "message is required." });

  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
  const lower = message.toLowerCase();
  const isCrisis = CRISIS_KEYWORDS.some((k) => lower.includes(k));

  const crisisResourceText =
    `If you're in crisis or thinking about suicide, please reach out right now: ` +
    `${CRISIS_HELPLINE}, or ${NATIONAL_EMERGENCY_NUMBER} for emergencies. ` +
    `You can also book a confidential session with an NSU counsellor in this app.`;

  const historyText = history
    .map((h) => `${h.role === "user" ? "Student" : "Assistant"}: ${h.text}`)
    .join("\n");

  const prompt = `You are a warm, supportive campus wellness companion — NOT a licensed therapist and never claim to be one. A student says: "${message}"

${historyText ? `Recent conversation:\n${historyText}\n` : ""}
Rules:
- Listen, validate feelings, suggest simple coping ideas if relevant.
- Never diagnose any mental health condition.
- Never claim to replace a real counsellor — for ongoing or serious concerns, gently suggest booking a real counsellor in the app.
- Keep responses short (under 80 words), calm, and non-clinical.
${isCrisis ? "- The student's message suggests they may be in crisis. Respond with extra care and gentleness, and clearly encourage them to use the crisis resources that will be shown alongside your reply." : ""}

Reply with ONLY raw JSON, no markdown fences:
{"message": "<your response>"}`;

  try {
    const result = await getModel().generateContent(prompt);
    const parsed = parseJsonResponse(result.response.text());
    await logRecommendationUse();
    res.status(200).json({
      message: parsed.message,
      showCrisisResources: isCrisis,
      crisisResourceText: isCrisis ? crisisResourceText : null,
    });
  } catch (err) {
    console.error("wellnessBot failed:", err);
    res.status(500).json({ error: "Couldn't respond right now." });
  }
};
