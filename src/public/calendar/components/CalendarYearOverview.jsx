import CalendarMonth from "./CalendarMonth.jsx";
import config from "../data/calendarConfig.json" with { type: "json" };

export default function CalendarYearOverview({ year, settings, orientation }) {
  const months = Array.from({ length: 12 }, (_, month) => month);
  const compactSettings = { ...settings, showNotes: false, showFooter: false };
  const isPortrait = orientation === "portrait";
  const theme =
    config.themesById[settings.theme] || config.themesById.minimal;

  return (
    <section
      aria-label={`${year} calendar overview`}
      className="flex flex-col flex-1 min-w-0 min-h-0"
    >
      <header className="flex items-center justify-between flex-[0_0_10%] border-b border-[#dfe4e9]">
        <span className="text-[clamp(6px,0.75vw,9px)] font-bold text-[#778492] tracking-[0.12em]">
          MY VISUALS · YEAR AT A GLANCE
        </span>
        <h2 className="m-0 font-[family-name:var(--font-display)] font-bold text-[clamp(18px,2.5vw,29px)] tracking-[-0.04em] text-[#273548]">
          {year}
        </h2>
      </header>

      <div
        className={`grid flex-1 min-h-0 ${
          isPortrait
            ? "grid-cols-2 grid-rows-6 gap-x-[3%] gap-y-[1.6%] py-[2%]"
            : "grid-cols-3 grid-rows-4 gap-x-[2%] gap-y-[2.2%] md:gap-x-[3%] md:gap-y-[2.8%] py-[3%]"
        }`}
      >
        {months.map((month) => (
          <CalendarMonth
            key={month}
            year={year}
            month={month}
            settings={compactSettings}
            compact
            compactPortrait={isPortrait}
          />
        ))}
      </div>

      {settings.showFooter && (
        <footer
          className="flex items-center justify-between flex-none mt-auto pt-[2%] text-[clamp(6px,0.72vw,8px)] tracking-[0.035em]"
          style={{
            borderTop: `1px solid ${theme.line}`,
            color: theme.muted,
          }}
        >
          <span className="flex items-center gap-1.5">
            {settings.highlightSundays && (
              <span className="inline-flex items-center gap-1">
                Sunday
                <i
                  aria-hidden="true"
                  className="inline-block size-[5px] rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
              </span>
            )}
            {settings.highlightSaturdays && (
              <span className="inline-flex items-center gap-1">
                Saturday
                <i
                  aria-hidden="true"
                  className="inline-block size-[5px] rounded-full"
                  style={{ backgroundColor: theme.saturday }}
                />
              </span>
            )}
            {settings.highlightToday && (
              <span className="inline-flex items-center gap-1">
                Today
                <i
                  aria-hidden="true"
                  className="inline-block size-[5px] rounded-full bg-[#273548]"
                />
              </span>
            )}
          </span>
          <span>my_Visuals</span>
        </footer>
      )}
    </section>
  );
}
