const { requireAuth } = require("./_lib/verifyAuth");
const { getModel, parseJsonResponse, logRecommendationUse, setCors } = require("./_lib/gemini");

module.exports = async (req, res) => {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const craving = (req.body?.craving || "").trim();
  const stalls = req.body?.stalls;
  if (!craving) return res.status(400).json({ error: "craving is required." });
  if (!Array.isArray(stalls) || stalls.length === 0) {
    return res.status(400).json({ error: "stalls is required." });
  }

  // Only send what Gemini needs to decide — id, name, cuisine, and a
  // flat list of item names — never the full menu payload.
  const stallSummaries = stalls.map((s) => ({
    id: s.id,
    name: s.name,
    cuisine: s.cuisine,
    items: (s.menu || []).flatMap((cat) => cat.items.map((i) => i.item)),
  }));

  const prompt = `A student says they want: "${craving}"

Here are the ONLY stalls actually open today, with their cuisine and menu items. Pick which stalls (by id) are a good match — never invent a stall or dish that isn't listed. Understand intent, not just keywords (e.g. "something spicy" could match a curry or spicy ramen even if the word "spicy" isn't literally in an item name).

${stallSummaries.map((s) => `- id:${s.id} | ${s.name} (${s.cuisine}) | items: ${s.items.join(", ")}`).join("\n")}

Reply with ONLY raw JSON, no markdown fences:
{"matchIds": [<ids of matching stalls, best match first>], "message": "<one warm, short sentence about what you found, under 25 words, with an emoji>"}
If nothing is a good match, return {"matchIds": [], "message": "<a short friendly sentence saying nothing matched, with suggestions>"}`;

  try {
    const result = await getModel().generateContent(prompt);
    const parsed = parseJsonResponse(result.response.text());
    await logRecommendationUse();
    res.status(200).json({
      matchIds: Array.isArray(parsed.matchIds) ? parsed.matchIds : [],
      message: parsed.message || "",
    });
  } catch (err) {
    console.error("findFood failed:", err);
    res.status(500).json({ error: "Couldn't search the menu right now." });
  }
};