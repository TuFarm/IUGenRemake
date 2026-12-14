import { COURSE_COLORS } from "./colors";
import { ClassObject, CoursesMap } from "./classInput";
import { getActiveClasses } from "./courseAndClassUtils";
import { isCampusChange, isTightBreak } from "./campus";

export interface ClassID {
  courseKey: string;
  classKey: string;
}

interface CheckClassCollisionParams {
  coursesMap: CoursesMap;
  schedule: Schedule;
  noAdjacent: boolean;
  minFreeDays: number;
  avoidCampusMove?: boolean;
}

export type Schedule = ClassID[];

export type Schedules = Schedule[];

interface CompleteClass {
  classObject: ClassObject;
  color: string;
}

export type CompleteSchedule = CompleteClass[];

export type WeekDate = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export const SERIAL_DATE = new Map(
  Object.entries({
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  })
);

export const PERIODS_PER_DAY = 17; // Edusoftweb shows 16, we +1 to indicate new day.
export const DISPLAY_PERIODS = 12;

export function _extractDates(classObject: ClassObject) {
  const dates = classObject.date.map((dateStr) => {
    const serialDate = SERIAL_DATE.get(dateStr);
    if (serialDate === undefined) throw Error(`Invalid week date: ${dateStr}`);
    return serialDate;
  });

  return dates;
}

export function _serializeClassTime(classObject: ClassObject) {
  if (
    classObject.date.length !== classObject.startPeriod.length ||
    classObject.startPeriod.length !== classObject.periodsCount.length
  ) {
    throw Error(
      `Missing elements in array of date or startPeriod or periodsCount: ${classObject}`
    );
  }
  const dates = _extractDates(classObject);
  const result: number[][] = dates.map((date, index) => [
    date * PERIODS_PER_DAY + (classObject.startPeriod[index] - 1),
    date * PERIODS_PER_DAY +
      (classObject.startPeriod[index] - 1) +
      classObject.periodsCount[index],
  ]);

  return result;
}

export function _checkClassCollision({
  coursesMap,
  schedule,
  noAdjacent,
  minFreeDays,
  avoidCampusMove = false,
}: CheckClassCollisionParams) {
  const sessions: Session[] = [];

  for (let classID of schedule) {
    const classObject = coursesMap
      .get(classID.courseKey)
      ?.classesMap.get(classID.classKey);

    if (!classObject)
      throw ReferenceError(
        `Invalid ClassObject reference: ${classID.courseKey} - ${classID.classKey}`
      );

    sessions.push(..._toSessions(classObject));
  }

  for (let i = 0; i < sessions.length; i++) {
    for (let j = i + 1; j < sessions.length; j++) {
      const a = sessions[i];
      const b = sessions[j];
      // A class never clashes with itself, e.g. Wed 1-4 until 16/05 and
      // Wed 1-5 the week after, or a lecture right before its own lab.
      if (a.classObject == b.classObject) continue;
      // Sessions in different parts of the semester never meet.
      if (a.from > b.to || b.from > a.to) continue;

      // check collision
      if (a.start < b.end && b.start < a.end) return false;

      // 2 adjacent subjects and 3 adjacent subjects
      if (noAdjacent && (a.end == b.start || b.end == a.start)) return false;

      if (avoidCampusMove && _isCampusMove(a, b)) return false;
    }
  }

  // Free days are counted from Monday to Saturday.
  if (minFreeDays) {
    const classDays = new Set(
      sessions.map((session) => ~~(session.start / PERIODS_PER_DAY))
    );
    let freeDayCounter = 0;
    for (let day = 0; day < 6; day++) {
      if (!classDays.has(day)) freeDayCounter++;
    }
    if (freeDayCounter < minFreeDays) return false;
  }

  return true;
}

interface Session {
  classObject: ClassObject;
  start: number; // serialized period, see _serializeClassTime()
  end: number;
  location: string;
  from: number; // first and last day of the session's date range
  to: number;
}

// Parses an Edusoft date range "dd/mm/yyyy--dd/mm/yyyy" into day numbers.
export function _parseDateRange(dateRange?: string): [number, number] {
  const dates = (dateRange ?? "").split("--").map((dateStr) => {
    const [day, month, year] = dateStr.trim().split("/").map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  });
  if (dates.length != 2 || dates.some(isNaN)) return [-Infinity, Infinity];
  return [dates[0], dates[1]];
}

