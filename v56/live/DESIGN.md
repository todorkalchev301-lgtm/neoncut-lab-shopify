# NEONCUT LAB — design contract ("studio on paper")

## Brand overview
NEONCUT LAB is a small video and social media studio from Bulgaria. It sells done-for-you video (ads and UGC, commercials, presenter videos, editing and enhancement, dubbing and translation, monthly content plans) and full social media management (Essentials, Growth, Full Service). Buyers are small brands, e-commerce stores and creators in Bulgaria, Europe and the US. They should feel: "real people run this studio, the prices are clear, and I can order right now with no risk."

People lead; AI is a tool. Copy names the work and the result, and mentions AI only where it explains speed or price (drafts, clean-up, voices, translation, scheduling). Never lead a headline, product name or button with "AI".

## Design thesis
A small video studio's printed brochure: warm paper, ink, one red REC light, and a price list you can read like a menu. Physical 3D objects (rendered in Blender, same palette) stand in for each service.

## Colors
All colours live in the theme colour schemes (Theme settings > Colors). Section code reads them through `.nc` tokens, never raw hex.

| Name | Value | Scheme / token | Role |
|---|---|---|---|
| Paper | #F6F4EF | scheme-1 background, `--nc-bg` | Default page surface, header |
| Paper deep | #ECE7DD | scheme-2 | Alternate bands (How it works, footer, announcement), soft title cards |
| White | #FFFFFF | scheme-3 | Guarantee coupon, inputs |
| Ink | #161513 | scheme-4 background; heading colour everywhere, `--nc-ink` | Headings, primary buttons, rules, dark title card, menu feature card |
| Body ink | #2B2925 | `--nc-text` | Body copy |
| Mute | body ink at 76% | `--nc-mute` | Secondary text (≥ 5.5:1 on paper) |
| Line | body ink at 16% / 50% | `--nc-line`, `--nc-line-strong` | Hairlines; dotted leaders, dashed coupon edge, inputs |
| REC red | #C4341B (hover #9E2814) | primary, `--nc-rec`; scheme-5 background | The only accent: accent headline, step times, price-list dashes, badge, focus ring, final CTA band |
On scheme-4 the accent lightens to #F07259; on scheme-5 everything is white. No second accent colour, no gradients, no glows. 3D renders use the same paper, ink, red and beige, lit softly with a contact shadow.

## Typography
- Display: Alegreya 500 (theme heading font, has Cyrillic) with its true italic for the one accent line. Hero clamp(42px, 5.8vw, 88px) / 1.0 / -0.025em. H2 clamp(34px, 4.4vw, 62px) / 1.02 / -0.02em. H3 22–28px. Sentence case. Prices are set in the display face.
- Body: Manrope 400/600/700. 16–20px, line-height 1.55, max 52–62ch. Small labels 13–14px semibold, no uppercase except price-list group titles, "What happens next" and the menu's "New" label (12–14px, +0.04–0.06em).
- Mono (IBM Plex Mono) stays in settings but is not used in the storefront sections.
- Fallbacks come from Shopify's font stacks (serif for Alegreya, sans for Manrope).

## Spacing and composition
- Wrapper max-width 1320px, gutters clamp(20px, 4vw, 56px).
- Section padding clamp(72px, 9vw, 128px); tight sections clamp(40px, 5vw, 72px).
- Every section head starts with a 1px ink rule, heading left and intro right on desktop.
- Radius: buttons and inputs 4px, cards and frames 6px, pills (currency switch, badge, hero points) 999px.
- No box shadows. Depth comes from paper tones, rules, dashed/dotted lines and the 3D objects' own soft shadows.

