import { CoursesMap, parseClassInput } from "lib/classInput";
import { scheduleToIcs } from "lib/ics";
import { formatMinutes, getPeriodsEnd, getPeriodStart } from "lib/periods";
import { generateSchedule, mapToCompleteSchedule } from "lib/schedule";
import {
  DEFAULT_SETTINGS,
  parseWorkspace,
  serializeWorkspace,
  WorkspaceError,
} from "lib/workspace";
import { _initializeCourseMap } from "__tests__/utilities/initializeCourseMap.setup";

// Copied from Edusoft in Chrome (newlines become spaces in the input).
const edusoftInput =
  "PE018IU\tPE018IU\t History of Vietnamese Communist Party\t06\t\t2\t0\tCECM24IU11\t120\t89\t Bảy 5 2 A1.109 25/01/2027--30/05/2027 \tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t04\t\t2\t0\tCECM26IU11\t0\tlblFull\t Bảy 1 2 A1.409 25/01/2027--30/05/2027";

describe("periods", () => {
  it("should follow IU period times", () => {
    expect(formatMinutes(getPeriodStart(1))).toEqual("8h00");
    expect(formatMinutes(getPeriodStart(4))).toEqual("10h35");
    expect(formatMinutes(getPeriodStart(7))).toEqual("13h15");
    expect(formatMinutes(getPeriodStart(10))).toEqual("15h50");
    expect(formatMinutes(getPeriodsEnd(5, 2))).toEqual("13h05");
  });
});

describe("serializeWorkspace() and parseWorkspace()", () => {
  const coursesMap: CoursesMap = new Map();
  beforeEach(() => {
    coursesMap.clear();
    _initializeCourseMap(coursesMap);
  });

  it("should round trip courses, selection and settings", () => {
    const parsed = parseClassInput(edusoftInput, "chromium");
    parsed.forEach((course, key) => coursesMap.set(key, course));
    const selectedSchedule = [
      { courseKey: "C1", classKey: "C10101" },
      { courseKey: "PE018IU", classKey: "PE018IU06" },
    ];
    const settings = {
      noAdjacent: false,
      minFreeDays: 2,
      avoidCampusMove: true,
    };

    const workspace = parseWorkspace(
      serializeWorkspace({ coursesMap, selectedSchedule, settings })
    );

    expect(workspace.coursesMap).toStrictEqual(coursesMap);
    expect(workspace.selectedSchedule).toStrictEqual(selectedSchedule);
    expect(workspace.settings).toStrictEqual(settings);
  });

  it("should load files saved before the campus move setting", () => {
    const text = serializeWorkspace({
      coursesMap,
      selectedSchedule: null,
      settings: DEFAULT_SETTINGS,
    }).replace(/,\s*"avoidCampusMove": false/, "");
    expect(text).not.toContain("avoidCampusMove");
    expect(parseWorkspace(text).settings).toStrictEqual(DEFAULT_SETTINGS);
  });

  it("should drop selected classes that no longer exist", () => {
    const text = serializeWorkspace({
      coursesMap,
      selectedSchedule: [{ courseKey: "C1", classKey: "MISSING" }],
      settings: DEFAULT_SETTINGS,
    });
    expect(parseWorkspace(text).selectedSchedule).toBeNull();
  });

  it("should reject files that are not IUHaha files", () => {
    expect(() => parseWorkspace("not json")).toThrow(WorkspaceError);
    expect(() => parseWorkspace('{"app":"Other"}')).toThrow(WorkspaceError);

    const text = serializeWorkspace({
      coursesMap,
      selectedSchedule: null,
      settings: DEFAULT_SETTINGS,
    }).replace('"Wed"', '"Someday"');
    expect(() => parseWorkspace(text)).toThrow(WorkspaceError);
  });
});

describe("scheduleToIcs()", () => {
  it("should create weekly events within each class date range", () => {
    const coursesMap = parseClassInput(edusoftInput, "chromium");
    const { schedules } = generateSchedule(coursesMap, false, 0);
    const completeSchedule = mapToCompleteSchedule(coursesMap, schedules[0]);

    const { ics, eventsCount, skippedCount } = scheduleToIcs(completeSchedule);

    expect(eventsCount).toBe(1);
    expect(skippedCount).toBe(0);
    // 25/01/2027 is a Monday, so the first Saturday is 30/01/2027.
    expect(ics).toContain("DTSTART;TZID=Asia/Ho_Chi_Minh:20270130T112500\r\n");
    expect(ics).toContain("DTEND;TZID=Asia/Ho_Chi_Minh:20270130T130500\r\n");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;UNTIL=20270530T165959Z\r\n");
    expect(ics).toContain("LOCATION:A1.109\r\n");
    expect(ics.split("\r\n").every((line) => line.length <= 75)).toBe(true);
  });

  it("should add the campus to the room", () => {
    const coursesMap = parseClassInput(edusoftInput, "chromium");
    const { schedules } = generateSchedule(coursesMap, false, 0);
    const completeSchedule = mapToCompleteSchedule(coursesMap, schedules[0]);

    const { ics } = scheduleToIcs(completeSchedule, (campus) =>
      campus == "main" ? "Cơ sở chính" : campus
    );
    expect(ics).toContain("LOCATION:A1.109 - Cơ sở chính\r\n");
  });

  it("should skip sessions without a date range", () => {
    const coursesMap: CoursesMap = new Map();
    _initializeCourseMap(coursesMap);
    const completeSchedule = mapToCompleteSchedule(coursesMap, [
      { courseKey: "C1", classKey: "C10101" },
    ]);

    const { eventsCount, skippedCount } = scheduleToIcs(completeSchedule);
    expect(eventsCount).toBe(0);
    expect(skippedCount).toBe(2);
  });
});
