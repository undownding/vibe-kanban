import { listIssues } from "../lib/api";
import { STATUS_ORDER } from "../lib/status";
import { Board, type BoardGroup } from "../components/board";
import { CreateIssueForm } from "../components/create-issue-form";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const issues = await listIssues();

  const groups: BoardGroup[] = STATUS_ORDER.map((status) => ({
    status,
    issues: issues.filter((i) => i.status === status),
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Board</h1>
          <p className="text-sm text-gray-500">{issues.length} issues</p>
        </div>
        <CreateIssueForm />
      </div>
      <Board groups={groups} />
    </div>
  );
}
