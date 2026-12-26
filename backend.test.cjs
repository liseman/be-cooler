// Run with node --test backend.test.cjs. Uses real SQLite and a local X fixture.
const test = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const source = require("node:fs").readFileSync(require("node:path").join(__dirname, "backend.js"), "utf8");
const owner = "aaaabbbbccccdddd", visitor = "1111222233334444", other = "1234123412341234";
const link = "123abc456def", second = "aaaaaaaabbbb", post = "https://twitter.com/Someone/status/1234567890123456789?s=20";

// Mirroring D1's prepared statements keeps actual SQL, constraints, and transactions in the test.
function setup(t) {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  const DB = {
    prepare(query) {
      const stmt = sqlite.prepare(query);
      return {
        params: [],
        bind(...params) { this.params = params; return this; },
        run() { return { meta: stmt.run(...this.params) }; },
        first() { return stmt.get(...this.params) || null; },
        execute() { return stmt.columns().length ? { results: stmt.all(...this.params) } : this.run(); }
      };
    },
    batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const rows = statements.map(stmt => stmt.execute());
        sqlite.exec("COMMIT");
        return rows;
      } catch (error) { sqlite.exec("ROLLBACK"); throw error; }
    }
  };
  const x = { calls: [], html: "", status: 200 };
  const load = () => new Function("fetch", source + "\nreturn metrics;")(async (url, init) => {
    x.calls.push({ url, init });
    return Response.json({ html: x.html }, { status: x.status });
  });
  let metrics = load();
  async function send(path, init, expected = 200, env = { DB }) {
    const response = await metrics(new Request("https://game.example/api/" + path, init), env, {});
    const data = await response.json();
    assert.equal(response.status, expected, JSON.stringify(data));
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(data.ok, expected === 200);
    return data;
  }
  const postJSON = (path, body, status) => send(path, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  }, status);
  const event = (event, player = owner, id = link, status, url, variant) => postJSON("event", {
    event, player, id: ["play","show"].includes(event) ? undefined : id, post: url, ...variant
  }, status);
  return { event, send, sqlite, register: (player, status) => postJSON("register", { player }, status),
    stats: id => send("stats" + (id ? "?id=" + id : "")), x, reload: () => { metrics = load(); } };
}

test("dedupes players and link visits, ignores owners, tracks remixes out of order, survives worker restarts", async t => {
  const { event, stats, reload } = setup(t);
  assert.equal((await stats()).verifiedShareRate, 0);
  await event("play");
  await event("play");
  await event("visit", other, second); // no such link yet
  await event("draft");
  await event("draft");
  await event("draft", other, link, 409);
  await event("said", visitor, link, 403);
  await event("said");
  await event("copy", owner, second);
  await event("said", owner, second, 403);
  await event("visit");
  await event("remix");
  await event("visit", visitor);
  reload();
  await event("visit", visitor);
  await event("remix", visitor);
  await event("remix", visitor, second);
  await event("visit", visitor, second);
  await event("visit", other);
  assert.deepEqual(await stats(), {
    ok: true, players: 2, draftPlayers: 1, draftLinks: 1, copyLinks: 1, reportedPlayers: 1, reportedLinks: 1,
    verifiedPlayers: 0, verifiedPosts: 0, verifiedShareRate: 0, visitors: 2, visits: 3, remixes: 2,
    verifiedVisits: 0, verifiedRemixes: 0, shares: [
      { id: second, art: null, style: null, draft: false, copy: true, reported: false, verified: false, visitors: 1, remixes: 1 },
      { id: link, art: null, style: null, draft: true, copy: false, reported: true, verified: false, visitors: 2, remixes: 1 }
    ]
  });
});

