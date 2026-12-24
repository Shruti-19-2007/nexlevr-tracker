
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type SubmitTaskFormProps = {
  taskId: number;
  internId: string;
};

export default function SubmitTaskForm({
  taskId,
  internId,
}: SubmitTaskFormProps) {
  const [submissionText, setSubmissionText] = useState("");
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!submissionText.trim() && !submissionUrl.trim()) {
      setMessage("Please enter a description or project URL.");
      return;
    }

    setLoading(true);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase
      .from("task_submissions")
      .insert({
        task_id: taskId,
        intern_id: internId,
        submission_text: submissionText.trim() || null,
        submission_url: submissionUrl.trim() || null,
      });

    if (error) {
      setMessage(`Submission failed: ${error.message}`);
      setLoading(false);
      return;
    }

    setMessage("Your task has been submitted successfully!");
    setSubmissionText("");
    setSubmissionUrl("");
    setLoading(false);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 space-y-4 border-t border-gray-800 pt-5"
    >
      <h4 className="font-semibold text-white">Submit Your Work</h4>

      <textarea
        value={submissionText}
        onChange={(event) => setSubmissionText(event.target.value)}
        placeholder="Describe your completed work..."
        rows={4}
        className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white outline-none focus:border-blue-500"
      />

      <input
        type="url"
        value={submissionUrl}
        onChange={(event) => setSubmissionUrl(event.target.value)}
        placeholder="Project URL (optional)"
        className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white outline-none focus:border-blue-500"
      />

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Task"}
      </button>

      {message && (
        <p className="text-sm text-blue-300" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
