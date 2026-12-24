
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Submission = {
  id: number;
  task_id: number;
  intern_id: string;
  submission_text: string | null;
  submission_url: string | null;
  submitted_at: string;
  intern_name: string;
  task_title: string;
};

type Props = {
  submissions: Submission[];
};

export default function TaskReviews({ submissions }: Props) {
  const [feedback, setFeedback] = useState<Record<number, string>>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  async function reviewSubmission(
    submission: Submission,
    decision: "approved" | "revision_required"
  ) {
    const reviewFeedback = feedback[submission.id]?.trim();

    const alreadyReviewed = await createClient()
      .from("task_reviews")
      .select("id")
      .eq("submission_id", submission.id)
      .limit(1);
      
    if (alreadyReviewed.error) {
      setMessage(`Could not check existing review: ${alreadyReviewed.error.message}`);
      return;
    }
    
    if (alreadyReviewed.data.length > 0) {
      setMessage("This submission has already been reviewed.");
      return;
    }

    if (!reviewFeedback) {
      setMessage("Please enter feedback before reviewing.");
      return;
    }

    setLoadingId(submission.id);
    setMessage("");

    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Admin session not found. Please log in again.");
      setLoadingId(null);
      return;
    }

    const { error: reviewError } = await supabase
      .from("task_reviews")
      .insert({
        submission_id: submission.id,
        reviewer_id: user.id,
        feedback: reviewFeedback,
        decision,
      });

    if (reviewError) {
      setMessage(`Review failed: ${reviewError.message}`);
      setLoadingId(null);
      return;
    }

    const { error: taskError } = await supabase
      .from("intern_tasks")
      .update({ status: decision })
      .eq("id", submission.task_id);

    if (taskError) {
      setMessage(
        `Review saved, but task status could not be updated: ${taskError.message}`
      );
      setLoadingId(null);
      return;
    }

    setMessage(
      decision === "approved"
        ? "Task approved successfully!"
        : "Revision requested successfully!"
    );

    setLoadingId(null);
    window.location.reload();
  }

  return (
    <section className="mt-10 rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="text-xl font-bold text-white">
        Intern Task Reviews
      </h2>

      <p className="mt-2 text-sm text-gray-400">
        Review submitted work and provide feedback to interns.
      </p>

      {message && (
        <p className="mt-4 text-sm text-blue-300" role="status">
          {message}
        </p>
      )}

      {submissions.length === 0 ? (
        <p className="mt-6 text-gray-400">
          No task submissions available for review.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {submissions.map((submission) => (
            <article
              key={submission.id}
              className="rounded-lg border border-gray-700 bg-gray-950 p-5"
            >
              <h3 className="text-lg font-semibold text-white">
                {submission.task_title}
              </h3>

              <p className="mt-1 text-sm text-blue-300">
                Intern: {submission.intern_name}
              </p>

              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-300">
                {submission.submission_text || "No written description."}
              </p>

              {submission.submission_url && (
                <a
                  href={submission.submission_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block break-all text-sm text-blue-400 underline"
                >
                  View Submitted Project
                </a>
              )}

              <p className="mt-3 text-xs text-gray-500">
                Submitted:{" "}
                {new Date(submission.submitted_at).toISOString().replace("T", " ").slice(0, 19) + " UTC"}
              </p>

              <textarea
                value={feedback[submission.id] || ""}
                onChange={(event) =>
                  setFeedback((previous) => ({
                    ...previous,
                    [submission.id]: event.target.value,
                  }))
                }
                placeholder="Write feedback for the intern..."
                rows={3}
                className="mt-4 w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-white outline-none focus:border-blue-500"
              />

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() =>
                    reviewSubmission(submission, "approved")
                  }
                  disabled={loadingId !== null}
                  className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-50"
                >
                  {loadingId === submission.id
                    ? "Processing..."
                    : "Approve"}
                </button>

                <button
                  onClick={() =>
                    reviewSubmission(submission, "revision_required")
                  }
                  disabled={loadingId !== null}
                  className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  Request Revision
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
