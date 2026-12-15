import type { Metadata } from "next";
import { JetBrains_Mono, Sora } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lotcue",
  description: "Forex entry, SL and TP signals from your MT4 scanner.",
  icons: {
    icon: [{ url: "/lotcue-icon.png", type: "image/png" }],
    apple: [{ url: "/lotcue-icon.png" }],
  },
};

const themeInitScript = `
(() => {
  try {
    const stored = localStorage.getItem('lotcue-theme');
    const theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('light', theme === 'light');
  } catch (_) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <div className="flex flex-1 flex-col">{children}</div>
          <div className="mx-auto w-full max-w-5xl px-6">
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
