import { assetUrl } from "@/lib/catalog";

export function ExerciseFigure({
  slug,
  name,
  size = 120,
  cycling = true,
}: {
  slug: string;
  name: string;
  size?: number;
  cycling?: boolean;
}) {
  const frames = [1, 2, 3] as const;
  return (
    <span
      className="relative inline-block shrink-0 overflow-hidden align-middle"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${name} illustration sequence`}
    >
      {frames.map((f, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={f}
          src={assetUrl(slug, f)}
          alt=""
          width={512}
          height={512}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain fig-ink"
          style={
            cycling
              ? {
                  animation: "fig-cycle 1.8s linear infinite",
                  animationDelay: `${-0.6 * i}s`,
                }
              : { opacity: f === 2 ? 1 : 0 }
          }
        />
      ))}
    </span>
  );
}
