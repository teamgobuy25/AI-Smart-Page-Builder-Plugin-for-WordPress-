// import OpenAI from "openai"; // optional if you use OpenAI SDK elsewhere
// (not used by handler below; kept in case you enable Together SDK)
const heroAssetsList = [
  "/assets/img/hero1.jpg",
  "/assets/img/hero2.jpg",
  "/assets/img/hero3.jpg",
];

const logoAssets = {
  ecommerce: "/assets/img/shopping.png",
  shopfront: "/assets/img/shopping.png",
  landing: "/assets/img/shopping.png",
  productpage: "/assets/img/shopping.png",
  hotel: "/assets/img/hotel.png",
  school: "/assets/img/school.png",
  hospital: "/assets/img/hospital.png",
  bank: "/assets/img/bank.png",
  dashboard: "/assets/img/bank.png",
  simple: "/assets/img/bank.png",
};

const cardAssets = {
  ecommerce: ["/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png"],
  shopfront: ["/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png"],
  landing: ["/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png"],
  productpage: ["/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png", "/assets/img/shopping.png"],
  hotel: ["/assets/img/hotel.png", "/assets/img/hotel.png", "/assets/img/hotel.png", "/assets/img/hotel.png"],
  school: ["/assets/img/school.png", "/assets/img/school.png", "/assets/img/school.png", "/assets/img/school.png"],
  hospital: ["/assets/img/hospital.png", "/assets/img/hospital.png", "/assets/img/hospital.png", "/assets/img/hospital.png"],
  bank: ["/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png"],
  dashboard: ["/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png"],
  simple: ["/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png", "/assets/img/bank.png"],
};

// ✅ Define as arrays, join only when needed
const rules = [
  "ONLY valid HTML+CSS, no markdown",
  "Compact modern responsive",
  "All clickable as <a>",
  "Logo: .brand-logo, 40px h",
  "Hero: img 100% w, auto h, cover",
  "4 cards: 260px max, border 1px, radius 6px, pad 15px, img 220px",
  "Testimonials: 3-grid, stars, blockquote, author",
  "Contact/details + map pin",
  "Footer: dark, 3-col brand/links/legal"
];

// const templates = {
//   landing: "Product landing: header, hero, 4 cards, testimonials, contact, footer",
//   ecommerce: "Ecommerce: header, promo, hero, categories, products, testimonials, contact, footer",
//   shopfront: "Shop: header, hero, products, testimonials, contact, footer",
//   productpage: "Product: header, gallery, pricing, variants, trust, testimonials, contact, footer",
//   hotel: "Hotel: header, hero, booking, rooms, testimonials, contact, footer",
//   school: "School: header, hero, programs, testimonials, contact, footer",
//   hospital: "Hospital: header, hero, services, testimonials, contact, footer",
//   bank: "Bank: header, hero, products, testimonials, contact, footer",
//   dashboard: "Dashboard: header, hero analytics, inventory table, contact, footer",
//   simple: "Simple: header, hero, 4 cards, testimonials, contact, footer",
// };

