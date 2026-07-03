# AI Smart Page Builder Plugin for WordPress

An AI-powered WordPress optimization plugin built using a decoupled microservice architecture layout. It enables developers to synthesize native WordPress Block (Gutenberg) layout blueprints instantly by describing them in plain language.

## 🏗️ Decoupled Architecture Blueprint

*   **Frontend Dashboard (React + Vite):** A full-screen canvas console built inside the WordPress Admin dashboard that splits layout configurations from real-time structure previews.
*   **WordPress Hook Layer (PHP):** Integrates with admin menus and dynamically overrides asset loader tags (`script_loader_tag`) to bypass ECMAScript Module restriction parameters.
*   **Orchestration Service (Node.js + Express):** Communicates directly with `gemini-2.5-pro` using strict structural schemas to return page components as pure JSON maps.

---

## 🛠️ Setup & Execution Workflow

### 1. Launch the Microservice API
Navigate into your directory root and launch your backend server instance by inlining your developer token directly:
\`\`\`bash
npm install
GEMINI_API_KEY="your_api_key_here" npm run server
\`\`\`

### 2. Build the Static Production Scripts
Compile your React dashboard source layouts into optimized, IIFE-compatible production assets:
\`\`\`bash
npm run build
\`\`\`

### 3. Deploy to WordPress
Package your active files from the root of your directory tree:
\`\`\`bash
zip -r ../ai-smart-page-builder.zip ai-blueprint-builder.php dist/
\`\`\`
Upload the resulting file directly to your WordPress administration engine.

---

## ⚡ Troubleshooting Connection Errors
If your dashboard interface outputs a `Failed to connect..` notice when you request a generation layout:
1.  **Check Port Openings:** Ensure your Termux node endpoint is actively listening on port `5000`. Run `netstat -tlpn` to verify.
2.  **Bypass Mixed Content Blocks:** If your WordPress site is hosted securely over `https`, it cannot fetch standard `http` routes. You must expose your local Termux node instance via a secure proxy tool like `ngrok` or `cloudflare tunnel`, and update the `fetch()` URL target in `src/main.jsx`.
