# Ang Ang Pau & Dim Sum implementation plan

## Goal and decisions

The design and marketing review agreed on a bilingual wholesale catalogue for 安安包点批发. The local site must let a buyer understand the offer, inspect real products and prepare a useful enquiry. The current materials give no verified prices, minimums, address, delivery area or sales contact. The client requested a placeholder. Keep it in one configuration field and give visitors a working copy and share flow.

## Pair and integration responsibilities

| Owner | Files | Deliverable |
| --- | --- | --- |
| Engineer 1, presentation | `index.html`, `styles.css`, `hero.js`, ornamental SVG | Semantic shell, header, hero and its controls, menu toolbar, styling for the whole page and overlays, wholesale section, footer |
| Engineer 2, behaviour | `catalog.js`, `app.js`, `tests/catalog.test.cjs` | Bilingual data, search, cards, product dialog, enquiry drawer, copy and WhatsApp behaviour, storage, functional tests |
| Project coordinator | `assets/` images and fonts, local server, package scripts, README | Photography, logo, type, local serving, browser tooling and end-to-end review |
| Engineering lead | This plan and integration QA | Verify source alignment, controls, breakpoints, accessibility and interactions with both engineers |

1. Before building, the pair should confirm selectors and a sample card, dialog and drawer structure directly with each other. Keep one owner per file. Tell the other engineer about any class or contract changes as they happen.
2. Engineer 1 builds the static first screen and menu shell while Engineer 2 prepares the data and a vertical slice from one card to the enquiry drawer. Each reviews the other's work before applying the pattern to all products. Engineer 2 sends Engineer 1 the actual rendered structure for styling.
3. Once integrated, trade test roles. Engineer 1 exercises search, details, selection, reload and copy. Engineer 2 reviews layout and keyboard or touch flows across sizes. Share reproducible findings with one another and the lead. Fix and retest before passing to the independent marketing verifier.

## Runtime and interface

Use plain HTML, CSS and deferred classic scripts in this order, `catalog.js`, `app.js`, `hero.js`. Scope script internals locally. Use relative URLs throughout so that opening `index.html` directly works as well as serving it locally. No third-party network requests on page load, client-side routing, backend, package installation or build step is required. Keep the first hero and an original menu link in HTML, including a useful fallback without JavaScript.

The coordinator's Node server should bind only to loopback, handle GET and HEAD, serve known public files with accurate MIME types and restrict paths to site assets and the specified PDF. Keep source materials unmodified. Link to a copy of the original catalogue at `assets/menu.pdf` so the site stays portable. Mark the link as a PDF.

### Shared contract

| Hook or value | Responsibility |
| --- | --- |
| `window.AngAngCatalog` | Engineer 2 exposes `products` and `config`. Each entry has string `id`, English `name`, `zh`, `category`, relative URL `photo`, `description`, boolean `featured` and array `aliases`. Keep pure data helpers testable in Node. |
| `#menu`, `#wholesale` | Engineer 1 provides real anchor targets with enough scroll margin below any sticky header. |
| `[data-filter]`, `#search` | Engineer 1 provides buttons with values `all`, `pau`, `dim-sum`, `rice`, plus a labelled search input. Engineer 2 binds events and updates `aria-pressed`. |
| `#products`, `#results-status` | Engineer 1 supplies the grid root and a polite status region. Engineer 2 renders matching cards or a resettable empty state and announces the result count. |
| `button[data-product-id]` | Engineer 2 delegates opening details for the product ID. Engineer 1 uses the same hook on the current hero product button. A selection toggle has its own separate hook. |
| `[data-open-enquiry]`, `[data-enquiry-count]` | Engineer 1 provides an always reachable header trigger, count and wholesale trigger. Engineer 2 handles all of them and updates the count. |
| `#overlays` | Engineer 1 provides an empty element beside main content. Engineer 2 mounts named native dialogs here. Engineer 1 styles them and their backdrops. |
| `config.whatsapp` | A single empty string by default. Validate a configured international number with country code before direct chat is possible. |

