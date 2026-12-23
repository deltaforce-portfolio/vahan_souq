/**
 * Sample 260-point PDI report for /sample-report. EVERYTHING here is illustrative: the car, readings, codes and notes
 * are made up to show what a report looks like, and the page labels them "sample" wherever they appear.
 * No prices, stats or reviews. Checkpoint results come from the landing page's SAMPLE_FLAGS so the two pages agree.
 */
import { CHECKPOINTS, MODULES, SAMPLE_FLAGS, SAMPLE_PAINT } from "../landing/content";

export { CHECKPOINTS, SAMPLE_PAINT };

/** The page saved as a PDF. After changing the sample report, rebuild it with `npm run report:pdf`. */
export const REPORT_PDF = "/vahan-souq-sample-report.pdf";

export type Result = "pass" | "attention" | "fail";

export function resultOf(n: number): Result {
  const f = SAMPLE_FLAGS[n];
  return f === "fail" ? "fail" : f === "warn" ? "attention" : "pass";
}

/** Report cover sheet. Registration and VIN are masked on purpose: this is not a real car. */
export const REPORT_META: { label: string; value: string }[] = [
  { label: "Report no.", value: "VS-PDI-SAMPLE" },
  { label: "Date", value: "12 Dec 2026 (sample)" },
  { label: "Service", value: "Used car PDI" },
  { label: "Vehicle", value: "2021 Hyundai Creta SX Diesel" },
  { label: "Transmission", value: "6-speed manual" },
  { label: "Fuel", value: "Diesel" },
  { label: "Odometer", value: "42,180 km" },
  { label: "Registration", value: "XX 00 XX 0000" },
  { label: "Location", value: "Used-car dealer's yard" },
  { label: "Engineer", value: "Sample engineer" },
];

type Check = { n: number; name: string; note?: string };
export type ReportModule = { title: string; from: number; to: number; summary: string; checks: Check[] };

/** The seven modules with the checkpoint numbers each one covers (1-260) and a few named checkpoints. */
const BLOCKS: { from: number; to: number; summary: string; checks: Check[] }[] = [
  {
    from: 1,
    to: 60,
    summary: "Body straight overall. One door has likely been repainted.",
    checks: [
      { n: 3, name: "Bonnet alignment and gaps" },
      { n: 14, name: "Front bumper", note: "Scuffs on the lower-left corner; paint not broken through. Cosmetic." },
      { n: 22, name: "Windscreen and glass" },
      { n: 29, name: "Headlamp and tail-lamp lenses" },
      { n: 37, name: "Rear-right door paint depth", note: "264 µm against about 116 µm on the other panels: likely repainted. Ask the seller why." },
      { n: 38, name: "Rear-right door panel gaps", note: "Gap to the rear quarter panel slightly wider at the top, in line with the repaint. No structural signs found." },
      { n: 52, name: "Roof and pillars" },
    ],
  },
  {
    from: 61,
    to: 130,
    summary: "Fluids fine. One oil seepage to fix.",
    checks: [
      { n: 64, name: "Engine oil level and condition" },
      { n: 71, name: "Coolant level and condition" },
      { n: 78, name: "Drive belt" },
      { n: 85, name: "Battery terminals and charging" },
      { n: 91, name: "Oil seepage around the engine", note: "Fresh oil seepage at the valve cover gasket, rear side. Have it fixed before you pay, or agree who pays for it." },
      { n: 104, name: "Turbo hoses and intercooler pipes" },
      { n: 118, name: "Engine mounts" },
    ],
  },
  {
    from: 131,
    to: 160,
    summary: "No stored codes. One pending code to recheck.",
    checks: [
      { n: 132, name: "Malfunction indicator lamp (MIL)" },
      { n: 138, name: "Stored fault codes" },
      { n: 152, name: "Pending fault codes", note: "P0420 pending: catalyst efficiency below threshold. Not confirmed; recheck after a longer drive." },
      { n: 157, name: "Readiness monitors" },
    ],
  },
  {
    from: 161,
    to: 200,
    summary: "No rust, leaks or worn parts found underneath.",
    checks: [
      { n: 163, name: "Chassis rails and floor pan" },
      { n: 171, name: "Front shock absorbers" },
      { n: 178, name: "Suspension bushes and links" },
      { n: 186, name: "Steering rack and tie-rod ends" },
      { n: 194, name: "Exhaust system and mounts" },
    ],
  },
  {
    from: 201,
    to: 230,
    summary: "Everything works. One slow window.",
    checks: [
      { n: 203, name: "Power windows", note: "Rear-right window is slow going up. Likely the motor or regulator; get it checked." },
      { n: 209, name: "Air conditioning, cooling at the vents" },
      { n: 214, name: "Infotainment, speakers and reversing camera" },
      { n: 219, name: "Warning lamps at start-up" },
      { n: 225, name: "Seats, seat belts and airbag lamp" },
    ],
  },
  {
    from: 231,
    to: 250,
    summary: "Brakes fine. One tyre needs replacing.",
    checks: [
      { n: 231, name: "Front-left tyre condition", note: "12 mm cut in the sidewall. Replace the tyre before regular driving." },
      { n: 236, name: "Tread depth and wear pattern" },
      { n: 240, name: "Tyre age (DOT codes)" },
      { n: 244, name: "Brake discs and pads" },
      { n: 249, name: "Handbrake" },
    ],
  },
  {
    from: 251,
    to: 260,
    summary: "Drives straight, shifts cleanly, no noises.",
    checks: [
      { n: 251, name: "Cold start and idle" },
      { n: 254, name: "Clutch and gearshifts" },
      { n: 256, name: "Straight-line tracking and braking" },
      { n: 258, name: "Noises over bumps" },
      { n: 260, name: "Steering return and alignment" },
    ],
  },
];

