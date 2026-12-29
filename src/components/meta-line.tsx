/** Short facts in a row. Lines break between facts, never inside one. */
export function MetaLine({
  items,
  className = "",
}: {
  items: readonly (string | null | undefined | false)[];
  className?: string;
}) {
  const shown = items.filter((item): item is string => Boolean(item));
  return (
    <p className={`label-mono flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {shown.map((item) => (
        <span key={item} className="whitespace-nowrap">
          {item}
        </span>
      ))}
    </p>
  );
}
