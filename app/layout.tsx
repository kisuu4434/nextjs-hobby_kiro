import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { getSettings } from "@/lib/data";
import "./globals.css";

const font = Plus_Jakarta_Sans({
  variable: "--font-sans-family",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings().catch(() => null);
  const name = s?.owner_name ?? "Jireh Keith P. Delideli";
  const caption =
    s?.caption ??
    "2nd Year CCC student exploring the world of programming and vibe coding.";
  return {
    title: { default: `${name} | Portfolio`, template: `%s | ${name}` },
    description: caption,
    openGraph: { title: name, description: caption, type: "website" },
    twitter: { card: "summary", title: name, description: caption },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <div className="orbs" aria-hidden="true">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>
        {children}
      </body>
    </html>
  );
}
