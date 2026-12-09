import type { Metadata } from "next";
import { Gabarito } from "next/font/google";
import { QueryProvider } from "@/shared/components/QueryProvider";
import "./globals.css";

// A single type family (ui-spec), the same one as the prototype.
const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tienda · Nativa 360",
  description: "Catálogo de productos naturales de Nativa 360 en Pérez Zeledón.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${gabarito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
