import type { Metadata } from "next";
import "./globals.css";
import "./gestion.css";

export const metadata: Metadata = {
  title: "CloudOps Manager",
  description: "Gestion des projets, des serveurs et des incidents",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
