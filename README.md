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
- The `config.whatsapp` field is blank by request. Visitors can copy their enquiry or select a recipient in WhatsApp. Enter the verified public sales number with the country code to open a direct chat with Ang Ang.
- The enquiry list stores product selections in the visitor's browser. It prepares a message asking about wholesale pricing, pack sizes, and minimum quantities.
- The three hero images in [assets/hero](assets/hero/) are ImageGen serving illustrations based on the business's photos. The product photos throughout the menu and detail views come from the supplied catalogue.

## Verify the project

Run `npm test` for the catalogue, search, selection, enquiry formatting, and local server tests. See the [implementation plan](docs/implementation-plan.md) for the design and test criteria.
