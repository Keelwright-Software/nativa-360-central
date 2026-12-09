# System design — Landing page

Source: Nativa 360 SRS, chapter IV (design). The stack and the current state
of the scaffold are in [`../AGENTS.md`](../AGENTS.md). The endpoints are in
[`../../backend/docs/system-design.md`](../../backend/docs/system-design.md).

## Place in the solution

```
Visitor (browser) ──► landing (Next.js on Vercel) ──► public API (NestJS)
       │
       ├──► e-com ("Ver tienda" button)
       ├──► WhatsApp (wa.me link)
       └──► Instagram / Facebook (links)
```

The landing page only **reads** public information from the API. It has no
session and no forms that store data. Everything it shows is managed from
`admin`.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, Vitest + Testing Library
for tests. Details in `../AGENTS.md`.

## Page and sections

A single page (`/`) with sections:

| Section               | Content                                               | Data (API)                     | Story        |
| --------------------- | ----------------------------------------------------- | ------------------------------ | ------------ |
| Header                | Logo, menu to the sections, "Ver tienda" button       | —                              | HU-19        |
| Introduction          | Who they are and what they sell                       | `GET /v1/business`             | HU-01        |
| Featured products     | Cards with name, image, description and price         | `GET /productos/destacados`    | HU-16        |
| Promotions and events | Active ones only (if confirmed for the landing page)  | `GET /promociones`, `/eventos` | HU-21        |
| Doctor visits         | Upcoming confirmed visits                             | `GET /visitas-doctor`          | HU-20        |
| Contact               | Phone, address, map, social media and WhatsApp button | `GET /v1/business`             | HU-01, HU-17 |
| Footer                | Social media and contact data                         | `GET /v1/business`             | HU-18        |

## Rendering and data

- Server-rendered with periodic revalidation (ISR), so it loads fast and is
  indexed by search engines without hitting the API on every visit. The page
  regenerates every 5 minutes (`revalidate = 300` in `app/page.tsx`), and
  `GET /v1/business` is read with the same value and a 5 s timeout.
- Each section that depends on the API works on its own: if one fails, that
  section is hidden and the rest of the page stays visible.
- The minimum contact information has a fallback value so it is never empty:
  if `GET /v1/business` fails, the page shows the store's name, the address from
  the SRS and the phone in `FALLBACK_PHONE` (hidden when it is not set).
  The WhatsApp fallback comes with HU-17.
- Images use `next/image` to be served optimized.

## Introduction and motion (HU-01)

- The introduction (`features/business/components/Valley.tsx`) shows the store's
  name split around a product photo, over the Pérez Zeledón valley (sky, hills,
  mist and two-piece gelatin capsules drawn in SVG and CSS, in the brand colors
  of `app/globals.css`). Capsules far from or close to the "camera" are
  blurred, like depth of field in a product photo.
- The product photo is a real store product with a transparent background, in
  `public/products/`, served with `next/image`. It is decorative (`alt=""`),
  like the hills and capsules: screen readers get the name and description.
- One typeface for the whole site: Archivo (`next/font/google`), using its
  width axis for the name.
- The only animation is in `animateValley.ts`, with GSAP and ScrollTrigger
  through `useGSAP`: a short entrance on load, then the section is pinned
  while scrolling and the photo, words, capsules, hills and mist move with the
  scroll. With `prefers-reduced-motion: reduce` nothing moves and the content
  stays readable. On phones the scroll range is shorter.
- Inside the introduction the keyboard focus outline is white, because the
  accent green does not reach 3:1 against the blue sky.

## Folder structure

Code is written in English: folders, files, components, functions,
variables, comments and test names, and so are the API routes and the fields
of its JSON (`GET /v1/business`, `name`, `address`, `opening_hours`...). Only the
text customers see stays in Spanish, including the `#contacto` anchor.

```
src/
  app/
    page.tsx              # assembles the sections
  features/
    business/             # introduction, contact, footer
    featured/
    content/              # promotions and events
    doctor-visits/
  shared/
    components/
    lib/                  # API client, WhatsApp link
```

## Environment variables

| Variable               | Purpose                                                |
| ---------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`  | API host, without the version (the code adds `/v1`).   |
| `NEXT_PUBLIC_ECOM_URL` | Online store URL ("Ver tienda" button).                |
| `FALLBACK_PHONE`       | Phone shown if the API does not respond (server only). |

`NEXT_PUBLIC_ECOM_URL` is not in `.env.local.example` yet: it is added when
the "Ver tienda" button is implemented (HU-19). The Supabase variables in the
example are not used, because the landing page has no session.