function _toSessions(classObject: ClassObject): Session[] {
  return _serializeClassTime(classObject).map(([start, end], index) => {
    const [from, to] = _parseDateRange(classObject.dateRanges?.[index]);
    const location = classObject.location[index] ?? "";
    return { classObject, start, end, location, from, to };
  });
}

// One session ends right before the other starts, on another campus.
function _isCampusMove(a: Session, b: Session) {
  const [first, second] = a.start <= b.start ? [a, b] : [b, a];
  const day = ~~(first.start / PERIODS_PER_DAY);
  if (day != ~~(second.start / PERIODS_PER_DAY)) return false;
  const dayStart = day * PERIODS_PER_DAY;
  return (
    isTightBreak(first.end - dayStart, second.start - dayStart + 1) &&
    isCampusChange(first.location, second.location)
  );
}

// Stop early so many checked classes can't freeze the page.
export const MAX_SCHEDULES = 2000;

// IU allows at most 25 credits a semester.
export const MAX_CREDITS = 25;

const _credits = (classObject?: ClassObject) =>
  Number(classObject?.credits) || 0;

export function generateSchedule(
  coursesMap: CoursesMap,
  noAdjacent: boolean = true,
  minFreeDays: number = 1,
  maxSchedules: number = MAX_SCHEDULES,
  avoidCampusMove: boolean = false,
  maxCredits: number = MAX_CREDITS
) {
  const courses: { courseKey: string; classKeys: string[] }[] = [];
  // The fewest credits any timetable of the checked courses can have.
  let minCredits = 0;
  coursesMap.forEach((courseObject, courseKey) => {
    const activeClasses = getActiveClasses(courseObject);
    const classKeys = Array.from(activeClasses.keys());
    if (!classKeys.length) return;
    courses.push({ courseKey, classKeys });
    minCredits += Math.min(...Array.from(activeClasses.values()).map(_credits));
  });
  const hasAnyActive = courses.length > 0;
  const isOverCredits = minCredits > maxCredits;

  // Depth-first from the last course, which keeps the order of the previous
  // breadth-first generator: the last course's classes vary the slowest.
  const schedules: Schedules = [];
  let isTruncated = false;
  const search = (
    level: number,
    partialSchedule: Schedule,
    credits: number
  ) => {
    if (level < 0) {
      if (schedules.length >= maxSchedules) isTruncated = true;
      else schedules.push(partialSchedule);
      return;
    }
    const { courseKey, classKeys } = courses[level];
    for (const classKey of classKeys) {
      if (isTruncated) return;
      const classCredits =
        credits + _credits(coursesMap.get(courseKey)?.classesMap.get(classKey));
      if (classCredits > maxCredits) continue;
      const schedule: Schedule = [{ courseKey, classKey }, ...partialSchedule];
      if (
        _checkClassCollision({
          coursesMap,
          schedule,
          noAdjacent,
          minFreeDays,
          avoidCampusMove,
        })
      ) {
        search(level - 1, schedule, classCredits);
      }
    }
  };
  if (hasAnyActive && !isOverCredits) search(courses.length - 1, [], 0);

  return { schedules, hasAnyActive, isTruncated, isOverCredits, minCredits };
}

export function mapToCompleteSchedule(
  coursesMap: CoursesMap,
  schedule: Schedule
): CompleteSchedule {
  return schedule.map(({ classKey, courseKey }) => {
    const courseObject = coursesMap.get(courseKey);

    const classObject = courseObject?.classesMap.get(classKey);

    if (!courseObject || !classObject)
      throw ReferenceError(
        `Invalid ClassObject reference: ${courseKey} - ${classKey}`
      );

    return {
      classObject,
      color: courseObject.color ?? COURSE_COLORS[0],
    } as CompleteClass;
  });
}

export function mapColor(coursesMap: CoursesMap) {
  let colorCounter = 0;
  const newMap: CoursesMap = new Map();
  for (const [courseKey, courseObject] of coursesMap) {
    newMap.set(courseKey, {
      ...courseObject,
      color: COURSE_COLORS[colorCounter],
    });
    colorCounter = (colorCounter + 1) % COURSE_COLORS.length;
  }
  return newMap;
}
