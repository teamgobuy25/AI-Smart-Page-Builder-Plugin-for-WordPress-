import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiKey = process.env.OPENROUTER_API_KEY;

function log(type, message, data = null) {
  const time = new Date().toISOString();
  const prefix = `[${time}] [${type}]`;
  if (data) {
    console.log(prefix, message, JSON.stringify(data, null, 2));
  } else {
    console.log(prefix, message);
  }
}

function buildFallbackHTML() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>New Arrivals</title>
  <style>
    :root {
      --bg: #f9f9f9;
      --text: #111827;
      --accent: #F59E0B;
      --card-bg: #ffffff;
    }
    .aib-wrapper {
      font-family: system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 40px 20px;
    }
    .aib-new-arrivals {
      max-width: 1000px;
      margin: 0 auto;
      background: url('https://picsum.photos/1200/800?random=1') center/cover no-repeat;
      border-radius: 16px;
      padding: 60px 20px;
      position: relative;
    }
    .aib-new-arrivals::before {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.35);
      border-radius: 16px;
    }
    .aib-content {
      position: relative;
      z-index: 1;
      text-align: center;
      color: #fff;
    }
    .aib-title {
      font-size: 36px;
      margin: 0 0 12px;
    }
    .aib-subtitle {
      font-size: 18px;
      margin: 0 0 32px;
      opacity: 0.9;
    }
    .aib-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
      justify-content: center;
    }
    .aib-card {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .aib-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 16px rgba(0,0,0,0.12);
    }
    .aib-card-img {
      width: 100%;
      height: 200px;
      object-fit: cover;
      border-radius: 8px;
      margin-bottom: 12px;
      background: #eee;
    }
    .aib-card-title {
      font-size: 16px;
      margin: 8px 0 4px;
      font-weight: 600;
    }
    .aib-card-desc {
      font-size: 13px;
      margin: 0 0 8px;
      opacity: 0.8;
    }
    .aib-card-price {
      font-size: 16px;
      margin: 0;
      font-weight: 700;
      color: var(--accent);
    }
  </style>
</head>
<body>
<div class="aib-wrapper">
  <section class="aib-new-arrivals">
    <div class="aib-content">
      <h1 class="aib-title">New Arrivals</h1>
      <p class="aib-subtitle">Discover our latest designs</p>

      <div class="aib-grid">
        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=1" alt="Premium Sneaker" />
          <p class="aib-card-title">Premium Sneaker</p>
          <p class="aib-card-desc">Comfortable and stylish daily wear.</p>
          <p class="aib-card-price">$99</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=2" alt="Urban Runner" />
          <p class="aib-card-title">Urban Runner</p>
          <p class="aib-card-desc">Perfect for city streets.</p>
          <p class="aib-card-price">$109</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=3" alt="Classic Leather" />
          <p class="aib-card-title">Classic Leather</p>
          <p class="aib-card-desc">Timeless leather design.</p>
          <p class="aib-card-price">$119</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=4" alt="Trail Master" />
          <p class="aib-card-title">Trail Master</p>
          <p class="aib-card-desc">Built for outdoor adventures.</p>
          <p class="aib-card-price">$129</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=5" alt="Office Elite" />
          <p class="aib-card-title">Office Elite</p>
          <p class="aib-card-desc">Formal look for work.</p>
          <p class="aib-card-price">$139</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=6" alt="Weekender Pro" />
          <p class="aib-card-title">Weekender Pro</p>
          <p class="aib-card-desc">Great for casual trips.</p>
          <p class="aib-card-price">$149</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=7" alt="Sport Flex" />
          <p class="aib-card-title">Sport Flex</p>
          <p class="aib-card-desc">Lightweight athletic design.</p>
          <p class="aib-card-price">$159</p>
        </div>

        <div class="aib-card">
          <img class="aib-card-img" src="https://picsum.photos/300/300?random=8" alt="Street Legend" />
          <p class="aib-card-title">Street Legend</p>
          <p class="aib-card-desc">Urban style icon.</p>
          <p class="aib-card-price">$169</p>
        </div>
      </div>
    </div>
  </section>
