export interface ZonedTime {
  time: string;
  shortTime: string;
  date: string;
  weekday: string;
  period: string;
  offset: string;
  dayOfYear: number;
  hour: number;
  isWorkingHour: boolean;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(options: Intl.DateTimeFormatOptions) {
  const cacheKey = JSON.stringify(options);
  const cached = formatterCache.get(cacheKey);
  if (cached) return cached;

  const formatter = new Intl.DateTimeFormat("en-US", options);
  formatterCache.set(cacheKey, formatter);
  return formatter;
}

function getPart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return parts.find((part) => part.type === type)?.value ?? "";
}

export function formatZonedTime(
  date: Date,
  timeZone: string,
  hour12 = false,
): ZonedTime {
  const clockParts = getFormatter({
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12,
    hourCycle: hour12 ? undefined : "h23",
  }).formatToParts(date);
  const dateParts = getFormatter({
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const calendarParts = getFormatter({
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).formatToParts(date);
  const hour = Number(
    getFormatter({
      timeZone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );
  const offset =
    getPart(
      getFormatter({
        timeZone,
        timeZoneName: "longOffset",
      }).formatToParts(date),
      "timeZoneName",
    ) || "GMT";

  const year = Number(getPart(dateParts, "year"));
  const month = Number(getPart(dateParts, "month"));
  const day = Number(getPart(dateParts, "day"));
  const dayOfYear = Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000,
  );

  const time = `${getPart(clockParts, "hour")}:${getPart(
    clockParts,
    "minute",
  )}:${getPart(clockParts, "second")}`;
  const period = getPart(clockParts, "dayPeriod");

  return {
    time,
    shortTime: time.slice(0, 5),
    date: `${getPart(calendarParts, "month")} ${getPart(
      calendarParts,
      "day",
    )}, ${getPart(calendarParts, "year")}`,
    weekday: getPart(calendarParts, "weekday"),
    period,
    offset,
    dayOfYear,
    hour,
    isWorkingHour: hour >= 9 && hour < 18,
  };
}

export function getSupportedTimeZones() {
  if ("supportedValuesOf" in Intl) {
    return Intl.supportedValuesOf("timeZone");
  }

  return [
    "Africa/Johannesburg",
    "America/Chicago",
    "America/Los_Angeles",
    "America/New_York",
    "Asia/Dubai",
    "Asia/Kolkata",
    "Asia/Tokyo",
    "Australia/Sydney",
    "Europe/London",
    "Europe/Paris",
    "Pacific/Auckland",
  ];
}
