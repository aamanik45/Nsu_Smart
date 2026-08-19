const admin = require("./_lib/firebaseAdmin");
const { requireAuth } = require("./_lib/verifyAuth");
const { getModel, parseJsonResponse, logRecommendationUse, setCors } = require("./_lib/gemini");

module.exports = async (req, res) => {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const craving = (req.body?.craving || "").trim();
  if (!craving) return res.status(400).json({ error: "craving is required." });

  const db = admin.firestore();
  const menuSnap = await db
    .collection("menuItems")
    .where("available", "==", true)
    .limit(200)
    .get();

  if (menuSnap.empty) {
    return res.status(200).json({ matches: [], note: "No menu items are available right now." });
  }

  const vendorIds = [...new Set(menuSnap.docs.map((d) => d.data().vendorId))];
  const vendorNames = {};
  await Promise.all(
    vendorIds.map(async (id) => {
      const v = await db.doc(`vendorApplications/${id}`).get();
      vendorNames[id] = v.exists ? v.data().name : "Unknown stall";
    })
  );

  const menuLines = menuSnap.docs.map((d) => {
    const m = d.data();
    return `- id:${d.id} | ${m.name} (${vendorNames[m.vendorId]}) | ${m.category} | ৳${m.price} | ${m.description || ""}`;
  });

  const prompt = `A student wants: "${craving}"

Here is the ONLY food actually available right now. Recommend up to 3 items from this exact list that best match — never invent an item that isn't listed:
${menuLines.join("\n")}

Reply with ONLY raw JSON, no markdown fences:
{"matches": [{"id": "<id from the list>", "reason": "<short reason, under 20 words>"}]}
If nothing on the list is a reasonable match, return {"matches": []}.`;

  try {
    const result = await getModel().generateContent(prompt);
    const parsed = parseJsonResponse(result.response.text());

    const byId = Object.fromEntries(
      menuSnap.docs.map((d) => [d.id, { id: d.id, ...d.data(), vendorName: vendorNames[d.data().vendorId] }])
    );
    const matches = (parsed.matches || [])
      .filter((m) => byId[m.id])
      .map((m) => ({ ...byId[m.id], reason: m.reason }));

    await logRecommendationUse();
    res.status(200).json({ matches });
  } catch (err) {
    console.error("findFood failed:", err);
    res.status(500).json({ error: "Couldn't search the menu right now." });
  }
};
