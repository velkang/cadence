import { getDiagram, type Diagram } from "@/lib/diagrams";
import { Dumbbell, FigureDrawing, at, gripPoints } from "./diagram-figure";
import { ExerciseAnimation } from "./exercise-animation";
import { placeMarkers } from "@/lib/diagrams/markers";
import { FLOOR, middle, solvePose, topOf, type Point, type Pose } from "@/lib/diagrams/rig";
import type { Cue, Grip } from "@/lib/diagrams/types";

const Marker = ({ point: [x, y], number }: { point: Point; number: number }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    <circle r={8} className="fill-card stroke-ink" strokeWidth={1.5} />
    <text textAnchor="middle" y={3.8} className="fill-ink font-mono text-[11px] font-bold">
      {number}
    </text>
  </g>
);

function Arrow({ from, to, curve, id }: { from: Point; to: Point; curve: number; id: string }) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy);
  if (length < 5) return null;
  const mid = middle(from, to);
  const control: Point = [mid[0] - (dy / length) * curve * 2, mid[1] + (dx / length) * curve * 2];
  const [cx, cy] = [to[0] - control[0], to[1] - control[1]];
  const trim = Math.min(12, length / 3) / (Math.hypot(cx, cy) || 1);
  const tip: Point = [to[0] - cx * trim, to[1] - cy * trim];
  return (
    <path
      d={`M${at([from])} Q${at([control])} ${at([tip])}`}
      className="fill-none stroke-signal"
      strokeWidth={2.5}
      markerEnd={`url(#${id})`}
    />
  );
}

function Panel({
  pose, top, grip, label, cues, from, curve = 0, prop, id,
}: {
  pose: Pose;
  top: number;
  grip: Grip;
  label: string;
  cues: readonly { cue: Cue; number: number }[];
  from?: { points: Point[]; angle: Grip["angle"] };
  curve?: number;
  prop?: Diagram["prop"];
  id: string;
}) {
  const figure = solvePose(pose);
  const front = pose.view === "front";
  const weights = gripPoints(figure, grip);
  return (
    <div className="min-w-0 flex-1 bg-card">
      <p className="label-mono px-3 pt-3 text-ink-2">{label}</p>
      <svg viewBox={`0 ${top} 160 ${FLOOR + 8 - top}`} className="block w-full" aria-hidden>
        <defs>
          <marker id={id} viewBox="0 0 8 8" refX={4} refY={4} markerWidth={4} markerHeight={4} orient="auto">
            <path d="M0 0L8 4L0 8z" className="fill-signal" />
          </marker>
        </defs>
        <FigureDrawing figure={figure} front={front} grip={grip} prop={prop}>
        {from?.points.map((point, i) => (
          <g key={i}>
            <Dumbbell center={point} angle={from.angle} ghost />
            {weights[i] && (front || i === 0) && (
              <Arrow from={point} to={weights[i]} curve={i === 1 ? -curve : curve} id={id} />
            )}
          </g>
        ))}
        </FigureDrawing>
        {placeMarkers(figure, cues, weights, top).map(({ point, number }) => (
          <Marker key={number} point={point} number={number} />
        ))}
      </svg>
    </div>
  );
}

/** The moving figure, then start and finish positions with the path of the weight and numbered form cues. */
export function ExerciseDiagram({ slug, name }: { slug: string; name: string }) {
  const diagram = getDiagram(slug);
  if (!diagram) return null;
  const { start, finish, grip, finishGrip = grip, curve, prop, labels = ["Start", "Finish"] } = diagram;
  const numbered = diagram.cues.map((cue, i) => ({ cue, number: i + 1 }));
  const top = topOf([start, finish]);
  const startWeights = gripPoints(solvePose(start), grip);

  return (
    <figure aria-label={`How to do the ${name}`}>
      <ExerciseAnimation diagram={diagram} />
      <div className="flex gap-px border border-t-0 border-hairline bg-hairline">
        <Panel
          pose={start} top={top} grip={grip} label={labels[0]} prop={prop} id={`${slug}-a`}
          cues={numbered.filter(({ cue }) => cue.on === "start")}
        />
        <Panel
          pose={finish} top={top} grip={finishGrip} label={labels[1]} prop={prop} id={`${slug}-b`} curve={curve}
          from={{ points: startWeights, angle: grip.angle }}
          cues={numbered.filter(({ cue }) => cue.on === "finish")}
        />
      </div>
      <figcaption>
        <ol className="mt-5 space-y-3">
          {numbered.map(({ cue, number }) => (
            <li key={number} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
              <span
                aria-hidden
                className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink font-mono text-[11px] font-bold"
              >
                {number}
              </span>
              {cue.text}
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
