import type { Metadata } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "CaseSpotter", template: "%s | CaseSpotter" },
  description: "Legal intelligence for plaintiff law firms.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
