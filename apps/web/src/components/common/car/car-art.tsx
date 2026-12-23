import { cn } from "@/lib/utils/format";

/** Maps a listing's paint name ("Solid Fire Red", "Polar White") to a display colour. */
export function paintHex(colour: string | null | undefined): string {
  const c = (colour ?? "").toLowerCase();
  const rules: [RegExp, string][] = [
    [/white|pearl|polar|arctic/, "#f2f2f0"],
    [/red|fire|flame|fiery|sportin/, "#c8352b"],
    [/teal/, "#1f6f73"],
    [/blue|nexa|tornado/, "#2c56a0"],
    [/black|midnight|phantom|obsidian/, "#1d1d20"],
    [/beige|khaki/, "#a89a7c"],
    [/grey|gray|titan|gravity|magma/, "#6f7277"],
  ];
  return rules.find(([re]) => re.test(c))?.[1] ?? "#b9bcc0";
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/**
 * Side-profile car illustration (stand-in until listings have photos). Facing right.
 * Gradient ids are derived from the colour, so identical cars share identical defs.
 */
export function CarArt({ paint = "#f2f2f0", className, title }: { paint?: string; className?: string; title?: string }) {
  const id = `ca${paint.slice(1)}`;
  const light = paint === "#f2f2f0";
  return (
    <svg viewBox="20 60 620 224" className={cn("w-full", className)} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(paint, 0.55)} />
          <stop offset="0.35" stopColor={light ? "#ffffff" : shade(paint, 0.12)} />
          <stop offset="0.7" stopColor={paint} />
          <stop offset="1" stopColor={shade(paint, light ? -0.18 : -0.35)} />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3d44" />
          <stop offset="0.55" stopColor="#141518" />
          <stop offset="1" stopColor="#24262b" />
        </linearGradient>
        <radialGradient id={`${id}r`}>
          <stop offset="0" stopColor="#e9e9e9" />
          <stop offset="1" stopColor="#9a9a9a" />
        </radialGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="335" cy="244" rx="290" ry="12" fill="#000" opacity="0.18" />
      <ellipse cx="335" cy="240" rx="240" ry="6" fill="#000" opacity="0.22" />

      {/* body */}
      <path
        d="M52 198c0-18 9-30 30-34l92-16c22-30 62-58 118-62l122-2c34 0 58 10 80 30l40 34 64 12c22 4 34 18 34 36v20c0 8-6 14-14 14H66c-8 0-14-6-14-14z"
        fill={`url(#${id}b)`}
        stroke={shade(paint, -0.3)}
        strokeOpacity="0.35"
      />
      {/* greenhouse */}
      <path d="M190 150c20-28 54-48 100-50h56v50z" fill={`url(#${id}g)`} />
      <path d="M358 100h52c26 0 46 9 62 24l28 26h-142z" fill={`url(#${id}g)`} />
      <path d="M205 146c18-22 44-36 80-38" stroke="#fff" strokeOpacity="0.25" strokeWidth="3" fill="none" />
      {/* pillar + mirror */}
      <rect x="346" y="100" width="12" height="50" fill={shade(paint, -0.25)} />
      <path d="M488 140c8-6 18-6 22 0v8h-24z" fill="#16171a" />
      {/* shoulder + sill lines */}
      <path d="M86 168h510" stroke="#fff" strokeOpacity={light ? 0.9 : 0.35} strokeWidth="2.5" />
      <path d="M100 216h470" stroke={shade(paint, -0.4)} strokeOpacity="0.35" strokeWidth="2" />
      {/* doors */}
      <path d="M352 152v62M232 152l-8 62M470 152l6 54" stroke={shade(paint, -0.45)} strokeOpacity="0.4" strokeWidth="1.6" fill="none" />
      <rect x="300" y="166" width="22" height="5" rx="2.5" fill={shade(paint, -0.4)} opacity="0.6" />
      <rect x="420" y="166" width="22" height="5" rx="2.5" fill={shade(paint, -0.4)} opacity="0.6" />
      {/* lights */}
      <path d="M596 170c12 1 22 6 26 14l-30 2z" fill="#fffbe8" stroke="#d4d4d4" />
      <path d="M54 176c6-4 14-6 22-6v14H54z" fill="#d6402f" />
      {/* bumpers */}
      <rect x="586" y="212" width="40" height="10" rx="5" fill="#1b1c1f" opacity="0.85" />
      <rect x="48" y="212" width="40" height="10" rx="5" fill="#1b1c1f" opacity="0.85" />

      {/* wheels */}
      {[170, 506].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 58} 230a58 58 0 0 1 116 0z`} fill="#121214" />
          <circle cx={cx} cy="230" r="46" fill="#151517" />
          <circle cx={cx} cy="230" r="46" fill="none" stroke="#2a2b2f" strokeWidth="6" strokeDasharray="4 5" />
          <circle cx={cx} cy="230" r="30" fill="#d6402f" />
          <circle cx={cx} cy="230" r="24" fill={`url(#${id}r)`} />
          {[0, 72, 144, 216, 288].map((a) => (
            <rect key={a} x={cx - 3} y="208" width="6" height="22" rx="3" fill="#2b2c30" transform={`rotate(${a} ${cx} 230)`} />
          ))}
          <circle cx={cx} cy="230" r="7" fill="#d6402f" />
        </g>
      ))}
    </svg>
  );
}
