import { SERIAL_DATE, WeekDate } from "./schedule";
import { Browser } from "./utils";

export interface ClassObject {
  id: string;
  courseID: string;
  courseName: string;
  date: WeekDate[];
  startPeriod: number[];
  periodsCount: number[];
  location: string[];
  lecturer: string[];
  // Extra Edusoft columns, missing in data from older share links.
  group?: string; // NMH
  practice?: string; // TTH
  credits?: string; // STC
  classCode?: string; // Mã lớp
  capacity?: string; // Sĩ số
  remaining?: string; // CL, "Hết" when the class is full
  dateRanges?: string[]; // TG học, one per session
  registrationCode?: string; // Mã MHBĐ
  paidCredits?: string; // STCHP
  labMark?: string; // TH
  isActive: boolean;
}

export const FULL_CLASS_LABEL = "Hết";

export interface CourseObject {
  id: string;
  name: string;
  color?: string;
  classesMap: ClassesMap;
}

export type ClassesMap = Map<string, ClassObject>;
export type CoursesMap = Map<string, CourseObject>;

const VNToEngDates = new Map<string, WeekDate>(
  Object.entries({
    Hai: "Mon",
    Ba: "Tue",
    Tư: "Wed",
    Năm: "Thu",
    Sáu: "Fri",
    Bảy: "Sat",
    Nhật: "Sun",
    Mon: "Mon",
    Tue: "Tue",
    Wed: "Wed",
    Thu: "Thu",
    Fri: "Fri",
    Sat: "Sat",
    Sun: "Sun",
  })
);

// Thrown for classes without a timetable (e.g. "EX" groups), which are skipped.
export class MissingScheduleError extends Error {}

export function _toClassObject(classStrArray: string[]): ClassObject {
  const courseID = classStrArray[0];
  const courseName = classStrArray[2];
  const group = classStrArray[3];
  const practice = classStrArray[4];
  if (!classStrArray[11]?.replaceAll(/[-_\s]/g, ""))
    throw new MissingScheduleError(`Missing date for class: ${classStrArray}`);
  const date = classStrArray[11].split(/___/).map((weekDate) => {
    const dateStr = VNToEngDates.get(weekDate);
    if (dateStr === undefined)
      throw Error(
        `Invalid week date format: ${weekDate} in ${classStrArray[11]}`
      );
    return dateStr;
  });
  const startPeriod = classStrArray[12]
    .split(/___/)
    .map((strValue) => parseInt(strValue));
  const periodsCount = classStrArray[13]
    .split(/___/)
    .map((strValue) => parseInt(strValue));
  const id = courseID + group + practice;

  // Ensure a course with 2 classes have a pair of each fields.
  if (date.length != startPeriod.length || date.length != periodsCount.length) {
    throw Error(
      `Missing date or startPeriod or periodsCount: ${classStrArray}`
    );
  }

  // Blank columns are filled with "-___-", give each session its own "-".
  const perSession = (field: string | undefined) => {
    const values = (field ?? "").split(/___/).map((value) => value.trim());
    if (values.length == date.length) return values.map((v) => v || "-");
    if (values.every((value) => value == "-" || value == ""))
      return date.map(() => "-");
    return values;
  };

  return {
    id,
    courseID,
    courseName,
    date,
    startPeriod,
    periodsCount,
    location: perSession(classStrArray[14]),
    lecturer: perSession(classStrArray[15]),
    group,
    practice,
    credits: classStrArray[5],
    classCode: classStrArray[7],
    capacity: classStrArray[8],
    remaining: _normalizeRemaining(classStrArray[9]),
    dateRanges: perSession(classStrArray[16]),
    registrationCode: classStrArray[1],
    paidCredits: classStrArray[6],
    labMark: classStrArray[10]?.includes("*") ? "*" : "", // lab sessions are starred
    isActive: true,
  };
}

