# UI spec — Online store

Source: Nativa 360 SRS, sections 2.2.4 (interface standards), 3.8.2.6
(design constraints), 3.8.3.1 (user interfaces) and 3.8.7.4 (usability and
accessibility).

## Prototype

Clickable prototype that follows this spec:
[`prototype/index.html`](prototype/index.html) (HTML, CSS and JS, no build
step). Open it in a browser by double-clicking the file. It covers HU-02 to
HU-07 and HU-22 to HU-26: catalog, search and filters, product details, cart,
sign in and sign up, checkout with pickup or delivery, placed order with the
WhatsApp message, and my orders.

- Test account: `ana@correo.com`, password `nativa360`.
- The cart, session and orders are kept in the browser; use a private window
  to start from scratch.
- `?demo=error` before the `#` simulates the API being down.
- Magnesio y potasio, Ungüento de árnica y caléndula and Vinagre de manzana
  are real store products with Nativa 360's own photos; they are listed
  first. The other products and every price are examples, and their photos
  are placeholders from Wikimedia Commons, to be replaced with the store's
  own. Authors and licenses are listed in `#/creditos`, linked from the
  footer. Dates are relative to today.

### Layout direction: "Estante"

A practical shop layout where the product photo leads and blue is kept for
the brand and the actions. It replaced the blue title band, the ingredient
wheel and the oversized promotion price, which made every screen look the
same and pushed the products down.

- White header with a bottom border: brand in blue, search box on `mist`,
  "Ingresar" as text and the cart as the only filled blue action.
- Page titles in `text` color and a calm size; the catalog title sits above
  the product grid, next to the product count.
- Category filter as a list with a square marker (one category at a time).
- Promotion as a thin `leaf` strip with a left `success` border.
- Borderless product cards (see Catalog).

## Visual identity

Shared by `landing`, `e-com` and `admin`: customers must feel it is the same
store in all three.

| Element    | Guideline                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Colors     | **Blue** as the main color, **white** background and **green** only as a light accent.         |
| Typography | Two sans-serif families: one for headings and one for text (see Design tokens).                |
| Buttons    | Primary (filled blue) for each screen's main action; secondary (blue outline).                 |
| Messages   | Success, error, warning and info each with their own color and icon, always with text.         |
| Spacing    | Consistent margins and spacing (Tailwind scale).                                               |
| Language   | UI text in Spanish (`<html lang="es">`); prices in colones with thousands separator (₡12 500). |

Colors are defined once as variables in `src/app/globals.css` and used
through Tailwind classes. Never hard-code a color in a component.

## Design tokens

All tokens live in the `@theme` block of
[`src/app/globals.css`](../src/app/globals.css), taken from
[`prototype/styles.css`](prototype/styles.css). Components use them only
through Tailwind classes (`bg-primary`, `font-display`, `text-title`,
`px-gutter`…). A new value is added there once and documented here, never
as a one-off in a component.

### Colors

| Token          | Value     | Use                                                           |
| -------------- | --------- | ------------------------------------------------------------- |
| `primary`      | `#0d3f9e` | Brand, cart action, primary buttons, links, active filter.    |
| `primary-deep` | `#08296b` | Footer and hover of primary buttons.                          |
| `background`   | `#ffffff` | Page background and text on blue.                             |
| `mist`         | `#eff3fa` | Image and search box background, generic image, placeholders. |
| `line`         | `#cfd9ea` | Borders and dividers; disabled buttons.                       |
| `text`         | `#0e1b33` | Body text.                                                    |
| `text-muted`   | `#4d5b73` | Secondary text.                                               |
| `leaf`         | `#e0eed8` | Light green accent (promotions, HU-22).                       |
| `success`      | `#2a7743` | "Disponible", success messages and the focus outline.         |
| `error`        | `#a8281c` | "Agotado" and error messages.                                 |
| `warning`      | `#875a08` | Warnings.                                                     |
| `info`         | `#07608f` | Information messages.                                         |

All text colors pass WCAG AA on white; white text passes on `primary` and
`primary-deep`. On the blue footer the focus outline is white (class
`on-primary`).

### Typography

