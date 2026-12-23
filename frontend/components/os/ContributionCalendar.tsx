import type { ContributionDay } from "@/lib/github-contributions";

const CELL = 8;
const STEP = 10;
/** Room above the cells for the month names. */
const TOP = 12;
/** Room beside the cells for the weekday names. */
const LEFT = 24;
const DAYS_PER_WEEK = 7;
/** Room for a month name that starts over the last week. */
const RIGHT = 8;

const WEEKDAYS = [
  { label: "Mon", row: 1 },
  { label: "Wed", row: 3 },
  { label: "Fri", row: 5 },
];

const LEVEL_CLASSES = [
  "fill-transparent stroke-ink/25",
  "fill-green-500/30 stroke-green-500/40",
  "fill-green-500/55 stroke-green-500/60",
  "fill-green-500/80 stroke-green-500/80",
  "fill-green-500 stroke-green-500",
];

function Cell({ x, y, level }: { x: number; y: number; level: number }) {
  return (
    <rect
      x={x + 0.5}
      y={y + 0.5}
      width={CELL}
      height={CELL}
      rx={1.5}
      strokeWidth={0.8}
      className={LEVEL_CLASSES[level]}
    />
  );
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("en", { ...options, timeZone: "UTC" });
}

/** Recent activity laid out like the calendar on a GitHub profile: one column per week. */
export function ContributionCalendar({ days }: { days: ContributionDay[] }) {
  const firstWeekday = new Date(days[0].date).getUTCDay();
  const cells = days.map((day, i) => ({
    ...day,
    x: LEFT + Math.floor((firstWeekday + i) / DAYS_PER_WEEK) * STEP,
    y: TOP + ((firstWeekday + i) % DAYS_PER_WEEK) * STEP,
  }));
  const lastCell = cells[cells.length - 1];
  const monthStarts = cells.filter(({ date }) => date.endsWith("-01"));

  return (
    <div className="rounded-lg border border-ink/20 p-1.5">
      {/* Reversed so that, when it has to scroll, it opens on the latest days. */}
      <div className="flex flex-row-reverse overflow-x-auto">
        <svg
          aria-hidden
          width={lastCell.x + STEP + RIGHT}
          height={TOP + DAYS_PER_WEEK * STEP}
          className="mx-auto block shrink-0 fill-ink text-[9px]"
        >
          {monthStarts.map(({ date, x }) => (
            <text key={date} x={x} y={8}>
              {formatDate(date, { month: "short" })}
            </text>
          ))}
          {WEEKDAYS.map(({ label, row }) => (
            <text key={label} y={TOP + row * STEP + CELL}>
              {label}
            </text>
          ))}
          {cells.map(({ date, x, y, level }) => (
            <Cell key={date} x={x} y={y} level={level} />
          ))}
        </svg>
      </div>
      <div className="mt-1 flex items-center justify-between text-[9px] leading-none text-muted">
        <span>
          {formatDate(days[0].date, { month: "short", day: "numeric" })} –{" "}
          {formatDate(lastCell.date, { month: "short", day: "numeric" })}
        </span>
        <div aria-hidden className="flex items-center gap-1">
          Less
          <svg width={LEVEL_CLASSES.length * 8} height={8} viewBox={`0 0 ${LEVEL_CLASSES.length * STEP} ${STEP}`}>
            {LEVEL_CLASSES.map((_, level) => (
              <Cell key={level} x={level * STEP} y={0} level={level} />
            ))}
          </svg>
          More
        </div>
      </div>
    </div>
  );
}
