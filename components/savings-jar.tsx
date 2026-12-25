"use client";

import { useId } from "react";

interface SavingsJarProps {
  savedPaise: number;
  goalPaise: number;
  pulseKey: number;
  ariaLabel: string;
}

const COIN_ROWS: { y: number; xs: number[] }[] = [
  { y: 128, xs: [100, 160, 220] },
  { y: 166, xs: [130, 190] },
  { y: 204, xs: [100, 160, 220] },
  { y: 242, xs: [130, 190] },
  { y: 280, xs: [100, 160, 220] },
];

function Coin({
  cx,
  cy,
  r = 21,
}: {
  cx: number;
  cy: number;
  r?: number;
}) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#F2A33A"
        stroke="#1B1B45"
        strokeWidth="4"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r - 7}
        fill="#F7B653"
        stroke="#1B1B45"
        strokeWidth="1.8"
        opacity="0.58"
      />
      <text
        x={cx}
        y={cy + r * 0.31}
        textAnchor="middle"
        fontSize={r * 0.95}
        fontWeight="800"
        fill="#1B1B45"
        aria-hidden="true"
        style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
      >
        ₹
      </text>
    </g>
  );
}

/**
 * A real illustrated savings jar: layered SVG coins, a clip-path interior and
 * a CSS fill transition. The fill is a visual aid only — the numeric ledger
 * above/beside it remains the source of truth.
 */
export function SavingsJar({
  savedPaise,
  goalPaise,
  pulseKey,
  ariaLabel,
}: SavingsJarProps) {
  const clipId = `jar-clip-${useId().replace(/:/g, "")}`;

  const fraction =
    goalPaise > 0 ? Math.min(1, Math.max(0, savedPaise / goalPaise)) : 0;
  const visualFraction =
    savedPaise > 0 ? Math.max(0.045, fraction) : 0;
  const fillTop = 306 - visualFraction * 200;

  return (
    <svg
      viewBox="0 0 320 340"
      className="mx-auto block h-auto w-full max-w-[292px] overflow-visible"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M112 72 L112 90 C76 106 60 140 60 176 L60 264 C60 292 80 311 108 311 L212 311 C240 311 260 292 260 264 L260 176 C260 140 244 106 208 90 L208 72 Z" />
        </clipPath>
      </defs>

      {/* a warm shadow that grounds the jar on the paper */}
      <ellipse cx="160" cy="323" rx="106" ry="12" fill="#1B1B45" opacity="0.12" />

      {/* jar body */}
      <path
        d="M108 64 L108 82 C70 100 54 136 54 176 L54 266 C54 298 78 320 110 320 L210 320 C242 320 266 298 266 266 L266 176 C266 136 250 100 212 82 L212 64 Z"
        fill="#FFFDF8"
        stroke="#1B1B45"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      <g clipPath={`url(#${clipId})`}>
        {/* the pile rises with a slow, calm transition */}
        <g
          style={{
            transform: `translateY(${fillTop - 100}px)`,
            transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <rect x="54" y="100" width="220" height="240" fill="#F7C873" />
          <rect
            x="54"
            y="100"
            width="220"
            height="7"
            fill="#F2A33A"
            opacity="0.55"
          />
          {COIN_ROWS.flatMap((row) =>
            row.xs.map((cx) => (
              <Coin key={`${row.y}-${cx}`} cx={cx} cy={row.y} />
            )),
          )}
        </g>

        {/* one coin drops through the neck after a skip */}
        {pulseKey > 0 ? (
          <g key={pulseKey} className="jar-drop-coin">
            <Coin cx={160} cy={274} r={22} />
          </g>
        ) : null}

        {/* glass highlights */}
        <path
          d="M82 148 C76 174 76 222 84 252"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.58"
        />
        <path
          d="M258 152 C262 188 260 236 252 266"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.42"
        />
      </g>

      {/* crisp outline over the contents */}
      <path
        d="M108 64 L108 82 C70 100 54 136 54 176 L54 266 C54 298 78 320 110 320 L210 320 C242 320 266 298 266 266 L266 176 C266 136 250 100 212 82 L212 64"
        fill="none"
        stroke="#1B1B45"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* neck ring and lid */}
      <rect
        x="99"
        y="34"
        width="122"
        height="36"
        rx="12"
        fill="#F2A33A"
        stroke="#1B1B45"
        strokeWidth="5.5"
      />
      <path
        d="M115 45 H161"
        stroke="#FFFBF2"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.74"
      />
      <path
        d="M108 69 H212"
        stroke="#1B1B45"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* tiny hand-drawn glint on the neck */}
      <path
        d="M278 98 l5 -7 M285 106 l8 -2 M273 115 l2 -8"
        stroke="#1B1B45"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.38"
      />
    </svg>
  );
}
