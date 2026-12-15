const colones = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

/** Price in colones with a thousands separator, as the ui-spec asks (₡12 500). */
export function formatPrice(amount: number): string {
  return colones.format(amount);
}
