
"use client";

import { useState, type FormEvent, type ReactNode } from "react";

const tracks = [
  "AI Adoption",
  "AI Systems Analyst",
  "Agentic AI Developer",
  "AI Integration",
  "AI Knowledge Systems",
  "AI Application Security",
  "AI Red Team",
  "Al-Native Full Stack",
  "AI product",
  "AI Critical Review",
  "AI Filmmaking & Video Editing",
  "AI Policy Research",
  "Prompt Engineering",
  "Social Engineering Research",
  "SOC & Threat Hunting",
  "Security Awareness",
  "Quantum Readiness Research",
  "OSINT Investigator",
  "Cloud Security",
  "Misinformation Research",
  "Deepfake Verification Analyst",
  "Fraud Intelligence",
  "Digital Forensics",
  "Tech Ethics Research",
  "Cyber Law & DPDP",
  "Privacy Engineering",
  "Human Factors",
  "Behavioural Research",
  "Digital Wellbeing Program",
  "Victim Support & Outreach",
  "UX Design",
  "Data Analyst",
  "Strategy & Operations",
  "Learning Design",
  "Content & Story Telling",
  "Partnership & Outreach",
  "Global Communications",
  "AI Digital Marketing",
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

function Section({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
          {number}
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  required = true,
}: {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className={inputClass}
        required={required}
      />
    </div>
  );
}

export default function ApplicationForm() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formElement = event.currentTarget;

    setSubmitting(true);
    setMessage("");

    const payload = Object.fromEntries(
      new FormData(formElement).entries()
    );

    try {
      const response = await fetch("/api/submit-application", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      setIsSuccess(true);
      setMessage(result.message);
      formElement.reset();
    } catch (error) {
      setIsSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-9 px-6 py-8 sm:px-10"
    >
      <Section
        number="01"
        title="Personal Information"
        description="Enter your basic contact details."
      >
        <Field label="Full Name" name="full_name" placeholder="Enter your full name" />
        <Field label="Phone Number" name="phone_number" placeholder="Enter your phone number" type="tel" />
        <Field label="Email Address" name="email" placeholder="Enter your email address" type="email" />
      </Section>

      <div className="border-t border-slate-100" />

      <Section
        number="02"
        title="Academic Information"
        description="Tell us about your college and education."
      >
        <Field label="Department" name="department" placeholder="Enter your department" />
        <Field label="College Name" name="college_name" placeholder="Enter your college name" />
        <Field label="Roll Number" name="roll_number" placeholder="Enter your roll number" />
        <Field label="Year" name="year" placeholder="Enter your current academic year" />
      </Section>

      <div className="border-t border-slate-100" />

      <Section
        number="03"
        title="Internship Preferences"
        description="Choose the internship track you want to apply for."
      >
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="track" className="block text-sm font-semibold text-slate-700">
            TRACKS <span className="text-red-500" aria-hidden="true">*</span>
          </label>

          <select
            id="track"
            name="track"
            defaultValue=""
            required
            className={inputClass}
          >
            <option value="" disabled>Select your preferred track</option>
            {tracks.map((track) => (
              <option key={track} value={track}>{track}</option>
            ))}
          </select>

          <p className="text-xs text-slate-500">
            38 available tracks · Select one track only.
          </p>
        </div>
      </Section>

      <div className="border-t border-slate-100" />

      <Section
        number="04"
        title="Additional Information"
        description="Help us understand how you found us and learn more about you."
      >
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="discovery_source" className="block text-sm font-semibold text-slate-700">
            How did you get to know about us?
            <span className="ml-1 text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            id="discovery_source"
            name="discovery_source"
            type="text"
            required
            placeholder="Enter your answer"
            className={inputClass}
          />
        </div>

        <Field label="LinkedIn ID" name="linkedin_id" placeholder="Enter LinkedIn ID or NA" required={false} />
        <Field label="Instagram ID" name="instagram_id" placeholder="Enter Instagram ID or NA" required={false} />
        <Field label="Referral Code" name="referral_code" placeholder="Enter referral code or NA" required={false} />

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="pitch" className="block text-sm font-semibold leading-6 text-slate-700">
            Pitch yourself if you want to be a part of what we are building
            <span className="ml-1 text-red-500" aria-hidden="true">*</span>
          </label>
          <textarea
            id="pitch"
            name="pitch"
            required
            rows={5}
            placeholder="Tell us about yourself, your interests, and why you want to join NEXLEVR..."
            className={inputClass + " resize-y"}
          />
        </div>
      </Section>

      <div className="border-t border-slate-100 pt-7">
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Application"}
        </button>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-lg p-3 text-center text-sm ${
              isSuccess
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message}
          </p>
        )}

        <p className="mt-3 text-center text-xs text-slate-500">
          Please review your information before submitting.
        </p>
      </div>
    </form>
  );
}
