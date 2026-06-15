import "server-only";
import type { Issue, IssueStatus, Comment, IssueHistory } from "@vibe-kanban/server";
import { getServerClient } from "./server-client";

export interface IssueInput {
  title: string;
  body?: string;
  urls?: string[];
  status?: IssueStatus;
}

export type IssuePatch = Partial<{
  title: string;
  body: string;
  urls: string[] | null;
  status: IssueStatus;
}>;

export async function listIssues(): Promise<Issue[]> {
  const client = await getServerClient();
  const res = await client.api.issues.$get({ query: { limit: 500 } });
  if (!res.ok) throw new Error("Failed to list issues");
  return (await res.json()) as Issue[];
}

export async function getIssue(key: string): Promise<Issue | null> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].$get({ param: { key } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load issue");
  return (await res.json()) as Issue;
}

export async function createIssue(input: IssueInput): Promise<Issue> {
  const client = await getServerClient();
  const res = await client.api.issues.$post({ json: input });
  if (!res.ok) throw new Error("Failed to create issue");
  return (await res.json()) as Issue;
}

export async function updateIssue(key: string, patch: IssuePatch): Promise<Issue> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].$patch({ param: { key }, json: patch });
  if (!res.ok) throw new Error("Failed to update issue");
  return (await res.json()) as Issue;
}

export async function deleteIssue(key: string): Promise<void> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].$delete({ param: { key } });
  if (!res.ok) throw new Error("Failed to delete issue");
}

export async function listComments(key: string): Promise<Comment[]> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].comments.$get({ param: { key } });
  if (!res.ok) throw new Error("Failed to load comments");
  return (await res.json()) as Comment[];
}

export async function addComment(
  key: string,
  input: { body: string; title?: string; urls?: string[] },
): Promise<Comment> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].comments.$post({ param: { key }, json: input });
  if (!res.ok) throw new Error("Failed to add comment");
  return (await res.json()) as Comment;
}

export async function deleteComment(key: string, id: string): Promise<void> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].comments[":id"].$delete({ param: { key, id } });
  if (!res.ok) throw new Error("Failed to delete comment");
}

export async function getHistory(key: string): Promise<IssueHistory[]> {
  const client = await getServerClient();
  const res = await client.api.issues[":key"].history.$get({ param: { key } });
  if (!res.ok) throw new Error("Failed to load history");
  return (await res.json()) as IssueHistory[];
}
