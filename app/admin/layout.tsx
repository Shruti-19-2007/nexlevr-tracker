import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "NEXLEVR | Admin Dashboard",
  description: "NEXLEVR Internship Application Admin Dashboard",
};

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}