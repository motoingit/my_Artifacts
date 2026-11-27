import config from '../data/calendarConfig.json' with { type: 'json' };
import { MONTH_NAMES } from '../utils/calendarUtils.js';

function Choice({ id, label, value, onChange, options }) {
  return (
    <label className="cal-field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function Check({ label, checked, onChange }) {
  return (
    <label className="cal-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export default function CalendarControls({ state, update, year, setYear, month, setMonth, onPrevious, onNext, onReset }) {
  const {
    mode, orientation, weekStartsOn, theme,
    highlightSundays, highlightSaturdays, highlightToday,
    showGrid, showFooter, showNotes, typeScale,
  } = state;

  return (
    <aside className="cal-control-panel" aria-label="Calendar settings">
      <div className="cal-panel-heading">
        <div>
          <span className="cal-section-label">CALENDAR SETTINGS</span>
          <h2>Make it yours</h2>
        </div>
        <button className="cal-reset" onClick={onReset} type="button">Reset defaults</button>
      </div>

      <div className="cal-settings-grid">
        <label className="cal-field" htmlFor="cal-year">
          <span>Year</span>
          <input
            id="cal-year"
            type="number"
            min="1"
            max="9999"
            value={year}
            onChange={(event) => setYear(Math.max(1, Math.min(9999, Number(event.target.value) || 1)))}
          />
        </label>
        {mode === 'month' && (
          <Choice
            id="cal-month"
            label="Month"
            value={String(month)}
            onChange={(value) => setMonth(Number(value))}
            options={MONTH_NAMES.map((name, index) => ({ value: String(index), label: name }))}
          />
        )}
        <Choice
          id="cal-mode"
          label="PDF layout"
          value={mode}
          onChange={(value) => update('mode', value)}
          options={config.modes.map(({ value, label, detail }) => ({ value, label: `${label} · ${detail}` }))}
        />
        <Choice
          id="cal-week-start"
          label="Week starts on"
          value={weekStartsOn}
          onChange={(value) => update('weekStartsOn', value)}
          options={config.weekStarts}
        />
        <Choice
          id="cal-orientation"
          label="Paper orientation"
          value={orientation}
          onChange={(value) => update('orientation', value)}
          options={config.orientations}
        />
      </div>

      <div className="cal-appearance">
        <span className="cal-section-label">APPEARANCE</span>
        <Choice id="cal-theme" label="Style" value={theme} onChange={(value) => update('theme', value)} options={config.themes} />
        <div className="cal-check-grid">
          <Check label="Highlight Sundays" checked={highlightSundays} onChange={(value) => update('highlightSundays', value)} />
          <Check label="Highlight Saturdays" checked={highlightSaturdays} onChange={(value) => update('highlightSaturdays', value)} />
          <Check label="Highlight today" checked={highlightToday} onChange={(value) => update('highlightToday', value)} />
          <Check label="Show grid lines" checked={showGrid} onChange={(value) => update('showGrid', value)} />
          <Check label="Show footer" checked={showFooter} onChange={(value) => update('showFooter', value)} />
          {mode !== 'year-overview' && <Check label="Notes space" checked={showNotes} onChange={(value) => update('showNotes', value)} />}
        </div>
        <label className="cal-scale" htmlFor="cal-scale">
          <span>Typography scale</span>
          <input id="cal-scale" type="range" min="90" max="115" step="5" value={typeScale} onChange={(event) => update('typeScale', Number(event.target.value))} />
          <output>{typeScale}%</output>
        </label>
      </div>

      {mode === 'month' && (
        <div className="cal-month-nav">
          <button type="button" onClick={onPrevious}>← Previous month</button>
          <button type="button" onClick={onNext}>Next month →</button>
        </div>
      )}
    </aside>
  );
}
