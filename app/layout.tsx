import "@fontsource-variable/inter/index.css";
import "../src/style.css";
export const metadata = {
  title: "OpenPass",
  manifest: "/manifest.webmanifest",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
