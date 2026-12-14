// IU period times: 50-minute periods from 8:00, with short breaks after
// periods 3, 6 and 9. Evening periods (13+) follow the same pattern.
export const PERIOD_LENGTH = 50;

// Minutes since midnight when a period (1-based) starts.
export function getPeriodStart(period: number) {
  const index = period - 1;
  return (
    480 +
    PERIOD_LENGTH * index +
    (index >= 3 ? 5 : 0) +
    (index >= 6 ? 10 : 0) +
    (index >= 9 ? 5 : 0)
  );
}

// Minutes since midnight when a block of periods ends.
export function getPeriodsEnd(startPeriod: number, periodsCount: number) {
  return getPeriodStart(startPeriod + periodsCount - 1) + PERIOD_LENGTH;
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours}h${(minutes % 60).toString().padStart(2, "0")}`;
}
