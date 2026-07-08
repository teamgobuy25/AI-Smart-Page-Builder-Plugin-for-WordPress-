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
      background: url('https://unsplash.com') center/cover no-repeat;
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
          <img class="aib-card-img" src="https://unsplash.com" alt="Premium Item" />
          <p class="aib-card-title">Premium Release</p>
          <p class="aib-card-desc">Comfortable and stylish design.</p>
          <p class="aib-card-price">$99</p>
        </div>
        <div class="aib-card">
          <img class="aib-card-img" src="https://unsplash.com" alt="Elite Model" />
          <p class="aib-card-title">Elite Model</p>
          <p class="aib-card-desc">Perfect for everyday layout versatility.</p>
          <p class="aib-card-price">$109</p>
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
    "Do NOT include explanations, markdown, or code fences like ```html or ```.",
    "",
    "Guidelines:",
    "- Use a single HTML file with <html>, <head>, <body>, a <style> block, and a main container with class 'aib-wrapper'.",
    "",
    "- CRITICAL IMAGE REQUIREMENT (NO EXTERNAL URLS):",
    "  - You MUST NOT use external image URLs (like unsplash, picsum, or loremflickr). They break frequently.",
    "  - Instead, for EVERY image, background banner, or user avatar, you MUST write a clean, semantic inline SVG block embedded directly in the HTML markup (e.g., <svg width=\"100%\" height=\"300\" viewBox=\"0 0 400 300\" class=\"aib-card-img\"><rect width=\"100%\" height=\"100%\" fill=\"#e2e8f0\"/><text x=\"50%\" y=\"50%\" dominant-baseline=\"middle\" text-anchor=\"middle\" fill=\"#94a3b8\" font-family=\"sans-serif\">Product Image Placeholder</text></svg>).",
    "  - Ensure the SVGs are fully responsive, look professional, and match the specified layout colors.",
    "",
    "- CRITICAL INTERACTIVE TEXT & BUTTON REQUIREMENT:",
    "  - Every piece of paragraph text, descriptive label, sub-header, and button text MUST be wrapped in its own semantic tag (like <p>, <span>, <h1-h6>, or <a>). Do not leave loose text nodes inside parent containers.",
    "  - Render all structural action buttons explicitly as <a> anchor elements stylized to look like buttons (e.g., <a href=\"#\" class=\"cta-btn\">Shop Now</a>).",
    "",
    "- Section 1: Navigation Header with explicit <a> tag link menu clusters.",
    "- Section 2: Hero Section",
    "  - Full-width or large banner layout using an aesthetic background image.",
    "  - For the background image src, you MUST use a lightweight web-optimized keyword URL. Format: https://loremflickr.com (Ensure width is kept under 1000px and replace THEME with a single descriptive english noun based on the user request like 'shoes', 'plants', 'resort').",
    "  - High-impact header text (H1 Title), a compelling subtitle description paragraph, and an action container",
    "  - Action container must have at least 2 CTA buttons rendered explicitly as <a> elements designed to look like buttons: primary (solid bold accent color) and secondary (outlined/ghost style)",
    // "- Section 2: Full-width Hero section with high-impact typography elements, structured background SVG design, and <a> tag action buttons.",
    "- Section 3: 'New Arrivals' Showcase containing a responsive grid of exactly 4 stylized product item blocks featuring card wrapper tags, placeholder SVGs, text labels, and <a> tag buttons.",
    "- Section 4: 'Best Sellers' Dynamic Grid showcasing 4 top-selling product categories with alternate inline SVG indicators, names, and <a> tag action links.",
    "- Section 5: Testimonials Showcase featuring a clean grid layout of 3 customer feedback review block cards with mini-avatar SVG circles, quote strings, and user metadata layers.",
    "- Section 6: Find Us / Interactive Store Map Location containing store details and a standard OpenStreetMap <iframe> embed frame layout module widget.",
    "- Section 7: Structural Footer Component with multi-column link clusters using <a> hooks and copyright baseline notices.",
    "",
    "- Design & Styling Requirements:",
    "  - Use premium, modern aesthetics: generous whitespace, elegant typography stacks, rounded corners, transitions, and hover layers.",
    "  - Ensure flawless responsive breakdown structures using media queries for mobile, tablet, and desktop canvas dimensions.",
    "",
    "USER REQUEST:",
    `"${prompt}"`,
    "",
    "Return ONLY the HTML string."
  ].join("\n");


  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [{ role: "user", content: systemPrompt }],
        temperature: 0.5
      })
    });

    const responseText = await response.text();

    if (!response.ok) {
      log("UPSTREAM_ERROR", "OpenRouter failed", { status: response.status, body: responseText });
      return res.status(500).json({ error: `OpenRouter failed with status (${response.status})` });
    }

    let code = "";
    try {
      const data = JSON.parse(responseText);
      code = data.choices[0]?.message?.content || "";
    } catch (err) {
      log("PARSING_ERROR", "Invalid JSON format returned from OpenRouter", { text: responseText.substring(0, 150) });
      return res.json({ code: buildFallbackHTML() });
    }

    // Isolate pure HTML from any potential text or wrappers
    const htmlMatch = code.match(/<html[\s\S]*<\/html>/i) || code.match(/<!DOCTYPE[\s\S]*<\/html>/i);
    if (htmlMatch) {
      code = htmlMatch[0];
    } else {
      code = code.replace(/```html|```/gi, "").trim();
    }

    log("SUCCESS", "HTML with Map & Testimonials generated successfully", {
      codeLength: code.length,
      duration: `${Date.now() - start}ms`
    });

    return res.json({ code });

  } catch (err) {
    log("FATAL", "Unhandled server error loop context", { message: err.message });
    return res.json({ code: buildFallbackHTML() });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  log("START", `Server engine running on port ${PORT}`);
});
