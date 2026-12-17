// Artwork is presentation-only; the movie catalog, seats and ratings come from MongoDB.
import nile from "./assets/beyond-the-nile.webp";
import cairo from "./assets/midnight-in-cairo.webp";
import orbit from "./assets/the-last-orbit.webp";
import storm from "./assets/sandstorm-protocol.webp";
import glass from "./assets/the-glass-city.webp";
import echoes from "./assets/echoes-of-alexandria.webp";
import wings from "./assets/little-wings.webp";
import table from "./assets/a-table-for-two.webp";
import downtown from "./assets/cinema-downtown.webp";
import marina from "./assets/cinema-marina.webp";

const titles = new Map([
  ["beyond the nile", nile], ["midnight in cairo", cairo], ["the last orbit", orbit],
  ["sandstorm protocol", storm], ["the glass city", glass], ["echoes of alexandria", echoes],
  ["little wings", wings], ["a table for two", table]
]);
const venues = new Map([["cinematko demo downtown", downtown], ["cinematko demo marina", marina]]);
const teaserFiles = import.meta.glob("./assets/teasers/*.mp4", { eager: true, query: "?url", import: "default" });
const key = value => String(value || "").trim().toLowerCase();
export const demoPoster = title => titles.get(key(title));
export const demoCinema = name => venues.get(key(name));
export function demoTeaser(title) {
  if (!demoPoster(title)) return undefined;
  return teaserFiles["./assets/teasers/" + key(title).replaceAll(" ", "-") + ".mp4"];
}
export function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}
