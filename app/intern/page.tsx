
import LogoutButton from "./logout-button";
import SubmitTaskForm from "./submit-task-form";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default function InternDashboard() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-950 p-10 text-center text-white">
          Loading Intern Dashboard...
        </main>
      }
    >
      <InternDashboardContent />
    </Suspense>
  );
}

async function InternDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/intern/login");
  }

  const { data: profile } = await supabase
    .from("intern_profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "intern") {
    redirect("/intern/login");
  }

  const { data: tasks, error } = await supabase
    .from("intern_tasks")
    .select("id, title, description, status, due_date, created_at")
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false });

  const { data: submissions } = await supabase
    .from("task_submissions")
    .select("id, task_id, submitted_at")
    .eq("intern_id", user.id);

  const { data: reviews, error: reviewError } = await supabase
    .from("task_reviews")
    .select(`
      id,
      submission_id,
      feedback,
      decision,
      reviewed_at,
      task_submissions!inner(task_id, intern_id)
    `)
    .eq("task_submissions.intern_id", user.id)
    .order("reviewed_at", { ascending: false });

  const totalTasks = tasks?.length ?? 0;

  const completedTasks =
    tasks?.filter((task) => task.status === "approved").length ?? 0;

  const progress =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-gray-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-5xl space-y-8">

        
        <header className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-blue-400">NEXLEVR INTERN PORTAL</p>

              <h1 className="mt-2 text-3xl font-bold">
               Welcome, {profile.full_name}
              </h1>

              <p className="mt-2 text-gray-400">{profile.email}</p>
           </div>

             <LogoutButton />
          </div>
        </header>


        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
            <p className="text-sm text-gray-400">Assigned Tasks</p>
            <h2 className="mt-2 text-3xl font-bold">{totalTasks}</h2>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
            <p className="text-sm text-gray-400">Approved Tasks</p>
            <h2 className="mt-2 text-3xl font-bold">{completedTasks}</h2>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
            <p className="text-sm text-gray-400">Overall Progress</p>
            <h2 className="mt-2 text-3xl font-bold">{progress}%</h2>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">My Progress</h2>
            <span className="text-blue-400">{progress}%</span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-gray-400">
            Progress is based on tasks approved by your administrator.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">My Assigned Tasks</h2>

          {error ? (
            <p className="rounded-xl bg-red-950 p-4 text-red-300">
              Could not load tasks: {error.message}
            </p>
          ) : totalTasks === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center">
              <h3 className="text-lg font-semibold">
                No tasks assigned yet
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Your administrator will assign tasks here.
              </p>
            </div>
          ) : (
            tasks?.map((task) => {
              const taskSubmissions =
                submissions?.filter(
                  (submission) => submission.task_id === task.id
                ) ?? [];

              const taskReviews =
                reviews?.filter(
                  (review) =>
                    taskSubmissions.some(
                      (submission) => submission.id === review.submission_id
                    )
                ) ?? [];

              return (
                <article
                  key={task.id}
                  className="rounded-xl border border-gray-800 bg-gray-900 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">{task.title}</h3>

                    <span className="rounded-full bg-blue-950 px-3 py-1 text-sm text-blue-300">
                      {task.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="mt-3 text-gray-400">
                    {task.description || "No description provided."}
                  </p>

                  {task.due_date && (
                    <p className="mt-3 text-sm text-gray-400">
                      Due date: {task.due_date}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-gray-500">
                    {taskSubmissions.length} submission(s)
                  </p>

                  {reviewError ? (
                    <p className="mt-4 text-sm text-red-300">
                      Could not load feedback: {reviewError.message}
                    </p>
                  ) : taskReviews.length > 0 ? (
                    <div className="mt-5 space-y-3 border-t border-gray-800 pt-4">
                      <h4 className="font-semibold text-white">
                        Admin Feedback
                      </h4>

                      {taskReviews.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-lg border border-gray-700 bg-gray-950 p-4"
                        >
                          <p className="text-sm font-semibold text-blue-300">
                            {review.decision === "approved"
                              ? "Task Approved"
                              : "Revision Requested"}
                          </p>

                          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-300">
                            {review.feedback}
                          </p>

                          <p className="mt-2 text-xs text-gray-500">
                            Reviewed:{" "}
                            {new Date(review.reviewed_at)
                              .toISOString()
                              .replace("T", " ")
                              .slice(0, 19) + " UTC"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {task.status === "approved" ? (
                    <p className="mt-5 rounded-lg bg-green-900/30 p-3 text-sm text-green-300">
                      Task approved! No further submission is needed.
                    </p>
                  ) : (
                    <SubmitTaskForm taskId={task.id} internId={user.id} />
                  )}
                </article>
              );
            })
          )}
        </section>

      </div>
    </main>
  );
}