Two families from [Fontshare](https://www.fontshare.com), loaded in
`src/app/layout.tsx` through the Fontshare API:

- **Cabinet Grotesk** (`font-display`, weights 700 and 800): brand, page
  titles, product names and message titles.
- **Switzer** (`font-sans`, weights 400, 500 and 600): everything else.

Their license (ITF Free Font License) allows using them on our sites but
not publishing the font files in a public repository, so they are not in
the repo. Neither font has the colón sign (₡): it falls back to the system
font. Prices use tabular figures (`tabular-nums`).

| Token     | Size                            | Line height | Use                             |
| --------- | ------------------------------- | ----------- | ------------------------------- |
| `display` | `clamp(2rem, 3.4vw, 2.75rem)`   | 1           | Page title (h1).                |
| `title`   | `clamp(1.75rem, 3.4vw, 2.5rem)` | 1.05        | Empty and error message titles. |
| `card`    | `1.2rem` (`1.05rem` on phones)  | 1.15        | Product name on the card.       |
| `brand`   | `1.6rem`                        | 1           | Brand in the header.            |
| `body`    | `1.0625rem`                     | 1.45        | Body text (default).            |

### Layout and spacing

| Token            | Value                      | Use                                         |
| ---------------- | -------------------------- | ------------------------------------------- |
| `gutter`         | `clamp(1rem, 4.4vw, 4rem)` | Side margin of every page (`page` utility). |
| `container-page` | `89.5rem`                  | Maximum width of the content.               |
| `header`         | `4.75rem`                  | Header height from 640 px.                  |
| `header-phone`   | `3.5rem`                   | Header height on phones.                    |

Everything else uses the Tailwind spacing scale. Corners are always square
(no `rounded`) and there are no shadows.

### Buttons

`buttonPrimary` and `buttonSecondary` in
[`src/shared/ui/button.ts`](../src/shared/ui/button.ts): at least 52 px
high, 2 px blue border, semibold text. Primary is filled blue; secondary is
a blue outline on white. Disabled: `mist` background, `line` border and
`text-muted` text. They work on `<button>` and on links.

### Motion

Only the loading placeholders move (`animate-wait`). With
`prefers-reduced-motion` all animations and transitions are off.

## Online store principles

- **Find things fast:** the search box is always visible in the header.
- **Always know what's in the cart:** a cart icon with the product count in
  the header of every page.
- **No surprises:** a summary is shown before placing the order, and it is
  made clear that payment and delivery are coordinated over WhatsApp.
- **Mobile first.**

## Screens

### Catalog (`/`)

- Header: logo, search box, cart icon, "Mi cuenta". Each part arrives with
  its story: HU-02 has only the brand; search with HU-03, "Ingresar" with
  HU-24 and the cart with HU-05.
- Title above the product grid: "Todos los productos" (or the category or
  search) and the number of products, with "Limpiar filtros" when filtered.
- Footer: the brand and "Ir al sitio principal", linked to
  `NEXT_PUBLIC_LANDING_URL` (hidden if it is not set).
- Category filter: horizontal chips on phones, side column on desktop.
- Product card, without border: square image on `mist`, category, name,
  short description, then price with "Disponible" or "Agotado" (HU-02) on
  the left and a compact "Agregar" button (HU-05) on the right; on phones
  the button goes under the price. Flags on the image corner: the discount
  on `leaf`, "Agotado" in `error` on white. With an active promotion: old
  price struck through and the new price.
- No results: "No encontramos productos para «…»" and a button to clear the
  search and filters.

### Product details (`/productos/[id]`)

- Large image, name, category, price, full description and availability.
- Quantity selector (− / +) and "Agregar al carrito" button. If unavailable,
  the button is disabled and reads "No disponible".
- After adding: a short "Agregado al carrito" notice with a "Ver carrito"
  link.

### Cart (`/carrito`)

- Product list: image, name, unit price, quantity selector, subtotal and a
  remove button.
- Estimated total at the bottom, with the note "El total final se confirma
  por WhatsApp".
- "Continuar con el pedido" button. Empty cart: message and a "Ver
  productos" button.

### Checkout (`/checkout`)

- Without a session, asks the customer to sign in or sign up and comes back
  to checkout.
- Products and total summary; customer contact data (name, phone) to
  confirm.
- "Registrar pedido" button. While sending, the button is disabled so the
  order is not duplicated.

### Placed order (`/pedidos/[id]`)

- Success message with the order code.
- Large "Coordinar por WhatsApp" button (with the message already written).
- Short explanation of the next steps: the staff confirms availability,
  payment and delivery over WhatsApp.

### My orders (`/mis-pedidos`)

- List with code, date, estimated total and status (pending, in review,
  confirmed, prepared, delivered, cancelled), each status with its color.

## Forms

- Required fields marked with `*`.
- Validation when leaving the field and on submit; the error appears under
  the field and explains how to fix it ("Ingresá un teléfono de 8 dígitos").
- What the customer typed is never cleared if something fails.

## Responsive

| Width                | Products per row | Filters          |
| -------------------- | ---------------- | ---------------- |
| Phone (< 640 px)     | 2                | Horizontal chips |
| Tablet (640–1024 px) | 3                | Horizontal chips |
| Desktop (> 1024)     | 4                | Side column      |

## States

- **Loading:** skeletons shaped like the cards.
- **Connection error:** "No pudimos cargar los productos. Revisá tu conexión
  e intentá de nuevo" with a "Reintentar" button.
- **No image or it fails to load:** generic image with the brand in blue on
  `mist`, dimmed like the photos when the product is out of stock.

## Accessibility

- WCAG AA contrast; prices and buttons readable on phones.
- Images with an `alt` containing the product name.
- The quantity selector and the cart work with keyboard and screen readers
  (the − / + buttons have accessible names).
- Cart changes are announced ("3 productos en el carrito").

## Open questions

- Exact color codes and a high-quality logo.
- How a promotion is shown on the card (percentage, struck-through price or
  both).
- Which data checkout asks for if home delivery is confirmed.
