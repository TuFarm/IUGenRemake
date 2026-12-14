import { ClassObject, CoursesMap } from "../../lib/classInput";
import { findCampusMoves, getCampus } from "../../lib/campus";
import { CompleteSchedule, generateSchedule } from "../../lib/schedule";

const classObject = (fields: Partial<ClassObject>): ClassObject => ({
  id: "X",
  courseID: "X",
  courseName: "X",
  date: [],
  startPeriod: [],
  periodsCount: [],
  location: [],
  lecturer: [],
  isActive: true,
  ...fields,
});

const schedule = (...classes: ClassObject[]): CompleteSchedule =>
  classes.map((c) => ({ classObject: c, color: "#fff" }));

// Tue 1-3 on the main campus.
const morning = classObject({
  id: "MAIN",
  courseID: "MAIN",
  date: ["Tue"],
  startPeriod: [1],
  periodsCount: [3],
  location: ["A2.507"],
  lecturer: ["-"],
});

const tuesday = (fields: Partial<ClassObject>) =>
  classObject({
    id: "AWAY",
    courseID: "AWAY",
    date: ["Tue"],
    startPeriod: [4],
    periodsCount: [3],
    location: ["L.201"],
    lecturer: ["-"],
    ...fields,
  });

describe("getCampus", () => {
  it.each([
    ["A1.109", "main"],
    ["A2.208", "main"],
    ["QTA1.204", "main"],
    ["LA1.608", "main"],
    ["L.201", "library"],
    ["L201", "library"],
    ["C.410", "environment"],
    ["c.401", "environment"],
    ["C401", "environment"],
    ["-", undefined],
    ["", undefined],
    ["Online", undefined],
  ])("%s is %s", (room, campus) => {
    expect(getCampus(room)).toBe(campus);
  });
});

describe("findCampusMoves", () => {
  it("finds back-to-back classes on different campuses", () => {
    const moves = findCampusMoves(schedule(morning, tuesday({})));
    expect(moves).toHaveLength(1);
    expect(moves[0]).toMatchObject({
      weekDate: "Tue",
      from: { location: "A2.507", campus: "main", end: 3 },
      to: { location: "L.201", campus: "library", start: 4 },
      breakMinutes: 5,
    });
  });

  it("ignores a lab room in A1 right after a main campus class", () => {
    const lab = tuesday({ location: ["LA1.608"] });
    expect(findCampusMoves(schedule(morning, lab))).toHaveLength(0);
  });

  it("leaves time to travel when a period is free", () => {
    const later = tuesday({ startPeriod: [5] });
    expect(findCampusMoves(schedule(morning, later))).toHaveLength(0);
  });

  it("ignores classes in weeks that never meet", () => {
    const first = classObject({
      ...morning,
      dateRanges: ["25/01/2027--14/03/2027"],
    });
    const second = tuesday({ dateRanges: ["15/03/2027--30/05/2027"] });
    expect(findCampusMoves(schedule(first, second))).toHaveLength(0);
  });

  it("finds a move back to the main campus too", () => {
    const away = tuesday({ startPeriod: [7], location: ["C.410"] });
    const back = classObject({
      id: "BACK",
      date: ["Tue"],
      startPeriod: [10],
      periodsCount: [2],
      location: ["A1.309"],
    });
    const moves = findCampusMoves(schedule(away, back));
    expect(moves.map(({ from, to }) => [from.campus, to.campus])).toEqual([
      ["environment", "main"],
    ]);
  });
});

describe("generateSchedule avoiding campus moves", () => {
  const coursesMap: CoursesMap = new Map([
    [
      "MAIN",
      { id: "MAIN", name: "Main", classesMap: new Map([["MAIN", morning]]) },
    ],
    [
      "AWAY",
      {
        id: "AWAY",
        name: "Away",
        classesMap: new Map([
          ["AWAY1", tuesday({ id: "AWAY1" })],
          ["AWAY2", tuesday({ id: "AWAY2", startPeriod: [7] })],
        ]),
      },
    ],
  ]);

  it("keeps every option when off", () => {
    expect(generateSchedule(coursesMap, false, 0).schedules).toHaveLength(2);
  });

  it("drops the option with a campus move when on", () => {
    const { schedules } = generateSchedule(coursesMap, false, 0, 100, true);
    expect(schedules).toEqual([
      [
        { courseKey: "MAIN", classKey: "MAIN" },
        { courseKey: "AWAY", classKey: "AWAY2" },
      ],
    ]);
  });
});
