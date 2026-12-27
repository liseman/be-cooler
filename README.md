# Be Cooler

**[Play the 3D island game](https://be-cooler.pages.dev/play) · [Mix your own habits](https://be-cooler.pages.dev/mix) · [Share stats](https://be-cooler.pages.dev/stats)**

**“I bike to the drive-thru. They make me do the engine noise.”**

Seven decisions. One tiny island. You want **at least 32 fun** and **at most 8 metric tons of CO₂e** for the year. Start with a commute. End up deciding whether to cancel every flight or train to flee to Mars. Win or lose, the game turns two of your choices into a meme.

![A 3D island with a cow, bike, TV and dog between a yacht and a disco ball](site/poster.png)

### How to play

1. Pick one of the two models or cards, or press **A** or **B**. Each card shows how much fun and carbon it adds. Tap the CO₂e meter for the math.
2. The first and last pieces land automatically. For the others, drag the island or use the left and right arrows to turn it. Pick an open plot or hit **Best spot** for the biggest immediate bonus.
3. Every vice next to a virtue earns **+1 fun**. Put a vice between two virtues for +2. Plan ahead. The last deal lets you cancel earlier flights, but you lose the fun they earned.
4. **Undo** a decision, check **Your choices** or rewind the final move. **Same dilemmas** deals the same offers again. Your friend can use **Beat this life** on a shared link to try them too.

Placement can decide the game. Take the bike, drive-thru, Zoom wedding, twins, forest rave, Cooling Credits and luxury bunker. That’s 6.03 t and 27 fun. Group the vices together and two neighbor bonuses leave you at 29. Alternate as much as possible and six bonuses bring you to **33**. Same carbon bill. Different verdict.

### How the roast works

The island picks a joke about two decisions you kept. Cancel the wedding trip and it drops out of the joke pool. **Roast again** keeps the board and changes the print. Pick a format like **Change my mind**, **Starter pack** or **This is fine**. The game mixes 114 AI-generated scenes with 17 styles and varies the inks, rays, particles and print marks. Base art, individual lines and ideas can recur.

**Edit these habits** opens the mixer with your numbers. Type quantities or use sliders for flights, gas-car miles, kids and Cooling Credits. Choose a diet, browse **Collection** or **Take a dare**. Only the mixer can use Workers AI on **Surprise me** rerolls. It caps model attempts at 450 per UTC day across the deployment and falls back to local jokes.

Download a PNG, copy a replay link or open an X draft. Shared links reveal the selected habits and, for island games, all seven decisions and their positions. A Cloudflare Pages Worker stores editions in D1 and checks the choices against the deal. A unique constraint prevents duplicate normalized caption pairs across saved editions.

### Measuring the joke

X opens an editable draft with a unique replay link and tag. Come back and paste the public post URL to verify it via X oEmbed, or report it separately. A match verifies that the tag or link appeared in a public post. It cannot prove who wrote it. Private posts, removed tags and players who never return may go uncounted. Anyone can see the dashboard without signing into X.

- **Share rate** divides distinct browsers with a verified public post by distinct playing browsers. Drafts and self-reports appear separately.
- **Attention** counts visits and remixes from other browser IDs once per link. Visitors can arrive through any channel. The game has no access to native X impressions or likes.
- **Learning** starts each illustration and caption style with 3 points over 20 views. Each verified post gets 4 points. Excess self-reports get 0.25 each. Visits and remixes contribute 0.45 and 0.8 points, capped together at 3 points per draft. Weights stay between 0.32× and 4×. The game uses 22% exploration to give less popular options a shot. The choices on your island still determine which subjects qualify.

The dashboard shows sample sizes and weights, including neutral weights for unseen options. The `/api/taste` endpoint sends only scene and style pairs with activity. D1 stores random browser IDs, attribution events and verified public post IDs. The collection stays on the device.

### Annual estimates

The game assumes a 4,000 km economy round trip at roughly [151 g CO₂e per passenger-kilometer](https://ourworldindata.org/grapher/carbon-footprint-travel-mode), [400 g tailpipe CO₂ per gas-car mile](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle) and [six UK diet groups](https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/pdf/#page=5) ranging from 2.47 to 10.24 kg CO₂e per day. The game assigns each kid 40% of the player's annual diet emissions, assuming an 80% portion split between two adults. This partial estimate excludes buildings, pets, boat operation, services and most purchases. A yacht retreat counts the flights to get there. The 8 t budget, the fun points and the vice and virtue labels are game rules. The water level illustrates the budget.

**Disclosure** — The creator co-founded [Make Sunsets](https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet). Its $1 Cooling Credits fund stratospheric aerosol releases. Any cooling is temporary and uncertain, with potential environmental risks. Credits never reduce the emissions total. Players can also donate to [One Tree Planted](https://onetreeplanted.org/products/plant-trees) or book a train with [Amtrak](https://www.amtrak.com/home.html). All purchases happen off-site and are optional.

### Run, test and deploy

Use Node 24 from the repository root. Runtime assets and font licenses are bundled in `site/`.

```sh
node build.cjs
node --test backend.test.cjs deal.test.cjs life.test.cjs
node serve.cjs
```

Open `http://127.0.0.1:8357/` for the game, `/mix` for the mixer and `/stats` for analytics. The local server uses in-memory SQLite and procedural captions. The optional asset tools `gen-og.cjs` and `test-png.cjs` require sharp 0.35.5.

Rebuild before deploying. The build bundles the Worker and renders the island poster. Deploy the contents of `site/` to Cloudflare Pages with a dedicated D1 binding named `DB` and an optional Workers AI binding named `AI`. Tables initialize automatically. Preserve earlier art IDs, glyphs and rendering logic for replay compatibility. To roll back, choose the prior Pages deployment and retain D1.
