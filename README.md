# Be Cooler

**[Play Be Cooler](https://be-cooler.pages.dev/play) · [Mix your own habits](https://be-cooler.pages.dev/mix) · [Share stats](https://be-cooler.pages.dev/stats)**

You went vegan. Your annual footprint just dropped by 1.67 tons of CO₂e. Your podcast already has a sponsor. Do you fly to Bali to upstage your ex, buy a pickup to haul the tofu, have twins to double your audience or keep the savings?

**Be Cooler** starts with dinner. Six decisions shape your year. The seventh is what you do when Earth sends the bill.

![A coastal neighborhood with a cow, a dog, a bike, a plane and a yacht](site/poster.png)

### How to play

1. Pick an answer with a tap, a click, **A–D** or **1–4**. Every pick changes your 3D neighborhood. Earlier decisions shape later dilemmas. Try the drive-thru instead of tofu and you’ll need wheels to get served.
2. Tap your **tons and credits** in the top right to see where the emissions come from. **Undo** backs up one choice so you can try the other fork.
3. Choose your ending. Your meme comes with a reminder of which two decisions set up the joke. **My choices** shows your whole story. **Change the ending** takes you back to the final decision. **Play again** starts at dinner.

### One of 1,008 ways to spend a year

Go vegan. Fly to Bali to ruin your ex’s wedding. Have twins. Buy a pickup. Fly to a yacht five times. Take the twins to astronaut camp so you can all escape to Mars.

That’s **13 round trips, 12,000 gas miles and 14.27 metric tons of CO₂e** including food. Now pick your ending.

- **Go freegan.** Scavenge 1,095 meals from the co-op dumpster.
- **Start a nuclear power company.** Put the twins in charge of splitting things.
- **Choose 15 Cooling Credits.** The game prices them at $15.

All three endings keep the year’s gross emissions at 14.27 t CO₂e. Want a different bill? Back up one more step and cancel all your flights. The pickup stays. Your estimate drops to **6.42 t CO₂e**, or 7 Cooling Credits under the game’s formula.

### How the roast works

The game pairs your ending with one earlier choice you kept. Cancel a trip and it drops out of the joke pool. A vegan who starts a nuclear company might get **“I quit meat and founded a nuclear startup. I told you I’m into plants.”** There are 54 pairs for the three endings and 186 more for earlier versions of the game.

**Roast again** keeps your story and changes the meme. Try **Change my mind**, **Starter pack** or **This is fine**. The game remixes 114 AI-generated illustrations in 17 caption styles, varying the inks, rays, particles and print marks. Base art, individual lines and ideas can recur.

**Edit these habits** opens the mixer with your numbers. Type quantities or use sliders for flights, gas-car miles, kids and Cooling Credits. Choose a diet, browse **Collection** or **Take a dare**. Only the mixer can use Workers AI on **Surprise me** rerolls. It caps model attempts at 450 per UTC day across the deployment and falls back to local jokes.

Download a PNG, copy a replay link or open an X draft. Anyone who opens a shared story can see all seven choices. A Cloudflare Pages Worker checks that each choice was available on that path and that the numbers match. D1 stores each edition with a unique constraint on the normalized caption pair. Older game and mixer links still open their saved memes.

### Measuring the joke

**Share on X** captures the visible 768 × 512 meme as a PNG, including the roast. On devices with file sharing, choose X from the share menu to send the image, caption, replay link and tag together. Check the draft because some apps omit the text. On desktop, copy the image, open the prefilled draft and paste it into the post. You can also download the PNG and attach it with the photo button. The game never publishes for you.

A draft counts when the system accepts a share or the X composer opens. The browser cannot tell which app you selected. Come back and paste the public post URL to verify it via X oEmbed, or report it separately. A match verifies that the tag or link appeared in a public post. It cannot prove who wrote it. Private posts, removed tags and players who never return may go uncounted. Anyone can see the dashboard without signing into X.

- **Share rate** divides distinct browsers with a verified public post by distinct playing browsers. Drafts and self-reports appear separately.
- **Attention** counts visits and remixes from other browser IDs once per link. Visitors can arrive through any channel. The game has no access to native X impressions or likes.
- **Learning** starts each illustration and caption style with a weight of 3 over 20 views. Each verified post adds 4 to the numerator. Excess self-reports add 0.25 each. Visits and remixes contribute 0.45 and 0.8, capped together at 3 per draft. Weights stay between 0.32× and 4×. The game uses 22% exploration to give less popular options a shot. Your choices still determine which subjects qualify.

The dashboard shows sample sizes and weights, including neutral weights for unseen options. The `/api/taste` endpoint sends only scene and style pairs with activity. D1 stores random browser IDs, attribution events and verified public post IDs. The collection stays on the device.

### Annual estimates

The game assumes a 4,000 km economy round trip at roughly [151 g CO₂e per passenger-kilometer](https://ourworldindata.org/grapher/carbon-footprint-travel-mode), [400 g tailpipe CO₂ per gas-car mile](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle) and [six UK diet groups](https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/pdf/#page=5) ranging from 2.47 to 10.24 kg CO₂e per day. The game assigns each kid 40% of the player's annual diet emissions, assuming an 80% portion split between two adults. This partial estimate excludes buildings, pets, boat operation, services and most purchases. A yacht retreat counts the flights to get there. The first decision compares your dinner with a regular meat diet.

### Cooling Credits and checkout

The creator co-founded [Make Sunsets](https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet). The company estimates that one $1 Cooling Credit funds enough stratospheric aerosol release to counteract the warming from about one metric ton of CO₂ for one year. The game uses CO₂e as a proxy. Credits do not remove CO₂.

For each ending, the game rounds the full annual estimate up to the next whole credit. It uses the unrounded total before displaying two decimals. The example above gives 15 credits from 14.27479 tons. Your simulated credit choice never changes that calculation.

Every ending offers an optional link to a one-time Shopify checkout with the quantity filled in. Playing makes no purchase. You review the order and decide whether to pay at checkout. The mixer also links to [One Tree Planted](https://onetreeplanted.org/products/plant-trees) and [Amtrak](https://www.amtrak.com/home.html).

### Music

An original instrumental funk loop plays after the first tap, click or keystroke. The music button starts playback directly and toggles the music and effects together. Your browser remembers the setting. Backgrounding the page pauses playback.

### Run, test and deploy

To try the story without a server, choose **Code → Download ZIP** on GitHub, extract it and open `site/play.html`. This local preview uses the bundled illustrations and browser text rendering. Posting, downloads, replay links and popularity data need the hosted version. The checkout link still opens the real store.

Use Node 24 from the repository root. Runtime assets and font licenses are bundled in `site/`.

```sh
node build.cjs
node --test backend.test.cjs deal.test.cjs life.test.cjs share.test.cjs music.test.cjs
node serve.cjs
```

Open `http://127.0.0.1:8357/` for the game, `/mix` for the mixer and `/stats` for analytics. The local server uses in-memory SQLite and procedural captions. The optional asset tools `gen-og.cjs` and `test-png.cjs` require sharp 0.35.5.

Rebuild before deploying. The build bundles the Worker and renders the neighborhood poster. The game uses WebGL with a software renderer as a fallback. Deploy the contents of `site/` to Cloudflare Pages with a dedicated D1 binding named `DB` and an optional Workers AI binding named `AI`. Tables initialize automatically. Preserve earlier art IDs, glyphs and rendering logic for replay compatibility. To roll back, choose the prior Pages deployment and retain D1.
