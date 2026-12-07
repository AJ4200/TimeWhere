import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import "@/styles/loader.css";
import "@/styles/splash.css";
import "animate.css";

export const metadata: Metadata = {
  title: "TimeWhere | Time, beautifully understood",
  description: "A calmer way to know the time, anywhere.",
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