const promptMap = {
  landing: "Landing page: header, hero, 4 cards, testimonials, contact, footer, Clear and compelling headline, supporting subheadline, hero image or product mockup, primary call-to-action (CTA) button above the fold, lead capture form (name, email, and minimal fields), benefit-driven bullet points, social proof (testimonials, reviews, case studies), trust badges (security seals, payment icons, certifications), logos of featured clients or partners, short explainer video or demo, problem-solution copy section, feature highlights with icons, scarcity or urgency elements (countdown timer, limited spots), FAQ section, secondary CTA repeated throughout the page, mobile-optimized layout, fast-loading design, exit-intent popup, navigation removed or minimized (no distractions), footer with privacy policy and contact info",
  ecommerce: "Ecommerce: header, promo, hero, categories, products, testimonials, contact, footer, Logo and brand name, primary navigation menu, search bar with autocomplete, utility links (account/login, wishlist, help/support), contact information, trust badges/security seals, social proof (reviews, ratings, testimonials), social media links, hero banner or carousel, featured product categories, new arrivals or trending products section, bestsellers or staff picks section, prominent “Add to Cart” or “Shop Now” CTAs, shopping cart icon with item count, clear value propositions (free shipping, easy returns), email signup or newsletter opt-in, partner or brand logos, blog or content highlights, comprehensive footer (About Us, FAQ, Shipping & Returns, Privacy Policy, Terms, Sitemap)",
  shopfront: "Shop: header, hero billboard, 8 products, testimonials, contact, footer, Category title and breadcrumb navigation, product grid or list view toggle, filter sidebar (price, size, color, brand, rating, availability), sort options (price low–high, popularity, newest, best rated), search bar scoped to category, product cards with image, title, price, and rating, “Add to Cart” or “Quick View” buttons on product cards, stock availability indicators (e.g., “In Stock”, “Only 3 left”), badge overlays (New, Sale, Best Seller, Out of Stock), clear call-to-action banner (e.g., “Free Shipping Over €50”), pagination or “Load More” button, view counter or “X people viewing this now” social proof, wishlist/heart icon on each product, compare feature (checkbox or “Add to Compare”), promotional strip or banner within the listing (e.g., “Buy 2 Get 1 Free”), related or “You May Also Like” carousel at bottom, SEO-friendly category description (top or bottom), mobile-optimized touch-friendly layout, fast-loading images with lazy loading, accessibility features (keyboard navigation, alt text, ARIA labels)",
  productpage: "Product: header, gallery, pricing, variants, trust, testimonials, contact, footer, Product title (brand, model, key attributes), high-resolution image gallery with zoom, product video or 360° view, clear price (with strike-through for discounts), variant selectors (size, color, quantity), prominent “Add to Cart” CTA, “Buy Now” or express checkout button, stock availability indicator, delivery estimate or shipping info, return policy highlights, customer reviews and star ratings, Q&A or customer questions section, detailed product description (benefits-focused), feature/specification bullets, size guide or fit assistant (for apparel), related products or “Frequently Bought Together” carousel, wishlist/heart icon, share buttons (social, email, copy link), trust badges (secure checkout, warranty, certifications), mobile-optimized sticky add-to-cart bar",
  hotel: "Hotel: header, hero, booking, rooms, testimonials, contact, footer, Logo and brand name, primary navigation menu, prominent booking engine/widget (check-in, check-out, guests, rooms), search bar, hero banner with high-quality property images, special offers or packages section, room types overview with “Book Now” CTAs, amenities highlights (pool, spa, dining, gym), location map and directions, contact information (phone, email, address), trust badges (awards, certifications, safety seals), guest reviews and testimonials, social media links, newsletter signup, blog or destination guides, footer with policies (cancellation, privacy, terms), multilingual selector, currency selector, live chat or chatbot",
  school: "School: header, hero, programs, testimonials, contact, footer, Logo and school name, main navigation menu (Academics, Admissions, Campus Life, About, Contact), search bar, hero banner with school mission or tagline, upcoming events calendar, news and announcements section, quick links for parents/students/staff, admissions information and “Apply Now” CTA, staff directory or leadership team, academic programs overview, extracurricular activities highlights, photo or video gallery of campus life, contact information (phone, email, address, office hours), social media links, emergency alerts banner, parent portal or LMS login, newsletter signup, accreditation and awards, footer with policies (privacy, terms, accessibility)",
  hospital: "Hospital: header, hero, services, testimonials, contact, footer, Logo and hospital name, primary navigation (Services, Doctors, Patients & Visitors, About, Contact), search bar, emergency contact number prominently displayed, hero banner with key services or patient stories, appointment booking widget or CTA, list of departments and specialties, doctor/physician finder or directory, patient portal login, health tips or blog highlights, insurance accepted information, locations and maps (main campus, clinics), visiting hours and guidelines, contact information (phone, email, address), trust badges (accreditations, awards, safety certifications), patient testimonials or reviews, news and press releases, footer with policies (privacy, terms, patient rights), live chat or nurse hotline, mobile-responsive design",
  bank: "Bank: header, hero, products, testimonials, contact, footer, Logo and bank name, main navigation (Personal, Business, Loans, Investments, About, Support), search bar, online banking login (prominent, top-right), mobile app download CTAs, hero banner with current promotions or products, quick access tiles (check rates, find ATM, open account, apply for loan), product highlights (savings, checking, credit cards, mortgages, investments), interest rates and APYs, security and fraud protection info, contact information (phone, email, branch locator), support/FAQ links, social media links, newsletter signup, financial literacy resources or blog, trust badges (FDIC, security certifications), footer with policies (privacy, terms, disclosures), live chat or virtual assistant",
  dashboard: "Dashboard: header, hero analytics, inventory table, contact, footer, Clear and compelling headline, supporting subheadline, hero image or product mockup, primary call-to-action (CTA) button above the fold, lead capture form (name, email, and minimal fields), benefit-driven bullet points, social proof (testimonials, reviews, case studies), trust badges (security seals, payment icons, certifications), logos of featured clients or partners, short explainer video or demo, problem-solution copy section, feature highlights with icons, scarcity or urgency elements (countdown timer, limited spots), FAQ section, secondary CTA repeated throughout the page, mobile-optimized layout, fast-loading design, exit-intent popup, navigation removed or minimized (no distractions), footer with privacy policy and contact info",
  simple: "Simple: header, hero, 4 cards, testimonials, contact, footer",
};

