import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "nua — Your Private World",
  description: "A private social media app for people who value intimacy, privacy, and control",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "nua",
  },
  themeColor: "#8B5CF6",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

