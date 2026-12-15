/** Footer of every page: the brand and, if it is configured, a link to the main site. */
export function SiteFooter({ landingUrl }: { landingUrl?: string }) {
  return (
    <footer className="on-primary bg-primary-deep text-background py-8">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
        <p className="font-semibold">Nativa 360</p>
        {landingUrl && (
          <a href={landingUrl} className="py-2.5 underline-offset-5 hover:underline">
            Ir al sitio principal
          </a>
        )}
      </div>
    </footer>
  );
}
