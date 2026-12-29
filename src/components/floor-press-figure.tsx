/** Drawn here because the illustration package has no floor press. */
export function FloorPressFigure({ name, size }: { name: string; size: number }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`${name} illustration`}
      className="inline-block shrink-0 align-middle text-ink"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 94h108" strokeWidth="2" />
      <circle cx="20" cy="82" r="8" fill="currentColor" stroke="none" />
      <path d="M34 85h34" strokeWidth="12" />
      <path d="M70 86L88 62L98 89h8" strokeWidth="7" />
      <path d="M38 80V46" strokeWidth="6" />
      <path d="M28 42h20" strokeWidth="4" />
      <path d="M27 34v16M49 34v16" strokeWidth="7" />
    </svg>
  );
}
