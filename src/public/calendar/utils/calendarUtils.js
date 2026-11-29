import config from '../data/calendarConfig.json' with { type: 'json' };

export const MONTH_NAMES = config.months;
export const WEEKDAY_NAMES = config.weekdays;

/** Use UTC so DST transitions and local time zones cannot shift a displayed day. */
function utcDate(year, month, day = 1) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}

export function getMonthGrid(year, month, weekStartsOn = 0) {
  const daysInMonth = utcDate(year, month + 1, 0).getUTCDate();
  const firstWeekday = utcDate(year, month, 1).getUTCDay();
  const offset = (firstWeekday - weekStartsOn + 7) % 7;
  const rowCount = Math.ceil((offset + daysInMonth) / 7);
  const cells = Array.from({ length: rowCount * 7 }, (_, index) => {
    const day = index - offset + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  return { cells, rowCount, daysInMonth };
}

export function getWeekdayLabels(weekStartsOn = 0) {
  return Array.from({ length: 7 }, (_, index) => WEEKDAY_NAMES[(weekStartsOn + index) % 7]);
}

export function isToday(year, month, day, today = new Date()) {
  return day != null && year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
}

export function getDayOfWeek(year, month, day) {
  return utcDate(year, month, day).getUTCDay();
}

export function shiftMonth(year, month, delta) {
  const date = utcDate(year, month + delta, 1);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}