## Components
- Primary button: ink fill, paper text, 52px high; hover turns REC red. Ghost button: 1.5px ink border, fills ink on hover. Small buttons 44px.
- Currency switch (€ / $): pill, pressed state ink. In the header on desktop, inline above prices, on product and collection pages.
- Services menu (snippet `nc-services-menu`, used by `blocks/_header-menu.liquid`): opens from any main-menu item whose first child links to a page with `custom.menu_line`. Two columns of rows (64px 3D icon, serif name, live "from" price, one line) plus an ink feature card for the test video (header menu block settings). Row content comes from page metafields `custom.menu_icon`, `custom.menu_line`, `custom.from_product`, `custom.menu_label`. The mobile drawer lists the same pages.
- Service pages (templates `page.svc-*`): service hero (crumbs, two-line title with red italic line, "from" price, buttons, point pills, 3D object or loop), What's included (red dash before each title, dashed "Tools vs. people" note), packages (price list), How it works, FAQ, More from the studio strip, final CTA.
- Hero format cards: three title cards in true proportions (9:16, 1:1, 16:9) at equal height, each with a colour scheme, a short format label, a serif title and the client brief quoted underneath. Image or video pickers replace the colour.
- Services index: rows with a 3D thumbnail, serif title, one line, "from" price, arrow; each row links to its service page.
- How it works: columns split by hairlines, red "when" label, serif title.
- Price list (snippet `nc-price-card`): serif title, dotted leader, serif price, intro line, what's-included list in two columns with red dashes, Order button. Highlighted package gets a red left rule, a light tint and a red badge.
- Guarantee coupon: white card with a dashed edge, big red "100%".
- Comparison table: our column tinted with a red top rule.
- FAQ: serif questions, red + / × marker.
- Final CTA: REC red band, white serif headline, white primary button.
- Product page: title card (or the product image) left, sticky; info, brief form and guarantee right.
- Header: paper, text wordmark "NEONCUT LAB" with a red REC dot. Footer and announcement bar on paper deep.

## Dos and don'ts
- Do show real prices through Shopify money filters so EUR/USD switch correctly.
- Do keep every claim honest: no fake reviews, client logos, view counts or invented statistics.
- Do replace colour title cards with real stills or clips from client work as soon as they exist.
- Do add a new service as a page (template `page.svc-*`) and a child link under Services in the main menu; fill its four `custom.menu_*` metafields.
- Don't bring back dark full-page backgrounds, neon, glows, orbs, HUD frames or typing animations.
- Don't add eyebrow text, decorative badges or shapes, or numbered sections. Only 3D objects and hero cards tilt, and only with the pointer.
- Don't hide price, what's included or the order button behind interactions.
- Don't use copyrighted game footage, logos or characters.

## Motion philosophy
Alive, physical, never in the way. Files: `assets/nc-motion.css`, `assets/nc-motion.js`, `snippets/nc-motion-head.liquid` (rendered in `layout/theme.liquid`). The theme's own page transitions are off; the curtain replaces them.
- Page to page: a red layer, then an ink layer carrying the curtain text (Theme settings > Animations > Page transition text), wipe up over the page in about 470ms; the next page opens from under them (ink lifts first, red follows) and rises in. Only same-site links; checkout, account, new tabs and modified clicks are left alone. The arrival is pure CSS, so a page can never stay covered. Links are prefetched on hover or touch.
- First paint: hero title lines rise one after another, hero cards and 3D objects settle in, a warm glow drifts behind the hero, 3D objects float gently.
- Sections flow into each other: a section with its own colour starts as a rounded, inset card and opens to full width as it scrolls in; its content rises with it.
- Headings below the fold rise word by word; the rule above each section heading draws in from the left.
- Content fades up 36px once, 80ms apart per item. Numbers count up when they come into view. Content already on screen never hides.
- A thin red line at the top tracks reading progress. In "How an order works" a red line fills across the steps as you scroll.
- Moving ribbon (`sections/nc-marquee.liquid`): service names drift steadily, speed up and lean while the page scrolls, and slow down under the pointer so a link can be clicked.
- Pointer: 3D objects and hero cards tilt up to 6–10° toward the pointer; buttons lean a few pixels toward it; service rows get a soft pill and their icon turns (fine pointers only).
- Hover and press: colour changes 200ms cubic-bezier(.2,.7,.2,1), outline buttons fill from the left, rows and buttons press to .97–.98. FAQ answers open and close smoothly. Video loops play only while on screen.
- Under prefers-reduced-motion nothing slides: pages cross-fade through the paper colour and content fades in place. No curtain wipe, no word reveals, no counting, the ribbon stands still as a scrollable row, loops pause.
- Theme editor: everything runs except the page curtain, and the motion picks up sections the editor reloads.
