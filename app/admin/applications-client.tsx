
"use client";

import { Fragment, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Application = {
  id: string | number;
  track: string | null;
  full_name: string;
  email: string;
  college_name: string;
  year: string | number;
  phone_number: string;
};

type Props = {
  applications: Application[];
};

export default function ApplicationsClient({ applications }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("All");
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const tracks = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(applications.map((app) => app.track || "Unassigned"))
      ).sort(),
    ],
    [applications]
  );

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((app) => {
      const matchesTrack =
        selectedTrack === "All" ||
        (app.track || "Unassigned") === selectedTrack;

      const matchesSearch =
        !query ||
        [app.full_name, app.email, app.college_name]
          .some((value) => value?.toLowerCase().includes(query));

      return matchesTrack && matchesSearch;
    });
  }, [applications, search, selectedTrack]);

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setLoggingOut(false);
      alert("Could not log out. Please try again.");
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-gray-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
              NEXLEVR
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-gray-400">
              Internship Application Management
            </p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg border border-gray-700 px-5 py-3 text-sm font-semibold text-gray-200 transition hover:bg-gray-800 disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Applications</p>
            <p className="mt-2 text-4xl font-bold">
              {applications.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Internship Tracks</p>
            <p className="mt-2 text-4xl font-bold">
              {tracks.length - 1}
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-xl border border-gray-800 bg-gray-900 p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Find Applications
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or college..."
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <select
              value={selectedTrack}
              onChange={(event) => setSelectedTrack(event.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            >
              {tracks.map((track) => (
                <option key={track} value={track}>
                  {track === "All" ? "All internship tracks" : track}
                </option>
              ))}
            </select>
          </div>

          <p className="mt-3 text-sm text-gray-400">
            Showing {filteredApplications.length} of {applications.length} applications
          </p>
        </section>

        <section className="overflow-hidden rounded-xl border border-gray-800">
          <div className="border-b border-gray-800 bg-gray-900 p-5">
            <h2 className="text-lg font-semibold">
              Application Records
            </h2>
          </div>

          {filteredApplications.length === 0 ? (
            <p className="p-6 text-gray-400">
              No matching applications found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-gray-900 text-gray-300">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">College</th>
                    <th className="p-4">Track</th>
                    <th className="p-4">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((app) => (
                    <Fragment key={app.id}> 
                      <tr
                        key={app.id}
                        className="border-t border-gray-800 hover:bg-gray-900/70"
                      >
                        <td className="p-4 font-medium">
                          {app.full_name}
                        </td>
                        <td className="p-4 text-gray-300">
                          {app.email}
                        </td>
                        <td className="p-4 text-gray-300">
                          {app.college_name}
                        </td>
                        <td className="p-4 text-blue-300">
                          {app.track || "Unassigned"}
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() =>
                              setExpandedId(
                                expandedId === app.id ? null : app.id
                              )
                            }
                            className="rounded-md border border-gray-700 px-3 py-2 hover:bg-gray-800"
                          >
                            {expandedId === app.id ? "Hide" : "View"}
                          </button>
                        </td>
                      </tr>

                      {expandedId === app.id && (
                        <tr
                          key={`${app.id}-details`}
                          className="border-t border-gray-800 bg-gray-900/70"
                        >
                          <td colSpan={5} className="p-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                              <p>
                                <span className="text-gray-400">Phone:</span>{" "}
                                {app.phone_number}
                              </p>
                              <p>
                                <span className="text-gray-400">Year:</span>{" "}
                                {app.year}
                              </p>
                              <p>
                                <span className="text-gray-400">Email:</span>{" "}
                                {app.email}
                              </p>
                              <p>
                                <span className="text-gray-400">College:</span>{" "}
                                {app.college_name}
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