const sectionRules = "Return ONLY valid HTML+CSS, no markdown. Compact modern responsive. All links as <a>. Logo: .brand-logo img h40px. Hero: img 100% w, auto h, cover. Cards: 4x, max-w 260px, border 1px #e0e0e0, radius 6px, pad 15px, img 220px h overflow hidden. Testimonials: 3-grid, stars, blockquote, author+role. Contact: 2-col (details + map pin). Footer: dark bg, 3-col brand/links/legal, bottom bar.";


function buildPrompt(siteType = "landing", userPrompt = "", a = {}) {
  const base = promptMap[siteType] || promptMap.landing;
  return `${sectionRules}

Type: ${siteType}
Assets: hero=${a.hero || ''}, logo=${a.logo || ''}, cards=${JSON.stringify(a.cards || [])}

${base}

${userPrompt ? 'User: "' + userPrompt + '"' : ''}`.trim();
}

function getRandomHero() {
  return heroAssetsList[Math.floor(Math.random() * heroAssetsList.length)];
}

function buildAssetSet(siteType = "landing") {
  const nodeBaseUrl = process.env.NODE_URL || 'http://localhost:5000';
  
  return {
    hero: `${nodeBaseUrl}${getRandomHero()}`,
    logo: `${nodeBaseUrl}${logoAssets[siteType] || logoAssets.landing}`,
    cards: (cardAssets[siteType] || cardAssets.landing).map(card => `${nodeBaseUrl}${card}`),
  };
}

// function buildPrompt(siteType = "landing", userPrompt = "") {
//   const base = promptMap[siteType] || promptMap.landing;
//   return `${sectionRules}

// Site type: ${siteType}
// Assets:
// - hero: {{hero}}
// - logo: {{logo}}
// - cards: {{cards}}

// Rules:
// - Return only final HTML.
// - Use local asset placeholders exactly as provided.
// - Do not mention instructions.
// - Keep markup compact and valid.
// - Keep sections visually rich but token-efficient.

// ${base}

// User request:
// ${userPrompt}`.trim();
// }

/**
 * Main route handler - exported for server import
 */