// Edusoft renders full classes as "Hết", but copies the label id "lblFull".
export function _normalizeRemaining(remaining: string | undefined) {
  const value = (remaining ?? "").trim();
  return /^lblFull$/i.test(value) ? FULL_CLASS_LABEL : value;
}

function _mapCourses(
  parseData: string[],
  step: number,
  toClassObject: (classData: string[]) => ClassObject
) {
  if (parseData.length % step != 0)
    throw Error("Failed to match: Missing columns");

  let coursesMap: CoursesMap = new Map();
  let skippedCount = 0;

  for (let i = 0; i < parseData.length; i += step) {
    let classObject: ClassObject;
    try {
      classObject = toClassObject(parseData.slice(i, i + step));
    } catch (error) {
      // Skip classes without a timetable instead of rejecting the whole input.
      if (!(error instanceof MissingScheduleError)) throw error;
      skippedCount++;
      continue;
    }
    let courseKey = classObject.courseID;

    let courseObject = coursesMap.get(courseKey);
    if (!courseObject) {
      courseObject = {
        id: courseKey,
        name: classObject.courseName,
        classesMap: new Map(),
      };
      coursesMap.set(courseKey, courseObject);
    }
    courseObject.classesMap.set(classObject.id, classObject);
  }

  if (coursesMap.size == 0 && skippedCount > 0)
    throw new Error("No class with a timetable found in the input.");

  return { coursesMap, skippedCount };
}

const _mapFirefox = (parseData: string[]) =>
  _mapCourses(parseData, 17, _toClassObject);

const _mapChromium = (parseData: string[]) =>
  _mapCourses(parseData, 11, (classData) =>
    _toClassObject(_fillOptionalFields(_splitDataChromium11to17(classData)))
  );

export function _mapCoursesFirefox(parseData: string[]) {
  return _mapFirefox(parseData).coursesMap;
}

export function _mapCoursesChromium(parseData: string[]) {
  return _mapChromium(parseData).coursesMap;
}

