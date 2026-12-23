/**
 * Turns a plain-English request ("automatic SUV under 15 lakh in Chennai") into listing filters.
 * Rule-based and runs in the browser: no AI service involved.
 */
import type { BodyType, Brand, City } from "../types";

export type Filters = Record<string, string | null>;

const BRAND_ALIASES: Record<string, string> = { maruti: "maruti-suzuki", suzuki: "maruti-suzuki", mahindra: "mahindra", tata: "tata", hyundai: "hyundai", honda: "honda", toyota: "toyota", kia: "kia" };
const CITY_ALIASES: Record<string, string> = { bangalore: "bengaluru", bombay: "mumbai", madras: "chennai", kovai: "coimbatore", "new delhi": "delhi", hyd: "hyderabad" };
const BODY_WORDS: [RegExp, string][] = [
  [/\bcompact[\s-]?suvs?\b/, "compact-suv"],
  [/\bhatch(back)?s?\b/, "hatchback"],
  [/\bsedans?\b/, "sedan"],
  [/\b(muvs?|mpvs?|7[\s-]?seaters?|seven seaters?)\b/, "muv"],
  [/\bsuvs?\b/, "suv"],
  [/\b(pickups?|pick-ups?|4x4|off[\s-]?roaders?)\b/, "pickup"],
];
const FUEL_WORDS: [RegExp, string][] = [
  [/\bpetrol\b/, "PETROL"],
  [/\bdiesel\b/, "DIESEL"],
  [/\bcng\b/, "CNG"],
  [/\b(electric|evs?)\b/, "ELECTRIC"],
  [/\bhybrids?\b/, "HYBRID"],
];
const STOP = new Set(
  "a an the i me my we want need looking look for show find get buy some any car cars used second hand in at near around with and or of to under below upto up less than over above more from after since between budget cheap cheapest good family new newest latest low lakh lakhs l k km kms kilometres kilometers driven only owner first please which is are that like a".split(" "),
);

function money(n: string, unit: string | undefined) {
  const v = parseFloat(n);
  if (!unit) return v < 1000 ? Math.round(v * 1e5) : Math.round(v); // "8" means 8 lakh
  if (/^(cr|crore)/.test(unit)) return Math.round(v * 1e7);
  if (/^k/.test(unit)) return Math.round(v * 1e3);
  return Math.round(v * 1e5);
}

export function parseQuery(text: string, ctx: { brands: Brand[]; cities: City[]; bodyTypes: BodyType[] }): Filters {
  let s = ` ${text.toLowerCase().replace(/₹|\brs\.?(?=\s*\d)/g, " ").replace(/,/g, "")} `;
  const f: Filters = {};
  const eat = (re: RegExp) => (s = s.replace(re, " "));
  const UNIT = "(lakhs?|lacs?|l|k|cr|crores?)?";

  // km first so "under 40k km" isn't read as a price
  const km = s.match(/(?:under|below|less than|upto|up to|within)?\s*(\d+(?:\.\d+)?)\s*(k)?\s*(?:km|kms|kilomet(?:er|re)s?)\b/);
  if (km) {
    f.maxKm = String(Math.round(parseFloat(km[1]) * (km[2] ? 1000 : 1)));
    eat(new RegExp(km[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  if (/\blow (km|mileage)\b/.test(s)) {
    f.sort = "km_asc";
    eat(/\blow (km|mileage)\b/);
  }

  const range = s.match(new RegExp(`(?:between\\s*)?(\\d+(?:\\.\\d+)?)\\s*${UNIT}\\s*(?:-|to|and)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}`));
  const under = s.match(new RegExp(`\\b(?:under|below|less than|upto|up to|within|max|budget)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}`));
  const over = s.match(new RegExp(`\\b(?:above|over|more than|min|from)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}(?!\\d)`));
  if (range && !/^(19|20)\d\d$/.test(range[1])) {
    f.minPrice = String(money(range[1], range[2] ?? range[4]));
    f.maxPrice = String(money(range[3], range[4]));
    eat(new RegExp(range[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  } else {
    if (under && !/^(19|20)\d\d$/.test(under[1])) {
      f.maxPrice = String(money(under[1], under[2]));
      eat(new RegExp(under[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    if (over && !/^(19|20)\d\d$/.test(over[1])) {
      f.minPrice = String(money(over[1], over[2]));
      eat(new RegExp(over[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
  }

  const year = s.match(/\b(?:after|since|from|newer than)?\s*((?:19|20)\d\d)\b(?:\s*(?:or|and)\s*(?:newer|later|above))?/);
  if (year) {
    f.minYear = year[1];
    eat(/\b(?:after|since|from|newer than)?\s*(?:19|20)\d\d\b(?:\s*(?:or|and)\s*(?:newer|later|above))?/);
  }

  const fuels = FUEL_WORDS.filter(([re]) => re.test(s)).map(([re, v]) => (eat(re), v));
  if (fuels.length) f.fuelTypes = fuels.join(",");

  const trans: string[] = [];
  if (/\b(automatic|auto)\b/.test(s)) {
    trans.push("AUTOMATIC", "AMT", "CVT", "DCT");
    eat(/\b(automatic|auto)\b/);
  }
  for (const t of ["amt", "cvt", "dct"]) if (new RegExp(`\\b${t}\\b`).test(s)) { if (!trans.includes(t.toUpperCase())) trans.push(t.toUpperCase()); eat(new RegExp(`\\b${t}\\b`)); }
  if (/\bmanual\b/.test(s)) {
    trans.push("MANUAL");
    eat(/\bmanual\b/);
  }
  if (trans.length) f.transmissions = trans.join(",");

  for (const [re, slug] of BODY_WORDS) {
    if (re.test(s)) {
      const b = ctx.bodyTypes.find((x) => x.slug === slug);
      if (b) f.bodyTypeId = b.id;
      eat(re);
      break;
    }
  }

  for (const c of ctx.cities) {
    const names = [c.name.toLowerCase(), ...Object.entries(CITY_ALIASES).filter(([, v]) => v === c.slug).map(([k]) => k)];
    const hit = names.find((n) => new RegExp(`\\b${n}\\b`).test(s));
    if (hit) {
      f.citySlug = c.slug;
      eat(new RegExp(`\\b${hit}\\b`));
      break;
    }
  }

  const brandIds: string[] = [];
  for (const b of ctx.brands) {
    const names = [b.name.toLowerCase(), ...Object.entries(BRAND_ALIASES).filter(([, v]) => v === b.slug).map(([k]) => k)];
    for (const n of names.sort((a, z) => z.length - a.length)) {
      if (new RegExp(`\\b${n}\\b`).test(s)) {
        if (!brandIds.includes(b.id)) brandIds.push(b.id);
        eat(new RegExp(`\\b${n}\\b`, "g"));
      }
    }
  }
  if (brandIds.length) f.brandIds = brandIds.join(",");

  if (/\b(certified|inspected|verified)\b/.test(s)) {
    f.certified = "true";
    eat(/\b(certified|inspected|verified)\b/);
  }
  if (/\b(cheap|cheapest|lowest price|budget)\b/.test(s) && !f.sort) f.sort = "price_asc";
  if (/\b(newest|latest)\b/.test(s) && !f.sort) f.sort = "year_desc";

  const rest = s.split(/[^a-z0-9+:]+/).filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w));
  if (rest.length) f.q = rest.join(" ");

  return f;
}
