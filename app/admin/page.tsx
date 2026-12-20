
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ApplicationsClient from "./applications-client";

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

  const { data: applications, error } = await supabase
    .from("internship_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen bg-gray-950 p-10 text-white">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-800 bg-red-950 p-6 text-red-300">
          Could not load applications: {error.message}
        </div>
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

  const applicationRows = (applications ?? []) as Application[];

  return <ApplicationsClient applications={applicationRows} />;
}
