/**
 * Milo — the eSIMDealer.net envelope mascot (v5, 2026-12-09).
 *
 * One friendly hand-built inline-SVG character: a blue envelope (site
 * palette) with a letter peeking out, a green seal, a smile, and a
 * waving arm. No image files, no external assets, no sounds.
 *
 * Gentle CSS animation only (soft bob, blink, wave) — disabled entirely
 * under prefers-reduced-motion. Used ONLY where it adds delight:
 * the "No Emails Yet!" empty-inbox state. If it ever looks cluttered
 * or childish, remove the usage, not the component.
 */

export type MascotMood = "happy" | "celebrating";

export function Mascot({
  mood = "happy",
  className = "h-28 w-28",
  label = "Milo, the eSIMDealer mail mascot",
}: {
  mood?: MascotMood;
  className?: string;
  label?: string;
}) {
  const celebrating = mood === "celebrating";
  return (
    <span
      role="img"
      aria-label={label}
      className={`relative inline-block ${className}`}
      style={{ lineHeight: 0 }}
    >
      {/* soft ground shadow */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 h-2.5 w-3/5 -translate-x-1/2 rounded-full bg-[#0a2a52]/15 blur-[3px] dark:bg-black/40"
      />
      <svg
        viewBox="0 0 200 190"
        className="h-full w-full overflow-visible"
        style={{ animation: "mascot-bob 3.4s ease-in-out infinite" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="milo-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4db2ff" />
            <stop offset="100%" stopColor="#0b6ae0" />
          </linearGradient>
          <linearGradient id="milo-letter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dcecfb" />
          </linearGradient>
        </defs>

        {/* waving arm (behind body, pivots at the shoulder) */}
        <g
          style={{
            transformBox: "fill-box",
            transformOrigin: "12% 88%",
            animation: "mascot-wave 2.6s ease-in-out infinite",
          }}
        >
          <path
            d="M152 108 C 172 100, 184 82, 187 58"
            fill="none"
            stroke="#0b6ae0"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle cx="188" cy="50" r="12" fill="#0b6ae0" />
          <circle cx="183" cy="41" r="3.6" fill="#ffffff" opacity="0.9" />
          <circle cx="192" cy="41" r="3.6" fill="#ffffff" opacity="0.9" />
          <circle cx="188" cy="50" r="3.6" fill="#ffffff" opacity="0.9" />
        </g>

        {/* letter peeking out of the envelope */}
        <rect x="52" y="8" width="96" height="66" rx="10" fill="url(#milo-letter)" />
        <rect x="66" y="24" width="68" height="7" rx="3.5" fill="#9db8d4" opacity="0.7" />
        <rect x="66" y="38" width="48" height="7" rx="3.5" fill="#9db8d4" opacity="0.55" />

        {/* envelope body */}
        <rect x="26" y="58" width="148" height="104" rx="16" fill="url(#milo-body)" />
        {/* envelope flap lines */}
        <path
          d="M30 66 L100 116 L170 66"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M100 116 L100 158"
          fill="none"
          stroke="#0b6ae0"
          strokeOpacity="0.18"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* face — eyes blink, smile widens when celebrating */}
        <g
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: "mascot-blink 4.6s ease-in-out infinite",
          }}
        >
          <ellipse cx="78" cy="122" rx="7" ry="8.5" fill="#0a2a52" />
          <ellipse cx="122" cy="122" rx="7" ry="8.5" fill="#0a2a52" />
          <circle cx="80.5" cy="119" r="2.4" fill="#ffffff" />
          <circle cx="124.5" cy="119" r="2.4" fill="#ffffff" />
        </g>
        {celebrating ? (
          <path
            d="M82 136 Q100 154 118 136"
            fill="none"
            stroke="#0a2a52"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M86 134 Q100 146 114 134"
            fill="none"
            stroke="#0a2a52"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
        {/* cheeks */}
        <circle cx="64" cy="136" r="6" fill="#ff9db1" opacity="0.55" />
        <circle cx="136" cy="136" r="6" fill="#ff9db1" opacity="0.55" />

        {/* green wax seal — the site's green accent, bottom-right of the envelope */}
        <circle cx="156" cy="146" r="12" fill="#22b14c" />
        <circle cx="156" cy="146" r="12" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.5" />
        <path
          d="M150.5 146 l4 4 L162 141.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* celebrating sparkles */}
        {celebrating && (
          <g fill="#22b14c">
            <path d="M36 52 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
            <path d="M164 40 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 z" />
          </g>
        )}
      </svg>
    </span>
  );
}
