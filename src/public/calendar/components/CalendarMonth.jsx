import config from "../data/calendarConfig.json" with { type: "json" };
import {
  getMonthGrid,
  getWeekdayLabels,
  isToday,
  MONTH_NAMES,
} from "../utils/calendarUtils.js";

function dayColor(weekday, settings, theme) {
  if (weekday === 0 && settings.highlightSundays) return theme.accent;
  if (weekday === 6 && settings.highlightSaturdays) return theme.saturday;
  return theme.ink;
}

export default function CalendarMonth({
  year,
  month,
  settings,
  compact = false,
  compactPortrait = false,
}) {
  const weekStartsOn = settings.weekStartsOn === "monday" ? 1 : 0;
  const { cells, rowCount, daysInMonth } = getMonthGrid(
    year,
    month,
    weekStartsOn,
  );
  const weekdays = getWeekdayLabels(weekStartsOn);
  const theme =
    config.themesById[settings.theme] || config.themesById.minimal;

  const headingTitleClass = compact
    ? compactPortrait
      ? "font-[family-name:var(--font-display)] font-bold leading-[1.1] tracking-normal whitespace-nowrap text-[clamp(7px,2vw,10px)] md:text-[clamp(8px,1.1vw,12px)]"
      : "font-[family-name:var(--font-display)] font-bold leading-[1.1] tracking-normal whitespace-nowrap text-[clamp(6px,1.5vw,9px)] md:text-[clamp(7px,0.93vw,11px)]"
    : "font-[family-name:var(--font-display)] font-medium leading-[1.05] tracking-[-0.045em] text-[calc(clamp(23px,6.2vw,40px)*var(--type-scale))] md:text-[calc(clamp(26px,4.2vw,52px)*var(--type-scale))]";

  const weekdayTextClass = compact
    ? compactPortrait
      ? "text-[clamp(5px,1.2vw,7px)] md:text-[clamp(6px,0.75vw,8px)] uppercase"
      : "text-[clamp(4px,1vw,6px)] md:text-[clamp(5px,0.59vw,7px)] uppercase"
    : "text-[calc(clamp(7px,2vw,10px)*var(--type-scale))] md:text-[calc(clamp(8px,1.12vw,13px)*var(--type-scale))] lowercase";

  const dayTextClass = compact
    ? compactPortrait
      ? "text-[clamp(5px,1.2vw,7px)] md:text-[clamp(6px,0.82vw,9px)]"
      : "text-[clamp(4px,1vw,6px)] md:text-[clamp(5px,0.65vw,8px)]"
    : "text-[calc(clamp(9px,2.7vw,14px)*var(--type-scale))] md:text-[calc(clamp(10px,1.7vw,19px)*var(--type-scale))]";

  return (
    <article
      className={`flex flex-col flex-1 min-h-0 ${compact ? "overflow-hidden" : ""}`}
      style={{ "--type-scale": settings.typeScale / 100 }}
    >
      <header
        className={`flex items-center justify-between min-h-0 ${
          compact ? "flex-[0_0_22%] px-[1%]" : "flex-[0_0_18%] px-[4%] py-[3%]"
        }`}
        style={{
          backgroundColor: compact ? "transparent" : theme.header,
          borderBottom: `1px solid ${theme.line}`,
          color: theme.headerInk,
        }}
      >
        <div
          className={
            compact
              ? "flex items-baseline gap-1 overflow-hidden min-w-0"
              : "grid gap-[5%] min-w-0"
          }
        >
          {!compact && (
            <span
              className="font-bold tracking-[0.15em] text-[calc(clamp(8px,1vw,12px)*var(--type-scale))]"
              style={{ color: theme.muted }}
            >
              {String(month + 1).padStart(2, "0")} / {year}
            </span>
          )}
          <h2 className={headingTitleClass} style={{ color: theme.headerInk }}>
            {MONTH_NAMES[month]}
            <span
              className={`font-normal ${compact ? "ml-0.5" : "ml-[0.12em]"}`}
              style={{ color: theme.muted }}
            >
              {year}
            </span>
          </h2>
        </div>

        {!compact && (
          <span
            aria-hidden="true"
            className="font-[family-name:var(--font-display)] font-normal leading-[0.85] tracking-[-0.08em] text-[#94a1ae]/[0.13] mr-[2%] text-[calc(clamp(40px,12vw,75px)*var(--type-scale))] md:text-[calc(clamp(45px,9vw,112px)*var(--type-scale))]"
          >
            {String(month + 1).padStart(2, "0")}
          </span>
        )}
      </header>

      <div
        className={`grid flex-1 min-h-0 ${
          compact
            ? "grid-rows-[18%_minmax(0,1fr)] mt-[2%]"
            : "grid-rows-[12%_minmax(0,1fr)] mt-[4%]"
        }`}
      >
        <div
          role="row"
          className="grid grid-cols-7 text-center items-center"
          style={{ borderBottom: `1px solid ${theme.line}` }}
        >
          {weekdays.map((weekday, index) => {
            const dayIndex = (weekStartsOn + index) % 7;
            return (
              <span
                role="columnheader"
                key={weekday}
                className={`font-bold ${weekdayTextClass}`}
                style={{ color: dayColor(dayIndex, settings, theme) }}
              >
                {weekday.slice(0, 3)}
              </span>
            );
          })}
        </div>

        <div
          role="grid"
          aria-label={`${MONTH_NAMES[month]} ${year}`}
          className="grid grid-cols-7 text-center min-h-0"
          style={{
            gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))`,
          }}
        >
          {cells.map((day, index) => {
            const weekday = (weekStartsOn + (index % 7)) % 7;
            const todayMatch = isToday(year, month, day);
            const showToday = todayMatch && settings.highlightToday;
            const showCellBorders = settings.showGrid && !compact;

            return (
              <span
                role="gridcell"
                key={`${month}-${index}`}
                aria-label={
                  day
                    ? `${MONTH_NAMES[month]} ${day}, ${year}${todayMatch ? ", today" : ""}`
                    : undefined
                }
                className={`relative grid place-items-center tabular-nums ${dayTextClass} ${
                  showToday ? "font-extrabold" : ""
                }`}
                style={{
                  color: dayColor(weekday, settings, theme),
                  borderBottom: showCellBorders
                    ? `1px solid ${theme.line}`
                    : undefined,
                  borderRight:
                    showCellBorders && index % 7 !== 6
                      ? `1px solid ${theme.line}`
                      : undefined,
                }}
              >
                {day || ""}
                {showToday && (
                  <span
                    aria-hidden="true"
                    className={`absolute rounded-full bg-current ${
                      compact
                        ? "size-[2px] bottom-[4%]"
                        : "size-1 bottom-[10%]"
                    }`}
                  />
                )}
              </span>
            );
          })}
        </div>
      </div>

      {settings.showNotes && !compact && (
        <section
          className="grid grid-rows-[auto_repeat(3,1fr)] gap-[7px] flex-[0_0_17%] min-h-0 mt-[4%]"
          style={{ color: theme.muted }}
        >
          <span className="font-bold tracking-[0.12em] text-[calc(clamp(7px,0.85vw,10px)*var(--type-scale))]">
            NOTES / MONTHLY GOALS
          </span>
          <i
            className="block not-italic"
            style={{ borderBottom: `1px solid ${theme.line}` }}
          />
          <i
            className="block not-italic"
            style={{ borderBottom: `1px solid ${theme.line}` }}
          />
          <i
            className="block not-italic"
            style={{ borderBottom: `1px solid ${theme.line}` }}
          />
        </section>
      )}

      {settings.showFooter && (
        <footer
          className="flex items-center justify-between flex-none pt-[2.2%] mt-[2.5%] tracking-[0.035em] text-[calc(clamp(7px,0.8vw,9px)*var(--type-scale))]"
          style={{
            borderTop: `1px solid ${theme.line}`,
            color: theme.muted,
          }}
        >
          <span>
            {settings.weekStartsOn === "monday" ? "Monday" : "Sunday"} start
          </span>
          <span>{daysInMonth} days</span>
        </footer>
      )}
    </article>
  );
}