test("requires public evidence from X, verifies only the owner’s link, dedupes public posts", async t => {
  const { event, stats, x } = setup(t);
  const claim = (status, id = link, url = post, player = owner) => event("claim", player, id, status, url);
  await event("draft");
  await event("draft", owner, second);
  await event("remix", visitor);
  await claim(400, link, "https://x.com@example.com/Someone/status/20");
  await claim(403, link, post, other);
  assert.equal(x.calls.length, 0);
  x.status = 404;
  await claim(422);
  x.status = 429;
  await claim(503);
  x.status = 200;
  x.html = '<p lang="en"><a href="/s/' + link + '/abc">#bc' + link + '0</a></p>#bc' + link;
  await claim(422);
  assert.equal((await stats()).verifiedPosts, 0);
  x.html = '<blockquote><p lang="en">Look <a href="https://x.com/hashtag/...">#bc' + link + '</a> #bc' + second + '</p></blockquote>';
  assert.equal((await claim(200)).verified, true);
  assert.equal(x.calls[0].url.origin + x.calls[0].url.pathname, "https://publish.x.com/oembed");
  assert.equal(x.calls[0].url.searchParams.get("url"), "https://x.com/Someone/status/1234567890123456789");
  assert.equal(x.calls[0].init.redirect, "error");
  await claim(200);
  assert.equal(x.calls.length, 4);
  await claim(409, second);
  const counts = await stats(link);
  assert.deepEqual(counts.shares, [{ id: link, art: null, style: null, draft: true, copy: false, reported: false, verified: true, visitors: 1, remixes: 1 }]);
  assert.equal(counts.verifiedVisits, 1);
  assert.equal(counts.verifiedRemixes, 1);
  assert.equal(counts.verifiedShareRate, 0.5);
  assert.doesNotMatch(JSON.stringify(counts), /aaaabbbbccccdddd|1111222233334444|Someone|1234567890123456789/);
  x.html = "<p>https://game.example/s/" + second + "/code</p>";
  await claim(200, second, "https://x.com/i/status/1234567890123456790");
  assert.equal((await stats()).verifiedPosts, 2);
  assert.equal((await stats()).verifiedShareRate, 0.5);
});

test("register returns one unique edition per browser, including players registered by a previous event", async t => {
  const { register, event, stats, reload } = setup(t);
  await register("invalid", 400);
  await event("play", owner);
  const entries = await Promise.all([register(owner), register(visitor), register(owner), register(other)]);
  assert.deepEqual(entries.map(r => r.edition), [1, 2, 1, 3]);
  reload();
  assert.deepEqual(await register(visitor), { ok: true, edition: 2 });
  assert.equal((await stats()).players, 3);
  assert.doesNotMatch(JSON.stringify(await stats()), /edition|aaaabbbbccccdddd/);
});

test("114 scenes × 17 styles return only observed combinations, visits never inflate drafts", async t => {
  const { send, event, stats, x, reload } = setup(t);
  const variant = { art: 113, style: 16 }, first = { art: 0, style: 0 };
  const record = (type, pair, id = link, status = 200) => event(type, owner, id, status, undefined, pair);
  const initial = await send("taste");
  assert.deepEqual(initial.rows, []);
  for (const pair of [undefined, { art: 0 }, { art: 114, style: 0 }, { art: 0, style: 17 },
    { art: 0.5, style: 0 }, { art: "0", style: 0 }, { art: 0, style: -1 }]) await record("show", pair, link, 400);
  await record("draft", { art: -1, style: 0 }, link, 400);
  await record("copy", { art: 0, style: "1" }, link, 400);
  await record("show", variant);
  await record("show", first);
  await record("show", variant);
  await record("draft", variant);
  await record("draft", variant);
  await record("copy", first, second);
  await event("said");
  x.html = "<p>#bc" + link + "</p>";
  await event("claim", owner, link, 200, post);
  await event("visit", visitor);
  await event("visit", other);
  await event("remix", visitor);
  await event("visit", visitor, second);
  reload();
  const { rows } = await send("taste");
  assert.deepEqual(rows[0], { ...first, shows: 1, drafts: 0, verified: 0, reported: 0, visits: 1, remixes: 0 });
  assert.deepEqual(rows[1], { ...variant, shows: 2, drafts: 1, verified: 1, reported: 1, visits: 2, remixes: 1 });
  assert.equal(rows.length, 2);
  assert.equal((await stats(link)).shares[0].art, 113);
  assert.equal((await stats(link)).shares[0].style, 16);
});

