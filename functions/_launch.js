// Launch prices for Stan Kisilu's pieces, chosen by detail and complexity ($1,000 to $2,500).
// They only fill a price that is still empty (or the old $500 on The Big Five), once.
// After that, the price in the dashboard is always the one that counts.
import { now } from "./_lib.js";
export const LAUNCH_PRICES = {
  "standing-lion-life-size": 2500,
  "the-great-migration": 2400,
  "pride-and-buffalo": 2200,
  "the-buffalo-hunt-study": 2000,
  "the-big-five-of-africa": 1800,
  "under-the-acacia": 1800,
  "leopards-on-the-branch": 1600,
  "sleeping-lion": 1500,
  "lions-on-the-branch": 1500,
  "prowling-cheetah": 1300,
  "cape-buffalo": 1250,
  "standing-antelope": 1100
};
const needs = (w) => LAUNCH_PRICES[w.id] && (w.price == null || (w.id === "the-big-five-of-africa" && w.price === 500));

export async function launchPrices(DB, works, request) {
  const done = await DB.prepare("SELECT value FROM settings WHERE key = 'launch_prices'").first();
  if (done) return works;
  const todo = works.filter(needs);
  // A test copy (something.project.pages.dev) shares the live database, so it shows the prices without saving them.
  const preview = /^[^.]+\.[^.]+\.pages\.dev$/.test(new URL(request.url).hostname);
  if (!preview) {
    const save = todo.map((w) => DB.prepare("UPDATE artworks SET data = json_set(data, '$.price', ?), updated_at = ? WHERE id = ?").bind(LAUNCH_PRICES[w.id], now(), w.id));
    await DB.batch([...save, DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('launch_prices', ?)").bind(now())]);
  }
  return works.map((w) => (needs(w) ? { ...w, price: LAUNCH_PRICES[w.id] } : w));
}
