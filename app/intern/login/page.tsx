
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function InternLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setError("Invalid email or password. Please try again.");
      setLoading(false);
      return;
    }

    
    const { data: profile, error: profileError } = await supabase
      .from("intern_profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    console.log("Intern profile query result:", profile);
    console.log("Intern profile query error:", profileError?.message);
    console.log("Authenticated user ID:", data.user.id);


    if (profileError || profile?.role !== "intern") {
        console.error("Intern profile check failed:", {
            profile,
            userId: data.user.id,
            errorMessage: profileError?.message,
            errorCode: profileError?.code,
            errorDetails: profileError?.details,
            errorHint: profileError?.hint,
        });
        
        await supabase.auth.signOut();
        
        setError(
            profileError
            ? `Profile check error: ${profileError.message}`
            : `Role check failed. Received role: ${profile?.role ?? "No profile"}`
        );
        
        setLoading(false);
        return;
    }

    router.push("/intern");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-950 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-xl"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">
            NEXLEVR Intern Portal
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Sign in to view your assigned tasks and progress.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="intern@example.com"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="Enter your password"
          />
        </div>

        {error && (
          <p className="text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Intern Sign In"}
        </button>
      </form>
    </main>
  );
}
