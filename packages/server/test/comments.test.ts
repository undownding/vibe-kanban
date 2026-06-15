import { describe, it, expect } from "bun:test";
import { makeTestApp } from "./helpers.ts";
import type { Comment } from "../src/schemas/comment.ts";

async function createIssue(t: ReturnType<typeof makeTestApp>) {
  await t.postJson("/api/issues", { title: "host issue" });
  return "FOO-1";
}

describe("comments", () => {
  it("creates a comment with an optional title", async () => {
    const t = makeTestApp();
    const key = await createIssue(t);

    const withTitle = (await (await t.postJson(`/api/issues/${key}/comments`, {
      title: "A note",
      body: "hello",
    })).json()) as Comment;
    expect(withTitle.title).toBe("A note");
    expect(withTitle.body).toBe("hello");
    expect(withTitle.createdBy).toBe("system");

    const noTitle = (await (await t.postJson(`/api/issues/${key}/comments`, {
      body: "no title here",
    })).json()) as Comment;
    expect(noTitle.title).toBeNull();
  });

  it("requires a non-empty body (400)", async () => {
    const t = makeTestApp();
    const key = await createIssue(t);
    const res = await t.postJson(`/api/issues/${key}/comments`, { body: "" });
    expect(res.status).toBe(400);
  });

  it("404 when commenting on a missing issue", async () => {
    const t = makeTestApp();
    const res = await t.postJson("/api/issues/FOO-999/comments", { body: "x" });
    expect(res.status).toBe(404);
  });

  it("lists comments for an issue in creation order", async () => {
    const t = makeTestApp();
    const key = await createIssue(t);
    await t.postJson(`/api/issues/${key}/comments`, { body: "first" });
    await t.postJson(`/api/issues/${key}/comments`, { body: "second" });
    const list = (await (await t.request(`/api/issues/${key}/comments`)).json()) as Comment[];
    expect(list.map((c) => c.body)).toEqual(["first", "second"]);
  });

  it("updates and deletes a comment", async () => {
    const t = makeTestApp();
    const key = await createIssue(t);
    const created = (await (await t.postJson(`/api/issues/${key}/comments`, {
      body: "orig",
    })).json()) as Comment;

    const patched = (await (await t.request(`/api/issues/${key}/comments/${created.id}`, {
      method: "PATCH",
      body: JSON.stringify({ body: "edited" }),
    })).json()) as Comment;
    expect(patched.body).toBe("edited");

    const del = await t.request(`/api/issues/${key}/comments/${created.id}`, { method: "DELETE" });
    expect(del.status).toBe(200);
    const after = (await (await t.request(`/api/issues/${key}/comments`)).json()) as Comment[];
    expect(after.length).toBe(0);
  });

  it("cascade-deletes comments when the issue is deleted", async () => {
    const t = makeTestApp();
    const key = await createIssue(t);
    await t.postJson(`/api/issues/${key}/comments`, { body: "doomed" });

    // Confirm it exists, then delete the parent issue.
    let list = (await (await t.request(`/api/issues/${key}/comments`)).json()) as Comment[];
    expect(list.length).toBe(1);
    await t.request(`/api/issues/${key}`, { method: "DELETE" });

    // The issue is gone (404), and the comment row is removed from the db.
    const orphanCount = t.db.query("SELECT COUNT(*) AS n FROM comments").get() as { n: number };
    expect(orphanCount.n).toBe(0);
  });
});
