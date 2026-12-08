import { mapEmbedUrl, phoneLink, type Business } from "../business";

/**
 * HU-01: address, phone, opening hours and map. Only what has data is shown,
 * so there is never an empty label such as "Horario:". On phones and tablets
 * they stack; from 1024 px (lg) they sit side by side. The visible text and
 * the `#contacto` anchor stay in Spanish because customers see them.
 */
export function Contact({ business }: Readonly<{ business: Business }>) {
  const { address, phone, opening_hours: openingHours } = business;

  return (
    <section id="contacto" aria-labelledby="contact-title" className="bg-mist">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <h2
            id="contact-title"
            className="text-navy text-4xl font-extrabold tracking-tight [font-stretch:125%] sm:text-6xl"
          >
            Cómo llegar
          </h2>
          <dl className="mt-8 grid gap-6 text-lg">
            {address ? (
              <div>
                <dt className="font-semibold">Dirección</dt>
                <dd className="text-navy text-2xl leading-tight font-semibold sm:text-3xl">
                  {address}
                </dd>
              </div>
            ) : null}
            {phone ? (
              <div>
                <dt className="font-semibold">Teléfono</dt>
                <dd>
                  <a href={phoneLink(phone)} className="text-primary underline underline-offset-4">
                    {phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {openingHours ? (
              <div>
                <dt className="font-semibold">Horario</dt>
                <dd className="text-text-muted whitespace-pre-line">{openingHours}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        {address ? (
          <iframe
            title={`Mapa: ${address}`}
            src={mapEmbedUrl(address)}
            loading="lazy"
            className="bg-background h-80 w-full border-0 lg:h-full lg:min-h-96"
          />
        ) : null}
      </div>
    </section>
  );
}
