export function Solari({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={`relative inline-block tnum ${className ?? ""}`}
      style={{ perspective: "600px" }}
      aria-label={value}
    >
      <span key={value} aria-hidden className="solari-flip inline-block">
        {value}
      </span>
    </span>
  );
}
