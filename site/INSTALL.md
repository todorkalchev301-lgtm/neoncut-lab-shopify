# Putting this into the V5 staging theme (212712784221)

1. Pictures and fonts: every .webp in dist/theme/assets and site/theme/assets, plus the demo fonts. No binary goes through the theme shell; use staged uploads and theme file upsert.
2. Text files: dist/theme (layout, sections, templates, assets of the five demos) and site/theme (st-experience, st-work, nc-hero-sites, nc-svc-demos, nc-show.css, nc-show.js, nc-apply-demo.js).
3. Small edits in existing files:
   - sections/st-hero.liquid: the VERTEX mockup becomes {% render 'nc-hero-sites', bg: bg %}; second button leads to /pages/work.
   - sections/st-service.liquid: {% render 'nc-svc-demos', s: '<business|ecommerce|premium|signature|launch>' %} after the package details.
   - sections/st-svc2.liquid: the same with redesign, care, editing.
   - sections/st-industry.liquid: the same with realestate, stores, hotels, beauty.
   - sections/nc-apply.liquid: radio "Automotive" (Cars / Автомобили) and the script nc-apply-demo.js; the class nc-ap__from.
   - templates/page.work.json stays (section st-work is replaced as a whole).
4. Tests on the preview: node tools/test.js with BASE and Q, then DEPLOYED=1 Q=preview_theme_id=212712784221 node tools/testapply.js, price scan, Lighthouse.
5. Only at activation: pages demo-torq, demo-aurel, demo-solvara, demo-estora, demo-elorisse, price-calculator; site/seo.json; menu item.
