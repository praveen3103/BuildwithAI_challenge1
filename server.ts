import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);
  app.use(express.json());

  // ── Enhanced Tactics Evaluation ────────────────────────────────────────────
  app.post("/api/evaluate-tactics", async (req, res) => {
    try {
      const { fanDecision, captainMove, matchContext } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY not set" });

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are a world-class IPL tactical analyst with deep knowledge of cricket strategy, player matchups, and historical IPL data. Evaluate a fan coaching decision against a simulated captain's move.

## Match Context
- Venue: ${matchContext.venue}
- Phase: ${matchContext.phase}
- Pitch: ${matchContext.pitchConditions}
- Score: ${matchContext.score}/${matchContext.wickets}${matchContext.target ? ` (Target: ${matchContext.target})` : ''}
- Over: ${matchContext.over}
- Required Rate: ${matchContext.requiredRate || 'N/A'}
- Batsman 1: ${matchContext.batsman1}
- Batsman 2: ${matchContext.batsman2}

## Fan's Decision
- Bowler: ${fanDecision.bowler} (${fanDecision.bowlingStyle})
- Field: ${fanDecision.fieldSetup}
- Line & Length: ${fanDecision.lineLength}

## Captain's Actual Move
- Bowler: ${captainMove.bowler}
- Field: ${captainMove.fieldSetup}
- Line & Length: ${captainMove.lineLength}

## Your Task
1. Analyze the FAN's decision tactically given the match context
2. Consider: batting hand vs bowling style matchup, phase of innings, pitch conditions, pressure of required rate
3. Compare against captain's move — if fan's decision is BETTER than captain's, award "Tactical Mastermind" or "Smart Move"
4. Score the fan's decision 0-100 based on tactical merit ALONE (not outcome)
5. Award a "bonus" string only if the fan outsmarted the captain

Return ONLY valid JSON (no markdown):
{
  "score": <number 0-100>,
  "verdict": <one of: "Tactical Mastermind"|"Smart Move"|"Acceptable"|"Risky"|"Costly Error">,
  "reasoning": <2-3 sentence analysis of the fan's decision>,
  "historical_precedent": <1-2 sentence IPL historical fact supporting or countering the decision>,
  "win_prob_delta": <number between -10 and +10, positive if fan's decision improves win chances>,
  "bonus": <string only if fan outperformed captain, else null>
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      if (response?.text) {
        let clean = response.text.trim();
        if (clean.startsWith("```json")) clean = clean.substring(7);
        else if (clean.startsWith("```")) clean = clean.substring(3);
        if (clean.endsWith("```")) clean = clean.substring(0, clean.length - 3);
        const parsed = JSON.parse(clean.trim());
        return res.json(parsed);
      }
      return res.status(500).json({ error: "Empty AI response" });
    } catch (err) {
      console.error("evaluate-tactics error:", err);
      return res.status(500).json({ error: "Failed to evaluate tactics" });
    }
  });

  // ── Ball Commentary ─────────────────────────────────────────────────────────
  app.post("/api/commentary", async (req, res) => {
    try {
      const { ball, batsman, bowler } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ commentary: "Great delivery!" });

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a single exciting cricket commentary line (max 15 words) for this ball outcome:
Ball: ${ball} (${ball === 'W' ? 'WICKET' : ball === '4' ? 'FOUR' : ball === '6' ? 'SIX' : `${ball} run(s)`})
Batsman: ${batsman}, Bowler: ${bowler}
Return ONLY the commentary string, no quotes, no JSON.`;

      const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
      return res.json({ commentary: response?.text?.trim() || "Excellent delivery!" });
    } catch {
      return res.json({ commentary: "What a delivery!" });
    }
  });

  // ── Vite / Static ───────────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, response) => response.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => console.log(`🏏 CoachSim running on http://localhost:${PORT}`));
}

startServer();
