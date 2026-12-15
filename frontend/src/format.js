export function money(value) {
  return new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP" }).format(value);
}
export function dateLabel(date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
