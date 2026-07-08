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
    "  - For the background image src, you MUST use this working Unsplash template string: https://unsplash.com (If the theme is nature/plants, use photo-1448375240586-882707db888b instead. If it is winter/fashion, use photo-1483985988355-763728e1935b).",
    "  - High-impact header text (H1 Title), a compelling subtitle description paragraph, and an action container",
    "  - Action container must have at least 2 CTA buttons: primary (solid bold accent color) and secondary (outlined/ghost style)",
    "",
    "- Section 3: 'New Arrivals' Showcase",
    "  - Section title and short descriptive paragraph hook",
    "  - A responsive CSS Grid/Flex layout containing exactly 4 stylized product cards",
    "  - For card image sources, use these verified product URLs:",
    "    Card 1: https://unsplash.com",
    "    Card 2: https://unsplash.com",
    "    Card 3: https://unsplash.com",
    "    Card 4: https://unsplash.com",
    "  - Each card must feature a distinct product name title, catchy descriptive line, and price flag",
    "",
    "- Section 4: Testimonials Showcase (NEW)",
    "  - Add a beautiful customer reviews section with a distinct subtle background color partition",
    "  - Features a clean grid matrix layout containing 3 styled customer feedback review block cards",
    "  - Each testimonial must display a star-rating marker system, quote description body text, client user profile placeholder graphic, and user author name text label",
    "",
     "- Section 4: 'Best Sellers' Dynamic Grid",
    "  - Dedicated section banner or layout shift with a clear 'Best Sellers' heading title and subtitle context text",
    "  - A grid of distinct high-demand items (use a different layout structure, color variation, or badge flags like 'Top Rated' to differentiate it visually from New Arrivals)",
    "  - For Best Sellers card images, use these alternate verified product links:",
    "    Card 1: https://unsplash.com",
    "    Card 2: https://unsplash.com",
    "    Card 3: https://unsplash.com",
    "    Card 4: https://unsplash.com",
    "  - Complete with images, names, action buttons, and pricing modules",
    "",
    "- Section 5: Find Us / Interactive Store Map Location (NEW)",
    "  - Add a dedicated full-width or split block column layout showing store operational hours/details alongside a maps display panel",
    "  - For the map, you MUST embed an <iframe> pointing to an openstreetmap standard widget embed layout template. Example template structure: <iframe width=\"100%\" height=\"350\" src=\"https://openstreetmap.org\" style=\"border:1px solid #cbd5e1;border-radius:12px;\"></iframe>",
    "",
    "- Section 6: Structural Footer Component",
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
