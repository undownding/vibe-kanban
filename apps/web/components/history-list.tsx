import type { IssueHistory, IssueStatus } from "@vibe-kanban/server";
import { STATUS_META } from "../lib/status";

function statusLabel(value: string | null): string {
  if (!value) return "?";
  return STATUS_META[value as IssueStatus]?.label ?? value;
}

function describe(entry: IssueHistory) {
  switch (entry.type) {
    case "created":
      return "created this issue";
    case "title":
      return (
        <>
          changed title from <span className="font-medium">“{entry.from}”</span> to{" "}
          <span className="font-medium">“{entry.to}”</span>
        </>
      );
    case "status":
      return (
        <>
          changed status from <span className="font-medium">{statusLabel(entry.from)}</span> to{" "}
          <span className="font-medium">{statusLabel(entry.to)}</span>
        </>
      );
    case "body":
      return "edited the description";
    default:
      return entry.type;
  }
}

export function HistoryList({ history }: { history: IssueHistory[] }) {
  if (history.length === 0) {
    return <p className="text-sm italic text-gray-400">No history yet.</p>;
  }
  return (
    <ol className="space-y-2 border-l border-gray-200 pl-4">
      {history.map((entry) => (
        <li key={entry.id} className="relative text-sm text-gray-600">
          <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-gray-300" />
          <span className="font-medium text-gray-800">{entry.createdBy ?? "unknown"}</span>{" "}
          {describe(entry)}
          <span className="ml-1 text-xs text-gray-400">
            · {new Date(entry.createdAt).toLocaleString()}
          </span>
        </li>
      ))}
    </ol>
  );
}
