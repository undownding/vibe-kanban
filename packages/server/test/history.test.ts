import { describe, it, expect } from "bun:test";
import { makeTestApp } from "./helpers.ts";
import type { Issue } from "../src/schemas/issue.ts";
import type { IssueHistory } from "../src/schemas/history.ts";

async function history(t: ReturnType<typeof makeTestApp>, key: string) {
  return (await (await t.request(`/api/issues/${key}/history`)).json()) as IssueHistory[];
}

describe("issue history", () => {
  it("records a 'created' entry on creation", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "x" });
    const h = await history(t, "FOO-1");
    expect(h.length).toBe(1);
    expect(h[0]!.type).toBe("created");
    expect(h[0]!.createdBy).toBe("system");
  });

  it("records title changes with before/after values", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "old title" });
    await t.request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ title: "new title" }),
    });
    const h = await history(t, "FOO-1");
    const title = h.find((e) => e.type === "title")!;
    expect(title.from).toBe("old title");
    expect(title.to).toBe("new title");
  });

  it("records status changes with before/after values", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "x" });
    await t.request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "in_progress" }),
    });
    const h = await history(t, "FOO-1");
    const status = h.find((e) => e.type === "status")!;
    expect(status.from).toBe("todo");
    expect(status.to).toBe("in_progress");
  });

  it("records body changes with timestamp only (no values)", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "x", body: "v1" });
    await t.request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ body: "v2" }),
    });
    const h = await history(t, "FOO-1");
    const body = h.find((e) => e.type === "body")!;
    expect(body).toBeDefined();
    expect(body.from).toBeNull();
    expect(body.to).toBeNull();
    expect(typeof body.createdAt).toBe("string");
  });

  it("does not record entries for unchanged or untracked fields", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "x" });
    // Same title + a urls change (untracked) => no new history beyond 'created'.
    await t.request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ title: "x", urls: ["https://example.com"] }),
    });
    const h = await history(t, "FOO-1");
    expect(h.length).toBe(1);
    expect(h[0]!.type).toBe("created");
  });

  it("records one entry per changed field in a single update", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "a", body: "b" });
    await t.request("/api/issues/FOO-1", {
      method: "PATCH",
      body: JSON.stringify({ title: "a2", status: "done", body: "b2" }),
    });
    const h = await history(t, "FOO-1");
    const types = h.map((e) => e.type);
    expect(types).toContain("created");
    expect(types).toContain("title");
    expect(types).toContain("status");
    expect(types).toContain("body");
    expect(h.length).toBe(4);
  });

  it("404 for history of an unknown issue", async () => {
    const t = makeTestApp();
    const res = await t.request("/api/issues/FOO-999/history");
    expect(res.status).toBe(404);
  });

  it("cascade-deletes history when the issue is deleted", async () => {
    const t = makeTestApp();
    await t.postJson("/api/issues", { title: "x" });
    await t.request("/api/issues/FOO-1", { method: "DELETE" });
    const count = t.db.query("SELECT COUNT(*) AS n FROM issue_history").get() as { n: number };
    expect(count.n).toBe(0);
  });
});
