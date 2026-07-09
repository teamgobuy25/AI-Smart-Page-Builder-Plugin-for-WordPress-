=== AI Smart Website Builder ===
Contributors: gobuyteam
Tags: ai, landing-page, website-builder, ecommerce, shopfront, product-page, dashboard, hotel, school, hospital, bank, html-generator, template-generator
Requires at least: 5.8
Tested up to: 6.8
Stable tag: trunk
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An advanced AI-powered landing page and multi-section storefront layout engine builder. Generates professional HTML templates for landing pages, e-commerce, shop fronts, product pages, dashboards, hotels, schools, hospitals, banks, and simple pages.

== Description ==

AI Smart Website Builder is a WordPress admin plugin that integrates with an external AI layout engine to generate complete, production-ready HTML templates for a wide variety of website types.

From the WordPress admin, you can:

* Choose a website type (Landing Page, E-commerce, Shop Front, Product Page, Product Dashboard, Hotel, School, Hospital, Bank, or Simple Page).
* Describe your desired design in plain text.
* Generate a fully styled HTML page with embedded CSS.
* Edit text, colors, backgrounds, and links directly in the preview.
* Copy the final HTML source code to use anywhere.

**Key Features**

* Multiple website templates:
  * Landing Page
  * E-commerce
  * Shop Front
  * Product Page
  * Product Dashboard
  * Hotel Website
  * School Webpage
  * Hospital
  * Bank
  * Simple Page
* Interactive preview with inline editing (double-click elements).
* One-click copy of generated HTML source.
* Customizable hero sections, product grids, testimonials, and location maps.
* Designed to work with an external Node.js + React AI blueprint service.

== Installation ==

1. Download the plugin ZIP file.
2. In your WordPress admin, go to **Plugins → Add New**.
3. Click **Upload Plugin**, choose the ZIP file, and click **Install Now**.
4. Activate the plugin.
5. Navigate to **AI Website Builder** in the admin menu.
6. Ensure your Node.js layout service is running and the URL is correctly configured in the plugin code (`$node_service_url`).
7. Select a website type, enter a description, and click **Run Generation Pipeline**.

== Frequently Asked Questions ==

=== Do I need a running Node.js service to use this plugin? ===

Yes. This plugin acts as a WordPress interface that forwards requests to an external AI layout engine (Node.js + React). You must have that service running and correctly configured in the plugin file.

=== Can I use this plugin without the external service? ===

Not for generating layouts. Without the external service, the plugin will show an error when trying to generate HTML.

=== Is this plugin free? ===

Yes. The plugin is released under the GPLv2 or later license and is free to use.

== Screenshots ==

1. AI Website Builder dashboard in WordPress admin.
2. Template selection grid (Landing, E-commerce, Shop Front, etc.).
3. Live preview with inline editing.
4. Generated HTML page with hero, product grid, and map.

== Changelog ==

=== 1.0.0 ===

* Initial release.
* Admin dashboard with template selection.
* Support for 10 website types.
* Inline editing of text, colors, backgrounds, and links.
* One-click copy of generated HTML.

== Upgrade Notice ==

=== 1.0.0 ===

Initial release of AI Smart Website Builder.