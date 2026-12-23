/**
 * The JaiOS brand mark: a small browser window with a prompt. The tile follows the
 * surrounding ink and the title bar follows the OS accent colour.
 * Mirrored in app/icon.svg, which `pnpm generate:icons` turns into the PNG icons.
 */
export function JaiLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="currentColor" />
      <path d="M4 17v-1A12 12 0 0 1 16 4h16a12 12 0 0 1 12 12v1Z" className="fill-accent" />
      <circle cx="14" cy="11" r="2.2" fill="#fff" />
      <circle cx="21" cy="11" r="2.2" fill="#fff" />
      <path
        d="m14 24 6 6-6 6M25 36h9"
        className="stroke-bg"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