export async function handleBlueprintGenerate(req, res) {
  const { prompt = "", siteType = "landing" } = req.body || {};

  console.log("\n=== [BLUEPRINT] START ===");
  console.log("[1] Request:", { prompt: prompt.substring(0, 50), siteType });

  if (!siteType || !promptMap[siteType]) {
    console.error("[ERROR] Invalid siteType");
    return res.status(400).json({ error: "Invalid or missing siteType" });
  }

  try {
    const a = buildAssetSet(siteType);
    console.log("[2] Assets built:", a);
    
    let systemPrompt = buildPrompt(siteType, prompt, a);
    console.log("[3] System prompt length:", systemPrompt.length);
    console.log("[3] First 200 chars:", systemPrompt.substring(0, 200));

    const enforcement = `

CRITICAL GENERATION CODES ENFORCEMENT RULES:
1) Output complete HTML structure top-to-bottom; do not truncate.
2) Put all CSS inside a single <style> tag; no placeholders.
3) End with a clean closing </html>.
4) Output only raw HTML/CSS; no markdown or explanations.
IMPORTANT: You must output a COMPLETE, fully closed HTML document.
- Include ALL sections: header, hero, every content section, testimonials, contact, and footer.
- Always end with a closing </html> tag.
- Do NOT stop early, do NOT omit sections, do NOT write “...” or “continue similarly”.
- If you risk hitting a length limit, still prefer completing the document over extra detail.
- Output ONLY the final HTML. No markdown, no explanations, no code fences.
`;
    
    systemPrompt += enforcement;
    console.log("[4] Final prompt length:", systemPrompt.length);

    const useGemini = Boolean(process.env.GEMINI_API_KEY);
    const endpoint = useGemini
      ? "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
      : (process.env.TOGETHER_API_KEY ? "https://api.together.ai/v1/chat/completions" : null);

    const apiKey = useGemini ? process.env.GEMINI_API_KEY : process.env.TOGETHER_API_KEY;

    console.log("[5] Using Gemini:", useGemini);
    console.log("[5] Endpoint:", endpoint || "NONE");
    console.log("[5] API key present:", !!apiKey);

    if (!endpoint || !apiKey) {
      console.error("[ERROR] No API credentials!");
      return res.status(500).json({ error: "No LLM endpoint configured." });
    }

    const payload = {
      model: useGemini ? (process.env.GEMINI_MODEL || "gemini-2.5-flash") : (process.env.TOGETHER_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo"),
      messages: [
            { role: "system", content: systemPrompt },
            { role: "user", 
                content: `Generate a COMPLETE, production-ready HTML page for a ${siteType} website. 
                            Include every major section (header, hero, all content areas, testimonials, contact, footer) and close all tags. 
                            Return ONLY the final HTML, no markdown, no commentary.

                            User request: "${prompt}"`
            },
      ],
      temperature: 0.05,
      max_tokens: 12000,
    };

    console.log("[6] Calling API with model:", payload.model);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    console.log("[7] API response status:", response.status);

    if (!response.ok) {
      let detail = "";
      try {
        const j = await response.json();
        detail = j.error?.message || JSON.stringify(j);
      } catch (e) {
        detail = await response.text();
      }
      console.error("[ERROR] API failed:", detail);
      return res.status(502).json({ error: `LLM error: ${detail}` });
    }

    const data = await response.json();
    console.log("[8] API response data keys:", Object.keys(data));
    console.log("[8] Choices:", data.choices?.length);

    let content = data.choices?.[0]?.message?.content ?? data.choices?.[0]?.text ?? "";
    
    if (!content) {
      content = data.output?.[0]?.content?.[0]?.text ?? data.completion ?? "";
    }

    console.log("[9] Raw content length:", content?.length || 0);
    console.log("[9] First 100 chars:", content?.substring(0, 100));

    if (!content) {
      console.error("[ERROR] No content from API!");
      return res.status(502).json({ error: "No content returned from LLM" });
    }

    // Strip markdown
    if (content.includes("```html")) {
      const parts = content.split("```html");
      console.log("[10] Split by ```html, parts:", parts.length);
      if (parts.length > 1) {
        content = parts.split("```")[0];
      }
    } else if (content.includes("```")) {
      const parts = content.split("```");
      console.log("[10] Split by ```, parts:", parts.length);
      if (parts.length > 1) {
        content = parts;
      }
    }

    const clean = content.trim();
    console.log(" Clean HTML length:", clean.length);
    console.log(" First 100 chars:", clean.substring(0, 100));

    const hasHtml = clean.toLowerCase().includes('<html');
    const hasHead = clean.toLowerCase().includes('<head>');
    const hasBody = clean.toLowerCase().includes('<body>');
    const hasClosingHtml = clean.toLowerCase().includes('</html>');

    if (!hasHtml || !hasHead || !hasBody || !hasClosingHtml) {
        console.error("[ERROR] Incomplete HTML structure");
        return res.status(502).json({
            error: "Generated HTML is incomplete (missing tags).",
            preview: clean.slice(0, 500)
        });
    }

    console.log(" SUCCESS - Returning response");
    return res.json({ code: clean, assets: a, modelUsed: payload.model });
  } catch (err) {
    console.error("[CRITICAL ERROR]", err);
    return res.status(500).json({ error: err.message || "Internal error" });
  }
}