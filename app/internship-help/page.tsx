
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function InternshipHelp() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hello! I'm the NEXLEVR Internship Helper. Ask me anything about the internship.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function askQuestion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const userQuestion = question.trim();
    if (!userQuestion || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userQuestion },
    ]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("/api/internship-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuestion }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || data.message || "Sorry, something went wrong.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to connect. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 text-center">
          <p className="mb-3 text-sm font-bold tracking-[0.3em] text-orange-400">
            NEXLEVR
          </p>
          <h1 className="text-4xl font-bold">
            Internship AI Helper
          </h1>
          <p className="mt-3 text-slate-400">
            Ask questions and get answers from our internship FAQ.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-7">
          <div className="mb-6 flex min-h-80 flex-col gap-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-xl p-4 text-sm ${
                  message.role === "user"
                    ? "self-end bg-orange-500 text-white"
                    : "self-start bg-slate-800 text-slate-200"
                }`}
              >
                <p className="mb-1 text-xs font-semibold opacity-70">
                  {message.role === "user" ? "You" : "NEXLEVR Helper"}
                </p>
                {message.text}
              </div>
            ))}

            {loading && (
              <p className="text-sm text-slate-400">
                Searching the internship FAQ...
              </p>
            )}
          </div>

          <form onSubmit={askQuestion} className="flex flex-col gap-3 sm:flex-row">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about the internship..."
              className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 outline-none focus:border-orange-400"
              required
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="rounded-xl bg-orange-500 px-6 py-3 font-semibold hover:bg-orange-600 disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Ask"}
            </button>
          </form>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Answers are based on the NEXLEVR internship FAQ.
        </p>
      </div>
    </main>
  );
}
