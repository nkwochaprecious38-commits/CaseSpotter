import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CaseSpotter", template: "%s | CaseSpotter" },
  description: "Legal intelligence for plaintiff law firms.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
