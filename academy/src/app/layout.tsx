import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/anton";
import "./globals.css";

export const metadata: Metadata = { title: { default: "SV Struppen Academy", template: "%s – SV Struppen Academy" }, description: "Trainieren. Punkte sammeln. Besser werden." };
export const viewport: Viewport = { themeColor: "#c1121f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
