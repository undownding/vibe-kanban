"use client";

import { useState } from "react";
import Link from "next/link";
import type { Issue, IssueStatus } from "@vibe-kanban/server";
import { STATUS_META } from "../lib/status";

export interface BoardGroup {
  status: IssueStatus;
  issues: Pick<Issue, "key" | "title" | "status">[];
}

export function Board({ groups }: { groups: BoardGroup[] }) {
  // Empty groups start collapsed; everything else expanded.
  const [collapsed, setCollapsed] = useState<Set<IssueStatus>>(
    () => new Set(groups.filter((g) => g.issues.length === 0).map((g) => g.status)),
  );

  const toggle = (status: IssueStatus) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(status) ? next.delete(status) : next.add(status);
      return next;
    });

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const meta = STATUS_META[group.status];
        const isCollapsed = collapsed.has(group.status);
        return (
          <section
            key={group.status}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            <button
              type="button"
              onClick={() => toggle(group.status)}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-gray-50"
            >
              <span
                className={`text-gray-400 transition-transform ${isCollapsed ? "" : "rotate-90"}`}
              >
                ▶
              </span>
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              <span className="font-medium">{meta.label}</span>
              <span className="text-sm text-gray-400">{group.issues.length}</span>
            </button>

            {!isCollapsed && group.issues.length > 0 && (
              <ul className="divide-y divide-gray-100 border-t border-gray-100">
                {group.issues.map((issue) => (
                  <li key={issue.key}>
                    <Link
                      href={`/issues/${issue.key}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50"
                    >
                      <span className="w-20 shrink-0 font-mono text-xs text-gray-500">
                        {issue.key}
                      </span>
                      <span className="truncate text-sm">{issue.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
