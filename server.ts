import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 8723);

app.use(express.json());

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    decisionSummary: {
      type: Type.STRING,
      description: "A thoughtful summary of the decision context.",
    },
    options: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER, description: "0 to 100" },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
          longTermImpact: {
            type: Type.STRING,
            description: "Analysis of impact over 5-10 years.",
          },
          emotionalBias: {
            type: Type.STRING,
            description: "Detection of logical fallacies or emotional drivers.",
          },
          opportunityCost: {
            type: Type.STRING,
            description: "What is sacrificed if this option is chosen.",
          },
          strategicAdvice: {
            type: Type.STRING,
            description: "A final advisory note on this specific option.",
          },
        },
        required: [
          "name",
          "confidenceScore",
          "pros",
          "cons",
          "longTermImpact",
          "emotionalBias",
          "opportunityCost",
          "strategicAdvice",
        ],
      },
    },
    finalRecommendation: {
      type: Type.STRING,
      description:
        "The strategic advisor's final thought on the best path forward.",
    },
  },
  required: ["decisionSummary", "options", "finalRecommendation"],
};

app.post("/api/analyze", async (req, res) => {
  if (!ai)
    return res
      .status(503)
      .json({
        error:
          "AI is optional. Set GEMINI_API_KEY on the server to use this tool.",
      });
  try {
    const { question, options } = req.body;

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 800 ||
      !Array.isArray(options) ||
      options.length < 2 ||
      options.length > 8 ||
      options.some((o) => typeof o !== "string" || !o.trim() || o.length > 400)
    ) {
      return res
        .status(400)
        .json({
          error: "Please provide a decision question and at least two options.",
        });
    }

    const prompt = `You are "Decision Forge," a premium analytical intelligence system designed for high-stakes strategic advisory. 
Your tone is cold, objective, and deeply insightful. You avoid conversational filler and prioritize logical density.

Analyze the following decision landscape with clinical precision:
Question: "${question}"
Trajectories: ${options.map((o) => `"${o}"`).join(", ")}

For EACH trajectory, provide:
1. A confidence score (0-100) reflecting the logical viability and risk-to-reward ratio.
2. 3-5 rigorous Pros and Cons focused on underlying mechanics rather than surface-level observations.
3. Long-term impact projection (5-10 years).
4. Emotional bias detection (identify specifically if the user is leaning towards one due to FOMO, Sunk Cost, Ego, or Status Quo bias).
5. Opportunity Cost analysis (quantify or describe the hidden sacrifices of this specific path).
6. A "Core Strategic Insight" - a punchy, one-sentence advisory note.

Finally, provide an "Executive Abstract" summarizing the decision landscape and a "Strategist's Conclusion" recommending the most optimal path based on first-principles logic.

Respond in structured JSON according to the schema.`;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const responseText = result.text;
    res.json(JSON.parse(responseText));
  } catch (error) {
    console.error("Analysis error:", error);
    res
      .status(500)
      .json({
        error:
          "Failed to analyze decision. Please check your API key and try again.",
      });
  }
});

async function startServer() {
  if (
    process.env.NODE_ENV !== "production" &&
    !process.argv[1]?.endsWith("server.cjs")
  ) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist", "client");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, process.env.HOST || "127.0.0.1", () => {
    console.log(`Decision Forge server running at http://127.0.0.1:${PORT}`);
  });
}

startServer();
