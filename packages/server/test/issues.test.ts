import { describe, it, expect } from "bun:test";
import { makeTestApp } from "./helpers.ts";
import type { Issue } from "../src/schemas/issue.ts";

describe("issues", () => {
  it("creates issues with incrementing JIRA-style keys", async () => {
    const { postJson } = makeTestApp();
    const a = (await (await postJson("/api/issues", { title: "First" })).json()) as Issue;
    const b = (await (await postJson("/api/issues", { title: "Second" })).json()) as Issue;
    expect(a.key).toBe("FOO-1");
    expect(b.key).toBe("FOO-2");
    expect(a.status).toBe("todo");
    expect(a.body).toBe("");
    expect(a.urls).toBeNull();
    expect(a.createdBy).toBe("system");
  });

  it("honours a custom prefix from config", async () => {
    const { postJson } = makeTestApp({ issueKeyPrefix: "PROJ" });
    const res = await postJson("/api/issues", { title: "x" });
    const issue = (await res.json()) as Issue;
    expect(issue.key).toBe("PROJ-1");
  });

  it("stores markdown body and optional urls round-trip", async () => {
    const { postJson } = makeTestApp();
    const body = "## Heading\n\n- item 1\n- item 2";
    const urls = ["https://example.com/a", "https://example.com/b"];
    const res = await postJson("/api/issues", { title: "md", body, urls });
    const issue = (await res.json()) as Issue;
    expect(issue.body).toBe(body);
    expect(issue.urls).toEqual(urls);
  });

  it("rejects invalid status with 400", async () => {
    const { postJson } = makeTestApp();
    const res = await postJson("/api/issues", { title: "x", status: "nope" });
    expect(res.status).toBe(400);
  });

  it("accepts the blocked and wait_for_merge statuses", async () => {
    const { postJson } = makeTestApp();
    for (const status of ["in_review", "blocked", "wait_for_merge"] as const) {
      const res = await postJson("/api/issues", { title: status, status });
      expect(res.status).toBe(201);
      expect((await res.json()).status).toBe(status);
    }
  });

  it("rejects empty title with 400", async () => {
    const { postJson } = makeTestApp();
    const res = await postJson("/api/issues", { title: "" });
    expect(res.status).toBe(400);
  });

  it("gets an issue by key, 404 for unknown", async () => {
    const { postJson, request } = makeTestApp();
    await postJson("/api/issues", { title: "x" });
    expect((await request("/api/issues/FOO-1")).status).toBe(200);
    expect((await request("/api/issues/FOO-999")).status).toBe(404);
  });

  it("lists issues and filters by status", async () => {
    const { postJson, request } = makeTestApp();
    await postJson("/api/issues", { title: "a" });
    await postJson("/api/issues", { title: "b", status: "done" });
    const all = (await (await request("/api/issues")).json()) as Issue[];
    expect(all.length).toBe(2);
    const done = (await (await request("/api/issues?status=done")).json()) as Issue[];
    expect(done.length).toBe(1);
    expect(done[0]!.status).toBe("done");
  });

  it("updates fields and bumps updatedAt", async () => {
    const { postJson, request } = makeTestApp();
    const created = (await (await postJson("/api/issues", { title: "x" })).json()) as Issue;
    await Bun.sleep(2);
    const res = await request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ title: "renamed", status: "in_progress" }),
    });
    const updated = (await res.json()) as Issue;
    expect(updated.title).toBe("renamed");
    expect(updated.status).toBe("in_progress");
    expect(updated.updatedAt).not.toBe(created.updatedAt);
  });

  it("clears urls when patched with null", async () => {
    const { postJson, request } = makeTestApp();
    await postJson("/api/issues", { title: "x", urls: ["https://example.com"] });
    const res = await request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ urls: null }),
    });
    const updated = (await res.json()) as Issue;
    expect(updated.urls).toBeNull();
  });

  it("deletes an issue, then 404", async () => {
    const { postJson, request } = makeTestApp();
    await postJson("/api/issues", { title: "x" });
    expect((await request("/api/issues/FOO-1", { method: "DELETE" })).status).toBe(200);
    expect((await request("/api/issues/FOO-1")).status).toBe(404);
    expect((await request("/api/issues/FOO-1", { method: "DELETE" })).status).toBe(404);
  });
});
