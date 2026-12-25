import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zenexis Bloom | Stationery & Creative Studio",
  description:
    "Sri Lankan bookshop creative studio for name stickers, notebook covers, A4 print sheets, worksheets, CVs, documents, and notices.",
  manifest: "/manifest.webmanifest",
};

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@400;600;700&family=Baloo+2:wght@400;600;700&family=DM+Sans:wght@400;500;700&family=Fredoka:wght@400;600;700&family=Gemunu+Libre:wght@400;600;700&family=Inter:wght@400;500;600;700;800&family=Lato:wght@400;700&family=Lora:wght@400;600;700&family=Montserrat:wght@400;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Serif+Sinhala:wght@400;600;700&family=Nunito:wght@600;700&family=Playfair+Display:wght@400;600;700&family=Poppins:wght@300;400;600;700&family=Quicksand:wght@500;700&family=Roboto:wght@400;500;700&family=Yaldevi:wght@400;600;700&display=swap";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
