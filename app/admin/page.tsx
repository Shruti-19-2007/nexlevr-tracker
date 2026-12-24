
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ApplicationsClient from "./applications-client";
import TaskReviews from "./task-reviews";
import AssignTask from "./assign-task";

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-950 p-10 text-white">
          Loading admin dashboard...
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
    redirect("/admin/login");
  }

  const { data: applications, error: applicationError } = await supabase
    .from("internship_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (applicationError) {
    return (
      <main className="min-h-screen bg-gray-950 p-10 text-white">
        Could not load applications: {applicationError.message}
      </main>
    );
  }

  const { data: submissions, error: submissionError } = await supabase
    .from("task_submissions")
    .select(`
      id,
      task_id,
      intern_id,
      submission_text,
      submission_url,
      submitted_at,
      intern_tasks!inner(title),
      intern_profiles!task_submissions_intern_id_fkey(full_name)
    `)
    .order("submitted_at", { ascending: false });

  if (submissionError) {
    return (
      <main className="min-h-screen bg-gray-950 p-10 text-white">
        <p>Could not load task submissions: {submissionError.message}</p>
      </main>
    );
  }

  type Application = {
    id: string | number;
    track: string | null;
    full_name: string;
    email: string;
    college_name: string;
    year: string | number;
    phone_number: string;
  };

  type Submission = {
    id: number;
    task_id: number;
    intern_id: string;
    submission_text: string | null;
    submission_url: string | null;
    submitted_at: string;
    intern_tasks: { title: string };
    intern_profiles: { full_name: string };
  };

  const applicationRows = (applications ?? []) as Application[];
  const submissionRows = (submissions ?? []) as unknown as Submission[];
  
  const reviewRows = submissionRows.map((submission) => ({
    id: submission.id,
    task_id: submission.task_id,
    intern_id: submission.intern_id,
    submission_text: submission.submission_text,
    submission_url: submission.submission_url,
    submitted_at: submission.submitted_at,
    task_title: submission.intern_tasks.title,
    intern_name: submission.intern_profiles.full_name,
  }));

    return (
    <>
      <ApplicationsClient applications={applicationRows} />

      <div className="min-h-screen bg-gray-950 px-6 pb-10 md:px-10">
        <div className="mx-auto max-w-7xl space-y-8 pt-8">
          {/* Assign tasks to interns */}
          <AssignTask />

          {/* Review intern submissions */}
          <TaskReviews submissions={reviewRows} />
        </div>
      </div>
    </>
  );
}
