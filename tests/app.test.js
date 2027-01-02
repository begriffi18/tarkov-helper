// Checks for index.html, run in a real browser against the file exactly as it ships.
const { test, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("playwright-core");

const APP = "http://tarkov.test/";
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let browser, page;

before(async () => {
  const exe = process.env.CHROME_PATH;
  browser = await chromium.launch(exe ? { executablePath: exe } : { channel: "chrome" });
});
after(() => browser?.close());

beforeEach(async () => {
  page = await browser.newPage();
  page.setDefaultTimeout(5000);
  // Serve only the app. Item data and wiki calls fail, so results never depend on other sites.
  await page.route("**/*", r => r.request().url() === APP ? r.fulfill({ contentType: "text/html", body: html }) : r.abort());
  await page.goto(APP);
});
afterEach(() => page?.close());

const card = () => page.locator("#card").innerText();
const search = async text => { await page.fill("#q", text); return card(); };

// ---- Ammo search ----

for (const [typed, expected] of [
  ["m855", "M855, 5.56x45, pen 31"],        // exact name beats M855A1, which pens more
  ["M855A1", "M855A1, 5.56x45, pen 44"],    // capitals
  ["545 ps", "PS, 5.45x39, pen 28"],        // caliber without the dot, plus name
  ["ps 7.62x39 ammo", "PS, 7.62x39, pen 35"], // filler words, any order
  ["mosin snb", "SNB, 7.62x54R, pen 62"],   // gun nickname
  ["igolnk", "PPBS Igolnik, 5.45x39, pen 62"], // typo
]) test(`ammo search: "${typed}" finds ${expected}`, async () => {
  assert.ok((await search(typed)).includes(expected), `card says: ${await card()}`);
});

test("ammo damage: shown next to pen on the card and in the ranked list", async () => {
  assert.ok((await search("m855")).includes("pen 31, damage 54"), `card says: ${await card()}`);
  assert.match(await page.locator("#out .row.on").innerText(), /pen 31 · dmg 54/);
  assert.ok((await search("12g 7mm buckshot")).includes("pen 3, damage 8×39"), `card says: ${await card()}`);
});

test("ammo damage: every round has one", async () => {
  assert.deepEqual(await page.evaluate(() => A.filter(a => !/^(\d+×)?\d+$/.test(a.d) || !(a.p > 0)).map(a => a.c + " " + a.n)), []);
});

test("ammo search: an unknown round says there is no match", async () => {
  await page.fill("#q", "zzzzzz");
  assert.match(await page.locator("#out").innerText(), /No match/);
  assert.equal(await page.locator("#card").count(), 0);
});

// ---- Ammo tiers ----

test("ammo tiers: penetration decides the tier, at each cutoff", async () => {
  const tiers = await page.evaluate(() => [45, 44, 35, 34, 25, 24].map(p => auto({ c: "test", n: "test", p })));
  assert.deepEqual(tiers, ["g", "b", "b", "y", "y", "r"]);
});

test("ammo tiers: high damage buckshot is average despite low penetration", async () => {
  assert.match(await search("12g 7mm buckshot"), /^AVERAGE/);
  assert.match(await search("12g 5.25mm buckshot"), /^SELL/);
});

test("ammo tiers: a tier you pick shows at once and survives a reload", async () => {
  assert.match(await search("m855"), /^BEN IS USING THIS/);
  await page.locator(".set").getByRole("button", { name: "TOP TIER" }).click();
  assert.match(await card(), /^TOP TIER[\s\S]*\(your tier\)/);
  await page.reload();
  assert.match(await search("m855"), /^TOP TIER[\s\S]*\(your tier\)/);
});

test("ammo tiers: Reset goes back to the normal tier", async () => {
  await page.evaluate(() => localStorage.setItem("tiers", JSON.stringify({ "5.56x45|M855": "g" })));
  await page.reload();
  assert.match(await search("m855"), /^TOP TIER/);
  await page.locator(".set").getByRole("button", { name: "Reset" }).click();
  assert.match(await card(), /^BEN IS USING THIS/);
  await page.reload();
  assert.match(await search("m855"), /^BEN IS USING THIS/);
});

// ---- Game logs ----
// Made-up logs holding only the parts the app reads.

const mode = (time, name) => `${time}|Info|application|Session mode: ${name}\n`;
const raid = (time, map) => `${time}|Info|application|TRACE-NetworkGameCreate 'Location: ${map}, Sid: x'\n`;
const quest = (time, type, id) => `${time}|Info|push-notifications|Got notification | ChatMessageReceived\n` +
  JSON.stringify({ type: "new_message", message: { type, templateId: id + " 0" } }, null, 2) + "\n";
const START = 10, FAIL = 11, DONE = 12;
const read = files => page.evaluate(list => readLogs(list.map(([name, text]) => new File([text], name))), files);

test("game logs: keeps the latest state of each task, even when files arrive out of order", async () => {
  const got = await read([
    ["push-notifications_001.log", quest("2026-12-28 11:00:00.000", DONE, "taskA")],
    ["application_000.log", mode("2026-12-28 09:00:00.000", "PvpSeason") + raid("2026-12-28 09:30:00.000", "bigmap")],
    ["push-notifications_000.log", quest("2026-12-28 10:00:00.000", START, "taskA") +
      quest("2026-12-28 10:01:00.000", START, "taskB") + quest("2026-12-28 10:02:00.000", FAIL, "taskC")],
  ]);
  assert.deepEqual(got.state, { taskA: DONE, taskB: START, taskC: FAIL });
  assert.deepEqual(got.raided, ["bigmap"]);
});

test("game logs: ignores other modes and anything before the season", async () => {
  const got = await read([
    ["application.log", mode("2026-12-20 09:00:00.000", "PvpSeason") + raid("2026-12-20 09:30:00.000", "woods") +
      mode("2026-12-28 09:00:00.000", "Regular") + raid("2026-12-28 09:30:00.000", "shoreline")],
    ["notifications.log", quest("2026-12-20 10:00:00.000", DONE, "tooEarly") + quest("2026-12-28 10:00:00.000", DONE, "regular")],
  ]);
  assert.deepEqual(got.state, {});
  assert.deepEqual(got.raided, []);
});

test("game logs: skips damaged entries, ordinary messages and other files", async () => {
  const got = await read([
    ["application.log", mode("2026-12-28 09:00:00.000", "PvpSeason")],
    ["notifications.log", "2026-12-28 10:00:00.000|ChatMessageReceived\n{ cut off }\n" +
      quest("2026-12-28 10:01:00.000", 1, "chat") + quest("2026-12-28 10:02:00.000", DONE, "good")],
    ["errors.log", quest("2026-12-28 10:03:00.000", DONE, "wrongFile")],
  ]);
  assert.deepEqual(got.state, { good: DONE });
});

test("game logs: choosing a Logs folder reports what it found", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tarkov-logs-"));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  fs.mkdirSync(path.join(dir, "log_1"));
  fs.writeFileSync(path.join(dir, "log_1", "application.log"), mode("2026-12-28 09:00:00.000", "PvpSeason"));
  fs.writeFileSync(path.join(dir, "log_1", "notifications.log"),
    quest("2026-12-28 10:00:00.000", DONE, "taskA") + quest("2026-12-28 10:01:00.000", START, "taskB"));
  await page.locator("input[webkitdirectory]").setInputFiles(dir);
  await page.locator("#am").filter({ hasText: "Found 1 completed and 1 active" }).waitFor();
});

