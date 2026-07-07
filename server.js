import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiKey = process.env.OPENROUTER_API_KEY;

/**
 * 🖼 SECURE STOCK IMAGE GENERATOR
 * Uses picsum instead of deprecated source.unsplash.com
 */
function generateImage(query = "modern business") {
  const safe = encodeURIComponent(
    query
      .replace(/[^a-zA-Z0-9, ]/g, '')
      .trim()
      .replace(/\s+/g, '-')
  );

  const dynamicSeed = Math.floor(Math.random() * 100000);

  // Use picsum as a fallback that actually works
  return `https://picsum.photos/1200/800?random=${dynamicSeed}`;
}

/**
 * 🧠 UPDATED GUTENBERG PROMPT (CONCRETE STRUCTURE + EXAMPLE)
 */
function buildPrompt(userPrompt) {
  return `
====================================================
GOAL: GUTENBERL BLOCK LAYOUT, NOT DESIGN SPEC
====================================================

You generate WordPress Gutenberg block layouts as JSON ONLY.

You MUST NOT output:
- design specifications
- sections/layout/page objects
- html/markdown/explanations
- decorative property examples that are not inside a block

You MUST output ONLY a JSON object with this exact root structure:

{
  "blocks": [
    {
      "type": "core/group",
      "attributes": {
        "section": "hero",
        "content": "Premium Men's Shoes",
        "backgroundStyle": "gradient",
        "gradient": {
          "from": "#2563EB",
          "to": "#60A5FA",
          "direction": "135deg"
        },
        "padding": "80px",
        "borderRadius": "16px",
        "shadow": "large"
      },
      "innerBlocks": [
        {
          "type": "core/heading",
          "attributes": {
            "content": "New Arrivals"
          }
        },
        {
          "type": "core/buttons",
          "innerBlocks": [
            {
              "type": "core/button",
              "attributes": {
                "text": "Shop Now"
              }
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- The root object MUST contain "blocks".
- "blocks" MUST always be an array.
- Every block MUST have a "type".
- Use Gutenberg block types only:
  - core/group
  - core/heading
  - core/paragraph
  - core/columns
  - core/column
  - core/buttons
  - core/button
- Use "section" in attributes to mark semantic sections:
  - hero
  - product-grid
  - new-arrivals
  - features
  - featured-categories
  - promo-banner
  - promotional-banner
  - footer
- Do NOT output:
  - sections
  - layout
  - page
  - html
  - markdown
  - design specifications
  - explanations
- Always describe real sections using "section" in attributes, e.g. "hero", "product-grid", "categories", "footer".

====================================================
USER REQUEST:
====================================================

Create a premium, modern, visually rich e-commerce homepage for:

"${userPrompt}"

Focus on:
- Clear hero section
- Product grid
- Category / feature sections
- Promotional banner
- Footer

Return ONLY JSON with the "blocks" array as shown in the example.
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
    if (!match) {
      throw new Error("Invalid AI JSON output format");
    }
    try {
      return JSON.parse(match[0]);
    } catch (e2) {
      throw new Error("Invalid AI JSON output format after extraction");
    }
  }
}

/**
 * 🧩 IMAGE ENRICHMENT
 */
function injectImages(blocks = []) {
  if (!Array.isArray(blocks)) {
    log(
      "WARNING",
      "AI response missing blocks array",
      { received: blocks }
    );
    return [];
  }

  return blocks.map(block => {
    if (!block || typeof block !== "object") {
      return block;
    }

    if (
      block.type === 'core/group' ||
      block.type === 'core/column'
    ) {
      const rawImageAttr = String(block.attributes?.image ?? "");

      if (!rawImageAttr || !rawImageAttr.startsWith("http")) {
        const searchKeyword =
          block.attributes?.section ||
          (rawImageAttr && rawImageAttr !== "" ? rawImageAttr : "ecommerce");

        block.attributes = {
          ...block.attributes,
          image: generateImage(searchKeyword)
        };
      }
    }

    if (Array.isArray(block.innerBlocks) && block.innerBlocks.length) {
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
    console.log(
      prefix,
      message,
      JSON.stringify(data, null, 2)
    );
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

  log(
    "REQUEST",
    "Incoming prompt",
    { prompt }
  );

  if (!prompt) {
    return res.status(400).json({
      error: "Missing prompt"
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "Missing OPENROUTER_API_KEY"
    });
  }

  try {
    const endpoint =
      "https://openrouter.ai/api/v1/chat/completions";

    const strictJsonSchema = {
      type: "object",
      properties: {
        blocks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: {
                type: "string",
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
                type: "object",
                properties: {
                  section: {
                    type: "string"
                  },
                  image: {
                    type: "string"
                  },
                  content: {
                    type: "string"
                  },
                  text: {
                    type: "string"
                  },
                  backgroundStyle: {
                    type: "string"
                  },
                  borderRadius: {
                    type: "string"
                  },
                  shadow: {
                    type: "string"
                  }
                }
              },
              innerBlocks: {
                type: "array",
                items: {
                  type: "object"
                }
              }
            },
            required: ["type"]
          }
        }
      },
      required: ["blocks"]
    };

    log(
      "UPSTREAM",
      "Sending request to OpenRouter"
    );

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost",
        "X-Title": "AI Blueprint Builder"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat-v3-0324",
        messages: [
          {
            role: "system",
            content: `
You generate WordPress Gutenberg block layouts as JSON.

Return ONLY a JSON object with this exact structure:

{
  "blocks": [
    {
      "type": "core/group",
      "attributes": {
        "section": "hero",
        "content": "Premium Men's Shoes",
        "backgroundStyle": "gradient",
        "gradient": {
          "from": "#2563EB",
          "to": "#60A5FA",
          "direction": "135deg"
        },
        "padding": "80px",
        "borderRadius": "16px",
        "shadow": "large"
      },
      "innerBlocks": [
        {
          "type": "core/heading",
          "attributes": {
            "content": "New Arrivals"
          }
        },
        {
          "type": "core/buttons",
          "innerBlocks": [
            {
              "type": "core/button",
              "attributes": {
                "text": "Shop Now"
              }
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- The root object MUST contain "blocks".
- "blocks" MUST always be an array.
- Every block MUST have a "type".
- Use Gutenberg block types only:
  - core/group
  - core/heading
  - core/paragraph
  - core/columns
  - core/column
  - core/buttons
  - core/button
- Use "section" in attributes to mark semantic sections:
  - hero
  - product-grid
  - new-arrivals
  - features
  - featured-categories
  - promo-banner
  - promotional-banner
  - footer
- Do NOT output:
  - sections
  - layout
  - page
  - html
  - markdown
  - design specifications
  - explanations
- Always describe real sections using "section" in attributes, e.g. "hero", "product-grid", "categories", "footer".
            `
          },
          {
            role: "user",
            content: buildPrompt(prompt)
          }
        ],
        temperature: 0.7,
        response_format: {
          type: "json_object"
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();

      log(
        "UPSTREAM_ERROR",
        "OpenRouter failed",
        {
          status: response.status,
          body: errText
        }
      );

      return res.status(500).json({
        error: `OpenRouter failed (${response.status})`
      });
    }

    const data = await response.json();

    const raw =
      data.choices?.[0]
        ?.message
        ?.content;

    if (!raw) {
      return res.status(500).json({
        error: "Empty response returned from OpenRouter"
      });
    }

    let parsed;
    try {
      parsed = safeParseAI(raw);
    } catch (err) {
      log("AI_OUTPUT_DEBUG", "Failed to parse AI response", { raw, error: err.message });
      return res.status(500).json({ error: "Invalid AI JSON output" });
    }

    log(
      "AI_OUTPUT_DEBUG",
      "Parsed AI response",
      parsed
    );

    // Normalize blocks: handle "landing" style output and other shapes
    if (!Array.isArray(parsed.blocks)) {
      // Try to convert "landing" style output into blocks
      if (parsed.landing && typeof parsed.landing === "object") {
        const sections = Object.keys(parsed.landing);
        parsed.blocks = sections.map(sectionKey => {
          const sectionData = parsed.landing[sectionKey];
          return {
            type: "core/group",
            attributes: {
              section: sectionKey,
              backgroundStyle: sectionData.background || "solid",
              padding: "60px",
              borderRadius: "16px",
              shadow: sectionData.highlight ? "medium" : "small"
            },
            innerBlocks: [
              {
                type: "core/heading",
                attributes: {
                  content: sectionKey === "hero" ? "Hero Section" : sectionKey
                }
              },
              {
                type: "core/paragraph",
                attributes: {
                  content: "This is the " + sectionKey + " section."
                }
              }
            ]
          };
        });
      } else if (parsed.sections && Array.isArray(parsed.sections)) {
        parsed.blocks = parsed.sections;
      } else if (parsed.layout && Array.isArray(parsed.layout)) {
        parsed.blocks = parsed.layout;
      } else {
        parsed.blocks = [];
      }
    }

    parsed.blocks = injectImages(parsed.blocks);

    log(
      "SUCCESS",
      "Layout metadata successfully parsed",
      {
        blocks: parsed.blocks?.length,
        duration: `${Date.now() - start}ms`
      }
    );

    return res.json(parsed);

  } catch (err) {

    log(
      "FATAL",
      "Unhandled server error",
      {
        message: err.message,
        stack: err.stack,
        cause: err.cause
      }
    );

    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

app.use((err, req, res, next) => {
  log(
    "EXPRESS_ERROR",
    "Unhandled global routing failure",
    {
      message: err.message
    }
  );

  res.status(500).json({
    error: "Server error"
  });
});

app.listen(PORT, '0.0.0.0', () => {
  log(
    "SERVER",
    `AI Blueprint Engine running on port ${PORT}`
  );
});
