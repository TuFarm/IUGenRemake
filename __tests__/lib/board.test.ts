import { ClassObject } from "../../lib/classInput";
import { shortDateRange, toBoardBlocks } from "../../lib/board";
import { CompleteSchedule } from "../../lib/schedule";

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

// IT093IU 02/02 on Edusoft: Wed 1-4 until 16/05, then Wed 1-5 for one week.
const webApp = classObject({
  id: "IT093IU0202",
  courseID: "IT093IU",
  date: ["Wed", "Wed", "Mon"],
  startPeriod: [1, 1, 1],
  periodsCount: [5, 4, 3],
  location: ["LA1.608", "LA1.608", "A2.507"],
  lecturer: ["-", "-", "-"],
  dateRanges: [
    "17/05/2027--23/05/2027",
    "01/03/2027--16/05/2027",
    "25/01/2027--30/05/2027",
  ],
});

const schedule = (...classes: ClassObject[]): CompleteSchedule =>
  classes.map((c) => ({ classObject: c, color: "#fff" }));

describe("toBoardBlocks", () => {
  it("merges sessions of one class on the same day in different weeks", () => {
    const blocks = toBoardBlocks(schedule(webApp));
    expect(blocks).toHaveLength(2);

    const wed = blocks.find((block) => block.weekDate == "Wed")!;
    expect(wed).toMatchObject({
      start: 1,
      end: 5,
      location: "LA1.608",
      lecturer: "",
      lanes: 1,
      parts: [
        { start: 1, end: 4, dateRange: "01/03–16/05" },
        { start: 1, end: 5, dateRange: "17/05–23/05" },
      ],
    });

    const mon = blocks.find((block) => block.weekDate == "Mon")!;
    expect(mon).toMatchObject({ start: 1, end: 3, lanes: 1, parts: [] });
  });

  it("keeps separate sessions that don't share periods", () => {
    const lab = classObject({
      id: "LAB",
      date: ["Tue", "Tue"],
      startPeriod: [1, 7],
      periodsCount: [3, 3],
      location: ["A", "B"],
      lecturer: ["-", "-"],
    });
    const blocks = toBoardBlocks(schedule(lab));
    expect(
      blocks.map(({ start, end, location }) => [start, end, location])
    ).toStrictEqual([
      [1, 3, "A"],
      [7, 9, "B"],
    ]);
  });

  it("puts classes of different halves of the term side by side", () => {
    const first = classObject({
      id: "A",
      date: ["Thu"],
      startPeriod: [1],
      periodsCount: [3],
      dateRanges: ["25/01/2027--14/03/2027"],
    });
    const second = classObject({
      id: "B",
      date: ["Thu"],
      startPeriod: [2],
      periodsCount: [3],
      dateRanges: ["15/03/2027--30/05/2027"],
    });
    const blocks = toBoardBlocks(schedule(first, second));
    expect(
      blocks.map(({ lane, lanes, parts }) => [lane, lanes, parts])
    ).toStrictEqual([
      [0, 2, [{ start: 1, end: 3, dateRange: "25/01–14/03" }]],
      [1, 2, [{ start: 2, end: 4, dateRange: "15/03–30/05" }]],
    ]);
  });
});

describe("shortDateRange", () => {
  it("drops the years", () => {
    expect(shortDateRange("01/03/2027--16/05/2027")).toBe("01/03–16/05");
    expect(shortDateRange(undefined)).toBeUndefined();
  });
});
