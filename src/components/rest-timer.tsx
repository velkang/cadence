import { IconClock } from "./icons";

const ADJUST = "press-amber label-mono flex min-h-11 items-center justify-center border border-board-line text-board-ink";

export function RestTimer({
  display,
  onAdjust,
  onSet,
  onSkip,
}: {
  display: string;
  onAdjust: (seconds: number) => void;
  onSet: (seconds: number) => void;
  onSkip: () => void;
}) {
  return (
    <section
      aria-label="Rest timer"
      className="border border-hairline bg-board p-5 text-board-ink"
    >
      <div className="flex items-center gap-4">
        <span className="text-amber">
          <IconClock size={24} />
        </span>
        <div role="timer">
          <p className="label-mono text-board-ink/70">Rest</p>
          <p className="tnum font-mono text-4xl leading-tight font-bold text-amber">{display}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {[60, 90].map((seconds) => (
          <button key={seconds} type="button" onClick={() => onSet(seconds)} aria-label={`Rest ${seconds} seconds`} className={ADJUST}>
            {seconds}s
          </button>
        ))}
        <button type="button" onClick={() => onAdjust(-15)} className={ADJUST}>
          −15s
        </button>
        <button type="button" onClick={() => onAdjust(15)} className={ADJUST}>
          +15s
        </button>
        <button type="button" onClick={onSkip} className={`${ADJUST} font-bold !text-amber`}>
          Skip
        </button>
      </div>
    </section>
  );
}
