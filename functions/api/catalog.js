// GET /api/catalog : everything the public site needs, in one request.
import { json, db, getSite, list, publicItem } from "../_lib.js";
import { launchPrices } from "../_launch.js";

export async function onRequestGet({ env, request }) {
  try {
    const DB = await db(env);
    const [site, artists, stored] = await Promise.all([getSite(DB), list(DB, "artists"), list(DB, "artworks")]);
    const artworks = await launchPrices(DB, stored, request);
    // formAccessKey stays: Web3Forms keys are public by design and the browser sends the email copy.
    const works = site.showDrafts ? artworks : artworks.filter((w) => !w.draft);   // hidden drafts never leave the server
    return json({ site, artists: artists.map(publicItem), artworks: works.map(publicItem) });
  } catch (e) {
    return json({ error: "catalog unavailable" }, 503);
  }
}
