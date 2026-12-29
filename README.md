# Ang Ang Pau & Dim Sum

A local wholesale storefront for 安安包点批发. The site includes a searchable English and Chinese menu, photos from the original catalogue, and an enquiry list that customers can copy or share.

## Preview locally

Open `index.html` in a browser. For a local HTTP preview, use Node.js 22 or later and run this from the project folder.

```powershell
npm start
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). The preview uses Node's built-in modules and requires no package installation. To change the port in PowerShell, set `$env:PORT` before starting. Press Ctrl+C to stop the server.

## Update the menu and contact

- Edit [catalog.js](catalog.js) to change product wording, categories, and search aliases. The product IDs identify the original photos in [assets/menu](assets/menu/). Replace [assets/menu.pdf](assets/menu.pdf) when the business issues an updated catalogue.
- Edit `contacts` in [catalog.js](catalog.js) to update both telephone and WhatsApp links. The first number is preselected in the enquiry drawer.
- All products default to “Price on request”. When a price is approved, add the full display text including currency and unit as the last argument to that product, after its aliases. [KL price comparisons](docs/kl-price-check.md) are for internal review only.
- The contact address and Google Maps place link are in [index.html](index.html). The pin coordinates live in [location.js](location.js). MapLibre loads from unpkg when the contact section approaches the viewport. The interactive map needs WebGL and access to OpenFreeMap.
- The enquiry list stores product selections in the visitor's browser. It prepares a message asking about wholesale pricing, pack sizes, and minimum quantities.
- The three hero images in [assets/hero](assets/hero/) are ImageGen serving illustrations based on the business's photos. The product photos throughout the menu and detail views come from the supplied catalogue.

## Verify the project

Run `npm test` for the catalogue, search, selection, enquiry formatting, and local server tests. See the [implementation plan](docs/implementation-plan.md) for the design and test criteria.
