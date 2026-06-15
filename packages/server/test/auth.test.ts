import { describe, it, expect } from "bun:test";
import { makeTestApp } from "./helpers.ts";

describe("auth", () => {
  it("rejects requests without an API key", async () => {
    const { request } = makeTestApp();
    const res = await request("/api/issues", { auth: false });
    expect(res.status).toBe(401);
  });

  it("rejects requests with a wrong API key", async () => {
    const { app } = makeTestApp();
    const res = await app.request("/api/issues", {
      headers: { Authorization: "Bearer nope" },
    });
    expect(res.status).toBe(401);
  });

  it("accepts a valid Bearer token", async () => {
    const { request } = makeTestApp();
    const res = await request("/api/issues");
    expect(res.status).toBe(200);
  });

  it("accepts the x-api-key header", async () => {
    const { app } = makeTestApp();
    const res = await app.request("/api/issues", {
      headers: { "x-api-key": "test-key-123" },
    });
    expect(res.status).toBe(200);
  });

  it("leaves health and docs public", async () => {
    const { request } = makeTestApp();
    expect((await request("/api/health", { auth: false })).status).toBe(200);
    expect((await request("/openapi.json", { auth: false })).status).toBe(200);
    expect((await request("/api/openapi.json", { auth: false })).status).toBe(200);
  });
});
