import Link from "next/link";
import { notFound } from "next/navigation";
import { getIssue, listComments, getHistory } from "../../../lib/api";
import { StatusSelect } from "../../../components/status-select";
import { EditableIssue } from "../../../components/editable-issue";
import { AddCommentForm } from "../../../components/add-comment-form";
import { DeleteButton } from "../../../components/delete-button";
import { HistoryList } from "../../../components/history-list";
import { Markdown } from "../../../components/markdown";
import { deleteIssueAction, deleteCommentAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function IssueDetailPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const issue = await getIssue(key);
  if (!issue) notFound();

  const [comments, history] = await Promise.all([listComments(key), getHistory(key)]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Board
        </Link>
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm text-gray-500">{issue.key}</span>
          <StatusSelect issueKey={issue.key} status={issue.status} />
          <DeleteButton
            action={deleteIssueAction.bind(null, issue.key)}
            confirmText={`Delete ${issue.key}? This also removes its comments and history.`}
            label="Delete"
          />
        </div>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-5">
        <EditableIssue issue={issue} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Comments ({comments.length})
        </h2>
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between">
                <div className="text-xs text-gray-400">
                  <span className="font-medium text-gray-600">{c.createdBy ?? "unknown"}</span> ·{" "}
                  {new Date(c.createdAt).toLocaleString()}
                </div>
                <DeleteButton
                  action={deleteCommentAction.bind(null, issue.key, c.id)}
                  confirmText="Delete this comment?"
                  label="Delete"
                  className="text-xs text-gray-400 hover:text-red-600"
                />
              </div>
              {c.title && <h4 className="font-medium">{c.title}</h4>}
              <Markdown>{c.body}</Markdown>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-sm italic text-gray-400">No comments yet.</p>
          )}
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <AddCommentForm issueKey={issue.key} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">History</h2>
        <HistoryList history={history} />
      </section>
    </div>
  );
}
