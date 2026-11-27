import { useMemo, useState } from 'react';
import CalendarControls from './components/CalendarControls.jsx';
import CalendarPreview from './components/CalendarPreview.jsx';
import config from './data/calendarConfig.json' with { type: 'json' };
import { downloadCalendarPdf } from './services/calendarPdf.js';
import { shiftMonth } from './utils/calendarUtils.js';
import './calendar.css';

const DEFAULT_SETTINGS = config.defaults;

export default function CalendarPage() {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [previewMonth, setPreviewMonth] = useState(today.getMonth());
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [downloadError, setDownloadError] = useState('');

  const update = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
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
    setDownloadError('');
  };
  const downloadPdf = () => {
    try {
      setDownloadError('');
      downloadCalendarPdf({ year, month, settings });
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : 'The PDF could not be generated.');
    }
  };

  return (
    <main className={`cal-feature mode-${settings.mode}`}>
      <header className="cal-feature-header">
        <div>
          <span className="cal-section-label">CALENDAR UTILITIES</span>
          <h1>Build a calendar for your wall.</h1>
          <p>Set the dates, shape the page, and preview the file before downloading.</p>
        </div>
        <button className="cal-download-button" type="button" onClick={downloadPdf}>
          <span aria-hidden="true">⇩</span> Download PDF
        </button>
      </header>
      {downloadError && <p className="cal-download-error" role="alert">{downloadError}</p>}
      <div className="cal-layout">
        <CalendarControls
          state={settings}
          update={update}
          year={year}
          setYear={changeYear}
          month={month}
          setMonth={(value) => { setMonth(value); setPreviewMonth(value); }}
          onPrevious={() => navigateMonth(-1)}
          onNext={() => navigateMonth(1)}
          onReset={reset}
        />
        <div className="cal-preview-column">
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
