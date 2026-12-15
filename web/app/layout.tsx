import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Space_Mono, Ubuntu } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { HomeStateProvider } from "@/components/home-state";
import "./globals.css";

// Display, headline and title roles
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

// Body and label roles
const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// JSON keys/values, timers, code
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: "AetherHome", template: "%s · AetherHome" },
  description: "Smart home simulator dashboard for Arduino LEDs, door servo and RFID access.",
};

export const viewport: Viewport = {
  themeColor: "#0B1326",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${ubuntu.variable} ${spaceMono.variable} h-full`}
    >
      <body className="min-h-full">
        <HomeStateProvider>
          <AppShell>{children}</AppShell>
        </HomeStateProvider>
      </body>
    </html>
  );
}
