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
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/evaluate-tactics", async (req, res) => {
    try {
      const { bowler, fieldingType, matchState } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set in backend" });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a Chief Tactical Analyst. Your goal is to score user coaching decisions on a scale of 0-100.
Inputs:
- Match State: ${JSON.stringify(matchState)}
- User Move (Bowling/Fielding): ${bowler} with ${fieldingType} field.
- Actual Captain Move: Jasprit Bumrah with Attacking field.

Logic: Compare the User's move against historical player matchups (e.g., Left-hand batsman vs. Off-spin). If the fan makes a statistically superior move to the captain, give a "Tactical Mastermind" bonus.
Output: Return a JSON object with 'score' (number 0-100), 'reasoning' (string), and 'historical_precedent' (string). Return ONLY valid JSON and no markdown backticks.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      if (response && response.text) {
        let cleanText = response.text.trim();
        // Remove markdown formatting
        if (cleanText.startsWith("\`\`\`json")) cleanText = cleanText.substring(7);
        else if (cleanText.startsWith("\`\`\`")) cleanText = cleanText.substring(3);
        if (cleanText.endsWith("\`\`\`")) cleanText = cleanText.substring(0, cleanText.length - 3);

        const evaluation = JSON.parse(cleanText.trim());
        res.json(evaluation);
      } else {
         res.status(500).json({ error: "Empty response from AI" });
      }
    } catch (error) {
      console.error("Evaluation failed:", error);
      res.status(500).json({ error: "Failed to evaluate tactics" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