export const REPORT_MODULES: ReportModule[] = BLOCKS.map((b, i) => ({ title: MODULES[i].title, ...b }));

export function countResults(from = 1, to = CHECKPOINTS) {
  const t = { pass: 0, attention: 0, fail: 0, checked: to - from + 1 };
  for (let n = from; n <= to; n++) t[resultOf(n)]++;
  return t;
}

/** Every flagged checkpoint with its module, for the summary's "to act on" list. */
export const FLAGGED = REPORT_MODULES.flatMap((m) => m.checks.filter((c) => resultOf(c.n) !== "pass").map((c) => ({ ...c, module: m.title, result: resultOf(c.n) })));

/** Sample OBD-II scan. */
export const OBD = {
  mil: "Off",
  stored: [] as { code: string; text: string }[],
  pending: [{ code: "P0420", text: "Catalyst system efficiency below threshold (bank 1)" }],
  readiness: [
    { label: "Misfire", ready: true },
    { label: "Fuel system", ready: true },
    { label: "Components", ready: true },
    { label: "Catalyst", ready: false },
    { label: "Exhaust gas sensor", ready: true },
    { label: "EGR system", ready: true },
  ],
  readings: [
    { label: "Battery at rest", value: "12.6 V" },
    { label: "Charging at idle", value: "14.1 V" },
    { label: "Coolant at test end", value: "89 °C" },
  ],
};

/** Sample tyre readings. DOT = week and year of manufacture. */
export const TYRES: { position: string; tread: string; dot: string; wear: string; n?: number; note?: string }[] = [
  { position: "Front left", tread: "5.8 mm", dot: "09/21", wear: "Even", n: 231, note: "12 mm sidewall cut" },
  { position: "Front right", tread: "5.9 mm", dot: "09/21", wear: "Even" },
  { position: "Rear left", tread: "6.4 mm", dot: "09/21", wear: "Even" },
  { position: "Rear right", tread: "6.3 mm", dot: "10/21", wear: "Even" },
  { position: "Spare", tread: "7.9 mm", dot: "10/21", wear: "Unused" },
];

export const BRAKES: { label: string; value: string }[] = [
  { label: "Front pads", value: "About 60% left" },
  { label: "Rear shoes", value: "Good" },
  { label: "Front discs", value: "Smooth, no lip" },
  { label: "Handbrake", value: "Holds on a slope" },
];

/** Sample road-test log. */
export const ROAD_TEST = {
  route: "About 8 km of city traffic and a short open stretch",
  notes: [
    { title: "Start and idle", body: "Started first time from cold. Idle steady, no smoke at the tailpipe." },
    { title: "Clutch and gears", body: "Clutch bites mid-travel. All six gears and reverse engage cleanly, no grinding." },
    { title: "Engine", body: "Pulls evenly through the rev range. No warning lamps came on during the drive." },
    { title: "Steering and tracking", body: "Tracks straight with hands light on the wheel. Steering returns to centre." },
    { title: "Brakes", body: "Stops straight with no pulling, judder or noise." },
    { title: "Suspension", body: "No knocks or rattles over speed breakers and rough patches." },
  ],
};