</div>
</body>
</html>
  `.trim();
}

app.post('/api/blueprint/generate', async (req, res) => {
  const start = Date.now();
  const { prompt } = req.body;

  log("REQUEST", "Incoming prompt", { prompt });

  if (!prompt) return res.status(400).json({ error: "Missing prompt" });
  if (!apiKey) return res.status(500).json({ error: "Missing OPENROUTER_API_KEY" });

  const endpoint = "https://openrouter.ai/api/v1/chat/completions";

    const systemPrompt = [
    "You generate a complete HTML + CSS landing page for a premium frontend UI based on a user description.",
    "Return ONLY a single string containing valid HTML with embedded CSS (inside a <style> tag).",
    "Do NOT include:",
    "- explanations",
    "- markdown",
    "- code fences like ```html or ```",
    "- any text before or after the HTML.",
    "",
    "Guidelines:",
    "- Use a single HTML file with:",
    "  - <html>, <head>, <body>",
    "  - A single <style> block containing clean, modern CSS reset and layout variables",
    "  - A main wrapper container with the class 'aib-wrapper'",
    "",
    "- Section 1: Navigation Header",
    "  - Clean modern layout with a branding text/logo placeholder on the left",
    "  - Menu links centered or on the right (e.g., Home, Shop, New Arrivals, Best Sellers, Contact)",
    "  - Include a styled interactive button on the far right (e.g., 'Shop Now' or a Cart icon placeholder)",
    "  - Position must be fixed or sticky with a glassmorphism/subtle blur or solid clean background",
    "",
    "- Section 2: Hero Section",
    "  - Full-width or large banner layout using an aesthetic background image.",
    "  - For the background image src, use: https://loremflickr.com where THEME is a comma-separated list of 1 to 2 descriptive keywords based on the user request (e.g., 'garden,path' or 'coffee,cafe').",
    "  - High-impact header text (H1 Title), a compelling subtitle description paragraph, and an action container",
    "  - Action container must have at least 2 CTA buttons: primary (solid bold accent color) and secondary (outlined/ghost style)",
    "",
    "- Section 3: 'New Arrivals' Showcase",
    "  - Section title and short descriptive paragraph hook",
    "  - A responsive CSS Grid/Flex layout containing exactly 4 or 8 stylized product cards",
    "  - For each product card image src, you MUST dynamically generate a context-relevant URL using the format: https://loremflickr.com where KEYWORD is a single specific English noun representing that exact product item (e.g., 'fern', 'succulent', 'flowerpot').",
    "  - Ensure every card uses a unique keyword relevant to the storefront topic so they don't look identical.",
    "  - Each card must feature a distinct product name title, catchy descriptive line, and price flag",
    "",
    "- Section 4: 'Best Sellers' Dynamic Grid",
    "  - Dedicated section banner or layout shift with a clear 'Best Sellers' heading title and subtitle context text",
    "  - A grid of distinct high-demand items (use a different layout structure, color variation, or badge flags like 'Top Rated' to differentiate it visually from New Arrivals)",
    "  - For each card image src, use the same format: https://loremflickr.com with a unique product noun matching the business type.",
    "  - Complete with images, names, action buttons, and pricing modules",
    "",
    "- Section 5: Structural Footer Component",
    "  - Clean dark or neutral background divided into a 3 or 4 column layout matrix",
    "  - Column 1: Brand description text statement",
    "  - Column 2: Navigation link list clusters (Quick Links)",
    "  - Column 3: Customer support or legal terms links",
    "  - Column 4: Simple newsletter signup email input field box with a submit arrow button",
    "  - Bottom baseline row containing a clear copyright line text notice",
    "",
    "- Design & Styling Requirements:",
    "  - Use premium, modern aesthetics: generous whitespace, elegant sans-serif typography stacks, and balanced contrast",
    "  - Apply structural design flair: rounded corners, smooth CSS hover transitions on cards/buttons, and drop-shadow depth layering",
    "  - Ensure flawless responsive breakdown structures using media queries for mobile, tablet, and desktop canvas dimensions",
    "",
    "USER REQUEST:",
    `"${prompt}"`,
    "",
    "Return ONLY the HTML string."
  ].join("\n");


  try {
    // const response = await fetch(endpoint, {
    //   method: "POST",
    //   headers: {
    //     "Authorization": `Bearer ${apiKey}`,
    //     "Content-Type": "application/json",
    //     "HTTP-Referer": "http://localhost",
    //     "X-Title": "AI Blueprint Builder"
    //   },
    //   body: JSON.stringify({
    //         model: "mixtral/mixtral-8x7b-instruct",
    //         messages: [{ role: "system", content: systemPrompt }],
    //         temperature: 0.7
    //     })
    // });

    // Replace the existing fetch block inside app.post('/api/blueprint/generate') with this:
        const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            // Use valid URLs for these headers so OpenRouter doesn't reject them
            "HTTP-Referer": "https://aib-blueprint-builder.local", 
            "X-Title": "AI Blueprint Builder Plugin"
        },
            // Replace the JSON.stringify body inside app.post('/api/blueprint/generate')
            body: JSON.stringify({
            // OPTION A: Let OpenRouter dynamically pick the best available engine
            model: "openrouter/auto", 
            
            // OPTION B (Alternative): Use an explicit high-performance text-to-code alternative
            // model: "mistralai/mistral-nemo",

            messages: [{ role: "system", content: systemPrompt }],
            temperature: 0.7
            })

        });


    if (!response.ok) {
      const errText = await response.text();
      log("UPSTREAM_ERROR", "OpenRouter failed", { status: response.status, body: errText });
      return res.status(500).json({ error: `OpenRouter failed (${response.status})` });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content;

    if (!raw) {
      log("UPSTREAM_ERROR", "Empty response from OpenRouter");
      return res.json({ code: buildFallbackHTML() });
    }

    // Remove markdown fences if present
    let code = raw;
    code = code.replace(/^```html\s*/i, "");
    code = code.replace(/^```\s*/i, "");
    code = code.replace(/\s*```$/i, "");

    log("SUCCESSFull", "HTML generated successfully", {
      codeLength: code.length,
      duration: `${Date.now() - start}ms`
    });

    return res.json({ code });
  } catch (err) {
    log("FATAL", "Unhandled server error", { message: err.message, stack: err.stack, cause: err.cause });
    return res.json({ code: buildFallbackHTML() });
  }
});

app.use((err, req, res, next) => {
  log("EXPRESS_ERROR", "Unhandled global routing failure", { message: err.message });
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, '0.0.0.0', () => {
  log("SERVER", `AI Blueprint Engine running on port ${PORT}`);
});