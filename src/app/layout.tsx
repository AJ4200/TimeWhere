import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import "@/styles/experience.css";

export const metadata: Metadata = {
  title: "TimeWhere | Time, beautifully understood",
  description: "A calmer way to know the time, anywhere.",
  applicationName: "TimeWhere",
  creator: "AJ4200",
  keywords: [
    "world clock",
    "time zone",
    "meeting planner",
    "time comparison",
  ],
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TimeWhere",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  openGraph: {
    title: "TimeWhere",
    description: "One moment. Many places. Know the time beautifully.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "TimeWhere",
    description: "One moment. Many places. Know the time beautifully.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11100e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
