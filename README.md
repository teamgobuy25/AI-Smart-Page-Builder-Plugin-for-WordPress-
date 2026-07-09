# AI Smart Website Builder

An advanced AI-powered landing page and multi-section storefront layout engine builder for WordPress.  
Generates professional, production-ready HTML templates for:

- Landing Pages
- E-commerce Shop Pages
- Shop Front Catalogs
- Product Pages
- Product Dashboards
- Hotel Websites
- School Webpages
- Hospital / Medical Sites
- Bank / Fintech Sites
- Simple Pages
- Purchase Receipts

Built with:

- **WordPress Plugin** (PHP) – admin interface and AJAX gateway
- **Node.js** (Express) – AI blueprint generation service
- **React** – interactive preview and inline editor

---

## Features

- **Multiple website templates**  
  Choose from 11+ professionally designed layout types.
- **AI-generated HTML + CSS**  
  Generate complete, single-file HTML pages with embedded CSS from a simple text prompt.
- **Interactive preview & inline editing**  
  Double-click elements in the preview to edit:
  - Text content
  - Colors (text & background)
  - Button links
  - Background images (including uploaded images)
- **One-click source copy**  
  Copy the final HTML source code directly to your clipboard.
- **Receipt generator**  
  Generate professional invoice-style purchase receipts with:
  - Company name / logo
  - Merchant address
  - Customer support contact
  - Date/time, order ID
  - Billing & shipping details
  - Shipping method
  - Payment method & authorization ID
  - Product line items (with SVG thumbnails, title, SKU, price, quantity, total)
  - Subtotal, discounts, shipping, and final total

---

## Screenshots

Below are example views of the AI Website Builder interface and a generated layout:

![Sample 1 – Admin Interface](sample1.jpg)

![Sample 2 – Generated Layout Preview](sample2.jpg)

---

## Architecture

- **WordPress Plugin** (`ai-website-builder/`)
  - Adds an admin page: **AI Website Builder**
  - Sends user prompts via AJAX to the Node.js backend.
  - Renders a React-based UI inside the admin dashboard.

- **Node.js Backend** (`server/`)
  - Express service with an `/api/blueprint/generate` endpoint.
  - Uses OpenRouter AI to generate HTML based on:
    - User prompt
    - Selected site type
    - Built-in layout instructions (`systemTemplates`)
  - Uses inline SVG illustrations instead of external images for performance.

- **React Frontend** (`dist/assets/index.js` built from React source)
  - Component: `AIBlueprintBuilder`
  - Provides:
    - Template selection grid
    - Prompt input
    - Live preview with inline editor
    - Source code copy

---

## Requirements

- **WordPress**: 5.8+
- **PHP**: 7.4+
- **Node.js**: 18+ (recommended)
- **OpenRouter**:
  - An active API key with sufficient credits
  - Endpoint: `https://openrouter.ai/api/v1/chat/completions`

---

## Installation

### 1. Install the WordPress Plugin

1. Clone or download this repository.
2. In the `ai-website-builder` directory, ensure you have:
   - `ai-website-builder.php`
   - `readme.txt`
   - `dist/assets/index.js` (built React app)
3. In WordPress:
   - Go to **Plugins → Add New → Upload Plugin**.
   - Upload the plugin folder (or ZIP) and activate it.
4. Navigate to **AI Website Builder** in the admin menu.

### 2. Set Up the Node.js Backend

1. In the `server/` directory:
   ```bash
   npm install
   ```
2. Create a `.env` file:
   ```env
   PORT=5000
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```
3. Start the server:
   ```bash
   npm start
   # or
   node server.js
   ```
4. Ensure the service is reachable from your WordPress instance:
   - Default URL: `http://127.0.0.1:5000/api/blueprint/generate`
   - Update `$node_service_url` in `ai-website-builder.php` if your setup differs.

### 3. Use the Plugin

1. In WordPress admin, open **AI Website Builder**.
2. Select a website type (e.g., *E-commerce*, *Receipt*).
3. Describe your desired design in the prompt box.
4. Click **Run Generation Pipeline**.
5. In the preview:
   - Double-click elements to edit text, colors, and links.
   - Upload images for backgrounds or thumbnails.
6. Click **Copy Modified Source Code** to get the final HTML.

---

## Configuration

### Node.js Service URL

In `ai-website-builder.php`, update:

```php
$node_service_url = 'http://127.0.0.1:5000/api/blueprint/generate';
```

to match your actual Node service URL (e.g., `https://your-domain.com/api/blueprint/generate`).

### OpenRouter Credits

- The AI generates HTML using OpenRouter.
- If you see `402` errors, your account may have insufficient credits.
- Reduce token usage by:
  - Using the optimized `systemTemplates` (shorter prompts).
  - Limiting `max_tokens` to `8000` in the Node request.

---

## Project Structure

```bash
ai-website-builder/
  ai-website-builder.php   # Main plugin file
  readme.txt               # WordPress.org-style readme

server/
  server.js                # Node.js Express backend
  .env                     # Environment variables
  package.json

dist/
  assets/
    index.js               # Built React frontend

sample1.jpg                # Example screenshot 1
sample2.jpg                # Example screenshot 2
README.md
```

---

## Usage Examples

### Generate a Landing Page

- Template: **Landing Page**
- Prompt:  
  `A premium winter shoe boutique landing page with a dark hero, featured products, and testimonials.`

### Generate a Purchase Receipt

- Template: **Generate Receipt**
- Prompt:  
  `A professional receipt for an online store selling tech gadgets, with 3 product items and a discount coupon.`

---

## Development

### Building the React Frontend

From your React source directory (outside this repo or in a `client/` folder):

```bash
npm install
npm run build
```

Copy the resulting `index.js` (and other assets if needed) into `dist/assets/`.

### Running the Node Server Locally

```bash
cd server
npm install
node server.js
```

Ensure WordPress can reach the server (no localhost-only restrictions if deployed).

---

## License

This plugin is released under the **GPLv2 or later** license.

---

## Support & Contributions

- Report issues via the **GitHub Issues** tab.
- For plugin-specific questions, use the **WordPress.org support forum** (if published there).
- Contributions (pull requests) are welcome.

---

## Changelog

### 1.0.0

- Initial release.
- Admin dashboard with template selection.
- 11 website types:
  - Landing, E-commerce, Shop Front, Product Page, Product Dashboard,
  - Hotel, School, Hospital, Bank, Simple Page, Receipt.
- Inline editing of text, colors, backgrounds, and links.
- One-click copy of generated HTML.
- SVG-based illustrations for fast loading.

---

## Acknowledgements

- Built with **WordPress**, **Node.js (Express)**, **React**, and **OpenRouter**.
- Icons and illustrations: inline SVGs generated as part of the system templates.