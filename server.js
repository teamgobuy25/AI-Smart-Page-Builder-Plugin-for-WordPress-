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
 * 🖼 * SECURE STOCK IMAGE GENERATOR
 * Employs keyword search mapping over stable Unsplash source assets with randomized cache busting seeds.
 */
function generateImage(query = "modern business") {
    const safe = encodeURIComponent(query.replace(/[^a-zA-Z0-9, ]/g, '').trim().replace(/\s+/g, '-'));
    const dynamicSeed = Math.floor(Math.random() * 100000);
    // FIXED: Mapped with explicit variable token interpolation ($) and structured search endpoints
    return `https://unsplash.com{dynamicSeed}&q=${safe}`;
}

/**
 * 🧠 ADVANCED GUTENBERG PROMPT (IMAGE AS ATTRIBUTE ONLY)
 */
function buildPrompt(userPrompt) {
    return `
====================================================
DECORATION & VISUAL DESIGN
====================================================

Create a premium, modern, visually rich e-commerce homepage similar in quality to Shopify, Apple, Nike, Amazon, Zara, or IKEA.

Every section should feel professionally designed rather than a plain content layout.

Each section must include decorative design properties such as:

{
  "backgroundStyle": "solid | gradient | pattern | image",
  "gradient": {
    "from": "#2563EB",
    "to": "#60A5FA",
    "direction": "135deg"
  },
  "shapeDivider": "none | wave | curve | diagonal",
  "borderRadius": "16px",
  "shadow": "none | small | medium | large",
  "padding": "80px",
  "gap": "32px",
  "alignment": "left | center",
  "animation": "fade-up",
  "overlay": "light | dark | none"
}

====================================================
VISUAL DECORATIONS
====================================================

Use decorative elements throughout the page including:

• Gradient backgrounds
• Soft glassmorphism cards
• Floating badges
• Decorative circles
• Decorative blobs
• Abstract geometric shapes
• Floating product cards
• Accent lines
• Rounded containers
• Section dividers
• Large spacing
• Card shadows
• Hover effects
• Highlight ribbons
• Promotional badges
• Discount stickers
• Colored backgrounds
• Feature icons
• Background patterns
• Decorative SVG shapes
• Hero overlays

====================================================
PRODUCT CARD DESIGN
====================================================

Every product card should include:

• Large product image
• Rounded corners
• Drop shadow
• Hover animation
• Discount badge
• Favorite icon
• Rating stars
• Review count
• Price
• Previous price
• Add to Cart button
• Quick View button

====================================================
HERO DECORATION
====================================================

The hero section should include:

• Large background illustration
• Floating decorative shapes
• Promotional badge
• Highlight card
• Trust badge
• CTA buttons
• Decorative gradients
• Soft shadows
• Large typography
• Layered layout

====================================================
SECTION DECORATION
====================================================

Every section should include at least one decorative element such as:

• Background illustration
• Decorative icon
• Gradient strip
• Colored divider
• Floating shape
• Pattern overlay
• Decorative border
• Ribbon
• Badge
• Accent background

====================================================
COLOR SYSTEM
====================================================

Use a premium color palette with proper contrast.

Avoid plain white sections throughout the page.

Alternate between:

• White
• Light gray
• Soft blue
• Gradient backgrounds
• Accent color sections

====================================================
MICRO INTERACTIONS
====================================================

Generate animation metadata for:

• Hover lift
• Fade Up
• Fade In
• Zoom
• Slide Left
• Slide Right
• Floating
• Pulse
• Bounce (CTA only)

====================================================
DESIGN QUALITY
====================================================

The final homepage should look like a professionally designed premium online store, with generous spacing, balanced typography, decorative backgrounds, layered visuals, modern cards, subtle animations, and polished visual hierarchy—not a plain list of stacked sections.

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
        if (!match) throw new Error("Invalid AI JSON output format");
        return JSON.parse(match[0]);
    }
}

/**
 * 🧩 IMAGE ENRICHMENT
 */
function injectImages(blocks) {
    return blocks.map(block => {
        if (block.type === 'core/group' || block.type === 'core/column') {
            const rawImageAttr = block.attributes?.image || '';
            if (!rawImageAttr.startsWith('http')) {
                const searchKeyword = rawImageAttr || block.attributes?.section || 'ecommerce';
                block.attributes = {
                    ...block.attributes,
                    image: generateImage(searchKeyword)
                };
            }
        }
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

    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });
    if (!apiKey) return res.status(500).json({ error: 'Missing API key' });

    try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        // STRICT STRUCTURED OUTPUT SCHEMA DEFINITION
        const strictJsonSchema = {
            type: "OBJECT",
            properties: {
                blocks: {
                    type: "ARRAY",
                    items: {
                        type: "OBJECT",
                        properties: {
                            type: { 
                                type: "STRING",
                                enum: [
                                    "core/group", 
                                    "core/heading", 
                                    "core/paragraph", 
                                    "core/columns", 
                                    "core/column", 
                                    "core/buttons", 
                                    "core/button"
                                ]
                            },
                            attributes: {
                                type: "OBJECT",
                                properties: {
                                    section: { type: "STRING" },
                                    image: { type: "STRING" },
                                    content: { type: "STRING" },
                                    text: { type: "STRING" },
                                    backgroundStyle: { type: "STRING" },
                                    borderRadius: { type: "STRING" },
                                    shadow: { type: "STRING" }
                                }
                            },
                            innerBlocks: { type: "ARRAY", items: { type: "OBJECT" } }
                        },
                        required: ["type"]
                    }
                }
            },
            required: ["blocks"]
        };

        log("UPSTREAM", "Sending request to Gemini with Structured Schema alignment");

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: buildPrompt(prompt) }] }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: strictJsonSchema,
                    temperature: 0.7
                }
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            log("UPSTREAM_ERROR", "Gemini failed", { status: response.status, body: errText });
            return res.status(500).json({ error: `Upstream failed (${response.status})` });
        }

        const data = await response.json();
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!raw) return res.status(500).json({ error: 'Empty response profile returned from upstream' });

        let parsed = safeParseAI(raw);
        parsed.blocks = injectImages(parsed.blocks);

        log("SUCCESS", "Layout metadata successfully parsed", { blocks: parsed.blocks?.length, duration: `${Date.now() - start}ms` });
        return res.json(parsed);

    } catch (err) {
        log("FATAL", "Unhandled server error breakdown profile", { message: err.message, stack: err.stack });
        return res.status(500).json({ error: 'Internal server error' });
    }
});

app.use((err, req, res, next) => {
    log("EXPRESS_ERROR", "Unhandled global routing failure drop", { message: err.message });
    res.status(500).json({ error: 'Server error' });
});

// FIXED: Bound strictly to 0.0.0.0 to guarantee Cloudflare Tunnel can route requests inside Termux environment background states
app.listen(PORT, '0.0.0.0', () => {
    log("SERVER", `AI Blueprint Engine running on global port binding ${PORT}`);
});