## Customer experience

### First impression

Use the supplied paired-bun mark at `assets/logo.svg` beside Ang Ang, concise navigation to Menu and Wholesale, and a bag or list icon with “Enquiry list” and the distinct selection count. Keep the header light. On narrow screens retain the brand and list access without squeezing the text.

Set a generous cream backdrop with a bold, softly rounded display serif for “Pau & Dim Sum”, a contrasting vermilion ampersand, cocoa text and honey details. Use the Chinese brand, a short appetite-led line mentioning wholesale and 26 choices, and one clear “Explore menu” anchor. Reserve the right half of the desktop canvas for a large photoreal steamer, soft grounding shadow and deliberate traditional details inspired by the supplied wave pattern. Keep decoration away from the type. Let the menu begin within the first common desktop viewport. On phones, stack the content and keep the primary action easy to reach.

The hand-controlled hero cycles through Cha Siew Pau, Siew Mai and Loh Mai Kai. Use the transparent assets `assets/hero/110.webp`, `90.webp` and `107.webp` from that directory. Preload only the first hero, reserve space and use a stable image frame. Place previous and next buttons, an index and a clickable active caption near the product. Keep photo, alternative text, caption, number and detail ID in sync when wrapping or clicking quickly. Allow keyboard activation, a concise polite announcement and a visible focus ring. Avoid autoplay. A short entrance, slide change and restrained steam or hover movement should respect reduced motion.

### Menu and details

Show All, Pau & Mantao, Dim Sum and Rice. Start with a mixed row including Cha Siew Pau and Siew Mai. Display all 26 by default, then intersect the selected category with search. Normalize Unicode NFKC, letter case and spacing. Search both labels and aliases. Include 冬菇烧卖, 生肉包, 咖椰包, 糯米鸡, 荷叶饭, mantou, char siu and siu mai. Preserve printed names even when an alias is more common. Expose a clear reset after zero results. Never interpolate user input as HTML.

Use 4 columns on wide screens, 3 where space permits and 2 compact columns on phones. Let long names wrap. For each card show the actual photo, bilingual name, any verified Featured mark, and a distinct quick-add button. Keep detail and toggle controls as siblings. Use the 800 × 800 catalogue photos in `assets/menu/{id}.webp`, with circular framing for overhead dim sum and a gentle blend into a neutral background for the others. Set image dimensions and lazy-load below the fold.

Open an accessible product dialog with a larger original image, both names, a short source-grounded description and an action to add or remove the product. Keep the list easily reachable after adding. Opening and closing dialogs must preserve search, selected filter and scroll position. Provide a visible close button, Escape, keyboard focus containment and return focus to the opening control. Support scrolling within smaller viewports.

### Verified product mapping

These string IDs come from the PDF's embedded images and page placement. Read rows left to right. The thumbs-up marks support only the label “Featured”. Do not infer bestsellers or awards.

| Category | Source row | IDs and products in print order |
| --- | --- | --- |
| dim-sum | 1.1 | 90 Siew Mai, 91 Teo Chew Siew Mai, 83 Fu Chok, 81 Seaweed Crabstick |
| dim-sum | 1.2 | 89 Fried Fish Ball, 88 Mushroom Siew Mai, 85 Sweet Sour Roll, 82 Seaweed Roll |
| dim-sum | 1.3 | 92 Fish Ball, 87 Salted Egg Siew Mai, 86 Century Egg Siew Mai, 84 Crabstick Roll |
| pau | 2.1 | 103 Tai Pau (pork), 104 Tai Pau (Chicken), 110 Cha Siew Pau, 99 Chicken Pau, 106 San Yoke Pau |
| pau | 2.2 | 101 Vegetable Pau, 109 Red Bean Pau, 108 Kaya Pau, 102 Ling Yong Pau, 100 Peanut Pau |
| pau | 2.3 | 112 Handmade Mantao, 105 Kou yo |
| rice | 2.3 | 107 Loh Mai Kai, 111 Lotus Leaf Rice |

