import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiKey = process.env.OPENROUTER_API_KEY;

// BULLETPROOF IMAGE VAULT: Verified 100% active links matching categories perfectly
const imageVault = {
  landing: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  ecommerce: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  hotel: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  school: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  hospital: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  bank: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  },
  simple: {
    hero: "https://unsplash.com",
    cards: [
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com",
      "https://unsplash.com"
    ]
  }
};

app.post('/api/blueprint/generate', async (req, res) => {
  const { prompt, siteType } = req.body;

  if (!siteType || !imageVault[siteType]) {
    return res.status(400).json({ error: "Invalid or missing site category type designation selection strategy code." });
  }

  const assets = imageVault[siteType];
  const endpoint = "https://openrouter.ai";

  const systemPrompt = [
    `You generate a complete HTML + CSS landing page setup for a website type category layout: ${siteType.toUpperCase()} based on a user description context.`,
    "Return ONLY a single string containing valid HTML with embedded CSS (inside a <style> tag). Do NOT wrap in markdown or markdown code fences.",
    "",
    "Guidelines:",
    "- Use a single HTML file with <html>, <head>, <body> and a single <style> block using clean typography resets.",
    "- Layout standard wrapper container must use the class 'aib-wrapper'.",
    "- Section 1: Navigation Header with links (Home, Services, Gallery, About, Contact) and a Call-To-Action button.",
    `- Section 2: Full-width high-impact Hero banner section. You MUST use this exact background image string: ${assets.hero}`,
    "- Section 3: 'New Arrivals' or Featured dynamic spotlight layout containing a responsive grid of card elements.",
    "- For your product card images, you MUST use these exact active image links consecutively to avoid any broken image placeholders:",
    `  Card 1 Image Source: ${assets.cards[0]}`,
    `  Card 2 Image Source: ${assets.cards[1]}`,
    `  Card 3 Image Source: ${assets.cards[2]}`,
    `  Card 4 Image Source: ${assets.cards[3]}`,
    "- Each item must feature customized title markers, descriptive body fragments, and action button triggers related to the site type context.",
    "- Section 4: Secondary category block section (e.g. Best Sellers or Core Information highlights Layout shift grids).",
    "- Section 5: Complex semantic column footer matrix with link groups, newsletter blocks, and trademark lines.",
    "",
    `USER SPECIFIC REQUEST MODIFIERS: "${prompt}"`,
    "",
    "Return ONLY the clean HTML layout string framework."
  ].join("\n");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://aib-blueprint-builder.local",
        "X-Title": "AI Blueprint Builder Plugin"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [{ role: "system", content: systemPrompt }],
        temperature: 0.5
      })
    });

    if (!response.ok) return res.status(500).json({ error: `Upstream connection timeout flag (${response.status})` });

    const data = await response.json();
    let code = data.choices?.[0]?.message?.content || "";

    // Clean up code block tags if the model wraps them anyway
    const htmlMatch = code.match(/<html[\s\S]*<\/html>/i) || code.match(/<!DOCTYPE[\s\S]*<\/html>/i);
    if (htmlMatch) { code = htmlMatch[0]; } else { code = code.replace(/```html|```/gi, "").trim(); }

    return res.json({ code });
  } catch (error) {
    return res.status(500).json({ error: "Internal processing crash." });
  }
});

app.listen(PORT, '0.0.0.0', () => { console.log(`Server listening on port ${PORT}`); });