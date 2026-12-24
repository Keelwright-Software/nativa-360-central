# UI spec — Landing page

Source: Nativa 360 SRS, sections 2.2.4 (interface standards), 3.8.2.6
(design constraints), 3.8.3.1 (user interfaces) and 3.8.7.4 (usability and
accessibility).

## Prototype

Clickable prototype that follows this spec:
[`prototype/index.html`](prototype/index.html) (HTML, CSS and JS, no build
step). Open it in a browser by double-clicking the file. It covers HU-01 and
HU-16 to HU-21 with example data; the "Ver tienda" buttons open the
[online store prototype](../../e-com/docs/prototype/index.html).

- `?demo=error` at the end of the address simulates the API being down.
- `?demo=vacio` simulates no featured products, news or doctor visits.
- Colors are defined once in `:root` of `prototype/styles.css`; replace them
  with the official brand colors when they are available.
- Photos are placeholders shared with the online store prototype
  (`e-com/docs/prototype/img/`); replace them with the store's own photos. The
  credits are in the online store footer. Dates are relative to today.

### Cinematic direction (proposal)

A second prototype,
[`prototipo-cinematografico/index.html`](prototipo-cinematografico/index.html),
explores a richer visual direction with the store's own product photos. It
does not replace the prototype above: it covers the introduction, a product
carousel, featured products, suppliers, categories and the visit details,
but not HU-18 to HU-21 (social media, online store button, doctor visits,
promotions and events). It also departs from the visual identity below:
Bodoni Moda for headings, Satoshi for text and an ivory background. If the
team adopts it, this spec is updated first.

- Serve it over HTTP (for example `python -m http.server` from the repo
  root); opened as a local file, some browsers block its masks and dialogs.
- The cover and each carousel slide have a short looping video
  (`prototipo-cinematografico/videos/`) over a still image of the same
  size. Ambient motion runs only on the visible scene, pauses with the
  page's pause button and is off with `prefers-reduced-motion` or data
  saver, leaving the still image.
- Shared data lives in `prototipo-cinematografico/assets/datos.js`. Phone,
  WhatsApp, address and opening hours are marked `confirmado: false` and
  their links stay inactive until the store confirms them.
- The product photos and videos are AI-generated from the real packaging;
  the Lab Phyto, Secreto Natural and Nativa 360 logos are redrawn from the
  catalogs. Category examples come from the supplier catalogs.

## Visual identity

Shared by `landing`, `e-com` and `admin`: customers must feel it is the same
store in all three.

| Element    | Guideline                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------- |
| Colors     | **Blue** as the main color, **white** background and **green** only as a light accent.        |
| Typography | One sans-serif family for the whole site; hierarchy through size and weight, not other fonts. |
| Buttons    | Same style on every screen: primary (filled blue), secondary (blue outline).                  |
| Messages   | Success, error, warning and info each with their own color and icon, always with text.        |
| Spacing    | Consistent margins and spacing (Tailwind scale); nothing crammed.                             |
| Language   | UI text in Spanish (`<html lang="es">`); prices in colones (₡).                               |

Colors are defined once as variables in `src/app/globals.css`
(`--color-primario`, `--color-acento`, `--color-fondo`, `--color-texto`,
`--color-error`, `--color-exito`) and used through Tailwind classes. Never
hard-code a color in a component.

## Landing page principles

- **Sell the visit, don't overwhelm:** few sections, short texts, large good
  quality images.
- **Two actions always at hand:** "Ver tienda" (goes to the online store) and
  "Escribinos por WhatsApp". On phones, the WhatsApp button stays fixed in a
  corner.
- **Mobile first:** most customers arrive from Instagram or Facebook on their
  phone.

## Sections

| Section               | Content and behavior                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Header                | Logo on the left; menu to the sections; "Ver tienda" button. On phones the menu opens with a button.              |
| Introduction          | Title, one sentence about who they are and a picture of the store or products. "Ver tienda" and WhatsApp buttons. |
| Featured products     | Cards: image, name, short description (2 lines max.) and price. Tapping one opens its page in the online store.   |
| Promotions and events | Cards with title, image and validity ("Hasta el 30 de noviembre"). If none are active, the section is hidden.     |
| Doctor visits         | Doctor's name, specialty, date and time. If there are no confirmed visits, the section is hidden.                 |
| Contact               | Address ("50 m este de la Municipalidad de Pérez Zeledón"), phone, map, opening hours and social media.           |
| Footer                | Social media, phone and copyright.                                                                                |

## Responsive

| Width                | Cards per row | Menu                 |
| -------------------- | ------------- | -------------------- |
| Phone (< 640 px)     | 1             | Button that opens it |
| Tablet (640–1024 px) | 2             | Full                 |
| Desktop (> 1024)     | 3–4           | Full                 |

## States

- **Loading:** grey skeletons shaped like the cards, not "loading…" texts.
- **Section with no data or with an error:** the section is hidden; the rest
  of the page stays the same.
- **Image fails to load:** generic image with the logo.

## Accessibility

- Enough contrast between text and background (WCAG AA).
- Every image has a descriptive `alt`; social media icons have an accessible
  name ("Instagram de Nativa 360").
- Everything can be used with the keyboard and the focus is visible.
- External links (WhatsApp, social media) open in a new tab and say so.

## Open questions

- Exact color codes and a high-quality logo (from the store's renewed brand
  guidelines).
- Whether promotions and events are shown on the landing page.
- Dark mode: the scaffold includes it, but the identity is blue and white.
  The proposal is to leave it out of the first version.
