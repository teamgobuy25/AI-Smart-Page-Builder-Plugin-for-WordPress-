/* STAGE 0: REQUIRED IMPORTS */
import { OpenRouterClient } from 'openrouter'; // or your actual client

/* STAGE 1: ASYNCHRONOUS BACKEND CORE INTEGRATION API COMMUNICATION HUB */
async function generateLayout(prompt, siteType) {
  const apiUrl = 'http://127.0.0.1:5000/api/blueprint/generate';

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, siteType }),
  });

  if (!res.ok) {
    let errorText = '';
    try { errorText = await res.text(); } catch {}
    throw new Error(`HTTP ${res.status}: ${errorText || ''}`);
  }

  const data = await res.json();
  return data;
}


/* STAGE 2: ILLUSTRATION ASSET LIBRARY */
const illustrationUrls = [
  'https://assets.iconscout.com/illustration/thumb/103074/103074_1.png',
  'https://assets.iconscout.com/illustration/thumb/103074/103074_2.png',
  'https://assets.iconscout.com/illustration/thumb/103074/103074_3.png',
  'https://cdn.pixabay.com/photo/2016/11/22/19/09/53/66334_pig.jpg',
  'https://cdn.pixabay.com/photo/2017/04/10/15/49/2190042_pig.jpg',
  'https://images.rawpixel.com/image_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA0L2pvYjY4Ni0yNTMteC5qcGc.jpg'
];


/* Helper to pick hero + 4 cards for a given request */
function buildIllustrationAssets() {
  // Simple fixed rotation: use first 5 for hero + 4 cards
  // You can randomize or shuffle if desired.
  const heroUrl = illustrationUrls[0];
  const cardUrls = [
    illustrationUrls[1],
    illustrationUrls[2],
    illustrationUrls[3],
    illustrationUrls[4]
  ];

  return {
    hero: heroUrl,
    cards: cardUrls
  };
}


