import CalendarMonth from './CalendarMonth.jsx';
import CalendarYearOverview from './CalendarYearOverview.jsx';
import { MONTH_NAMES } from '../utils/calendarUtils.js';

function CalendarSheet({ children, orientation }) {
  const directionClass = orientation === 'landscape' ? 'is-landscape' : 'is-portrait';
  return <div className={`cal-sheet ${directionClass}`}>{children}</div>;
}

export default function CalendarPreview({ mode, year, month, previewMonth, setPreviewMonth, settings }) {
  const pageCount = mode === 'year-pages' ? 12 : 1;
  const displayedMonth = mode === 'year-pages' ? previewMonth : month;
  const title = mode === 'year-overview'
    ? `${year} year overview`
    : `${MONTH_NAMES[displayedMonth]} ${year}`;

  return (
    <section className="cal-preview-workspace" aria-label="A4 calendar preview">
      <div className="cal-preview-topline">
        <div>
          <span className="cal-section-label">LIVE A4 PREVIEW</span>
          <strong>{title}</strong>
        </div>
        <span className="cal-page-count">
          {pageCount} {pageCount === 1 ? 'page' : 'pages'} · A4 {settings.orientation}
        </span>
      </div>

      {mode === 'year-pages' && (
        <div className="cal-page-picker">
          <button
            type="button"
            onClick={() => setPreviewMonth(Math.max(0, previewMonth - 1))}
            disabled={previewMonth === 0}
            aria-label="Preview previous month"
          >←</button>
          <label htmlFor="cal-preview-month">Preview page</label>
          <select id="cal-preview-month" value={previewMonth} onChange={(event) => setPreviewMonth(Number(event.target.value))}>
            {MONTH_NAMES.map((name, index) => (
              <option value={index} key={name}>{String(index + 1).padStart(2, '0')} · {name}</option>
            ))}
          </select>
          <span>of 12</span>
          <button
            type="button"
            onClick={() => setPreviewMonth(Math.min(11, previewMonth + 1))}
            disabled={previewMonth === 11}
            aria-label="Preview next month"
          >→</button>
        </div>
      )}

      <div className="cal-preview-stage">
        <CalendarSheet orientation={settings.orientation}>
          {mode === 'year-overview' ? (
            <CalendarYearOverview year={year} settings={settings} orientation={settings.orientation} />
          ) : (
            <CalendarMonth year={year} month={displayedMonth} settings={settings} />
          )}
        </CalendarSheet>
      </div>

      {mode === 'year-overview' && settings.orientation === 'portrait' && (
        <p className="cal-recommendation">Portrait uses two columns to keep dates readable. Landscape is recommended for the three-column yearly overview.</p>
      )}
      {mode === 'year-pages' && (
        <p className="cal-recommendation">Preview any month above. The downloaded PDF contains one A4 page for each month.</p>
      )}
    </section>
  );
}
