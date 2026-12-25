export function EkPalLogo() {
  return (
    <div className="flex items-center gap-3">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <rect
            x="2"
            y="2"
            width="44"
            height="44"
            rx="14"
            fill="#F2A33A"
            stroke="#1B1B45"
            strokeWidth="3"
          />
          <path
            d="M18 14h12M19 14v4c-4 2-6 5-6 9v5c0 4 3 6 6 6h10c3 0 6-2 6-6v-5c0-4-2-7-6-9v-4"
            fill="#FFFBF2"
            stroke="#1B1B45"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="24"
            cy="29.5"
            r="4.4"
            fill="#F2A33A"
            stroke="#1B1B45"
            strokeWidth="2"
          />
          <path
            d="M24 26.8v5.4M22.2 28.8h3.6M22.2 30.8h3.6"
            stroke="#1B1B45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-[1.62rem] font-semibold tracking-[-0.025em] text-ink">
          Ek Pal
        </span>
        <span className="mt-1 block text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-ink-soft sm:text-[10px] sm:tracking-[0.2em]">
          एक पल
          <span className="hidden min-[360px]:inline">
            {" "}
            · take one pause
          </span>
        </span>
      </span>
    </div>
  );
}
