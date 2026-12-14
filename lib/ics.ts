import { Campus, getCampus } from "./campus";
import { getClassGroup } from "./courseAndClassUtils";
import { getPeriodsEnd, getPeriodStart } from "./periods";
import { CompleteSchedule, SERIAL_DATE, _parseDateRange } from "./schedule";

const TIME_ZONE = "Asia/Ho_Chi_Minh";
const DAY_MS = 86400000;

const pad = (value: number) => value.toString().padStart(2, "0");

// Day number (days since epoch) and minutes of the day to a local timestamp.
function formatLocal(dayNumber: number, minutes: number) {
  const date = new Date(dayNumber * DAY_MS);
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(
      date.getUTCDate()
    )}` + `T${pad(Math.floor(minutes / 60))}${pad(minutes % 60)}00`
  );
}

function formatUTC(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

const escapeText = (text: string) =>
  text.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");

// Lines longer than 75 octets must be folded (RFC 5545 3.1).
function foldLine(line: string) {
  const parts: string[] = [];
  let current = "";
  let octets = 0;
  for (const char of line) {
    const codePoint = char.codePointAt(0) ?? 0;
    const size =
      codePoint < 0x80
        ? 1
        : codePoint < 0x800
        ? 2
        : codePoint < 0x10000
        ? 3
        : 4;
    if (octets + size > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = "";
      octets = 0;
    }
    current += char;
    octets += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export interface IcsResult {
  ics: string;
  eventsCount: number;
  skippedCount: number; // sessions without a usable TG học date range
}

// The campus goes after the room, e.g. "C.410 - Viện Môi trường và Tài
// nguyên", so the calendar reminder says where to go.
export function scheduleToIcs(
  completeSchedule: CompleteSchedule,
  campusName?: (campus: Campus) => string
): IcsResult {
  const stamp = formatUTC(new Date());
  const events: string[][] = [];
  let skippedCount = 0;

  for (const { classObject } of completeSchedule) {
    classObject.date.forEach((weekDate, index) => {
      const [from, to] = _parseDateRange(classObject.dateRanges?.[index]);
      const serialDate = SERIAL_DATE.get(weekDate);
      if (!isFinite(from) || !isFinite(to) || serialDate === undefined) {
        skippedCount++;
        return;
      }

      // First matching week day on or after the start of the range.
      const jsWeekDay = (serialDate + 1) % 7;
      const fromWeekDay = new Date(from * DAY_MS).getUTCDay();
      const firstDay = from + ((jsWeekDay - fromWeekDay + 7) % 7);
      if (firstDay > to) {
        skippedCount++;
        return;
      }

      const startPeriod = classObject.startPeriod[index];
      const periodsCount = classObject.periodsCount[index];
      const lecturer = classObject.lecturer[index];
      const room = classObject.location[index];
      const campus = getCampus(room);
      const location =
        campus && campusName ? `${room} - ${campusName(campus)}` : room;
      const description = [
        `${classObject.courseID} - ${getClassGroup(classObject)}`,
        classObject.classCode,
        lecturer && lecturer != "-" ? lecturer : undefined,
      ].filter(Boolean);

      events.push([
        "BEGIN:VEVENT",
        `UID:${classObject.id}-${index}-${firstDay}@iugen`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=${TIME_ZONE}:${formatLocal(
          firstDay,
          getPeriodStart(startPeriod)
        )}`,
        `DTEND;TZID=${TIME_ZONE}:${formatLocal(
          firstDay,
          getPeriodsEnd(startPeriod, periodsCount)
        )}`,
        // UNTIL is in UTC: 23:59:59 in Vietnam is 16:59:59Z.
        `RRULE:FREQ=WEEKLY;UNTIL=${formatLocal(to, 0).slice(0, 8)}T165959Z`,
        `SUMMARY:${escapeText(classObject.courseName)}`,
        ...(location && location != "-"
          ? [`LOCATION:${escapeText(location)}`]
          : []),
        `DESCRIPTION:${escapeText(description.join("\n"))}`,
        "END:VEVENT",
      ]);
    });
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IUGen//Schedule//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE",
    `TZID:${TIME_ZONE}`,
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0700",
    "TZOFFSETTO:+0700",
    "TZNAME:ICT",
    "END:STANDARD",
    "END:VTIMEZONE",
    ...events.flat(),
    "END:VCALENDAR",
  ];

  return {
    ics: lines.map(foldLine).join("\r\n") + "\r\n",
    eventsCount: events.length,
    skippedCount,
  };
}
