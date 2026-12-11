type Hours = {
  open_minute: number;
  close_minute: number;
  working_days: number[];
  holidays: string[];
  paused: boolean;
};
export function operating(now: string, v: Hours) {
  const local = new Date(Date.parse(now) + 330 * 60000);
  const today = local.toISOString().slice(0, 10),
    minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const working = (day: Date) =>
    v.working_days.includes(day.getUTCDay() || 7) &&
    !v.holidays.includes(day.toISOString().slice(0, 10));
  const open = !v.paused && working(local) && minute >= v.open_minute && minute < v.close_minute;
  for (let offset = 0; offset < 370; offset++) {
    const day = new Date(Date.parse(today + 'T00:00:00Z') + offset * 86400000);
    if (working(day) && (offset > 0 || minute < v.close_minute)) {
      const date = day.toISOString().slice(0, 10);
      return {
        open,
        date,
        next: v.paused
          ? null
          : date +
            ' ' +
            String(Math.floor(v.open_minute / 60)).padStart(2, '0') +
            ':' +
            String(v.open_minute % 60).padStart(2, '0') +
            ' IST',
        paused: v.paused,
      };
    }
  }
  return { open, date: null, next: null, paused: v.paused };
}
