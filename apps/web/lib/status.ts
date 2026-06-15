import type { IssueStatus } from "@vibe-kanban/server";

interface StatusMeta {
  label: string;
  /** Tailwind classes for the status badge/dot. */
  badge: string;
  dot: string;
}

/**
 * Display metadata per status. Using `Record<IssueStatus, …>` makes this
 * exhaustive: adding a status to the enum forces an entry here.
 */
export const STATUS_META: Record<IssueStatus, StatusMeta> = {
  todo: { label: "To Do", badge: "bg-gray-100 text-gray-700", dot: "bg-gray-400" },
  in_progress: { label: "In Progress", badge: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  in_review: { label: "In Review", badge: "bg-purple-100 text-purple-700", dot: "bg-purple-500" },
  blocked: { label: "Blocked", badge: "bg-red-100 text-red-700", dot: "bg-red-500" },
  wait_for_merge: {
    label: "Wait for Merge",
    badge: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  done: { label: "Done", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
};

/** Column order on the board. */
export const STATUS_ORDER: IssueStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "blocked",
  "wait_for_merge",
  "done",
];
