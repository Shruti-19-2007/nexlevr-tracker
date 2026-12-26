
import ApplicationForm from "./components/ApplicationForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Header */}
        <header className="bg-[#101827] px-6 py-8 text-white sm:px-10">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl font-extrabold">
              N
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-wide">
                NEXLEVR
              </h1>
              <p className="text-xs tracking-widest text-slate-300">
                INTERNSHIP APPLICATION PORTAL
              </p>
            </div>

            <span className="ml-auto rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              Virtual
            </span>
          </div>

          <h2 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
            Build your future with NEXLEVR.
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
            Apply for a virtual internship and become part of what we're
            building.
          </p>
        </header>

        {/* Form introduction */}
        <div className="space-y-4 border-b border-slate-200 px-6 py-7 sm:px-10">
          <h2 className="text-2xl font-bold text-slate-900">
            NEXLEVR Internship (Virtual)
          </h2>

          <p className="text-sm text-slate-600">
            Kindly visit NEXLEVR to know us.
          </p>

          <div className="inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
            Unpaid Internship
          </div>

          <p className="text-sm leading-6 text-slate-600">
            This is an unpaid internship intended only for college purposes.
          </p>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <h3 className="text-sm font-bold text-slate-900">
              Interested in entrepreneurship?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              If you are into entrepreneurship, email us at{" "}
              <a
                href="mailto:nexlevr@janeeshp.com"
                className="font-semibold text-blue-700 hover:underline"
              >
                nexlevr@janeeshp.com
              </a>
              .
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Fields marked with <span className="text-red-500">*</span> are
            required.
          </p>
        </div>

        {/* Application form */}
        <ApplicationForm />

        {/* Footer */}
        <footer className="bg-[#101827] px-6 py-6 text-center text-white">
          <h3 className="font-bold tracking-wider">NEXLEVR</h3>
          <p className="mt-1 text-xs text-slate-400">
            Virtual Internship Application Portal
          </p>
        </footer>
      </div>
    </main>
  );
}
