
"use client";

import { useState } from "react";

type Certificate = {
  certificateId: string;
  name: string;
  program: string;
  issueDate: string;
};

export default function VerifyCertificate() {
  const [certificateId, setCertificateId] = useState("");
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);

  async function verifyCertificate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setCertificate(null);
    setMessage("");
    setValid(null);

    try {
      const response = await fetch("/api/verify-certificate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ certificateId }),
      });

      const data = await response.json();

      setValid(data.valid === true);
      setMessage(data.message);

      if (data.valid) {
        setCertificate(data.certificate);
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
      setValid(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-orange-400">
            NEXLEVR
          </p>

          <h1 className="text-4xl font-bold sm:text-5xl">
            Certificate Verification
          </h1>

          <p className="mt-4 text-slate-400">
            Enter your certificate ID to verify its authenticity.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-xl sm:p-10">
          <form onSubmit={verifyCertificate}>
            <label
              htmlFor="certificateId"
              className="mb-3 block text-sm font-medium text-slate-300"
            >
              Certificate ID
            </label>

            <input
              id="certificateId"
              type="text"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
              placeholder="Example: NEX-2026-001"
              required
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-4 text-white outline-none focus:border-orange-400"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-orange-500 px-5 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify Certificate"}
            </button>
          </form>

          {message && (
            <div
              className={`mt-7 rounded-xl border p-5 ${
                valid
                  ? "border-green-500/40 bg-green-500/10"
                  : "border-red-500/40 bg-red-500/10"
              }`}
            >
              <h2
                className={`font-semibold ${
                  valid ? "text-green-400" : "text-red-400"
                }`}
              >
                {valid ? "✓ Valid Certificate" : "✕ Verification Failed"}
              </h2>

              <p className="mt-2 text-sm text-slate-300">{message}</p>

              {certificate && (
                <div className="mt-5 space-y-3 border-t border-slate-700 pt-5 text-sm">
                  <p>
                    <span className="text-slate-400">Name: </span>
                    {certificate.name}
                  </p>
                  <p>
                    <span className="text-slate-400">Certificate ID: </span>
                    {certificate.certificateId}
                  </p>
                  <p>
                    <span className="text-slate-400">Program: </span>
                    {certificate.program}
                  </p>
                  <p>
                    <span className="text-slate-400">Issue Date: </span>
                    {certificate.issueDate}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-500">
          NEXLEVR Certificate Verification Portal
        </p>
      </div>
    </main>
  );
}
