import { describe, it, expect } from "vitest";
import { createSessionToken, verifySessionToken, safeNext, safeEqual, isLimited, recordFailure } from "../lib/auth.js";

const SECRET = "x".repeat(40);

describe("session token", () => {
  it("verifies a fresh token", async () => {
    expect(await verifySessionToken(await createSessionToken("team", SECRET), SECRET)).toBe("team");
  });
  it("rejects tampering, wrong secret and expiry", async () => {
    const t = await createSessionToken("team", SECRET);
    const [p, s] = t.split(".");
    const forged = btoa(JSON.stringify({ u: "admin", exp: 9999999999 })).replace(/=/g, "");
    expect(await verifySessionToken(`${forged}.${s}`, SECRET)).toBeNull();
    expect(await verifySessionToken(t, "y".repeat(40))).toBeNull();
    expect(await verifySessionToken(t, SECRET, Date.now() + 9 * 3600 * 1000)).toBeNull();
    expect(await verifySessionToken("garbage", SECRET)).toBeNull();
    expect(await verifySessionToken(undefined, SECRET)).toBeNull();
  });
});

describe("helpers", () => {
  it("blocks open redirects", () => {
    expect(safeNext("/?c=IN,CN")).toBe("/?c=IN,CN");
    for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com", "/login", null]) expect(safeNext(bad)).toBe("/");
  });
  it("compares strings safely", async () => {
    expect(await safeEqual("a", "a")).toBe(true);
    expect(await safeEqual("a", "b")).toBe(false);
  });
  it("rate limits after 5 failures", () => {
    for (let i = 0; i < 5; i++) recordFailure("1.2.3.4");
    expect(isLimited("1.2.3.4")).toBe(true);
    expect(isLimited("9.9.9.9")).toBe(false);
  });
});
