# Be Cooler

**[Play the 3D arcade](https://be-cooler.pages.dev/play) · [Mix your footprint](https://be-cooler.pages.dev/) · [See what actually gets shared](https://be-cooler.pages.dev/stats)**

**“I fit in a carry-on. I brought the whole fucking jet.”**  
— A Chihuahua with your frequent-flyer status

Pilot a hot air balloon through a 3D obstacle course built from your habits. Fly into ice for points. The jets, cheeseburgers and SUVs coming straight at you are your life choices. Send a friend your worst decisions and see if they can beat your footprint by changing one thing.

![A smug Earth sips a cocktail on a burning beach](site/poster.png)

### Play

The standalone **arcade** at `/play` in this source build has three courses. Jet Lag spawns more planes, Beef Hell favors flying burgers and Road Rage brings SUVs. A score card opens the full mixer for sharing.

**Play 3D** starts a 30-second run. Tap a lane or steer with the arrow keys or A and D. Catch ice in succession to earn up to 200 points per crystal. Three collisions end the run. Higher modeled emissions mean more crowded lanes. The score feeds your roast and stays on your device as a personal best. Scores are for fun and self-reported. The shared link carries the result and your mix.

**Roast me** skips the flight. Changing the mix instantly switches to the live meme. **Fly 3D** launches your custom course.

1. Drag the sliders or type whole numbers for annual round trips, gas-car miles, kids at home and Cooling Credits. Choose one of six diets. Tap **Annual footprint** to check the math.
2. Pick **Surprise me** or lock in one of 17 caption styles. There are five original roast styles and 12 familiar meme formats, including **Change my mind**, **Nobody / Me** and **This is fine**. Swipe the 3D reel, press Space with the reel focused or hit **Roast again**.
3. Collect 114 illustrated scenes. Eight star Earth. The other 106 include a velociraptor on a dirt bike, a saint made of broccoli and a Viking longship at cruising altitude. **Collection** brings back your latest print of each scene. Reset keeps your collection.
4. **Take a dare** gives you two moves and a catch. Can you get under five metric tons while keeping six round trips? Or keep the steak and get under seven?
5. Download the image, copy a replay link or open an X draft. A replay reveals your choices and lets the next player remix them.

### How the prints work

The browser shows a preview immediately. Each roll pairs an illustration with a caption style, then varies the inks, rays, particles and print mark. The 114 scenes and 17 styles give 1,938 combinations before the text or effects vary. The base illustrations are AI-generated. Each spin reuses this artwork.

A Cloudflare Pages Worker stores the card, seed and choices in D1. A unique constraint on the normalized setup and punchline prevents duplicate caption pairs across saved editions. Ideas and individual lines can recur. The browser and social card renderer use the same saved print for replays.

With **Surprise me** selected, rerolls can ask Workers AI for a new joke using `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. The game caps model attempts at 450 per UTC day across the deployment. A branching joke generator handles local play, exhausted quotas, unavailable models and rejected responses.

### Measuring the joke

X opens an editable draft with a unique replay link and tag. Come back and paste the public post URL to verify it via X oEmbed, or report it separately. A match verifies that the tag or link appeared in a public post. It cannot prove who wrote it. Private posts, removed tags and players who never return may go uncounted. Anyone can see the dashboard without signing into X.

- **Share rate** divides distinct browsers with a verified public post by distinct playing browsers. Drafts and self-reports appear separately.
- **Attention** counts visits and remixes from other browser IDs once per link. Visitors can arrive through any channel. The game has no access to native X impressions or likes.
- **Learning** starts each illustration and caption style with 3 points over 20 views. Each verified post gets 4 points. Excess self-reports get 0.25 each. Visits and remixes contribute 0.45 and 0.8 points, capped together at 3 points per draft. Weights stay between 0.32× and 4×. Each automatic pick has a 22% chance of ignoring popularity. The player's choices and most recent slider still matter.

The dashboard shows sample sizes and weights, including neutral weights for unseen options. The `/api/taste` endpoint sends only scene and style pairs with activity. D1 stores random browser IDs, attribution events and verified public post IDs. The collection stays on the device.

### Annual estimates

The game assumes a 4,000 km economy round trip at roughly [151 g CO₂e per passenger-kilometer](https://ourworldindata.org/grapher/carbon-footprint-travel-mode), [400 g tailpipe CO₂ per gas-car mile](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle) and [six UK diet groups](https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/pdf/#page=5) ranging from 2.47 to 10.24 kg CO₂e per day. The game assigns each kid 40% of the player's annual diet emissions, assuming an 80% portion split between two adults. Housing, services and most purchases are outside the game.

**Disclosure** — The creator co-founded [Make Sunsets](https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet). Its $1 Cooling Credits fund stratospheric aerosol releases. Any cooling is temporary and uncertain, with potential environmental risks. Credits never reduce the emissions total. Players can also donate to [One Tree Planted](https://onetreeplanted.org/products/plant-trees) or book a train with [Amtrak](https://www.amtrak.com/home.html). All purchases happen off-site and are optional.

### Run, test and deploy

Use Node 24. All runtime files are included. Run `node build.cjs`, then `node serve.cjs` for a loopback-only demo with in-memory SQLite and procedural captions. Run `node --test backend.test.cjs deal.test.cjs flight.test.cjs`. The optional asset tools `gen-og.cjs` and `test-png.cjs` require sharp 0.35.5. Font licenses are bundled in site.

Deploy the contents of site to Cloudflare Pages with a dedicated D1 binding named DB and an optional Workers AI binding named AI. Tables initialize automatically. Rebuild after changing game.js, ink.js, png.js, backend.js or edge.js. Keep old art, ink logic and glyphs compatible to preserve past replays. To roll back select an earlier deployment in Pages. To take the game offline disable the deployment while retaining D1 for recovery.
