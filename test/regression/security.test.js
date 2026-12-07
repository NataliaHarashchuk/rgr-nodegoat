"use strict";

// Запуск: docker compose -f docker-compose.audit.yml --profile test run --rm regression

const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { Client, loggedIn, withDb, APP_ROOT } = require("./helpers");

const source = (rel) => fs.readFileSync(path.join(APP_ROOT, rel), "utf8");
const appModule = (rel) => require(path.join(APP_ROOT, rel));

const USER1 = ["user1", "User1_123"];
const ADMIN = ["admin", "Admin_123"];

test("R01 CWE-95: внески розбираються як числа, а не обчислюються", async () => {
    assert.doesNotMatch(source("app/routes/contributions.js"), /\beval\s*\(/);
    const user = await loggedIn(...USER1);
    const fields = { preTax: "1+1", afterTax: "1", roth: "1" };
    const rejected = await user.submit("/contributions", "/contributions", fields);
    assert.match(rejected.text, /Invalid contribution percentages/);
    const accepted = await user.submit("/contributions", "/contributions", { preTax: "5", afterTax: "5", roth: "5" });
    assert.doesNotMatch(accepted.text, /Invalid contribution percentages/);
});

test("R02 CWE-943: поріг приймає лише число, $where не використовується", async () => {
    assert.doesNotMatch(source("app/data/allocations-dao.js"), /\$where/);
    const user = await loggedIn(...USER1);
    assert.strictEqual((await user.get("/allocations/2?threshold=abc")).status, 400);
    assert.strictEqual((await user.get("/allocations/2?threshold=0")).status, 200);
});

test("R03 CWE-639: розподіл активів показується лише власнику сесії", async () => {
    const user = await loggedIn(...USER1);
    const page = await user.get("/allocations/3");
    assert.match(page.text, /John/);
    assert.doesNotMatch(page.text, /Will Smith|Will\s+Smith/);
});

test("R04 CWE-285: сторінка пільг доступна лише адміністратору", async () => {
    const user = await loggedIn(...USER1);
    assert.strictEqual((await user.get("/benefits")).status, 302);
    const date = "2031-03-03";
    const denied = await user.submit("/contributions", "/benefits", { userId: "3", benefitStartDate: date });
    assert.strictEqual(denied.status, 302);
    const stored = await withDb((db) => db.collection("users").findOne({ _id: 3 }));
    assert.notStrictEqual(stored.benefitStartDate, date);

    const admin = await loggedIn(...ADMIN);
    const allowed = await admin.get("/benefits");
    assert.strictEqual(allowed.status, 200);
    assert.match(allowed.text, /Smith/);
});

test("R05 CWE-79: дані користувача екрануються у відповіді", async () => {
    assert.match(source("server.js"), /autoescape:\s*true/);
    const user = await loggedIn(...USER1);
    const marker = "<b id=rgr-marker>x</b>";
    const page = await user.submit("/profile", "/profile", { firstName: marker, bankRouting: "bad" });
    assert.ok(!page.text.includes(marker));
    assert.ok(page.text.includes("&lt;b id=rgr-marker&gt;"));
});

test("R06 CWE-79: Markdown у нотатках очищується від активного HTML", async () => {
    const user = await loggedIn(...USER1);
    const id = `rgrMarker${Date.now()}`;
    const memo = `**bold-${id}** <span onclick="${id}()">x</span>`;
    const page = await user.submit("/memos", "/memos", { memo });
    assert.ok(page.text.includes(`<strong>bold-${id}</strong>`));
    assert.ok(!page.text.includes(`onclick="${id}()"`));
});

test("R07 CWE-601: /learn не переспрямовує на сторонні адреси", async () => {
    const user = await loggedIn(...USER1);
    for (const target of ["https://example.invalid/", "//example.invalid/"]) {
        const res = await user.get(`/learn?url=${encodeURIComponent(target)}`);
        assert.ok(!String(res.headers.get("location")).includes("example.invalid"));
    }
    assert.strictEqual((await user.get("/learn?url=/dashboard")).headers.get("location"), "/dashboard");
});

test("R08 CWE-918: адресу дослідження визначає сервер", async () => {
    const user = await loggedIn(...USER1);
    const res = await user.get("/research?symbol=AAPL&url=http://example.invalid/");
    assert.strictEqual(res.headers.get("location"), "https://finance.yahoo.com/quote/AAPL");
    assert.strictEqual((await user.get("/research?symbol=a%20b")).status, 400);
});

test("R09 CWE-352: зміна стану без токена CSRF відхиляється", async () => {
    const user = await loggedIn(...USER1);
    assert.strictEqual((await user.post("/memos", { memo: "no token" })).status, 403);
});

test("R10 CWE-1004/CWE-384: cookie захищений, ідентифікатор змінюється після входу", async () => {
    const client = new Client();
    await client.get("/login");
    const before = client.cookies.get("sessionId");
    const res = await client.login(...USER1);
    const line = res.setCookie.find((c) => c.startsWith("sessionId="));
    assert.ok(line, "очікується cookie sessionId");
    assert.match(line, /HttpOnly/i);
    assert.match(line, /SameSite=Lax/i);
    assert.notStrictEqual(client.cookies.get("sessionId"), before);
});

test("R11 CWE-256/CWE-521: паролі хешуються, слабкий пароль відхиляється", async () => {
    const userName = `reg${Date.now() % 1000000}`;
    const signup = (password) => new Client().submit("/signup", "/signup", {
        userName, firstName: "Reg", lastName: "Test", email: "", password, verify: password
    });
    assert.match((await signup("abc")).text, /Password must be/);
    await signup("Regress1on_ok");
    const stored = await withDb((db) => db.collection("users").findOne({ userName }));
    assert.match(stored.password, /^\$2[aby]\$/);
    const seeded = await withDb((db) => db.collection("users").findOne({ userName: "admin" }));
    assert.match(seeded.password, /^\$2[aby]\$/);
});

test("R12 CWE-204: повідомлення про помилку входу однакове", async () => {
    const unknown = await new Client().login("no-such-user-rgr", "Wrong_123");
    const wrong = await new Client().login("user1", "Wrong_123");
    for (const page of [unknown, wrong]) {
        assert.match(page.text, /Invalid username and\/or password/);
    }
});

test("R13 CWE-312: SSN і дата народження зашифровані в БД", async () => {
    const user = await loggedIn(...USER1);
    const ssn = "000-00-0000";
    await user.submit("/profile", "/profile", { firstName: "John", ssn, dob: "2000-01-01", bankRouting: "12345#" });
    const stored = await withDb((db) => db.collection("users").findOne({ _id: 2 }));
    assert.match(stored.ssn, /^enc:v1:/);
    assert.match(stored.dob, /^enc:v1:/);
    assert.ok((await user.get("/profile")).text.includes(ssn));
});

test("R14 CWE-693: присутні захисні заголовки", async () => {
    const { headers } = await new Client().get("/login");
    assert.strictEqual(headers.get("x-powered-by"), null);
    assert.strictEqual(headers.get("x-content-type-options"), "nosniff");
    assert.ok(headers.get("x-frame-options"));
    assert.match(headers.get("content-security-policy") || "", /default-src 'self'/);
    assert.match(headers.get("cache-control") || "", /no-store/);
});

test("R15 CWE-798: без секретів у середовищі застосунок не запускається", () => {
    const env = { ...process.env };
    delete env.COOKIE_SECRET;
    delete env.CRYPTO_KEY;
    const run = spawnSync(process.execPath, ["-e", `require(${JSON.stringify(path.join(APP_ROOT, "config/config.js"))})`], { env });
    assert.notStrictEqual(run.status, 0);
    assert.ok(!fs.existsSync(path.join(APP_ROOT, "artifacts/cert/server.key")));
});

test("R16 CWE-1333: перевірка маршрутного номера працює за лінійний час", () => {
    const { BANK_ROUTING_RE } = appModule("app/utils/security.js");
    const started = process.hrtime.bigint();
    assert.strictEqual(BANK_ROUTING_RE.test("1".repeat(50000)), false);
    assert.ok(Number(process.hrtime.bigint() - started) / 1e6 < 100);
    assert.strictEqual(BANK_ROUTING_RE.test("123456#"), true);
});

test("R17 CWE-117: символи керування не потрапляють у журнал", () => {
    const { sanitizeForLog } = appModule("app/utils/security.js");
    assert.strictEqual(sanitizeForLog("a\r\nb"), "a__b");
});

test("R18 CWE-327: шифрування полів автентифіковане, IV випадковий", () => {
    const { encrypt, decrypt } = appModule("app/utils/field-crypto.js");
    const first = encrypt("value");
    assert.notStrictEqual(first, encrypt("value"));
    assert.strictEqual(decrypt(first), "value");
    const parts = first.split(":");
    parts[parts.length - 1] = Buffer.from("tampered").toString("base64");
    assert.throws(() => decrypt(parts.join(":")));
});
