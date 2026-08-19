const { requireAuth } = require("./_lib/verifyAuth");
const { getModel, parseJsonResponse, logRecommendationUse, setCors } = require("./_lib/gemini");

// TODO fill in real values before shipping. Do not guess these; a wrong
// emergency number is worse than none. Verify with NSU's own
// security/medical office.
const CAMPUS_EMERGENCY_CONTACT = "NSU Security/Medical: <fill in real number>";
const NATIONAL_EMERGENCY_NUMBER = "999"; // Bangladesh national emergency line

const EMERGENCY_KEYWORDS = [
  "chest pain", "can't breathe", "cannot breathe", "difficulty breathing",
  "severe bleeding", "unconscious", "unresponsive", "overdose",
  "seizure", "stroke", "heart attack", "anaphylaxis", "not breathing",
];

module.exports = async (req, res) => {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const symptoms = (req.body?.symptoms || "").trim();
  if (!symptoms) return res.status(400).json({ error: "symptoms is required." });

  const lower = symptoms.toLowerCase();
  if (EMERGENCY_KEYWORDS.some((k) => lower.includes(k))) {
    return res.status(200).json({
      emergency: true,
      message:
        `This sounds like it could be a medical emergency. Please call ` +
        `${NATIONAL_EMERGENCY_NUMBER} or campus emergency services ` +
        `(${CAMPUS_EMERGENCY_CONTACT}) right away, or get to the nearest ` +
        `hospital. Don't wait for an app response.`,
    });
  }

  const prompt = `You are a cautious campus first-aid assistant, not a doctor. A student describes: "${symptoms}"

Rules:
- Give general, safe, non-diagnostic first aid guidance only.
- Never name specific medications or dosages.
- Always end by suggesting they book the campus Medical Center in the app if symptoms are more than mild or don't improve.
- Keep it under 100 words, warm and clear.
- If anything in the description sounds potentially serious, say so plainly and recommend seeing a doctor promptly rather than waiting.

Reply with ONLY raw JSON, no markdown fences:
{"message": "<your guidance>"}`;

  try {
    const result = await getModel().generateContent(prompt);
    const parsed = parseJsonResponse(result.response.text());
    await logRecommendationUse();
    res.status(200).json({ emergency: false, message: parsed.message });
  } catch (err) {
    console.error("firstAid failed:", err);
    res.status(500).json({ error: "Couldn't get guidance right now." });
  }
};