// ---- Seasons ----

const stored = () => page.evaluate(() => ({ ...localStorage }));
const progress = () => page.evaluate(() => ({ done, act, level, ticks, raided, LL }));
const EMPTY = { done: {}, act: {}, level: 0, ticks: {}, raided: [], LL: {} };
// Progress exactly as the app saved it before seasons existed.
const OLD = { done: '{"t:taskA":1}', active: '{"taskB":1}', level: "14", story: '{"Tour":{"Talk to Prapor":1}}', raided: '["bigmap"]', ll: '{"Prapor":3}' };
const seed = async () => {
  await page.evaluate(o => { localStorage.clear(); Object.assign(localStorage, o); }, OLD);
  await page.reload();
};
const pickDate = async (menu, date, button) => {
  await page.selectOption("#season", menu);
  await page.locator("#seasonbar input").fill(date);
  await page.locator("#seasonbar").getByRole("button", { name: button }).click();
};

test("seasons: progress saved before seasons existed is kept, and a new season starts clean", async () => {
  await seed();
  const before = await progress();
  assert.deepEqual(before, { done: { "t:taskA": 1 }, act: { taskB: 1 }, level: 14, ticks: { Tour: { "Talk to Prapor": 1 } }, raided: ["bigmap"], LL: { Prapor: 3 } });
  await pickDate("+", "2027-06-01", "Start new season");
  assert.deepEqual(await progress(), EMPTY);
  await page.evaluate(() => { done["t:new"] = 1; save("done", done); });
  await page.reload();
  assert.deepEqual(await progress(), { ...EMPTY, done: { "t:new": 1 } });
  const now = await stored();
  for (const k in OLD) assert.equal(now[k], OLD[k]);
  await page.selectOption("#season", "");
  assert.deepEqual(await progress(), before);
});

