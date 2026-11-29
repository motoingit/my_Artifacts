import { ChevronLeft, ChevronRight } from "lucide-react";
import CalendarMonth from "./CalendarMonth.jsx";
import CalendarYearOverview from "./CalendarYearOverview.jsx";
import { MONTH_NAMES } from "../utils/calendarUtils.js";

function CalendarSheet({ children, orientation }) {
  const isLandscape = orientation === "landscape";
  return (
    <div
      className={`flex flex-col flex-none bg-white border border-[#dce1e7] shadow-[0_8px_24px_rgba(27,43,65,0.095)] p-[5%] lg:p-[5.7%] overflow-hidden ${
        isLandscape
          ? "w-[min(100%,680px)] md:w-[min(100%,850px)] lg:w-[min(100%,970px)] aspect-[297/210]"
          : "w-[min(100%,540px)] md:w-[min(100%,690px)] aspect-[210/297]"
      }`}
    >
      {children}
    </div>
  );
}

export default function CalendarPreview({
  mode,
  year,
  month,
  previewMonth,
  setPreviewMonth,
  settings,
}) {
  const pageCount = mode === "year-pages" ? 12 : 1;
  const displayedMonth = mode === "year-pages" ? previewMonth : month;
  const title =
    mode === "year-overview"
      ? `${year} year overview`
      : `${MONTH_NAMES[displayedMonth]} ${year}`;

  return (
    <section aria-label="A4 calendar preview" className="min-w-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-1.5 md:gap-3 mx-0.5 mb-[13px]">
        <div className="grid gap-1">
          <span className="block text-[#8b96a2] text-[9px] font-bold tracking-[0.13em]">
            LIVE A4 PREVIEW
          </span>
          <strong className="font-[family-name:var(--font-display)] font-bold text-[15px]">
            {title}
          </strong>
        </div>
        <span className="text-[10px] text-[#84909b] whitespace-nowrap">
          {pageCount} {pageCount === 1 ? "page" : "pages"} · A4{" "}
          {settings.orientation}
        </span>
      </div>

      {mode === "year-pages" && (
        <div className="flex items-center gap-[9px] mx-0.5 mb-[11px]">
          <button
            type="button"
            onClick={() => setPreviewMonth(Math.max(0, previewMonth - 1))}
            disabled={previewMonth === 0}
            aria-label="Preview previous month"
            className="flex-none w-[34px] grid place-items-center border border-[#e0e5eb] enabled:hover:border-[#9aadd1] enabled:hover:text-[#315fbd] disabled:opacity-42 disabled:cursor-default bg-white text-[#4d5c6a] rounded-md p-[7px] text-[10px] transition-colors"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </button>
          <label
            htmlFor="cal-preview-month"
            className="text-[10px] text-[#7b8793]"
          >
            Preview page
          </label>
          <select
            id="cal-preview-month"
            value={previewMonth}
            onChange={(event) => setPreviewMonth(Number(event.target.value))}
            className="h-[31px] w-auto min-w-[150px] border border-[#e0e5eb] bg-white rounded-md px-2 text-[#293645] text-[11px] cursor-pointer"
          >
            {MONTH_NAMES.map((name, index) => (
              <option value={index} key={name}>
                {String(index + 1).padStart(2, "0")} · {name}
              </option>
            ))}
          </select>
          <span className="text-[10px] text-[#7b8793]">of 12</span>
          <button
            type="button"
            onClick={() => setPreviewMonth(Math.min(11, previewMonth + 1))}
            disabled={previewMonth === 11}
            aria-label="Preview next month"
            className="flex-none w-[34px] grid place-items-center border border-[#e0e5eb] enabled:hover:border-[#9aadd1] enabled:hover:text-[#315fbd] disabled:opacity-42 disabled:cursor-default bg-white text-[#4d5c6a] rounded-md p-[7px] text-[10px] transition-colors"
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex justify-center items-start w-full px-[7px] py-3 md:px-2.5 md:py-3.5 lg:px-[18px] lg:py-5 bg-[#e9edf2] border border-[#e1e5ea] rounded-[10px] overflow-auto">
        <CalendarSheet orientation={settings.orientation}>
          {mode === "year-overview" ? (
            <CalendarYearOverview
              year={year}
              settings={settings}
              orientation={settings.orientation}
            />
          ) : (
            <CalendarMonth
              year={year}
              month={displayedMonth}
              settings={settings}
            />
          )}
        </CalendarSheet>
      </div>

      {mode === "year-overview" && settings.orientation === "portrait" && (
        <p className="mt-2.5 mx-[3px] mb-0 text-[#778390] text-[10px] leading-[1.5]">
          Portrait uses two columns to keep dates readable. Landscape is
          recommended for the three-column yearly overview.
        </p>
      )}
      {mode === "year-pages" && (
        <p className="mt-2.5 mx-[3px] mb-0 text-[#778390] text-[10px] leading-[1.5]">
          Preview any month above. The downloaded PDF contains one A4 page for
          each month.
        </p>
      )}
    </section>
  );
}
