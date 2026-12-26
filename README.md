# Be Cooler

**[Play Be Cooler](https://be-cooler.pages.dev/) · [See what actually gets shared](https://be-cooler.pages.dev/stats)**

How many cheeseburgers can a weather balloon absolve? Pick your vices, spin the meme reel and send someone your worst decisions. Try keeping six round trips and getting below five tons in two moves.

![A smug Earth sips a cocktail on a burning beach](site/poster.png)

### Play

Set flights, annual miles in a gas car, diet, kids at home and Cooling Credits. Drag the illustrated reel sideways, press space on it or hit **Roast again**. Collect all eight versions of Earth. **Take a dare** deals a life, a two-move emissions limit and one nonnegotiable vice. Reset leaves the collection alone.

The browser draws the live preview. A Cloudflare Pages Worker reserves every finished caption pair behind a SQLite unique constraint. A roll uses eight original illustrated scenes, five joke styles, branching text, new inks, rays, particles, and a 40-bit print mark. AI rerolls use Mistral Small 3.1 on Workers AI with a short prompt with the selected choices, a daily ceiling of 450 attempts and a procedural fallback. Outputs can share ideas and base art. Reopening an edition deliberately reproduces it.

### Measuring the joke

X opens an editable draft. The game gives that draft an individual replay link and tag. Come back to confirm a public post via X oEmbed, or report it separately. Private posts, removed tags and players who never return may go uncounted. A tag match establishes public presence, not authorship. Anyone can see the dashboard. No X account credentials needed.

- The primary rate is distinct browsers with a verified public post divided by distinct playing browsers. A slider change, roll or outgoing share counts as play.
- Attention measures visits and remixes per link from other browser IDs. It excludes the originating browser and deduplicates repeats. These are downstream plays, not X impressions or likes. Visits through other channels can count too.
- Each style and illustration starts with a prior of 3 points over 20 views. A verified post gets 4 points. Unmatched self-reports get 0.25. Visits and remixes contribute 0.45 and 0.8 up to three points per draft. Weights stay between 0.32× and 4×. A 22% exploration chance ignores popularity for each pick. Lifestyle eligibility and the last slider still matter. Reported figures are signals, not fraud-proof auditing.

Cards contain slider choices, a seed and a caption. Random browser IDs, attribution events and submitted public post IDs persist in D1. The client stores the current collection on device. A shared link reveals the mix. No embedded advertising or third-party trackers.

### Annual estimates

The partial model includes a 4,000 km economy round trip at about 151 g CO₂e/km, [400 g tailpipe CO₂ per gas-car mile](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle) and [six UK diet groups](https://ua.futurefood4climate.eu/wp-content/uploads/2023/09/s43016-023-00795-w.pdf#page=5) from 2.47 to 10.24 kg CO₂e/day. Each kid adds a stylized 40% of the adult diet for this year. Housing, services and most purchases are outside the game. [Travel comparison](https://ourworldindata.org/grapher/carbon-footprint-travel-mode).

The creator co-founded Make Sunsets. Its $1 credit funds stratospheric aerosol releases. Its claimed temporary cooling is uncertain and is never subtracted from emissions. No purchases are required.

### Run, test and deploy

Use Node 24. All runtime files are included. Run `node build.cjs`, then `node serve.cjs` for a loopback-only demo with in-memory SQLite and procedural captions. Run `node --test backend.test.cjs deal.test.cjs`. The optional asset tools `gen-og.cjs` and `test-png.cjs` require sharp 0.35.5. Font licenses are bundled in site.

Deploy the contents of site to Cloudflare Pages with a dedicated D1 binding named DB and an optional Workers AI binding named AI. Tables initialize automatically. Rebuild after changing game.js, ink.js, png.js, backend.js or edge.js. Keep old art, ink logic and glyphs compatible to preserve past replays. To roll back select an earlier deployment in Pages. To take the game offline disable the deployment while retaining D1 for recovery.
