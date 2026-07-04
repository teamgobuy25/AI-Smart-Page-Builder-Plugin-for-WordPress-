import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;

/**
 * AI LAYOUT ENGINE PROMPT
 */
function buildPrompt(userPrompt) {
    return `
You are a senior UI/UX designer and WordPress expert.

Your task is to generate a REALISTIC modern website layout.

CRITICAL RULES:
- Return ONLY valid JSON
- No explanations
- No markdown
- No comments
- Must feel like a real website page

AVAILABLE BLOCK TYPES:
- core/heading
- core/paragraph
- core/image
- core/buttons
- core/columns

PAGE STRUCTURE REQUIREMENTS:
You MUST include at least 3–6 sections such as:
1. Hero section (always first)
2. Feature/content section
3. Image or visual section
4. Call-to-action section
5. Optional grid/columns section

STYLE:
- Modern SaaS / ecommerce / landing page quality
- Real marketing copy (not placeholder text)
- Human-like content

USER REQUEST:
${userPrompt}

OUTPUT FORMAT (STRICT):
{
  "blocks": [
    {
      "type": "core/heading",
      "attributes": { "content": "..." }
    },
    {
      "type": "core/paragraph",
      "attributes": { "content": "..." }
    }
  ]
}
`;
}

/**
 * CLEAN JSON EXTRACTOR (prevents AI format breaks)
 */
function safeParseAI(text) {
    try {
        return JSON.parse(text);
    } catch (e) {
        // fallback extraction
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
            return JSON.parse(match[0]);
        }
        throw new Error("Invalid AI JSON response");
    }
}

app.post('/api/blueprint/generate', async (req, res) => {
    const { prompt } = req.body;

    console.log(`🚀 Generating layout: ${prompt}`);

    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is missing' });
    }

    if (!apiKey) {
        return res.status(500).json({ error: 'Missing Gemini API key' });
    }

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: buildPrompt(prompt)
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        responseMimeType: "application/json",
                        temperature: 0.8
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error(data);
            return res.status(500).json({
                error: data.error?.message || "Gemini request failed"
            });
        }

        const rawText =
            data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
            return res.status(500).json({
                error: "Empty AI response"
            });
        }

        const parsed = safeParseAI(rawText);

        return res.json(parsed);

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: err.message
        });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ AI Blueprint Engine running on ${PORT}`);
});
