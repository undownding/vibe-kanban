"use client";

import { useState, useTransition } from "react";
import type { Issue } from "@vibe-kanban/server";
import { Markdown } from "./markdown";
import { updateIssueAction } from "../app/actions";

export function EditableIssue({ issue }: { issue: Issue }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!editing) {
    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold">{issue.title}</h1>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="shrink-0 rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            Edit
          </button>
        </div>
        <Markdown>{issue.body}</Markdown>
        {issue.urls && issue.urls.length > 0 && (
          <div className="space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Links</h3>
            <ul className="space-y-0.5">
              {issue.urls.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          await updateIssueAction(issue.key, fd);
          setEditing(false);
        });
      }}
      className="space-y-3"
    >
      <input
        name="title"
        required
        defaultValue={issue.title}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-lg font-medium"
      />
      <textarea
        name="body"
        rows={8}
        defaultValue={issue.body}
        placeholder="Description (markdown supported)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm"
      />
      <input
        name="urls"
        defaultValue={(issue.urls ?? []).join("\n")}
        placeholder="Related URLs (comma or newline separated)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