Only 110, 109, 108, 107 and 111 are featured. Preserve the four Handmade Mantao flavours, Pandan, Pumpkin, Taro and Sweet Potato. Mark Chinese text with a language attribute. Do not infer ingredients from photos, claim dietary suitability, or imply all products are handmade. Pork is explicitly listed.

### Wholesale and enquiries

End the menu with a short wholesale invitation to request pricing, minimum orders and pack sizes. Give buyers a way to open their list and revisit the PDF. Avoid fabricated contact details, delivery promises or checkout totals.

- Keep an ordered set of valid IDs, one per distinct product. Store only those IDs in a versioned localStorage entry. Ignore malformed, duplicate or stale IDs. Catch storage errors and continue in memory.
- Keep selection, checks, labels and counts in sync across cards, details and drawer. Allow individual removal. After removal, move focus to the next meaningful control. The empty state links back to the menu.
- Compose a plain-text enquiry asking Ang Ang for wholesale prices, pack sizes and minimum order quantities, then list both names per item. Let buyers preview and copy this text. If the clipboard API is unavailable, provide selectable text and instructions. Announce success only after successful copy.
- With the placeholder blank, “Share via WhatsApp” opens the recipient chooser at `https://wa.me/?text=` plus encoded enquiry text. Explain that the visitor chooses the recipient. With a verified number configured, link to the corresponding direct chat. Use a safe new tab for an explicit user action. Never silently send, clear selections or display an order confirmation.

## Acceptance and review

1. Run Node tests for 26 unique bilingual records, counts 12/12/2, exact featured IDs, search aliases and filter intersections, stale storage values, enquiry formatting and both contact paths.
2. Test on localhost with a fresh profile and local Edge or Chromium. Bundled Playwright is available under the Codex runtime's `dependencies/node/node_modules`. Verify the original PDF loads, every image resolves and there are no uncaught errors. Confirm the fallback by opening the page directly.
3. Inspect screenshots at 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 and 320 × 640. Check for readable typography, hero balance, unclipped targets and photos, no unexpected horizontal scrolling, and usable dialogs. Exercise reduced motion and keyboard-only navigation. Aim for controls at least 44 px and text contrast of at least 4.5 to 1 for normal text.
4. Exercise slide wraparound and active-product details, Chinese and English search, empty results and reset, selection across filters and reload, removing the last item, denied storage, denied clipboard and a long list. Inspect WhatsApp URLs locally without sending anything.
5. Report findings between both engineers and the lead, rerun affected checks after changes, then let the separate business consultant review the site. Distinguish the working local demo from public launch readiness. Direct sales require a confirmed contact.

## Hero imagery

The three hero images were created with the built-in ImageGen tool. The product cards and details use the business's original catalogue photography.

| Asset | Image brief |
| --- | --- |
| [Cha Siew Pau](../assets/hero/110.webp) | Use the catalogue photo for the bun shape and the banner photo for the torn centre. Show two whole buns and one split bun with glazed cha siew in a honey-coloured bamboo steamer. Use soft daylight from the upper left and a wide three-quarter view. Keep the basket in frame on a transparent background. |
| [Siew Mai](../assets/hero/90.webp) | Keep the first basket, framing, light, and transparent background. Use the catalogue photo as a reference for open-topped dumplings with pleated yellow wrappers and a bright orange topping. Arrange five dumplings in the basket for the serving illustration. |
| [Loh Mai Kai](../assets/hero/107.webp) | Keep the first basket, framing, light, and transparent background. Use the catalogue photo as a reference for a moulded portion of sticky rice with chicken and mushroom. Serve it on parchment inside the basket. |
