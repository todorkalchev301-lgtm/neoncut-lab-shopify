# NEONCUT LAB design guide (v5.6, 25 December 2026)

NEONCUT LAB is a website studio. Everything below serves one goal: a visitor sees a working website that a real business would be proud to own, and asks for a Personalised Website Blueprint.

## What we show and sell
Website design and development, e-commerce, interactive 3D websites, redesign, custom web applications, monthly maintenance, website editing and optimisation. No video production, dubbing or social media.

## The studio site
- Paper #F6F4EF, ink #161513, red #C4341B, tint #ECE7DD, muted #5D5850, success #2E7A4B. Fonts Unbounded and Onest.
- Order of every selling page: the problem, the solution, a working demo, the technical evidence, then the price. No price in the homepage hero.
- Main call to action: "Get Your Free Website Blueprint" / "Получете безплатен план за вашия сайт".
- Demo buttons: "Explore the Website" / "Разгледайте сайта" and "Request a Blueprint for a Similar Website" / "Заявете план за подобен сайт".
- No hyphen, bullet or middle dot as separators. Bulgarian uses "вие".
- Small red text on tint needs the darker red (contrast 4.5:1).

## Demo rules
1. One creative direction per demo. Different layout, type, colour and interaction, never a recoloured template.
2. The shared code (`src/core`) is technical only: routes, language, storage, focus, calendar, the demo label.
3. Every demo carries one quiet line in the flow of the page: "A demonstration project by NEONCUT LAB. Orders and bookings are simulated." / "Демонстрационен проект на NEONCUT LAB. Поръчките и резервациите са симулирани.", with a link back to the projects. No fixed studio elements over the demo. Every demo is noindex and sends nothing.
4. Every control works or is not there. Empty, error and success states are written.
5. Photos are licensed (see `ASSET_LICENCES.md`) or rendered by NEONCUT LAB. No photo of a person is presented as a real employee or client.
6. Shopify wraps the page in `div.shopify-section`. `nd-core.css` gives it `display:contents`, so a layout built on `body` behaves as in the local build.

## The 11 demos

| Demo | Service | Creative direction | Pictures | Type | What is remembered |
|---|---|---|---|---|---|
| ORIGIN | Launch | Quiet coffee editorial. Six paper bags on oak in morning light | own renders of the bags, licensed photos | Spectral, Golos | A sentence about taste picks the coffee |
| TORQ | Business | A parts bench seen from above, enamel green | own renders of the parts and engine | Sofia Sans | Touch a part, see the price; cutaway engine that runs |
| SOLVARA | Premium | One white house, one bay, told by the hours of the day | own renders of one consistent building | Forum, Manrope | Move the sun and the house changes |
| ÉLORISSE | Premium | Pearl and bottle green, real photographs, no faces used as staff | licensed photos | Ysabeau | Booking written as one sentence |
| AUREL | E-commerce | Nine coloured glass products in low sun | own renders of all products | Tenor Sans, Jost | Every bottle in the hero is a link |
| VERTEX | Signature 3D | Architectural editorial, stone grey and dusk | own renders and a live 3D building | Finlandica | Watch the building go up, storey by storey |
| ESTORA | Business | Homes shown at their best hour | own renders of twelve homes | Geologica | Move the sun, five homes, one day |
| REVIVE | Redesign | An ordinary 2009 site beside a calm garden editorial | licensed photos, own renders of the garden | Alegreya | One garden through twelve months |
| CARE CENTER | Maintenance | A calm record of work, not a wall of charts | screenshots of ORIGIN | IBM Plex Sans | Thirty days as a line, each opens what was done |
| OPTIMIZE | Editing | A dark professional editor around a real page | licensed photos | Inter Tight | Ten notes, fixed one by one, compared before and after |
| NEXORA | Custom development | White architectural models, lifts that move | own renders of five buildings | Wix Madefor Text | Lift positions as the overview |

## Quality gate before publishing a demo
Local and staged runs of `tools/test.js` (320 to 1920 px, EN and BG), `tools/axe55.js`, screenshots looked at on phone and desktop, Lighthouse measured (never estimated), Bulgarian read twice.

## Lessons from the V5.6 reconstruction
- A picture comes first. When one consistent set of pictures does not exist, we render it; mixed stock is what made the old demos look cheap.
- One idea per site. Everything else stays quiet: no card grids by habit, no glow, no badges, no decorative icons.
- Different rooms need different walls, windows and camera heights, otherwise twelve homes look like one.
- Passing tests do not prove that a page looks right. Every screen is looked at on a phone and on a computer in both languages.
- Clickable areas over a picture are checked against the final picture, not the draft.
