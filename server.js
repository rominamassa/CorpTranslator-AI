const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend from /public
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/translate", async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    if (!text) {
      return res.status(400).json({ error: "No text provided." });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "Server not configured with AI API key (OPENAI_API_KEY)."
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You explain corporate language for neurodivergent people who take things literally. " +
              "For the given text, explain:\n" +
              "1) The literal meaning.\n" +
              "2) Several possible implied meanings (never as certainties).\n" +
              "3) A brief context note about how this kind of phrase is usually used in workplaces.\n" +
              "Be concise, clear, and avoid pretending to know anyone's exact intentions."
          },
          {
            role: "user",
            content: text
          }
        ],
        temperature: 0.4
      })
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error("AI API error:", errBody);
      return res.status(500).json({
        error: "AI API request failed.",
        detail: errBody
      });
    }

    const data = await response.json();
    const aiText = data.choices?.[0]?.message?.content?.trim() || "";

    return res.json({ aiExplanation: aiText });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.listen(PORT, () => {
  console.log(`CorpTranslator server running on http://localhost:${PORT}`);
});
