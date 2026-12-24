
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleLogout() {
    setLoading(true);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(`Logout failed: ${error.message}`);
      setLoading(false);
      return;
    }

    router.replace("/intern/login");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-lg border border-red-500 px-4 py-2 font-semibold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
      >
        {loading ? "Logging out..." : "Logout"}
      </button>

      {message && (
        <p className="mt-2 text-sm text-red-400" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
