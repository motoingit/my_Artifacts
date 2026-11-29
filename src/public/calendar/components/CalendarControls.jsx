import { ArrowLeft, ArrowRight } from "lucide-react";
import config from "../data/calendarConfig.json" with { type: "json" };
import { MONTH_NAMES } from "../utils/calendarUtils.js";

const fieldControlClass =
  "h-[35px] w-full min-w-0 border border-[#e0e5eb] bg-white rounded-md px-2 text-[#293645] text-[11px]";

function Choice({ id, label, value, onChange, options, className = "" }) {
  return (
    <label className={`grid gap-1.5 min-w-0 ${className}`} htmlFor={id}>
      <span className="text-[#778390] text-[10px] font-semibold">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldControlClass} cursor-pointer`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Check({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-[7px] text-[#64717f] text-[10px] leading-[1.35] cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="m-0 accent-[#3c66d5]"
      />
      <span>{label}</span>
    </label>
  );
}

export default function CalendarControls({
  state,
  update,
  year,
  setYear,
  month,
  setMonth,
  onPrevious,
  onNext,
  onReset,
}) {
  const {
    mode,
    orientation,
    weekStartsOn,
    theme,
    highlightSundays,
    highlightSaturdays,
    highlightToday,
    showGrid,
    showFooter,
    showNotes,
    typeScale,
  } = state;

  return (
    <aside
      aria-label="Calendar settings"
      className="order-1 md:order-none bg-white border border-[#e3e8ee] rounded-[11px] p-[15px] lg:p-[18px] shadow-[0_2px_7px_rgba(24,43,67,0.02)]"
    >
      <div className="flex items-start justify-between gap-2.5 mb-[17px]">
        <div>
          <span className="block text-[#8b96a2] text-[9px] font-bold tracking-[0.13em]">
            CALENDAR SETTINGS
          </span>
          <h2 className="font-[family-name:var(--font-display)] font-bold text-[17px] tracking-[-0.3px] mt-[5px] mb-0">
            Make it yours
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="border-0 bg-transparent text-[#60769e] hover:underline text-[10px] py-[5px]"
        >
          Reset defaults
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
        <label className="grid gap-1.5 min-w-0" htmlFor="cal-year">
          <span className="text-[#778390] text-[10px] font-semibold">
            Year
          </span>
          <input
            id="cal-year"
            type="number"
            min="1"
            max="9999"
            value={year}
            onChange={(event) =>
              setYear(
                Math.max(1, Math.min(9999, Number(event.target.value) || 1)),
              )
            }
            className={`${fieldControlClass} tabular-nums`}
          />
        </label>

        {mode === "month" && (
          <Choice
            id="cal-month"
            label="Month"
            value={String(month)}
            onChange={(value) => setMonth(Number(value))}
            options={MONTH_NAMES.map((name, index) => ({
              value: String(index),
              label: name,
            }))}
          />
        )}

        <Choice
          id="cal-mode"
          label="PDF layout"
          value={mode}
          onChange={(value) => update("mode", value)}
          options={config.modes.map(({ value, label, detail }) => ({
            value,
            label: `${label} · ${detail}`,
          }))}
          className="col-span-full"
        />

        <Choice
          id="cal-week-start"
          label="Week starts on"
          value={weekStartsOn}
          onChange={(value) => update("weekStartsOn", value)}
          options={config.weekStarts}
        />

        <Choice
          id="cal-orientation"
          label="Paper orientation"
          value={orientation}
          onChange={(value) => update("orientation", value)}
          options={config.orientations}
        />
      </div>

      <div className="border-t border-[#edf0f3] mt-[18px] pt-4">
        <span className="block text-[#8b96a2] text-[9px] font-bold tracking-[0.13em]">
          APPEARANCE
        </span>

        <div className="mt-[11px] max-w-[190px]">
          <Choice
            id="cal-theme"
            label="Style"
            value={theme}
            onChange={(value) => update("theme", value)}
            options={config.themes}
          />
        </div>

        <div className="grid grid-cols-2 gap-x-1.5 gap-y-[11px] mt-[15px]">
          <Check
            label="Highlight Sundays"
            checked={highlightSundays}
            onChange={(value) => update("highlightSundays", value)}
          />
          <Check
            label="Highlight Saturdays"
            checked={highlightSaturdays}
            onChange={(value) => update("highlightSaturdays", value)}
          />
          <Check
            label="Highlight today"
            checked={highlightToday}
            onChange={(value) => update("highlightToday", value)}
          />
          <Check
            label="Show grid lines"
            checked={showGrid}
            onChange={(value) => update("showGrid", value)}
          />
          <Check
            label="Show footer"
            checked={showFooter}
            onChange={(value) => update("showFooter", value)}
          />
          {mode !== "year-overview" && (
            <Check
              label="Notes space"
              checked={showNotes}
              onChange={(value) => update("showNotes", value)}
            />
          )}
        </div>

        <label
          htmlFor="cal-scale"
          className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1.5 items-center mt-[17px] text-[#778390] text-[10px]"
        >
          <span>Typography scale</span>
          <output className="col-start-2 row-start-1 text-[9px] text-[#4e5e70] tabular-nums">
            {typeScale}%
          </output>
          <input
            id="cal-scale"
            type="range"
            min="90"
            max="115"
            step="5"
            value={typeScale}
            onChange={(event) =>
              update("typeScale", Number(event.target.value))
            }
            className="col-span-full w-full accent-[#3c66d5]"
          />
        </label>
      </div>

      {mode === "month" && (
        <div className="flex gap-2 border-t border-[#edf0f3] mt-[18px] pt-[15px]">
          <button
            type="button"
            onClick={onPrevious}
            className="flex-1 inline-flex items-center justify-center gap-1 border border-[#e0e5eb] hover:border-[#9aadd1] bg-white text-[#4d5c6a] hover:text-[#315fbd] rounded-md px-[5px] py-2 text-[10px] transition-colors"
          >
            <ArrowLeft className="size-3" aria-hidden="true" />
            <span>Previous month</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex-1 inline-flex items-center justify-center gap-1 border border-[#e0e5eb] hover:border-[#9aadd1] bg-white text-[#4d5c6a] hover:text-[#315fbd] rounded-md px-[5px] py-2 text-[10px] transition-colors"
          >
            <span>Next month</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}
    </aside>
  );
}
