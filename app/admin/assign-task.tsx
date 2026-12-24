
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Intern = {
  id: string;
  full_name: string;
  email: string;
};

export default function AssignTask() {
  const [interns, setInterns] = useState<Intern[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const router = useRouter();

  useEffect(() => {
    async function loadInterns() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("intern_profiles")
        .select("id, full_name, email")
        .eq("role", "intern")
        .order("full_name");

      if (error) {
        setMessage(`Could not load interns: ${error.message}`);
        return;
      }

      setInterns(data ?? []);
    }

    loadInterns();
  }, []);

  async function handleAssign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || !assignedTo) {
      setMessage("Please enter a task title and select an intern.");
      return;
    }

    setLoading(true);
    setMessage("");

    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Admin session not found. Please log in again.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("intern_tasks").insert({
      title: title.trim(),
      description: description.trim() || null,
      assigned_to: assignedTo,
      created_by: user.id,
      due_date: dueDate || null,
    });

    if (error) {
      setMessage(`Task assignment failed: ${error.message}`);
      setLoading(false);
      return;
    }

    setMessage("Task assigned successfully!");
    setTitle("");
    setDescription("");
    setAssignedTo("");
    setDueDate("");
    setLoading(false);
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="mb-5 text-xl font-bold text-white">
        Assign a New Task
      </h2>

      <form onSubmit={handleAssign} className="space-y-4">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Task title"
          required
          className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white"
        />

        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Task description"
          rows={4}
          className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white"
        />

        <select
          value={assignedTo}
          onChange={(event) => setAssignedTo(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white"
        >
          <option value="">Select an intern</option>
          {interns.map((intern) => (
            <option key={intern.id} value={intern.id}>
              {intern.full_name} ({intern.email})
            </option>
          ))}
        </select>

        <label className="block text-sm text-gray-300">
          Due date
        </label>

        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white"
        />

        <button
          type="submit"
          disabled={loading || interns.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Assigning..." : "Assign Task"}
        </button>

        {message && (
          <p className="text-sm text-blue-300" role="status">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
