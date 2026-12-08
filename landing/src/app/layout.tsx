import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { QueryProvider } from "@/shared/components/QueryProvider";
import "./globals.css";

// A single type family (ui-spec): Archivo, with its width axis so that
// "Nativa 360" stretches like the valley's horizon.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Nativa 360 · Macrobiótica en Pérez Zeledón",
  description:
    "Vitaminas, suplementos, tés y cuidado personal en Pérez Zeledón. Dirección, horario y contacto de la tienda.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
