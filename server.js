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
 * 🖼️ STOCK IMAGE GENERATOR (FREE UNSPLASH STYLE)
 */
function generateImage(query = 'modern business') {
    const safe = encodeURIComponent(query);
    return `https://source.unsplash.com/1200x600/?${safe}`;
}

/**
 * 🧠 ADVANCED GUTENBERG PROMPT (IMAGE AS ATTRIBUTE ONLY)
 */
function buildPrompt(userPrompt) {
    return `
You are a senior WordPress Gutenberg layout engine.

CRITICAL RULES:

----------------------------------
VALID BLOCK TYPES ONLY:
----------------------------------
core/group
core/heading
core/paragraph
core/columns
core/column
core/buttons
core/button

----------------------------------
ABSOLUTE IMAGE RULE:
----------------------------------
❌ NEVER use core/image
❌ NEVER output image blocks

✔ Images MUST be included ONLY as:
"attributes": {
  "image": "https://source.unsplash.com/1200x600/?keyword"
}

Each SECTION (core/group) SHOULD have an image attribute.

----------------------------------
PAGE STRUCTURE (MANDATORY):
----------------------------------
1. HERO SECTION (group)
2. FEATURES SECTION (group with columns)
3. CONTENT SECTION (group)
4. TESTIMONIAL SECTION (group)
5. CTA SECTION (group)

----------------------------------
BUTTON RULE:
----------------------------------
- core/buttons → core/button only
- NEVER output "Button" as text

----------------------------------
CONTENT RULES:
----------------------------------
- Real marketing copy only
- SaaS / ecommerce tone
- No placeholders or lorem ipsum

----------------------------------
USER REQUEST:
----------------------------------
${userPrompt}

----------------------------------
OUTPUT FORMAT (STRICT JSON ONLY):
----------------------------------
{
  "blocks": [
    {
      "type": "core/group",
      "attributes": {
        "section": "hero",
        "image": "https://source.unsplash.com/1200x600/?hero,business"
      },
      "innerBlocks": []
    }
  ]
}
`;
}

/**
 * 🧠 SAFE JSON PARSER
 */
function safeParseAI(text) {
    try {
        return JSON.parse(text);
    } catch (e) {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("Invalid AI JSON output");
        return JSON.parse(match[0]);
    }
}

/**
 * 🧩 IMAGE ENRICHMENT (fallback safety layer)
 */
function injectImages(blocks) {
    return blocks.map(block => {

        // Ensure every group has an image
        if (block.type === 'core/group') {
            if (!block.attributes?.image) {
                const section = block.attributes?.section || 'website';
                block.attributes = {
                    ...block.attributes,
                    image: generateImage(section)
                };
            }
        }

        // Recursive support
        if (block.innerBlocks?.length) {
            block.innerBlocks = injectImages(block.innerBlocks);
        }

        return block;
    });
}

/**
 * 📊 LOGGER
 */
function log(type, message, data = null) {
    const time = new Date().toISOString();
    const prefix = `[${time}] [${type}]`;

    if (data) {
        console.log(prefix, message, JSON.stringify(data, null, 2));
    } else {
        console.log(prefix, message);
    }
}

/**
 * 🚀 MAIN API
 */
app.post('/api/blueprint/generate', async (req, res) => {
    const start = Date.now();
    const { prompt } = req.body;

    log("REQUEST", "Incoming prompt", { prompt });

    if (!prompt) {
        log("ERROR", "Missing prompt");
        return res.status(400).json({ error: 'Missing prompt' });
    }

    if (!apiKey) {
        log("ERROR", "Missing API key");
        return res.status(500).json({ error: 'Missing API key' });
    }

    try {
        const endpoint =
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        log("UPSTREAM", "Sending request to Gemini");

        const response = await fetch(endpoint, {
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
        });

        const duration = Date.now() - start;

        if (!response.ok) {
            const errText = await response.text();

            log("UPSTREAM_ERROR", "Gemini failed", {
                status: response.status,
                body: errText,
                duration: `${duration}ms`
            });

            if (response.status === 530) {
                log("TUNNEL_ERROR", "Cloudflare/Network 530 detected");
            }

            return res.status(500).json({
                error: `Upstream failed (${response.status})`
            });
        }

        const data = await response.json();

        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!raw) {
            log("ERROR", "Empty AI response");
            return res.status(500).json({ error: 'Empty response' });
        }

        let parsed;

        try {
            parsed = safeParseAI(raw);
        } catch (e) {
            log("PARSE_ERROR", "Invalid JSON from AI", { raw });
            return res.status(500).json({ error: 'Invalid AI output' });
        }

        // 🖼️ ENSURE IMAGES EXIST
        parsed.blocks = injectImages(parsed.blocks);

        const total = Date.now() - start;

        log("SUCCESS", "Layout generated", {
            blocks: parsed.blocks?.length,
            duration: `${total}ms`
        });

        return res.json(parsed);

    } catch (err) {
        log("FATAL", "Unhandled server error", {
            message: err.message,
            stack: err.stack
        });

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});

/**
 * GLOBAL ERROR HANDLER
 */
app.use((err, req, res, next) => {
    log("EXPRESS_ERROR", "Unhandled error", { message: err.message });
    res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, '0.0.0.0', () => {
    log("SERVER", `AI Blueprint Engine running on ${PORT}`);
});
