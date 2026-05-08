import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Novendragos Civic Almanac",
  description: "Calendar, moon phase, weather, festival, news, and session companion for Novendragos.",
  manifest: "/manifest.webmanifest",
  themeColor: "#0d1430",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/maskable-icon.svg", rel: "mask-icon", type: "image/svg+xml" }
    ],
    apple: [{ url: "/icon.svg" }]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
