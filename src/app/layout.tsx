import type { Metadata } from "next";
import { Inter, Geist_Mono, Spline_Sans_Mono } from "next/font/google";
import { Toaster } from "sonner";

import { websiteURL, profileInfo } from "@/lib/site";
import ThemeProvider from "@/components/layout/theme/ThemeProvider";
import { TooltipProvider } from "@/components/ui/Tooltip";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-spline-sans-mono",
});

const description =
  "Luis Abhram is a Full-Stack Developer and DevOps Engineer. He develops enterprise systems and owns full CI/CD pipelines using tools such as AWS, Docker, Django, & Next.js.";
export const metadata: Metadata = {
  metadataBase: new URL(websiteURL),
  title: {
    default: profileInfo.name,
    template: `%s | ${profileInfo.name}`,
  },
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${profileInfo.name} | ${profileInfo.title}`,
    description,
    url: websiteURL,
    type: "website",
    images: [
      {
        url: "/avatar.png",
        width: 512,
        height: 512,
        alt: `${profileInfo.name} avatar`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${profileInfo.name} | ${profileInfo.title}`,
    description,
    images: [{ url: "/avatar.png", alt: `${profileInfo.name} avatar` }],
  },
  keywords: [
    "Luis Abhram",
    "cymophic",
    "Full-Stack DevOps Engineer",
    "Philippines",
    "Django",
    "Next.js",
    "AWS",
    "Docker",
    "CI/CD",
    "DevOps",
    "Terraform",
    "GitHub Actions",
    "Grafana",
    "Prometheus",
    "Ansible",
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profileInfo.name,
  jobTitle: profileInfo.title,
  url: websiteURL,
  image: `${websiteURL}/avatar.png`,
  sameAs: profileInfo.socials.map((s) => s.link),
  email: profileInfo.emails[0],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: profileInfo.name,
  url: websiteURL,
  description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${splineSansMono.variable} h-full antialiased font-sans`}
      suppressHydrationWarning
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#18181b" media="(prefers-color-scheme: dark)" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          defer
          data-domain="luisabhram.dev"
          src="https://plausible.io/js/script.js"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster
              position="top-center"
              toastOptions={{
                classNames: {
                  toast:
                    "!bg-zinc-100 dark:!bg-zinc-900 !border-zinc-200 dark:!border-zinc-700 !text-zinc-800 dark:!text-zinc-200 !shadow-md !rounded-md",
                },
              }}
            />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
