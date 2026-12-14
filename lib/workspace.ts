import { ClassObject, CoursesMap, _repairGluedDateRanges } from "./classInput";
import { ClassID, Schedule, SERIAL_DATE } from "./schedule";

// Everything needed to continue planning later, e.g. after lecturers are
// revealed in the add-drop week: export now, import and re-paste then.
export interface ScheduleSettings {
  noAdjacent: boolean;
  minFreeDays: number;
  avoidCampusMove: boolean;
}

export interface Workspace {
  coursesMap: CoursesMap;
  selectedSchedule: Schedule | null;
  settings: ScheduleSettings;
}

interface WorkspaceFile {
  app: "IUHaha";
  version: 1;
  exportedAt: string;
  courses: { id: string; name: string; classes: ClassObject[] }[];
  selectedSchedule: Schedule | null;
  settings: ScheduleSettings;
}

export const DEFAULT_SETTINGS: ScheduleSettings = {
  noAdjacent: false,
  minFreeDays: 0,
  avoidCampusMove: false,
};

export type WorkspaceErrorCode = "notJson" | "notWorkspace" | "invalid";

export class WorkspaceError extends Error {
  constructor(public code: WorkspaceErrorCode, message: string) {
    super(message);
  }
}

export function serializeWorkspace({
  coursesMap,
  selectedSchedule,
  settings,
}: Workspace) {
  const file: WorkspaceFile = {
    app: "IUHaha",
    version: 1,
    exportedAt: new Date().toISOString(),
    courses: Array.from(coursesMap.values()).map((courseObject) => ({
      id: courseObject.id,
      name: courseObject.name,
      classes: Array.from(courseObject.classesMap.values()),
    })),
    selectedSchedule,
    settings,
  };
  return JSON.stringify(file, null, 2);
}

const isString = (value: unknown): value is string => typeof value == "string";
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isString);
const isNumberArray = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((v) => Number.isFinite(v));
const isOptional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value);

function toClassObject(value: any, courseID: string): ClassObject {
  const isValid =
    value &&
    isString(value.id) &&
    value.courseID === courseID &&
    isString(value.courseName) &&
    isStringArray(value.date) &&
    value.date.every((date: string) => SERIAL_DATE.has(date)) &&
    isNumberArray(value.startPeriod) &&
    isNumberArray(value.periodsCount) &&
    value.startPeriod.length == value.date.length &&
    value.periodsCount.length == value.date.length &&
    isStringArray(value.location) &&
    isStringArray(value.lecturer) &&
    typeof value.isActive == "boolean" &&
    [
      "group",
      "practice",
      "credits",
      "classCode",
      "capacity",
      "remaining",
      "registrationCode",
      "paidCredits",
      "labMark",
    ].every((key) => isOptional(value[key], isString)) &&
    isOptional(value.dateRanges, isStringArray);
  if (!isValid)
    throw new WorkspaceError("invalid", `Invalid class in course ${courseID}`);

  return _repairGluedDateRanges({
    id: value.id,
    courseID,
    courseName: value.courseName,
    date: value.date,
    startPeriod: value.startPeriod,
    periodsCount: value.periodsCount,
    location: value.location,
    lecturer: value.lecturer,
    group: value.group,
    practice: value.practice,
    credits: value.credits,
    classCode: value.classCode,
    capacity: value.capacity,
    remaining: value.remaining,
    dateRanges: value.dateRanges,
    registrationCode: value.registrationCode,
    paidCredits: value.paidCredits,
    labMark: value.labMark,
    isActive: value.isActive,
  });
}

export function parseWorkspace(text: string): Workspace {
  let file: any;
  try {
    file = JSON.parse(text);
  } catch {
    throw new WorkspaceError("notJson", "The file is not valid JSON");
  }
  if (
    file?.app !== "IUHaha" ||
    file.version !== 1 ||
    !Array.isArray(file.courses)
  )
    throw new WorkspaceError("notWorkspace", "The file is not an IUHaha file");

  const coursesMap: CoursesMap = new Map();
  for (const course of file.courses) {
    if (
      !isString(course?.id) ||
      !isString(course.name) ||
      !Array.isArray(course.classes)
    )
      throw new WorkspaceError("invalid", "Invalid course in the file");
    coursesMap.set(course.id, {
      id: course.id,
      name: course.name,
      classesMap: new Map(
        course.classes.map((value: unknown) => {
          const classObject = toClassObject(value, course.id);
          return [classObject.id, classObject];
        })
      ),
    });
  }

  const selectedSchedule = Array.isArray(file.selectedSchedule)
    ? (file.selectedSchedule as unknown[]).filter(
        (classID): classID is ClassID =>
          isString((classID as ClassID)?.courseKey) &&
          isString((classID as ClassID)?.classKey) &&
          !!coursesMap
            .get((classID as ClassID).courseKey)
            ?.classesMap.has((classID as ClassID).classKey)
      )
    : null;

  const settings: ScheduleSettings = {
    noAdjacent:
      typeof file.settings?.noAdjacent == "boolean"
        ? file.settings.noAdjacent
        : DEFAULT_SETTINGS.noAdjacent,
    minFreeDays: Number.isInteger(file.settings?.minFreeDays)
      ? Math.max(0, Math.min(6, file.settings.minFreeDays))
      : DEFAULT_SETTINGS.minFreeDays,
    avoidCampusMove:
      typeof file.settings?.avoidCampusMove == "boolean"
        ? file.settings.avoidCampusMove
        : DEFAULT_SETTINGS.avoidCampusMove,
  };

  return {
    coursesMap,
    selectedSchedule: selectedSchedule?.length ? selectedSchedule : null,
    settings,
  };
}