function _splitDataChromium11to17(classData: string[]) {
  const classInfoClump = classData.pop();
  if (classInfoClump == undefined)
    throw new Error("Failed to match: Missing columns");

  // A TH column blank in every session leaves only a separator before the
  // week dates: "___Sáu___Sáu".
  const groupedClump = classInfoClump
    .replaceAll(/(\*___)+/g, "* ")
    .replace(/^(___)+/, "");
  const parsedClassInfo = groupedClump
    .split(/[ "]+/)
    .flatMap(_splitGluedDateRanges);
  return classData.concat(parsedClassInfo);
}

const DATE_RANGE = /^\d{1,2}\/\d{1,2}\/\d{4}--\d{1,2}\/\d{1,2}\/\d{4}$/;

// Classes saved before the date ranges were split off carry them as extra
// rooms or lecturers; move them back to dateRanges.
export function _repairGluedDateRanges(classObject: ClassObject): ClassObject {
  const sessions = classObject.date.length;
  for (const key of ["location", "lecturer"] as const) {
    const values = classObject[key];
    const extra = values.slice(sessions);
    if (values.length == sessions * 2 && extra.every((v) => DATE_RANGE.test(v)))
      return {
        ...classObject,
        [key]: values.slice(0, sessions),
        dateRanges: extra,
      };
  }
  return classObject;
}

// A blank lecturer cell leaves a wide gap that reads as a session separator,
// gluing the TG học dates onto the rooms: "A1.402___24/05/2027--30/05/2027".
function _splitGluedDateRanges(token: string) {
  const values = token.split(/___/);
  const firstDate = values.findIndex((value) => DATE_RANGE.test(value));
  if (
    firstDate <= 0 ||
    !values.slice(firstDate).every((v) => DATE_RANGE.test(v))
  )
    return [token];
  return [
    values.slice(0, firstDate).join("___"),
    values.slice(firstDate).join("___"),
  ];
}

export function _fillOptionalFields(classData: string[]) {
  let missingCount = 17 - classData.length;
  if (missingCount == 0) {
    return classData;
  }

  let hasLab = false;
  let hasWeekDate = false;
  let hasLocation = false;
  let hasLecturer = false;

  for (let i = 2; i <= 7 - missingCount; i++) {
    const value = classData.at(-i);
    if (value == undefined) throw new Error("Failed to match: Missing columns");

    if (value.match(/^([\d\/\-]+(___[\d\/\-]+)?)$/)) {
      // Match anchor ()
      continue;
    } else if (!hasLab && value.match(/^[\*\s]?$/)) {
      // Match Teacher name "*", ""
      hasLab = true;
    } else if (
      !hasWeekDate &&
      value.split(/___/).filter((weekDate) => VNToEngDates.has(weekDate)).length
    ) {
      // Match week date Tư, Wed
      hasWeekDate = true;
    } else if (!hasLecturer && value.match(/^[^\d\s]+$/)) {
      // Match Teacher name L.H.Duong, H.K.Tu
      hasLecturer = true;
    } else if (!hasLocation && value.match(/^[^\s]+$/)) {
      // Match location LA1.604, A1.203
      hasLocation = true;
    }
  }

  if (!hasWeekDate) {
    const message = `Missing date for class: ${classData}`;
    // No week date anywhere means the class has no timetable (e.g. "EX"),
    // otherwise the columns are misaligned and the input is invalid.
    const mentionsWeekDate = classData
      .slice(10)
      .some((value) =>
        Array.from(VNToEngDates.keys()).some((weekDate) =>
          value.includes(weekDate)
        )
      );
    throw mentionsWeekDate
      ? new Error(message)
      : new MissingScheduleError(message);
  }

  let ptr = 10;
  return classData
    .slice(0, 10)
    .concat([
      hasLab ? classData[ptr++] : "___",
      classData[ptr++],
      classData[ptr++],
      classData[ptr++],
      hasLocation ? classData[ptr++] : "-___-",
      hasLecturer ? classData[ptr++] : "-___-",
      classData[ptr++],
    ]);
}

export function parseClassInput(rawInputString: string, browser: Browser) {
  return parseClassInputWithStats(rawInputString, browser).coursesMap;
}

// Also reports how many classes were skipped for having no timetable.
export function parseClassInputWithStats(
  rawInputString: string,
  browser: Browser
) {
  const parseData = rawInputString
    .replace(/^[\s\S]*TG học/, "") // drop the copied header row, if any
    .replaceAll(/\r?\n/g, " ") // like a single-line input does on paste
    .trim()
    .replaceAll(/[\u00a0]/g, " ") // replace invisible characters (U+00a0) with spaces
    .replaceAll(/[ "]{3,}/g, "___") // replace 3 adjacent spaces and double quotes with _
    .replaceAll(/\t \t/g, "\t-___-\t") // add - for blank fields at the * columns (Firefox)
    .split(/[ "]*\t[ "]*/);

  // Browser detection is unreliable, so fall back to the other copy format.
  const mappers =
    browser == "firefox"
      ? [_mapFirefox, _mapChromium]
      : [_mapChromium, _mapFirefox];
  try {
    return mappers[0](parseData);
  } catch (error) {
    try {
      return mappers[1](parseData);
    } catch {
      throw error;
    }
  }
}

const SHARE_VERSION_PREFIX = "v2.";

// Escape the delimiters used by the share format inside field values.
const escapeField = (value: string) =>
  value.replaceAll(/[%!*()_]/g, (c) => "%" + c.charCodeAt(0).toString(16));
const unescapeField = (value: string) => decodeURIComponent(value);
const joinField = (values: (string | number)[]) =>
  values.map((value) => escapeField(String(value))).join("_");
const splitField = (field: string | undefined) =>
  (field ?? "").split("_").map(unescapeField);

export function compressCoursesMap(coursesMap: CoursesMap) {
  const coursesArr = [];
  for (const courseObject of coursesMap.values()) {
    const courseIdLen = courseObject.id.length;
    const classesArr = [];
    for (const classObject of courseObject.classesMap.values()) {
      const classArr = [
        joinField([classObject.id.substring(courseIdLen)]),
        joinField(classObject.date),
        joinField(classObject.startPeriod),
        joinField(classObject.periodsCount),
        joinField(classObject.location),
        joinField(classObject.lecturer),
        joinField([classObject.group ?? ""]),
        joinField([classObject.practice ?? ""]),
        joinField([classObject.credits ?? ""]),
        joinField([classObject.classCode ?? ""]),
        joinField([classObject.capacity ?? ""]),
        joinField([classObject.remaining ?? ""]),
        joinField(classObject.dateRanges ?? []),
        classObject.isActive ? "1" : "0",
        joinField([classObject.registrationCode ?? ""]),
        joinField([classObject.paidCredits ?? ""]),
        joinField([classObject.labMark ?? ""]),
      ];
      classesArr.push(classArr.join(")"));
    }
    const courseArr = [
      escapeField(courseObject.id),
      escapeField(courseObject.name),
      classesArr.join("("),
    ];
    coursesArr.push(courseArr.join("*"));
  }
  return coursesArr.length ? SHARE_VERSION_PREFIX + coursesArr.join("!") : "";
}

export function decompressCoursesStr(
  coursesStr: string,
  isActive: boolean = false
) {
  const isV2 = coursesStr.startsWith(SHARE_VERSION_PREFIX);
  // Links made before v2 have no escaping and only the first 6 class fields.
  const field = isV2 ? splitField : (value?: string) => value!.split("_");
  const text = isV2 ? unescapeField : (value: string) => value;
  const body = isV2
    ? coursesStr.slice(SHARE_VERSION_PREFIX.length)
    : coursesStr;

  const coursesMap: CoursesMap = new Map();
  try {
    const coursesArr = body.split("!");
    for (const courseStr of coursesArr) {
      const courseArr = courseStr.split("*");
      const classesArr = courseArr.at(-1)?.split("(");
      if (!classesArr || courseArr.length < 3)
        throw new Error("Failed to parse: The given URL is invalid.");
      const courseID = text(courseArr[0]);
      const courseName = text(courseArr[1]);
      const classesMap: ClassesMap = new Map();
      coursesMap.set(courseID, { id: courseID, name: courseName, classesMap });
      for (const classStr of classesArr) {
        const classArr = classStr.split(")");
        const classId = courseID + text(classArr[0]); // courseID + group + practice
        const classObject: ClassObject = {
          id: classId,
          courseID,
          courseName,
          date: field(classArr[1]) as WeekDate[],
          startPeriod: field(classArr[2]).map((v) => Number(v)),
          periodsCount: field(classArr[3]).map((v) => Number(v)),
          location: field(classArr[4]),
          lecturer: field(classArr[5]),
          isActive: isActive,
        };
        if (isV2) {
          Object.assign(classObject, {
            group: text(classArr[6]),
            practice: text(classArr[7]),
            credits: text(classArr[8]),
            classCode: text(classArr[9]),
            capacity: text(classArr[10]),
            remaining: text(classArr[11]),
            dateRanges: field(classArr[12]),
            isActive: classArr[13] == "1",
            registrationCode: text(classArr[14] ?? ""),
            paidCredits: text(classArr[15] ?? ""),
            labMark: text(classArr[16] ?? ""),
          });
        }
        if (
          classObject.date.some((date) => !SERIAL_DATE.has(date)) ||
          classObject.startPeriod.some(isNaN) ||
          classObject.periodsCount.some(isNaN)
        )
          throw new Error("Failed to parse: The given URL is invalid.");
        classesMap.set(classId, _repairGluedDateRanges(classObject));
      }
    }
  } catch (e) {
    throw new Error("Failed to parse: The given URL is invalid.");
  }
  return coursesMap;
}
