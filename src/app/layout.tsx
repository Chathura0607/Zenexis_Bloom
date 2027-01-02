import type { Metadata, Viewport } from "next";
import { ContentShield } from "@/components/ContentShield";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zenexis Bloom | CREATIVE STUDIO",
  description:
    "Sri Lankan bookshop creative studio for name stickers, notebook covers, alphabet cards, worksheets, certificates, CVs, number plates, documents, and A4 print sheets.",
  authors: [{ name: "Chathura Lakmina" }],
  creator: "Chathura Lakmina",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2a6b",
  width: "device-width",
  initialScale: 1,
};

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@400;600;700&family=Baloo+2:wght@400;600;700&family=Cinzel:wght@600;700&family=DM+Sans:wght@400;500;700&family=Fredoka:wght@400;600;700&family=Gemunu+Libre:wght@400;600;700&family=Great+Vibes&family=Inter:wght@400;500;600;700;800&family=Lato:wght@400;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Montserrat:wght@400;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Serif+Sinhala:wght@400;600;700&family=Nunito:wght@600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Poppins:wght@300;400;600;700&family=Quicksand:wght@500;700&family=Roboto:wght@400;500;700&family=Yaldevi:wght@400;600;700&display=swap";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="antialiased">
        <ContentShield />
        {children}
      </body>
    </html>
  );
}
