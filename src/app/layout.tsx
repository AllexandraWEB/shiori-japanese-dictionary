import type { Metadata } from "next";
import { ThemeProvider } from "@/src/components/theme-provider";
import { geist } from "@/src/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Shiori — Japanese Dictionary", template: "%s | Shiori" },
  description:
    "A Japanese–English dictionary and reference for curious readers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <body className="antialiased">
        <ThemeProvider forcedTheme="dark">{children}</ThemeProvider>
      </body>
    </html>
  );
}