test("original artwork counts survive alongside new illustrations with the same caption style", async t => {
  const { send, sqlite, event, reload } = setup(t);
  await send("taste");
  sqlite.exec("INSERT INTO bc_shown VALUES(7,4,12)");
  sqlite.prepare("INSERT INTO bc_shares(id,owner,draft,art,style) VALUES (?,?,1,7,4)").run(link,owner);
  reload();
  for (const art of [8,23,24,113]) await event("show", visitor, undefined, 200, undefined, {art,style:4});
  await event("copy", visitor, second, 200, undefined, {art:8,style:4});
  await event("visit", other, second);
  const { rows } = await send("taste");
  assert.deepEqual(rows[0], {art:7,style:4,shows:12,drafts:1,reported:0,verified:0,visits:0,remixes:0});
  assert.deepEqual(rows[1], {art:8,style:4,shows:1,drafts:0,reported:0,verified:0,visits:1,remixes:0});
  assert.equal(rows.reduce((sum,r) => sum+r.shows,0),16);
});

test("sparse ranking preserves style IDs, includes drafts and visits without displays, and scales to all 1938 pairs", async t => {
  const { event, send, sqlite } = setup(t);
  await event("copy", owner, second, 200, undefined, {art:3,style:16});
  await event("draft", owner, link, 200, undefined, {art:4,style:0});
  assert.deepEqual((await send("taste")).rows, [
    {art:4,style:0,shows:0,drafts:1,reported:0,verified:0,visits:0,remixes:0}
  ]);
  await event("visit", visitor, second);
  await event("show", visitor, undefined, 200, undefined, {art:3,style:5});
  const {rows} = await send("taste");
  assert.deepEqual(rows.map(r => [r.art,r.style]), [[3,5],[3,16],[4,0]]);
  assert.equal(rows[1].visits, 1);
  const add = sqlite.prepare("INSERT OR IGNORE INTO bc_shown VALUES(?,?,1)");
  for (let art=113; art>=0; art--) for (let style=16; style>=0; style--) add.run(art,style);
  const all = (await send("taste")).rows;
  assert.equal(all.length, 1938);
  assert.ok(all.every((r,i) => r.art*17+r.style===i && r.shows===1));
});

test("older D1 databases retain players and existing shares without guessing their variants", async t => {
  const { sqlite, register, event, stats, send } = setup(t);
  sqlite.exec("CREATE TABLE bc_players (player TEXT PRIMARY KEY); " +
    "CREATE TABLE bc_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, draft INTEGER DEFAULT 0, copy INTEGER DEFAULT 0, reported INTEGER DEFAULT 0, post_id TEXT UNIQUE)");
  sqlite.prepare("INSERT INTO bc_players VALUES (?)").run(owner);
  sqlite.prepare("INSERT INTO bc_shares (id,owner,draft) VALUES (?,?,1)").run(link, owner);
  assert.equal((await register(owner)).edition, 1);
  await event("draft", visitor, second, 200, undefined, { art: 1, style: 2 });
  assert.equal((await register(visitor)).edition, 2);
  assert.equal((await stats()).draftLinks, 2);
  assert.equal((await send("taste")).rows.reduce((sum, row) => sum + row.drafts, 0), 1);
});

test("rejects malformed and cross-origin requests and handles a missing DB", async t => {
  const { event, send } = setup(t);
  await send("other", {}, 404);
  await send("event", {}, 405);
  await send("stats?id=oops", {}, 400);
  await send("stats", {}, 503, {});
  await send("event", { method: "POST", headers: { Origin: "https://example.org" } }, 403);
  await send("event", { method: "POST", body: "text" }, 415);
  await send("event", { method: "POST", headers: { "Content-Type": "application/json" }, body: "bad" }, 400);
  await event("bogus", owner, link, 400);
  await event("play", "userid", link, 400);
  await event("draft", owner, "not a link", 400);
});
