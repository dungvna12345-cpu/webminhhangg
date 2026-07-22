import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Manrope({ variable: "--font-sans", subsets: ["latin", "vietnamese"] });
const serif = Playfair_Display({ variable: "--font-serif", subsets: ["latin", "vietnamese"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Minh Hằng Studio — Independent Designer",
  description: "Poster giới hạn và thiết kế thị giác độc bản từ Sài Gòn.",
  openGraph: {
    title: "Minh Hằng Studio — Posters with a pulse",
    description: "Poster giới hạn và thiết kế thị giác độc bản từ Sài Gòn.",
    images: [{ url: "/og.png", width: 1732, height: 909, alt: "Minh Hằng Studio" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>;
}
