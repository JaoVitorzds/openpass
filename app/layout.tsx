// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import "@fontsource-variable/inter/index.css";
import "../src/style.css";
export const metadata = {
  title: "OpenPass",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
