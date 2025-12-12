import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "VietProDev", template: "%s | VietProDev" },
  description:
    "VietProDev",
  keywords: [
    "VietProDev",
    "cybersecurity",
    "gamified login",
    "secure authentication",
    "Next.js",
    "web development",
  ],
  authors: [{ name: "VietProDev" }],
  metadataBase: new URL("https://vietprodev.vn"),
  openGraph: {
    title: "VietProDev",
    description:
      "VietProDev",
    url: "https://vietprodev.vn",
    siteName: "VietProDev",
    images: ["/logovietprodevnoel.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VietProDev",
    description:
      "VietProDev",
    images: ["/logovietprodevnoel.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJson = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VietProDev",
    url: "https://vietprodev.vn",
    logo: "https://vietprodev.vn/logovietprodevnoel.png",
    sameAs: [
      "https://www.linkedin.com/company/vietprodev",
      "https://twitter.com/vietprodev",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+84-123-456-789",
        contactType: "customer service",
      },
    ],
  };

  return (
    <html lang="vi">
      <head>
        <link rel="canonical" href="https://vietprodev.vn" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJson) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