test("seasons: each season only reads its own part of the logs", async () => {
  const logs = [
    ["application.log", mode("2026-12-20 09:00:00.000", "PvpSeason") + raid("2026-12-28 09:30:00.000", "bigmap") + raid("2027-06-02 09:30:00.000", "woods")],
    ["notifications.log", quest("2026-12-28 10:00:00.000", DONE, "taskA") + quest("2027-06-02 10:00:00.000", START, "taskA")],
  ];
  await pickDate("+", "2027-06-01", "Start new season");
  let got = await read(logs);
  assert.deepEqual([got.state, got.raided], [{ taskA: START }, ["woods"]]);
  await page.selectOption("#season", "");
  got = await read(logs);
  assert.deepEqual([got.state, got.raided], [{ taskA: DONE }, ["bigmap"]]);
});

test("seasons: a corrected start date is used and keeps progress", async () => {
  await seed();
  const before = await progress();
  await pickDate("edit", "2026-12-30", "Save date");
  assert.deepEqual(await progress(), before);
  const got = await read([["application.log", mode("2026-12-28 09:00:00.000", "PvpSeason") +
    raid("2026-12-28 09:30:00.000", "bigmap") + raid("2026-12-30 09:30:00.000", "woods")]]);
  assert.deepEqual(got.raided, ["woods"]);
});

// ---- Hideout upgrades ----

test("hideout: built upgrades stop counting towards KEEP, and survive a reload", async () => {
  const loadItem = () => page.evaluate(() => {
    DB = { Bolts: { usedInTasks: [], bartersUsing: [], craftsUsing: [], buy: [], sellFor: [],
      hide: [1, 3].map(l => ({ name: `Lavatory ${l} (x5)`, k: `h:lav:${l}` })) } };
    ALL = new Map([["h:lav:1", "Hideout: Lavatory 1"], ["h:lav:2", "Hideout: Lavatory 2"], ["h:lav:3", "Hideout: Lavatory 3"]]);
    N.splice(0, N.length, "Bolts"); drawHide(); iq.value = "bolts"; tab("t2"); find();
  });
  const advice = () => page.locator("#iout").innerText(), built = () => page.locator("#hcount").innerText();
  await loadItem();
  assert.match(await advice(), /KEEP/);
  await page.getByLabel("Lavatory 3").check(); // also ticks levels 1 and 2
  assert.match(await advice(), /SELL: nothing left uses it/);
  assert.match(await built(), /^3 of 3/);
  await page.reload();
  await loadItem();
  assert.match(await advice(), /SELL/);
  await page.getByLabel("Lavatory 1").uncheck(); // also unticks the levels above
  assert.match(await advice(), /KEEP/);
  assert.match(await built(), /^0 of 3/);
});

test("seasons: built hideout upgrades belong to one season, on screen too", async () => {
  const built = () => page.locator("#hcount").innerText();
  await page.evaluate(() => { ALL = new Map([["h:lav:1", "Hideout: Lavatory 1"], ["h:lav:2", "Hideout: Lavatory 2"]]); drawHide(); tab("t2"); });
  await page.evaluate(() => setBuilt("h:lav:2", true));
  assert.match(await built(), /^2 of 2/);
  await pickDate("+", "2027-06-01", "Start new season");
  assert.match(await built(), /^0 of 2/);
  await page.evaluate(() => setBuilt("h:lav:1", true));
  await page.selectOption("#season", "");
  assert.match(await built(), /^2 of 2/);
});
