import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import CalendarControls from "./components/CalendarControls.jsx";
import CalendarPreview from "./components/CalendarPreview.jsx";
import config from "./data/calendarConfig.json" with { type: "json" };
import { downloadCalendarPdf } from "./services/calendarPdf.js";
import { shiftMonth } from "./utils/calendarUtils.js";

const DEFAULT_SETTINGS = config.defaults;

export default function CalendarPage() {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [previewMonth, setPreviewMonth] = useState(today.getMonth());
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [downloadError, setDownloadError] = useState("");

  const update = (key, value) =>
    setSettings((current) => ({ ...current, [key]: value }));

  const navigateMonth = (delta) => {
    const next = shiftMonth(year, month, delta);
    setYear(next.year);
    setMonth(next.month);
    setPreviewMonth(next.month);
  };

  const changeYear = (nextYear) => {
    setYear(nextYear);
    setPreviewMonth(month);
  };

  const reset = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setPreviewMonth(today.getMonth());
    setSettings({ ...DEFAULT_SETTINGS });
    setDownloadError("");
  };

  const downloadPdf = () => {
    try {
      setDownloadError("");
      downloadCalendarPdf({ year, month, settings });
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "The PDF could not be generated.",
      );
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[1480px] mx-auto px-3.5 pt-[25px] pb-10 md:px-[22px] md:pt-[30px] md:pb-[50px] lg:px-[clamp(18px,3vw,44px)] lg:pt-[38px] lg:pb-16 text-[#1e2936]"
    >
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 mb-5 md:mb-7">
        <div>
          <span className="block text-[#8b96a2] text-[9px] font-bold tracking-[0.13em]">
            CALENDAR UTILITIES
          </span>
          <h1 className="font-[family-name:var(--font-display)] font-bold text-[27px] md:text-[clamp(27px,3vw,36px)] tracking-[-1px] mt-[7px] mb-1.5">
            Build a calendar for your wall.
          </h1>
          <p className="m-0 text-[#7e8995] text-[11px] md:text-[13px] leading-[1.55]">
            Set the dates, shape the page, and preview the file before
            downloading.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadPdf}
          className="inline-flex items-center justify-center gap-[9px] shrink-0 bg-[#315fdb] hover:bg-brand-dark border border-[#315fdb] text-white rounded-lg px-[15px] py-3 text-[11px] font-bold shadow-[0_2px_4px_rgba(41,71,118,0.075)] transition-colors"
        >
          <Download className="size-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </button>
      </header>

      {downloadError && (
        <p
          role="alert"
          className="max-w-[1480px] -mt-3 mb-4 px-3 py-2.5 border border-[#eccaca] rounded-[7px] bg-[#fff5f5] text-[#9f3333] text-xs"
        >
          {downloadError}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[minmax(230px,270px)_minmax(0,1fr)] lg:grid-cols-[minmax(250px,290px)_minmax(0,1fr)] gap-3.5 lg:gap-[22px] items-start">
        <CalendarControls
          state={settings}
          update={update}
          year={year}
          setYear={changeYear}
          month={month}
          setMonth={(value) => {
            setMonth(value);
            setPreviewMonth(value);
          }}
          onPrevious={() => navigateMonth(-1)}
          onNext={() => navigateMonth(1)}
          onReset={reset}
        />
        <div className="min-w-0 order-2 md:order-none">
          <CalendarPreview
            mode={settings.mode}
            year={year}
            month={month}
            previewMonth={previewMonth}
            setPreviewMonth={setPreviewMonth}
            settings={settings}
          />
        </div>
      </div>
    </main>
  );
}
