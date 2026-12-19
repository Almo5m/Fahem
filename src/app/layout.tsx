import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cairo/wght.css";
import "./globals.css";
import { RegisterServiceWorker } from "@/components/register-sw";
import { ThemeScript } from "@/components/theme-script";

export const metadata: Metadata = {
  title: { default: "فاهم", template: "%s · فاهم" },
  description: "تعلّم الإنجليزي بالمواقف مش بالحفظ. كل كلمة ليها موقف ومعنى، ومراجعة تثبّتها.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "فاهم", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2fb" },
    { media: "(prefers-color-scheme: dark)", color: "#050d26" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
