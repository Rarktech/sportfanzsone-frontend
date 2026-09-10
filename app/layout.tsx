import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "@/app/globals.css";
import { Providers } from "./providers";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sports forum | Connecting sports fans across the world | sportfanszone.com",
  description: "Join SportFansZone - the ultimate sports forum connecting sports fans worldwide. Discuss your favorite teams, share opinions, engage in live sports discussions, and connect with fellow sports enthusiasts from around the globe. Your premier destination for sports community engagement, team discussions, and sports news.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sora.variable} antialiased font-sora`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
