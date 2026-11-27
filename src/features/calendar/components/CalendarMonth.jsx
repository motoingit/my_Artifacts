import { getMonthGrid, getWeekdayLabels, isToday, MONTH_NAMES } from '../utils/calendarUtils.js';

export default function CalendarMonth({ year, month, settings, compact = false }) {
  const weekStartsOn = settings.weekStartsOn === 'monday' ? 1 : 0;
  const { cells, rowCount, daysInMonth } = getMonthGrid(year, month, weekStartsOn);
  const weekdays = getWeekdayLabels(weekStartsOn);
  const classes = [
    'cal-month', compact && 'cal-month-compact',
    settings.showGrid && 'has-grid',
    settings.theme !== 'minimal' && `theme-${settings.theme}`,
    !settings.highlightSundays && 'no-sunday-accent',
    !settings.highlightSaturdays && 'no-saturday-accent',
    !settings.highlightToday && 'no-today-highlight',
  ].filter(Boolean).join(' ');

  return (
    <article className={classes} style={{ '--type-scale': settings.typeScale / 100 }}>
      <header className="cal-month-heading">
        <div className="cal-heading-copy">
          <span className="cal-heading-kicker">{String(month + 1).padStart(2, '0')} / {year}</span>
          <h2>{MONTH_NAMES[month]} <span>{year}</span></h2>
        </div>
        <span className="cal-month-number" aria-hidden="true">{String(month + 1).padStart(2, '0')}</span>
      </header>

      <div className="cal-month-grid" style={{ '--week-count': rowCount }}>
        <div className="cal-weekday-row" role="row">
          {weekdays.map((weekday, index) => {
            const dayIndex = (weekStartsOn + index) % 7;
            return <span role="columnheader" key={weekday} className={dayIndex === 0 ? 'is-sunday' : dayIndex === 6 ? 'is-saturday' : ''}>{weekday.slice(0, 3)}</span>;
          })}
        </div>
        <div className="cal-day-grid" role="grid" aria-label={`${MONTH_NAMES[month]} ${year}`}>
          {cells.map((day, index) => {
            const weekday = (weekStartsOn + index % 7) % 7;
            const todayClass = isToday(year, month, day);
            const classes = [weekday === 0 && 'is-sunday', weekday === 6 && 'is-saturday', todayClass && 'is-today'].filter(Boolean).join(' ');
            return <span role="gridcell" key={`${month}-${index}`} className={classes} aria-label={day ? `${MONTH_NAMES[month]} ${day}, ${year}${todayClass ? ', today' : ''}` : undefined}>{day || ''}</span>;
          })}
        </div>
      </div>

      {settings.showNotes && !compact && <section className="cal-notes"><span>NOTES / MONTHLY GOALS</span><i /><i /><i /></section>}
      {settings.showFooter && <footer className="cal-month-footer"><span>{settings.weekStartsOn === 'monday' ? 'Monday' : 'Sunday'} start</span><span>{daysInMonth} days</span></footer>}
    </article>
  );
}
