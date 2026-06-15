"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { IssueStatus } from "@vibe-kanban/server";
import * as api from "../lib/api";

/** Split a textarea of URLs (newline/comma separated) into a clean array. */
function parseUrls(raw: FormDataEntryValue | null): string[] | undefined {
  if (typeof raw !== "string") return undefined;
  const urls = raw
    .split(/[\n,]/)
    .map((u) => u.trim())
    .filter(Boolean);
  return urls.length ? urls : undefined;
}

export async function createIssueAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const issue = await api.createIssue({
    title,
    body: String(formData.get("body") ?? ""),
    status: (String(formData.get("status") || "todo") as IssueStatus) || undefined,
    urls: parseUrls(formData.get("urls")),
  });
  revalidatePath("/");
  redirect(`/issues/${issue.key}`);
}

export async function updateStatusAction(key: string, status: IssueStatus) {
  await api.updateIssue(key, { status });
  revalidatePath("/");
  revalidatePath(`/issues/${key}`);
}

export async function updateIssueAction(key: string, formData: FormData) {
  await api.updateIssue(key, {
    title: String(formData.get("title") ?? "").trim(),
    body: String(formData.get("body") ?? ""),
    urls: parseUrls(formData.get("urls")) ?? null,
  });
  revalidatePath("/");
  revalidatePath(`/issues/${key}`);
}

export async function addCommentAction(key: string, formData: FormData) {
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const title = String(formData.get("title") ?? "").trim();
  await api.addComment(key, { body, title: title || undefined });
  revalidatePath(`/issues/${key}`);
}

export async function deleteCommentAction(key: string, id: string) {
  await api.deleteComment(key, id);
  revalidatePath(`/issues/${key}`);
}

export async function deleteIssueAction(key: string) {
  await api.deleteIssue(key);
  revalidatePath("/");
  redirect("/");
}
