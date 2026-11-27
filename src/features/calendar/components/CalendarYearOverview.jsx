import CalendarMonth from './CalendarMonth.jsx';

export default function CalendarYearOverview({ year, settings, orientation }) {
  const months = Array.from({ length: 12 }, (_, month) => month);
  const compactSettings = { ...settings, showNotes: false, showFooter: false };

  return (
    <section className={`cal-year-overview ${orientation}`} aria-label={`${year} calendar overview`}>
      <header className="cal-year-heading">
        <span>MY VISUALS · YEAR AT A GLANCE</span>
        <h2>{year}</h2>
      </header>
      <div className="cal-year-grid">
        {months.map((month) => (
          <CalendarMonth key={month} year={year} month={month} settings={compactSettings} compact />
        ))}
      </div>
      {settings.showFooter && (
        <footer className="cal-year-footer">
          <span className="cal-year-legend">
            {settings.highlightSundays && <>Sunday <i className="legend-sunday" /></>}
            {settings.highlightSaturdays && <>Saturday <i className="legend-saturday" /></>}
            {settings.highlightToday && <>Today <i className="legend-today" /></>}
          </span>
          <span>my_Visuals</span>
        </footer>
      )}
    </section>
  );
}
