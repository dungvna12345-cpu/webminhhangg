import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { headers } from "next/headers";
import Experience from "./components/Experience";
import { LanguageProvider } from "./components/Language";
import "./globals.css";
import "./language.css";
import "./readability.css";
import ClientWowLayer from "./components/ClientWowLayer";

const sans = Manrope({ variable: "--font-sans", subsets: ["latin", "vietnamese"] });
const serif = Playfair_Display({ variable: "--font-serif", subsets: ["latin", "vietnamese"], style: ["normal", "italic"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const protocol = h.get("x-forwarded-proto") || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  const image = `${protocol}://${host}/og-v2.png`;
  return {
    title: "M/H Studio — Art for real rooms",
    description: "Art print giới hạn và thiết kế thị giác độc bản từ Sài Gòn.",
    openGraph: { title: "M/H Studio — Art for real rooms", description: "Art print giới hạn và thiết kế thị giác độc bản từ Sài Gòn.", images: [{ url: image, width: 1732, height: 909, alt: "M/H Studio — Art for real rooms" }] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={`${sans.variable} ${serif.variable}`}>
        <LanguageProvider>
          <Experience />
          <ClientWowLayer />
          <div className="aurora-container">
            <div className="aurora-blob blob-primary" />
            <div className="aurora-blob blob-secondary" />
            <div className="aurora-blob blob-tertiary" />
          </div>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}