/* STAGE 3: MODULAR INDUSTRY STANDARD DESIGN RULES SWITCH DICTIONARY */
const systemTemplates = {
  landing: (p, a) =>
    [
      "Generate a complete HTML + CSS single-product landing page as a single string.",
      "Return ONLY valid HTML with embedded CSS inside a <style> block. No markdown, no explanations.",
      "",
      "Structural requirements:",
      "- Navigation Header:",
      "  - Use a .brand-logo wrapper with an inline SVG logo placeholder on the left and an <a> title 'LandingPage' next to it.",
      "  - Every menu link and button must be an explicit <a> tag.",
      "- Hero Banner:",
      "  - Use a .aib-hero-bg container with an illustration image:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Hero illustration\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Central title, short description, and 2 distinct CTA <a> buttons.",
      "- Product Feature Showcase:",
      "  - Responsive horizontal rows alternating text columns and graphic blocks.",
      "  - All graphic/image blocks must use illustration images:",
      `    <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Feature\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Feature\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Feature\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Feature\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "- Testimonials Grid:",
      "  - Minimalist rows with review text and author details.",
      "- Location Map:",
      "  - Embed an OpenStreetMap <iframe> directly.",
      "- Footer:",
      "  - Clean multi-column layout with copyright row.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  ecommerce: (p, a) =>
    [
      "Generate a complete HTML + CSS retail e-commerce shop landing page as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Logo/brand, nav menu, search bar, cart/wishlist/user icons, hero banner, CTA button, promo banner, category grid, featured products, new arrivals, best sellers, testimonials, trust badges, newsletter form, footer.",
      "",
      "Guidelines:",
      "- Navigation Header:",
      "  - Use .brand-logo with SVG logo and <a> title 'ECommerce'.",
      "  - All links/buttons as <a> tags.",
      "- Hero Banner:",
      "  - Use a .aib-hero-bg container with an illustration image:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Hero illustration\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Split layout with shop context and CTA.",
      "- Product Grid:",
      "  - Exactly 4 columns of product cards.",
      "  - For each card image, use an illustration:",
      `    Card 1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    Card 2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    Card 3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    Card 4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each card has title, price, and <a> add-to-cart button.",
      "- Testimonials:",
      "  - Grid of review blocks with star ratings.",
      "- Location Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Multi-column retail links, payment icons, newsletter.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  shopfront: (p, a) =>
    [
      "Generate a high-end retail catalog HTML + CSS shop front as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (logo, nav, search, cart, hamburger), hero billboard, 16 product grid cards, testimonials, store map, footer.",
      "",
      "Guidelines:",
      "- Navigation Header:",
      "  - Use .brand-logo with SVG logo and nav links (New Releases, Trending, Account).",
      "  - Filter is NOT a menu link; use a FontAwesome icon that opens a dropdown with 7 filter options.",
      "  - Dropdown floats above hero section.",
      "  - All links/buttons as <a> tags.",
      "- Hero Billboard:",
      "  - Use a .aib-hero-bg container with an illustration image:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Hero illustration\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Full-canvas editorial layout.",
      "- Product Grid:",
      "  - Exactly 16 responsive cards.",
      "  - For each product image, use an illustration (repeat the same 4 images multiple times to reach 16):",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    5: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    6: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    7: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    8: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    9: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   10: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   11: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   12: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   13: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   14: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   15: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `   16: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each card: image, title, price, badges ('Exclusive', 'Limited'), quick-view <a>.",
      "- Testimonials:",
      "  - Multi-column review section.",
      "- Store Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - 4-column structured footer.",
      "- Use FontAwesome icons for all icons.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  productpage: (p, a) =>
    [
      "Generate a high-conversion e-commerce product page HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (breadcrumbs, nav, logo), product workspace (image + details), thumbnails, reviews, store map, footer.",
      "",
      "Guidelines:",
      "- Navigation Header:",
      "  - Use .brand-logo with SVG logo and breadcrumbs.",
      "  - All links/buttons as <a> tags.",
      "- Product Workspace:",
      "  - Left: large product image container with .aib-hero-bg that uses an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Product hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Right: title, price, star rating, size selectors (<a> items), tabs (Description, Specs, Shipping), bold 'Add to Cart' <a> button.",
      "- Thumbnails:",
      "  - Exactly 4 close-up images, each using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Detail\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Detail\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Detail\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Detail\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "- Reviews:",
      "  - Structured review cards.",
      "- Store Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Corporate multi-column footer.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  dashboard: (p, a) =>
    [
      "Generate a product management & inventory dashboard HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Admin header (logo, nav), metrics grid, stock alert, upload form, inventory table (4 rows), logistics map, footer.",
      "",
      "Guidelines:",
      "- Admin Header:",
      "  - Use .brand-logo with SVG logo and <a> title 'AdminInventory'.",
      "  - Nav: Overview, Products, Orders, Stock Audits, Settings.",
      "  - All links/buttons as <a> tags.",
      "- Hero Analytics Banner:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Analytics hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Show total stock value.",
      "- Inventory Table:",
      "  - Exactly 4 item rows with:",
      "    - Thumbnail images using illustrations:",
      `      1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Item\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `      2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Item\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `      3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Item\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `      4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Item\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "    - Variety, sizes, weight (e.g. 1.25 kg), inventory metrics.",
      "    - Management <a> action buttons.",
      "- Logistics Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Metadata row with status and timestamp.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  hotel: (p, a) =>
    [
      "Generate a luxury hotel & resort landing HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (logo, nav, Book Now), hero with booking form, room grid (4 rooms), testimonials, map, footer.",
      "",
      "Guidelines:",
      "- Navigation Header:",
      "  - Use .brand-logo with SVG logo and <a> title 'LuxuryResort'.",
      "  - All links/buttons as <a> tags.",
      "- Hero:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Hotel hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Overlay booking form with date inputs and Book <a> button.",
      "- Room Grid:",
      "  - Exactly 4 room cards, each with an image using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Room\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Room\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Room\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Room\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each: image, description, price/night, bed info, Book <a>.",
      "- Testimonials:",
      "  - Guest review grid with avatars and stars.",
      "- Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Multi-column quick links.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  school: (p, a) =>
    [
      "Generate an academic portal & school homepage HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (logo, nav, portal login), hero, 4 academic program cards, testimonials, map, footer.",
      "",
      "Guidelines:",
      "- Header Nav:",
      "  - Use .brand-logo with SVG logo and <a> title 'AcademyPortal'.",
      "  - All links as <a> tags.",
      "- Hero:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"School hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Academic heading, short text, Apply <a> button.",
      "- Program Grid:",
      "  - Exactly 4 cards, each with an image using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Program\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Program\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Program\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Program\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each: image, title, short description.",
      "- Testimonials:",
      "  - Parent/student feedback grid.",
      "- Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Dark academic footer with resources.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  hospital: (p, a) =>
    [
      "Generate a clinical hospital & medical services landing HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (logo, emergency banner, nav), hero, 4 service cards, testimonials, map, footer.",
      "",
      "Guidelines:",
      "- Header Nav:",
      "  - Use .brand-logo with SVG logo and <a> title 'HealthClinic'.",
      "  - All links as <a> tags.",
      "- Hero:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Hospital hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Clear medical heading, service subheaders, Book Appointment <a>.",
      "- Services Grid:",
      "  - Exactly 4 cards, each with an image using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Service\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Service\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Service\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Service\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each: image, title, short description.",
      "- Testimonials:",
      "  - Patient recovery feedback grid.",
      "- Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Corporate light footer with support rows.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  bank: (p, a) =>
    [
      "Generate a secure banking & fintech landing HTML + CSS as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (logo, nav, login, Open Account), hero, 4 product cards, testimonials, map, footer.",
      "",
      "Guidelines:",
      "- Header Nav:",
      "  - Use .brand-logo with SVG logo and <a> title 'ApexBank'.",
      "  - All links as <a> tags.",
      "- Hero:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Bank hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Premium security aesthetic, product CTA <a>.",
      "- Product Grid:",
      "  - Exactly 4 cards, each with an image using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Product\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Each: image, title, short description.",
      "- Testimonials:",
      "  - Client review grid with verification markers.",
      "- Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Dark secure footer with legal links.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n"),

  simple: (p, a) =>
    [
      "Generate a minimalist single-page HTML + CSS layout as a single string.",
      "Return ONLY valid HTML with embedded CSS. No markdown, no explanations.",
      "",
      "Must include:",
      "Header (optional logo, nav), hero, 4 content blocks, testimonials, map, footer.",
      "",
      "Guidelines:",
      "- Header Nav:",
      "  - Optional .brand-logo with .aib-logo-title and <a> title 'SimplePage'.",
      "  - All links as <a> tags.",
      "- Hero:",
      "  - Use a .aib-hero-bg container with an illustration:",
      `    <div class=\"aib-hero-bg\">`,
      `      <img src=\"${a.hero}\" alt=\"Simple hero\" style=\"width:100%;height:auto;object-fit:cover;\" />`,
      `    </div>`,
      "  - Simple heading and short text.",
      "- Content Grid:",
      "  - Exactly 4 columns, each with an image using an illustration:",
      `    1: <div class=\"aib-card-img\"><img src=\"${a.cards[0]}\" alt=\"Content\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    2: <div class=\"aib-card-img\"><img src=\"${a.cards[1]}\" alt=\"Content\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    3: <div class=\"aib-card-img\"><img src=\"${a.cards[2]}\" alt=\"Content\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      `    4: <div class=\"aib-card-img\"><img src=\"${a.cards[3]}\" alt=\"Content\" style=\"width:100%;height:auto;object-fit:cover;\" /></div>`,
      "  - Clean layout elements.",
      "- Testimonials:",
      "  - 3 simple review rows.",
      "- Map:",
      "  - OpenStreetMap <iframe>.",
      "- Footer:",
      "  - Single row copyright notice.",
      "",
      `Developer modifiers: "${p}"`
    ].join("\n")
};


/* STAGE 4: API ROUTER FOR BLUEPRINT GENERATION */
export async function handleBlueprintGenerate(req, res) {
  const { prompt, siteType } = req.body;

  if (!siteType || !systemTemplates[siteType]) {
    return res.status(400).json({ error: 'Invalid siteType' });
  }

  try {
    // Build illustration assets
    const a = buildIllustrationAssets();

    // Generate system prompt
    const systemPrompt = systemTemplates[siteType](prompt, a);

    // Call your AI API (example using fetch):
    const endpoint = 'https://api.openrouter.com/v1/chat/completions';
    const apiKey = process.env.OPENROUTER_API_KEY;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [{ role: "user", content: systemPrompt }],
        temperature: 0.5,
        max_tokens: 8000
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(500).json({ error: `AI API error: ${errText}` });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    if (!content) {
      return res.status(500).json({ error: 'No content returned from AI' });
    }

    return res.json({ code: content });
  } catch (err) {
    console.error('Blueprint generation error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}