import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import Provider from "./provider";
import { GenerativeUIProvider } from "@front10/generative-ui";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trip Planner",
  description: "Plan your next trip",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster />
        <Provider>
          {/* @ts-expect-error GenerativeUIProvider is not typed */}
          <GenerativeUIProvider>{children}</GenerativeUIProvider>
        </Provider>
      </body>
    </html>
  );
}
