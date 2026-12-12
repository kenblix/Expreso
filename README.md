# EXPRESO by RIT Enterprise: website

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Folder structure
- `index.html`, `cargo-loader.html`, `passenger-rickshaw.html`: the three pages
- `css/styles.css`: all styling (design tokens at the top)
- `js/content.js`: **edit this for content**: contact details, social links, specs, features, FAQs, spare-part notes, colour photos
- `js/app.js`: behaviour (carousel, forms, modal, etc.)
- `assets/`: optimised WebP images, logo, favicon, self-hosted fonts

## Common edits (all in js/content.js)
- Social links: fill `CONFIG.instagram` / `CONFIG.facebook`
- Confirmed figures: add them to `values` for the model; the "TBC" marker disappears automatically
- Colour photos: put a file path in `CONFIG.images.cargoColor1..4` / `passengerColor1..4`
- Gallery: fill `cargoGallery1..6` / `passengerGallery1..6` and a Gallery section appears
- Make forms deliver automatically: paste a Formspree/Getform URL into `CONFIG.formEndpoint`
  (otherwise visitors get their enquiry ready to send via WhatsApp or email)
- Text in [square brackets] shows as a highlighted "to be added" placeholder
