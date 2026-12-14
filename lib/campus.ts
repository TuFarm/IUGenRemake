import { getPeriodsEnd, getPeriodStart } from "./periods";
import { ClassObject } from "./classInput";
import {
  CompleteSchedule,
  SERIAL_DATE,
  WeekDate,
  _parseDateRange,
} from "./schedule";

// IU rooms by campus. The Central Library and the Institute for Environment
// and Resources are about 2 km from the main campus.
//   main:        A1.109, A2.208, QTA1.204, LA1.608 (labs in A1/A2)
//   library:     L.201, L201
//   environment: C.410, C401
export type Campus = "main" | "library" | "environment";

export function getCampus(room: string | undefined): Campus | undefined {
  const code = (room ?? "").trim().toUpperCase();
  if (/^(QT)?A\d/.test(code) || /^LA\d/.test(code)) return "main";
  if (/^L\.?\d/.test(code)) return "library";
  if (/^C\.?\d/.test(code)) return "environment";
  return undefined;
}

// Breaks between periods are 5-10 minutes, too short to ride 2 km and find
// the room; a free period (50+ minutes) is enough.
const MOVE_MINUTES = 30;

export function isTightBreak(lastPeriod: number, nextPeriod: number) {
  const breakMinutes =
    getPeriodStart(nextPeriod) - getPeriodsEnd(lastPeriod, 1);
  return breakMinutes >= 0 && breakMinutes < MOVE_MINUTES;
}

// Both rooms are on known campuses, and not the same one.
export function isCampusChange(roomA?: string, roomB?: string) {
  const a = getCampus(roomA);
  const b = getCampus(roomB);
  return !!a && !!b && a != b;
}

export interface CampusStop {
  classObject: ClassObject;
  start: number; // first period
  end: number; // last period
  location: string;
  campus: Campus;
}

export interface CampusMove {
  weekDate: WeekDate;
  from: CampusStop;
  to: CampusStop;
  breakMinutes: number;
}

// Sessions on the same day, in weeks that meet, where one ends right before
// the other starts on another campus.
export function findCampusMoves(completeSchedule: CompleteSchedule) {
  const sessions = completeSchedule.flatMap(({ classObject }) =>
    classObject.date.map((weekDate, index) => {
      const start = classObject.startPeriod[index];
      const location = classObject.location[index] ?? "";
      const [from, to] = _parseDateRange(classObject.dateRanges?.[index]);
      return {
        weekDate,
        from,
        to,
        stop: {
          classObject,
          start,
          end: start + classObject.periodsCount[index] - 1,
          location,
          campus: getCampus(location),
        },
      };
    })
  );

  const moves = new Map<string, CampusMove>();
  for (const a of sessions) {
    for (const b of sessions) {
      if (a.weekDate != b.weekDate || a.from > b.to || b.from > a.to) continue;
      if (!a.stop.campus || !b.stop.campus || a.stop.campus == b.stop.campus)
        continue;
      if (!isTightBreak(a.stop.end, b.stop.start)) continue;
      // Sessions of one class in different weeks would list a move twice.
      const key = [
        a.weekDate,
        a.stop.classObject.id,
        a.stop.end,
        a.stop.location,
        b.stop.classObject.id,
        b.stop.start,
        b.stop.location,
      ].join("|");
      moves.set(key, {
        weekDate: a.weekDate,
        from: a.stop as CampusStop,
        to: b.stop as CampusStop,
        breakMinutes:
          getPeriodStart(b.stop.start) - getPeriodsEnd(a.stop.end, 1),
      });
    }
  }

  const day = (weekDate: WeekDate) => SERIAL_DATE.get(weekDate) ?? 0;
  return Array.from(moves.values()).sort(
    (a, b) => day(a.weekDate) - day(b.weekDate) || a.from.end - b.from.end
  );
}
