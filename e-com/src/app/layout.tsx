import type { Metadata } from "next";
import { QueryProvider } from "@/shared/components/QueryProvider";
import { SiteFooter } from "@/shared/components/SiteFooter";
import { SiteHeader } from "@/shared/components/SiteHeader";
import { SkipLink } from "@/shared/components/SkipLink";
import "./globals.css";

/*
  Cabinet Grotesk (headings) and Switzer (text) from the Fontshare API. Their
  license (ITF FFL) does not allow publishing the font files in a public
  repository, so they are not in the repo.
*/
const FONTSHARE = "https://api.fontshare.com";
const FONTS_CSS = `${FONTSHARE}/v2/css?f[]=cabinet-grotesk@700,800&f[]=switzer@400,500,600&display=swap`;

export const metadata: Metadata = {
  title: "Tienda · Nativa 360",
  description: "Catálogo de productos naturales de Nativa 360 en Pérez Zeledón.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <head>
        <link rel="preconnect" href={FONTSHARE} />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_CSS} precedence="default" />
      </head>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <SiteHeader />
        <QueryProvider>{children}</QueryProvider>
        <SiteFooter landingUrl={process.env.NEXT_PUBLIC_LANDING_URL} />
      </body>
    </html>
  );
}
