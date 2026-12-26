// Prepended to the Pages worker. All identities are random browser/link IDs.
const bcReady = new WeakSet();
const BCCOUNT = 114, BCSTYLES = 17;
async function metrics(request, env, ctx) {
  const url = new URL(request.url), db = env.DB;
  const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const fail = (status, error) => json({ ok: false, error }, status);
  const stats = url.pathname === "/api/stats", taste = url.pathname === "/api/taste";
  const register = url.pathname === "/api/register";
  if (!stats && !taste && !register && url.pathname !== "/api/event") return fail(404, "Unknown endpoint");
  if (request.method !== (stats || taste ? "GET" : "POST")) return fail(405, "Method not allowed");
  if (!db) return fail(503, "Metrics storage unavailable");
  const validID = id => typeof id === "string" && /^[a-f0-9]{12}$/.test(id);
  let id = url.searchParams.get("id"), event, player, post, art, style;
  if (stats && id !== null && !validID(id)) return fail(400, "Invalid link");
  if (!stats && !taste) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail(403, "Invalid origin");
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return fail(415, "Send JSON");
    if (+request.headers.get("Content-Length") > 2048) return fail(413, "Event too large");
    try {
      const text = await request.text();
      if (text.length > 2048) return fail(413, "Event too large");
      ({ event, player, id, post, art, style } = JSON.parse(text));
    } catch { return fail(400, "Malformed event"); }
    if (register) event = "play";
    if (!["play","show","draft","copy","visit","remix","said","claim"].includes(event) ||
        typeof player !== "string" || !/^[a-f0-9]{16}$/.test(player)) return fail(400, "Invalid event or player");
    if (event !== "play" && event !== "show" && !validID(id)) return fail(400, "Invalid link");
    if (event === "show" || (["draft","copy"].includes(event) && (art !== undefined || style !== undefined))) {
      if (!Number.isInteger(art) || art < 0 || art >= BCCOUNT || !Number.isInteger(style) || style < 0 || style >= BCSTYLES)
        return fail(400, "Invalid art or style");
    }
  }
  const sql = (query, ...args) => args.length ? db.prepare(query).bind(...args) : db.prepare(query);
  try {
    if (!bcReady.has(db)) {
      const schema = await db.batch([
        sql("CREATE TABLE IF NOT EXISTS bc_players (edition INTEGER PRIMARY KEY, player TEXT UNIQUE NOT NULL)"),
        sql("CREATE TABLE IF NOT EXISTS bc_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, draft INTEGER DEFAULT 0, copy INTEGER DEFAULT 0, reported INTEGER DEFAULT 0, post_id TEXT UNIQUE, art INTEGER, style INTEGER)"),
        sql("CREATE TABLE IF NOT EXISTS bc_visits (id TEXT NOT NULL, visitor TEXT NOT NULL, remix INTEGER NOT NULL, PRIMARY KEY (id, visitor))"),
        sql("CREATE TABLE IF NOT EXISTS bc_shown (art INTEGER, style INTEGER, shows INTEGER NOT NULL, PRIMARY KEY (art, style))"),
        sql("PRAGMA table_info(bc_shares)")
      ]);
      // A previous worker may have collected shares before variant tracking.
      const missing = ["art","style"].filter(name => !schema[4].results.some(column => column.name === name));
      if (missing.length) await db.batch(missing.map(name => sql("ALTER TABLE bc_shares ADD COLUMN " + name + " INTEGER")));
      bcReady.add(db);
    }
    if (taste) {
      // Aggregate links separately from visits so popular links still count as one draft.
      const groups = await db.batch([
        sql("SELECT art, style, shows FROM bc_shown"),
        sql("SELECT art, style, sum(draft) AS drafts, count(post_id) AS verified, sum(reported) AS reported " +
          "FROM bc_shares WHERE art IS NOT NULL GROUP BY art, style"),
        sql("SELECT art, style, count(*) AS visits, sum(remix) AS remixes " +
          "FROM bc_visits JOIN bc_shares USING (id) WHERE art IS NOT NULL GROUP BY art, style")
      ]);
      // Persisted IDs stay unchanged. Materialize only observed pairs in art-major order.
      const pairs = [];
      for (const group of groups) for (const row of group.results) {
        const key = row.art*BCSTYLES + row.style;
        pairs[key] ??= { art: row.art, style: row.style, shows: 0, drafts: 0, verified: 0, reported: 0, visits: 0, remixes: 0 };
        Object.assign(pairs[key], row);
      }
      const rows = pairs.filter(r => r.shows || r.drafts || r.verified || r.reported || r.visits || r.remixes);
      return json({ ok: true, rows });
    }
    if (stats) {
      // Keep global denominators when inspecting one link. Never return visitor or post IDs.
      const list = "SELECT s.id, art, style, draft, copy, reported, post_id IS NOT NULL AS verified, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id) AS visitors, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id AND remix=1) AS remixes FROM bc_shares s ";
      const [posts, attention, details] = await db.batch([
        sql("SELECT (SELECT count(*) FROM bc_players) AS players, " +
          "count(DISTINCT owner) FILTER (WHERE draft=1) AS draftPlayers, count(*) FILTER (WHERE draft=1) AS draftLinks, " +
          "count(*) FILTER (WHERE copy=1) AS copyLinks, count(DISTINCT owner) FILTER (WHERE reported=1) AS reportedPlayers, " +
          "count(*) FILTER (WHERE reported=1) AS reportedLinks, count(DISTINCT owner) FILTER (WHERE post_id IS NOT NULL) AS verifiedPlayers, " +
          "count(post_id) AS verifiedPosts FROM bc_shares"),
        sql("SELECT count(DISTINCT visitor) AS visitors, count(*) AS visits, count(*) FILTER (WHERE remix=1) AS remixes, " +
          "count(post_id) AS verifiedVisits, count(post_id) FILTER (WHERE remix=1) AS verifiedRemixes " +
          "FROM bc_visits JOIN bc_shares USING (id)"),
        id ? sql(list + "WHERE s.id=?", id) : sql(list + "ORDER BY s.rowid DESC LIMIT 100")
      ]);
      const sums = posts.results[0];
      const shares = details.results.map(row => ({ ...row, draft: !!row.draft, copy: !!row.copy,
        reported: !!row.reported, verified: !!row.verified }));
      return json({ ok: true, ...sums, ...attention.results[0],
        verifiedShareRate: sums.players ? sums.verifiedPlayers / sums.players : 0, shares });
    }

    const play = () => sql("INSERT OR IGNORE INTO bc_players (player) VALUES (?)", player);
    if (register) {
      // rowid aliases the integer primary key, and also works with the original player-only table.
      const [,result] = await db.batch([play(), sql("SELECT rowid AS edition FROM bc_players WHERE player=?", player)]);
      return json({ ok: true, edition: result.results[0].edition });
    } else if (event === "play") {
      await play().run();
    } else if (event === "show") {
      await sql("INSERT INTO bc_shown (art,style,shows) VALUES (?,?,1) ON CONFLICT(art,style) DO UPDATE SET shows=shows+1", art, style).run();
    } else if (event === "draft" || event === "copy") {
      const [write] = await db.batch([
        sql("INSERT INTO bc_shares (id,owner,art,style," + event + ") VALUES (?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET " +
          event + "=1, art=coalesce(art,excluded.art), style=coalesce(style,excluded.style) WHERE owner=excluded.owner",
          id, player, art ?? null, style ?? null),
        sql("INSERT OR IGNORE INTO bc_players (player) SELECT owner FROM bc_shares WHERE id=? AND owner=?", id, player)
      ]);
      if (!write.meta.changes) return fail(409, "Link in use");
    } else if (event === "visit" || event === "remix") {
      // A remix implies a visit, even when those events arrive out of order.
      const writes = [sql("INSERT INTO bc_visits (id,visitor,remix) SELECT id,?,? FROM bc_shares WHERE id=? AND owner<>? " +
        "ON CONFLICT(id,visitor) DO UPDATE SET remix=1 WHERE excluded.remix=1 AND remix=0", player, +(event === "remix"), id, player)];
      if (event === "remix") writes.push(play());
      await db.batch(writes);
    } else if (event === "said") {
      const write = await sql("UPDATE bc_shares SET reported=1 WHERE id=? AND owner=? AND draft=1", id, player).run();
      if (!write.meta.changes) return fail(403, "Draft not found");
    } else {
      const match = typeof post === "string" && /^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{0,19})\/?(?:[?#]\S*)?$/i.exec(post.trim());
      if (!match) return fail(400, "Paste a public X post link");
      const [,user,number] = match;
      const share = await sql("SELECT post_id FROM bc_shares WHERE id=? AND owner=? AND draft=1", id, player).first();
      if (!share) return fail(403, "Draft not found");
      if (share.post_id === number) return json({ ok: true, verified: true });
      if (share.post_id) return fail(409, "Draft already verified");
      // Only query X. Never load a submitted URL, execute markup or store a handle.
      const endpoint = new URL("https://publish.x.com/oembed");
      endpoint.search = new URLSearchParams({ url: "https://x.com/" + user + "/status/" + number,
        hide_thread: "true", omit_script: "true", dnt: "true" });
      let html;
      try {
        const response = await fetch(endpoint, { redirect: "error", signal: AbortSignal.timeout(6000) });
        if (response.status === 404) return fail(422, "Post is not publicly accessible");
        if (!response.ok) return fail(503, "X verification unavailable");
        html = (await response.json()).html;
      } catch { return fail(503, "X verification unavailable"); }
      const body = typeof html === "string" && html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      const text = body && body.replace(/<[^>]*>/g, "").replace(/&#(?:35|x23);/gi, "#");
      if (!text || !new RegExp("(?:^|[^a-z0-9_])#bc" + id + "(?![a-z0-9_])|/s/" + id + "/[a-z0-9_-]+", "i").test(text))
        return fail(422, "Could not find this meme’s tag in the public post");
      const write = await sql("UPDATE OR IGNORE bc_shares SET post_id=? WHERE id=? AND owner=? AND (post_id IS NULL OR post_id=?)",
        number, id, player, number).run();
      if (!write.meta.changes) return fail(409, "Post or draft already claimed");
      return json({ ok: true, verified: true });
    }
    return json({ ok: true });
  } catch {
    return fail(503, "Metrics storage unavailable");
  }
}
