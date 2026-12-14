import {
  ClassObject,
  compressCoursesMap,
  CoursesMap,
  decompressCoursesStr,
  parseClassInput,
  parseClassInputWithStats,
  _fillOptionalFields,
  _repairGluedDateRanges,
  _mapCoursesChromium,
  _mapCoursesFirefox,
  _toClassObject,
} from "lib/classInput";
import { _initializeCourseMap } from "__tests__/utilities/initializeCourseMap.setup";

describe("_mapCoursesFirefox()", () => {
  it("should return courses Map with respective course ID", function () {
    const parseData = [
      "IT134IU",
      "IT134IU",
      "Internet of Things",
      "01",
      "01",
      "4",
      "4",
      "ITIT19CE",
      "30",
      "6",
      "*",
      "Mon___Sat",
      "7___4",
      "4___3",
      "LA1.607___L201",
      "L.D.Tân___L.D.Tân",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
      "PE018IU",
      "PE018IU",
      "History of Vietnamese Communist Party",
      "10",
      "",
      "2",
      "2",
      "ITIT19CS1",
      "75",
      "2",
      "",
      "Wed",
      "9",
      "2",
      "ONLINE",
      "H.Y.Linh",
      "07/02/2022--05/06/2022",
    ];
    const coursesMap = _mapCoursesFirefox(parseData);

    expect(coursesMap.size).toEqual(2);
    expect(coursesMap.has("IT134IU")).toBeTruthy();
    expect(coursesMap.has("PE018IU")).toBeTruthy();
    expect(coursesMap.get("IT134IU")?.classesMap.size).toEqual(1);
    expect(coursesMap.get("PE018IU")?.classesMap.size).toEqual(1);

    const class0 = coursesMap.get("IT134IU")?.classesMap.get("IT134IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"IT134IU0101","courseID":"IT134IU","courseName":"Internet of Things","date":["Mon","Sat"],"startPeriod":[7,4],"periodsCount":[4,3],"location":["LA1.607","L201"],"lecturer":["L.D.Tân","L.D.Tân"],"group":"01","practice":"01","credits":"4","classCode":"ITIT19CE","capacity":"30","remaining":"6","dateRanges":["07/03/2022--15/05/2022","07/02/2022--05/06/2022"],"registrationCode":"IT134IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("PE018IU")?.classesMap.get("PE018IU10");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"PE018IU10","courseID":"PE018IU","courseName":"History of Vietnamese Communist Party","date":["Wed"],"startPeriod":[9],"periodsCount":[2],"location":["ONLINE"],"lecturer":["H.Y.Linh"],"group":"10","practice":"","credits":"2","classCode":"ITIT19CS1","capacity":"75","remaining":"2","dateRanges":["07/02/2022--05/06/2022"],"registrationCode":"PE018IU","paidCredits":"2","labMark":"","isActive":true}'
    );
  });
});

describe("_repairGluedDateRanges()", () => {
  it("should move date ranges saved as rooms back to dateRanges", function () {
    const repaired = _repairGluedDateRanges({
      id: "IT091IU0201",
      courseID: "IT091IU",
      courseName: "Computer Networks",
      date: ["Tue", "Wed"],
      startPeriod: [7, 1],
      periodsCount: [2, 5],
      location: [
        "LA1.302",
        "A1.402",
        "24/05/2027--30/05/2027",
        "25/01/2027--23/05/2027",
      ],
      lecturer: ["-", "-"],
      dateRanges: ["-", "-"],
      isActive: true,
    });
    expect(repaired.location).toEqual(["LA1.302", "A1.402"]);
    expect(repaired.dateRanges).toEqual([
      "24/05/2027--30/05/2027",
      "25/01/2027--23/05/2027",
    ]);
  });
});

describe("_mapCoursesChromium()", () => {
  it("should split date ranges glued to rooms when the lecturer is blank", function () {
    const parseData = [
      "IT091IU",
      "IT091IU",
      "Computer Networks",
      "02",
      "01",
      "4",
      "4",
      "ITIT24IU41",
      "65",
      "57",
      "*___Ba___Ba___Tư___Tư 7___7___1___1 2___4___5___4 LA1.302___LA1.302___A1.402___A1.402___24/05/2027--30/05/2027___01/03/2027--23/05/2027___24/05/2027--30/05/2027___25/01/2027--23/05/2027",
    ];
    const classObject = _mapCoursesChromium(parseData)
      .get("IT091IU")
      ?.classesMap.get("IT091IU0201");

    expect(classObject?.location).toEqual([
      "LA1.302",
      "LA1.302",
      "A1.402",
      "A1.402",
    ]);
    expect(classObject?.lecturer).toEqual(["-", "-", "-", "-"]);
    expect(classObject?.dateRanges).toEqual([
      "24/05/2027--30/05/2027",
      "01/03/2027--23/05/2027",
      "24/05/2027--30/05/2027",
      "25/01/2027--23/05/2027",
    ]);
  });

  it("should return courses Map with respective course ID", function () {
    const parseData = [
      "IT134IU",
      "IT134IU",
      "Internet of Things",
      "01",
      "01",
      "4",
      "4",
      "ITIT19CE",
      "30",
      "6",
      "*___Mon___Sat 7___4 4___3 LA1.607___L201 L.D.Tân___L.D.Tân 07/03/2022--15/05/2022___07/02/2022--05/06/2022",
      "PE018IU",
      "PE018IU",
      "History of Vietnamese Communist Party",
      "10",
      "",
      "2",
      "2",
      "ITIT19CS1",
      "75",
      "2",
      "Wed 9 2 ONLINE H.Y.Linh 07/02/2022--05/06/2022",
    ];
    const coursesMap = _mapCoursesChromium(parseData);

    expect(coursesMap.size).toEqual(2);
    expect(coursesMap.has("IT134IU")).toBeTruthy();
    expect(coursesMap.has("PE018IU")).toBeTruthy();
    expect(coursesMap.get("IT134IU")?.classesMap.size).toEqual(1);
    expect(coursesMap.get("PE018IU")?.classesMap.size).toEqual(1);

    const class0 = coursesMap.get("IT134IU")?.classesMap.get("IT134IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"IT134IU0101","courseID":"IT134IU","courseName":"Internet of Things","date":["Mon","Sat"],"startPeriod":[7,4],"periodsCount":[4,3],"location":["LA1.607","L201"],"lecturer":["L.D.Tân","L.D.Tân"],"group":"01","practice":"01","credits":"4","classCode":"ITIT19CE","capacity":"30","remaining":"6","dateRanges":["07/03/2022--15/05/2022","07/02/2022--05/06/2022"],"registrationCode":"IT134IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("PE018IU")?.classesMap.get("PE018IU10");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"PE018IU10","courseID":"PE018IU","courseName":"History of Vietnamese Communist Party","date":["Wed"],"startPeriod":[9],"periodsCount":[2],"location":["ONLINE"],"lecturer":["H.Y.Linh"],"group":"10","practice":"","credits":"2","classCode":"ITIT19CS1","capacity":"75","remaining":"2","dateRanges":["07/02/2022--05/06/2022"],"registrationCode":"PE018IU","paidCredits":"2","labMark":"","isActive":true}'
    );
  });

  it("should return courses Map with respective course ID where a course has 3 sessions", function () {
    const parseData = [
      "BM092IU",
      "BM092IU",
      "Cell/Tissue - Biomaterial Interaction",
      "01",
      "01",
      "4",
      "4",
      "BEBE19IU11",
      "20",
      "20",
      "*___Wed___Fri 1___1 4___3 LA2.413___A2.510 H.C.Khon___H.C.Khon 27/02/2023--07/05/2023___30/01/2023--28/05/2023",
      "BM093IU",
      "BM093IU",
      "Tissue Engineering I",
      "01",
      "01",
      "4",
      "4",
      "BEBE19IU11",
      "20",
      "20",
      "*___*___Wed___Wed___Fri 7___7___4 4___4___3 LA2.413___LA2.210___A2.510 T.N.Thùy___T.N.Thùy___T.N.Thùy 27/02/2023--26/03/2023___10/04/2023--07/05/2023___30/01/2023--28/05/2023",
    ];
    const coursesMap = _mapCoursesChromium(parseData);

    expect(coursesMap.size).toEqual(2);
    expect(coursesMap.has("BM092IU")).toBeTruthy();
    expect(coursesMap.has("BM093IU")).toBeTruthy();
    expect(coursesMap.get("BM092IU")?.classesMap.size).toEqual(1);
    expect(coursesMap.get("BM093IU")?.classesMap.size).toEqual(1);

    const class0 = coursesMap.get("BM092IU")?.classesMap.get("BM092IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"BM092IU0101","courseID":"BM092IU","courseName":"Cell/Tissue - Biomaterial Interaction","date":["Wed","Fri"],"startPeriod":[1,1],"periodsCount":[4,3],"location":["LA2.413","A2.510"],"lecturer":["H.C.Khon","H.C.Khon"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM092IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("BM093IU")?.classesMap.get("BM093IU0101");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"BM093IU0101","courseID":"BM093IU","courseName":"Tissue Engineering I","date":["Wed","Wed","Fri"],"startPeriod":[7,7,4],"periodsCount":[4,4,3],"location":["LA2.413","LA2.210","A2.510"],"lecturer":["T.N.Thùy","T.N.Thùy","T.N.Thùy"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--26/03/2023","10/04/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM093IU","paidCredits":"4","labMark":"*","isActive":true}'
    );
  });
});

describe("_fillOptionalFields()", function () {
  it("should fill in 3 optional fields - hasLab, hasLocation, hasLecturer", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "Fri___Wed",
      "1___7",
      "4___3",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const expectedClassStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "___",
      "Fri___Wed",
      "1___7",
      "4___3",
      "-___-",
      "-___-",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const filledClassStrArray = _fillOptionalFields(classStrArray);
    expect(filledClassStrArray.toString()).toMatch(
      expectedClassStrArray.toString()
    );
  });

  it("should fill in 2 optional fields - hasLocation, hasLecturer (Lab is '*')", function () {
    const classStrArrayLabStar = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Fri___Wed",
      "1___7",
      "4___3",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const expectedClassStrArrayLabStar = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Fri___Wed",
      "1___7",
      "4___3",
      "-___-",
      "-___-",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const filledClassArrayLabStar = _fillOptionalFields(classStrArrayLabStar);
    expect(filledClassArrayLabStar.toString()).toMatch(
      expectedClassStrArrayLabStar.toString()
    );
  });

  it("should fill in 2 optional fields - hasLocation, hasLecturer (Lab is '')", function () {
    const classStrArrayLabBlank = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "",
      "Fri___Wed",
      "1___7",
      "4___3",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const expectedClassStrArrayLabBlank = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "",
      "Fri___Wed",
      "1___7",
      "4___3",
      "-___-",
      "-___-",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const filledClassArrayLabBlank = _fillOptionalFields(classStrArrayLabBlank);
    expect(filledClassArrayLabBlank.toString()).toMatch(
      expectedClassStrArrayLabBlank.toString()
    );
  });

  it("should throw if missing week date", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "1___7",
      "4___3",
      "LA1.608___ONLINE",
      "N.Q.Phú___Q.T.Tho",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    expect(() => _fillOptionalFields(classStrArray)).toThrowError(
      /^Missing date for class:/
    );
  });
});

describe("_toClassObject()", function () {
  it("should turn string array to class Object with fields", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Fri___Wed",
      "1___7",
      "4___3",
      "LA1.608___ONLINE",
      "N.Q.Phú___Q.T.Tho",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const classObject = _toClassObject(classStrArray);
    const expectedObject: ClassObject = {
      id: "IT092IU0201",
      courseID: "IT092IU",
      courseName: "Principles of Programming Languages",
      date: ["Fri", "Wed"],
      startPeriod: [1, 7],
      periodsCount: [4, 3],
      location: ["LA1.608", "ONLINE"],
      lecturer: ["N.Q.Phú", "Q.T.Tho"],
      group: "02",
      practice: "01",
      credits: "4",
      classCode: "ITIT19CS2",
      capacity: "35",
      remaining: "5",
      dateRanges: ["07/03/2022--15/05/2022", "07/02/2022--05/06/2022"],
      registrationCode: "IT092IU",
      paidCredits: "4",
      labMark: "*",
      isActive: true,
    };
    expect(classObject).toStrictEqual(expectedObject);
  });

  it("should turn string array to class Object with Vietnamese fields", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Sáu___Tư",
      "1___7",
      "4___3",
      "LA1.608___ONLINE",
      "N.Q.Phú___Q.T.Tho",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    const classObject = _toClassObject(classStrArray);
    const expectedObject: ClassObject = {
      id: "IT092IU0201",
      courseID: "IT092IU",
      courseName: "Principles of Programming Languages",
      date: ["Fri", "Wed"],
      startPeriod: [1, 7],
      periodsCount: [4, 3],
      location: ["LA1.608", "ONLINE"],
      lecturer: ["N.Q.Phú", "Q.T.Tho"],
      group: "02",
      practice: "01",
      credits: "4",
      classCode: "ITIT19CS2",
      capacity: "35",
      remaining: "5",
      dateRanges: ["07/03/2022--15/05/2022", "07/02/2022--05/06/2022"],
      registrationCode: "IT092IU",
      paidCredits: "4",
      labMark: "*",
      isActive: true,
    };
    expect(classObject).toStrictEqual(expectedObject);
  });

  it("should throw an Error due to missing periods for dates", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Fri___Wed",
      "7", // Missing startPeriod for "Fri" date
      "4___3",
      "LA1.608___ONLINE",
      "N.Q.Phú___Q.T.Tho",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    expect(() => {
      _toClassObject(classStrArray);
    }).toThrowError(/^Missing date or startPeriod or periodsCount:/);
  });

  it("should throw an Error due to invalid week date", function () {
    const classStrArray = [
      "IT092IU",
      "IT092IU",
      "Principles of Programming Languages",
      "02",
      "01",
      "4",
      "4",
      "ITIT19CS2",
      "35",
      "5",
      "*",
      "Fri___What?", // Invalid WeekDate
      "1___7",
      "4___3",
      "LA1.608___ONLINE",
      "N.Q.Phú___Q.T.Tho",
      "07/03/2022--15/05/2022___07/02/2022--05/06/2022",
    ];

    expect(() => {
      _toClassObject(classStrArray);
    }).toThrowError(/^Invalid week date format: What\? in/);
  });
});

describe("parseClassInput() - Firefox", () => {
  it("should parse raw class input string into CoursesMap Map", () => {
    const rawInputString =
      "IT134IU 	IT134IU 	 Internet of Things 	01	01	4	4	ITIT19CE	30 	6 	 *   	 Mon   Sat 	 7   4 	 4   3 	 LA1.607   L201 	 L.D.Tân   L.D.Tân 	 07/03/2022--15/05/2022   07/02/2022--05/06/2022 	PE018IU 	PE018IU 	 History of Vietnamese Communist Party 	10		2	2	ITIT19CS1	75 	2 	 	 Wed 	 9 	 2 	 ONLINE 	 H.Y.Linh 	 07/02/2022--05/06/2022";

    const coursesMap = parseClassInput(rawInputString, "firefox");

    const class0 = coursesMap.get("IT134IU")?.classesMap.get("IT134IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"IT134IU0101","courseID":"IT134IU","courseName":"Internet of Things","date":["Mon","Sat"],"startPeriod":[7,4],"periodsCount":[4,3],"location":["LA1.607","L201"],"lecturer":["L.D.Tân","L.D.Tân"],"group":"01","practice":"01","credits":"4","classCode":"ITIT19CE","capacity":"30","remaining":"6","dateRanges":["07/03/2022--15/05/2022","07/02/2022--05/06/2022"],"registrationCode":"IT134IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("PE018IU")?.classesMap.get("PE018IU10");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"PE018IU10","courseID":"PE018IU","courseName":"History of Vietnamese Communist Party","date":["Wed"],"startPeriod":[9],"periodsCount":[2],"location":["ONLINE"],"lecturer":["H.Y.Linh"],"group":"10","practice":"","credits":"2","classCode":"ITIT19CS1","capacity":"75","remaining":"2","dateRanges":["07/02/2022--05/06/2022"],"registrationCode":"PE018IU","paidCredits":"2","labMark":"","isActive":true}'
    );
  });

  it("should parse raw class input string where a course has 3 sessions into CoursesMap Map", () => {
    const rawInputString =
      "BM092IU 	BM092IU 	 Cell/Tissue - Biomaterial Interaction 	01	01	4	4	BEBE19IU11	20 	20 	 *   	 Tư   Sáu 	 1   1 	 4   3 	 LA2.413   A2.510 	 H.C.Khon   H.C.Khon 	 27/02/2023--07/05/2023   30/01/2023--28/05/2023 	BM093IU 	BM093IU 	 Tissue Engineering I 	01	01	4	4	BEBE19IU11	20 	20 	 *   *   	 Tư   Tư   Sáu 	 7   7   4 	 4   4   3 	 LA2.413   LA2.210   A2.510 	 T.N.Thùy   T.N.Thùy   T.N.Thùy 	 27/02/2023--26/03/2023   10/04/2023--07/05/2023   30/01/2023--28/05/2023";

    const coursesMap = parseClassInput(rawInputString, "firefox");

    const class0 = coursesMap.get("BM092IU")?.classesMap.get("BM092IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"BM092IU0101","courseID":"BM092IU","courseName":"Cell/Tissue - Biomaterial Interaction","date":["Wed","Fri"],"startPeriod":[1,1],"periodsCount":[4,3],"location":["LA2.413","A2.510"],"lecturer":["H.C.Khon","H.C.Khon"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM092IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("BM093IU")?.classesMap.get("BM093IU0101");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"BM093IU0101","courseID":"BM093IU","courseName":"Tissue Engineering I","date":["Wed","Wed","Fri"],"startPeriod":[7,7,4],"periodsCount":[4,4,3],"location":["LA2.413","LA2.210","A2.510"],"lecturer":["T.N.Thùy","T.N.Thùy","T.N.Thùy"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--26/03/2023","10/04/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM093IU","paidCredits":"4","labMark":"*","isActive":true}'
    );
  });

  it("should parse raw Google Sheet class input string into CoursesMap Map", () => {
    // !DEPRECATED Google Sheet Parsing.
    const rawInputString = `IT134IU	IT134IU	Internet of Things	1	1	4	4	ITIT19CE	30	9	*	"Mon   Sat"	"7   4"	"4   3"	"LA1.607   L201"	"L.D.Tân   L.D.Tân"	"07/03/2022--15/05/2022   07/02/2022--05/06/2022"	 PE018IU	PE018IU	History of Vietnamese Communist Party	10		2	2	ITIT19CS1	75	3		Wed	9	2	ONLINE	H.Y.Linh	07/02/2022--05/06/2022	`;

    const coursesMap = parseClassInput(rawInputString, "firefox");

    const class0 = coursesMap.get("IT134IU")?.classesMap.get("IT134IU11");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"IT134IU11","courseID":"IT134IU","courseName":"Internet of Things","date":["Mon","Sat"],"startPeriod":[7,4],"periodsCount":[4,3],"location":["LA1.607","L201"],"lecturer":["L.D.Tân","L.D.Tân"],"group":"1","practice":"1","credits":"4","classCode":"ITIT19CE","capacity":"30","remaining":"9","dateRanges":["07/03/2022--15/05/2022","07/02/2022--05/06/2022"],"registrationCode":"IT134IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("PE018IU")?.classesMap.get("PE018IU10");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"PE018IU10","courseID":"PE018IU","courseName":"History of Vietnamese Communist Party","date":["Wed"],"startPeriod":[9],"periodsCount":[2],"location":["ONLINE"],"lecturer":["H.Y.Linh"],"group":"10","practice":"","credits":"2","classCode":"ITIT19CS1","capacity":"75","remaining":"3","dateRanges":["07/02/2022--05/06/2022"],"registrationCode":"PE018IU","paidCredits":"2","labMark":"","isActive":true}'
    );
  });

  it("should throw Error for invalid input string", () => {
    // Missing column for "IT134IU" (missing a tab)
    const errorInput =
      "IT134IU 	 Internet of Things 	01	01	4	4	ITIT19CE	30 	6 	 *   	 Mon   Sat 	 7   4 	 4   3 	 LA1.607   L201 	 L.D.Tân   L.D.Tân 	 07/03/2022--15/05/2022   07/02/2022--05/06/2022";

    expect(() => {
      parseClassInput("Hello? :V", "firefox");
    }).toThrowError("Failed to match: Missing columns");

    expect(() => {
      parseClassInput(errorInput, "firefox");
    }).toThrowError("Failed to match: Missing columns");
  });
});

describe("parseClassInput() - Chromium", () => {
  it("should parse raw class input string into CoursesMap Map", () => {
    const rawInputString =
      "IT134IU	IT134IU	 Internet of Things	01	01	4	4	ITIT19CE	30	6	 *   Mon   Sat 7   4 4   3 LA1.607   L201 L.D.Tân   L.D.Tân 07/03/2022--15/05/2022   07/02/2022--05/06/2022 	PE018IU	PE018IU	 History of Vietnamese Communist Party	10		2	2	ITIT19CS1	75	2	 Wed 9 2 ONLINE H.Y.Linh 07/02/2022--05/06/2022";
    const coursesMap = parseClassInput(rawInputString, "chromium");

    const class0 = coursesMap.get("IT134IU")?.classesMap.get("IT134IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"IT134IU0101","courseID":"IT134IU","courseName":"Internet of Things","date":["Mon","Sat"],"startPeriod":[7,4],"periodsCount":[4,3],"location":["LA1.607","L201"],"lecturer":["L.D.Tân","L.D.Tân"],"group":"01","practice":"01","credits":"4","classCode":"ITIT19CE","capacity":"30","remaining":"6","dateRanges":["07/03/2022--15/05/2022","07/02/2022--05/06/2022"],"registrationCode":"IT134IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("PE018IU")?.classesMap.get("PE018IU10");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"PE018IU10","courseID":"PE018IU","courseName":"History of Vietnamese Communist Party","date":["Wed"],"startPeriod":[9],"periodsCount":[2],"location":["ONLINE"],"lecturer":["H.Y.Linh"],"group":"10","practice":"","credits":"2","classCode":"ITIT19CS1","capacity":"75","remaining":"2","dateRanges":["07/02/2022--05/06/2022"],"registrationCode":"PE018IU","paidCredits":"2","labMark":"","isActive":true}'
    );
  });

  it("should parse raw class input string where a course has 3 sessions into CoursesMap Map", () => {
    const rawInputString =
      "BM092IU	BM092IU	 Cell/Tissue - Biomaterial Interaction	01	01	4	4	BEBE19IU11	20	20	 *   Wed   Fri 1   1 4   3 LA2.413   A2.510 H.C.Khon   H.C.Khon 27/02/2023--07/05/2023   30/01/2023--28/05/2023 	BM093IU	BM093IU	 Tissue Engineering I	01	01	4	4	BEBE19IU11	20	20	 *   *   Wed   Wed   Fri 7   7   4 4   4   3 LA2.413   LA2.210   A2.510 T.N.Thùy   T.N.Thùy   T.N.Thùy 27/02/2023--26/03/2023   10/04/2023--07/05/2023   30/01/2023--28/05/2023";
    const coursesMap = parseClassInput(rawInputString, "chromium");

    const class0 = coursesMap.get("BM092IU")?.classesMap.get("BM092IU0101");
    expect(JSON.stringify(class0)).toMatch(
      '{"id":"BM092IU0101","courseID":"BM092IU","courseName":"Cell/Tissue - Biomaterial Interaction","date":["Wed","Fri"],"startPeriod":[1,1],"periodsCount":[4,3],"location":["LA2.413","A2.510"],"lecturer":["H.C.Khon","H.C.Khon"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM092IU","paidCredits":"4","labMark":"*","isActive":true}'
    );

    const class1 = coursesMap.get("BM093IU")?.classesMap.get("BM093IU0101");
    expect(JSON.stringify(class1)).toMatch(
      '{"id":"BM093IU0101","courseID":"BM093IU","courseName":"Tissue Engineering I","date":["Wed","Wed","Fri"],"startPeriod":[7,7,4],"periodsCount":[4,4,3],"location":["LA2.413","LA2.210","A2.510"],"lecturer":["T.N.Thùy","T.N.Thùy","T.N.Thùy"],"group":"01","practice":"01","credits":"4","classCode":"BEBE19IU11","capacity":"20","remaining":"20","dateRanges":["27/02/2023--26/03/2023","10/04/2023--07/05/2023","30/01/2023--28/05/2023"],"registrationCode":"BM093IU","paidCredits":"4","labMark":"*","isActive":true}'
    );
  });

  it("should throw Error for invalid input string", () => {
    // Missing column for "IT134IU" (missing a tab)
    const errorInput =
      "IT134IU	 Internet of Things	01	01	4	4	ITIT19CE	30	6	 *   Mon   Sat 7   4 4   3 LA1.607   L201 L.D.Tân   L.D.Tân 07/03/2022--15/05/2022   07/02/2022--05/06/2022";

    expect(() => {
      parseClassInput("Hello? :V", "chromium");
    }).toThrowError("Failed to match: Missing columns");

    expect(() => {
      parseClassInput(errorInput, "chromium");
    }).toThrowError("Failed to match: Missing columns");
  });

  it("should skip classes without a timetable (e.g. EX) instead of throwing", () => {
    const rawInputString =
      "PE018IU\tPE018IU\t History of Vietnamese Communist Party\t06\t\t2\t0\tCECM24IU11\t120\t89\t Bảy 5 2 A1.109 25/01/2027--30/05/2027 \tPE018IU\tPE018IU\t History of Vietnamese Communist Party\tEX\t\t2\t0\tITIT25EX31\t5\t3\t 0 0 25/01/2027--30/05/2027 \tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t02\t\t2\t0\tCECM24IU11\t120\t100\t Bảy 5 2 A1.309 25/01/2027--30/05/2027";
    const coursesMap = parseClassInput(rawInputString, "chromium");

    const classesMap = coursesMap.get("PE018IU")?.classesMap;
    expect(Array.from(classesMap?.keys() ?? [])).toEqual([
      "PE018IU06",
      "PE018IU02",
    ]);
    expect(classesMap?.get("PE018IU06")?.date).toEqual(["Sat"]);
    expect(classesMap?.get("PE018IU06")?.startPeriod).toEqual([5]);
    expect(classesMap?.get("PE018IU06")?.location).toEqual(["A1.109"]);
  });

  it("should throw if no class has a timetable", () => {
    const rawInputString =
      "PE018IU\tPE018IU\t History of Vietnamese Communist Party\tEX\t\t2\t0\tITIT25EX31\t5\t3\t 0 0 25/01/2027--30/05/2027";

    expect(() => parseClassInput(rawInputString, "chromium")).toThrowError(
      "No class with a timetable found in the input."
    );
  });
});

describe("compressCoursesMap() and decompressCoursesStr()", () => {
  const coursesMap: CoursesMap = new Map();
  // Share links made before v2 have no prefix and only 6 class fields.
  const legacyStr =
    "C1*Course1*0101)Wed_Fri)1_7)3_4)AC11_AC12)LC11_LC12(0102)Tue_Fri)7_7)3_4)AC11_AC12)LC11_LC12!C2*Course2*01)Tue)1)3)AC21)LC21(02)Wed)1)3)AC21)LC21";
  const expectStr =
    "v2.C1*Course1*0101)Wed_Fri)1_7)3_4)AC11_AC12)LC11_LC12))))))))1)))(0102)Tue_Fri)7_7)3_4)AC11_AC12)LC11_LC12))))))))1)))!C2*Course2*01)Tue)1)3)AC21)LC21))))))))1)))(02)Wed)1)3)AC21)LC21))))))))1)))";

  beforeEach(() => {
    _initializeCourseMap(coursesMap);
  });

  describe("compressCoursesMap()", () => {
    it("should convert and compress a CoursesMap Map into a string", () => {
      const actualStr = compressCoursesMap(coursesMap);
      expect(actualStr).toBeTruthy();
      expect(actualStr).toMatch(expectStr);
    });

    it("should return an empty string for an empty CoursesMap", () => {
      expect(compressCoursesMap(new Map())).toEqual("");
    });
  });

  describe("decompressCoursesStr()", () => {
    it("should decompress a legacy string into a CoursesMap Map", () => {
      const actualCoursesMap = decompressCoursesStr(legacyStr, true);
      expect(actualCoursesMap.size).toEqual(2);
      expect(actualCoursesMap).toStrictEqual(coursesMap);
    });

    it("should round trip all fields, including delimiters inside values", () => {
      const classObject = coursesMap.get("C1")?.classesMap.get("C10101");
      if (!classObject) throw Error("Missing class in courseMap");
      Object.assign(classObject, {
        courseName: "Physics (Lab) *1",
        group: "01",
        practice: "01",
        credits: "4",
        classCode: "ITIT19CE",
        capacity: "30",
        remaining: "Hết",
        dateRanges: ["07/03/2022--15/05/2022", "07/02/2022--05/06/2022"],
        lecturer: ["N_A!", "B%C"],
        registrationCode: "IT134 (2)",
        paidCredits: "4",
        labMark: "*",
        isActive: false,
      });
      const courseObject = coursesMap.get("C1");
      if (!courseObject) throw Error("Missing course in courseMap");
      courseObject.name = "Physics (Lab) *1";
      coursesMap.get("C1")?.classesMap.forEach((c) => {
        c.courseName = "Physics (Lab) *1";
      });

      const actualCoursesMap = decompressCoursesStr(
        compressCoursesMap(coursesMap)
      );
      const actualClass = actualCoursesMap.get("C1")?.classesMap.get("C10101");
      expect(actualCoursesMap.get("C1")?.name).toEqual("Physics (Lab) *1");
      expect(actualClass).toStrictEqual(classObject);
    });

    it("should throw if given an invalid string", () => {
      expect(() => decompressCoursesStr("Hello :3", true)).toThrowError(
        "Failed to parse: The given URL is invalid."
      );
    });
  });
});

describe("parseClassInput() - real Edusoft copy (2027 layout)", () => {
  // Copied from Edusoft in Chrome, as kept by a multi-line textarea.
  const edusoftCopy =
    "PE018IU\tPE018IU\t History of Vietnamese Communist Party\t04\t\t2\t0\tCECM26IU11\t0\tlblFull\t\nBảy\n1\n2\nA1.409\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t03\t\t2\t0\tCECM26IU11\t0\tlblFull\t\nBảy\n1\n2\nA2.205\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t06\t\t2\t0\tCECM24IU11\t120\t89\t\nBảy\n5\n2\nA1.109\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\tEX\t\t2\t0\tITIT25EX31\t5\t3\t\n0\n0\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t02\t\t2\t0\tCECM24IU11\t120\t100\t\nBảy\n5\n2\nA1.309\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t05\t\t2\t0\tCECM26IU11\t0\tlblFull\t\nBảy\n7\n2\nA1.109\n25/01/2027--30/05/2027\n\tPE018IU\tPE018IU\t History of Vietnamese Communist Party\t01\t\t2\t0\tCECM25IU11\t0\tlblFull\t\nBảy\n5\n2\nA2.205\n25/01/2027--20/06/2027";

  it("should parse every group with a timetable and skip the EX group", () => {
    const { coursesMap, skippedCount } = parseClassInputWithStats(
      edusoftCopy,
      "chromium"
    );
    const classesMap = coursesMap.get("PE018IU")?.classesMap;

    expect(skippedCount).toBe(1);
    expect(Array.from(classesMap?.keys() ?? [])).toEqual([
      "PE018IU04",
      "PE018IU03",
      "PE018IU06",
      "PE018IU02",
      "PE018IU05",
      "PE018IU01",
    ]);
    expect(classesMap?.get("PE018IU04")).toMatchObject({
      date: ["Sat"],
      startPeriod: [1],
      periodsCount: [2],
      location: ["A1.409"],
      lecturer: ["-"],
      group: "04",
      practice: "",
      credits: "2",
      classCode: "CECM26IU11",
      capacity: "0",
      remaining: "Hết",
      dateRanges: ["25/01/2027--30/05/2027"],
      registrationCode: "PE018IU",
      paidCredits: "0",
      labMark: "",
    });
    expect(classesMap?.get("PE018IU06")?.remaining).toBe("89");
  });

  it("should parse the same rows with the copied header row", () => {
    const header =
      "Mã MHBĐ\tMã MH\tTên môn học\tNMH\tTTH\tSTC\tSTCHP\tMã lớp\tSĩ số\tCL\tTH\tThứ\tTiết BD\tST\tPhòng\tGiảng viên\tTG học\n";
    const coursesMap = parseClassInput(header + edusoftCopy, "firefox");
    expect(coursesMap.get("PE018IU")?.classesMap.size).toBe(6);
  });
});

describe("parseClassInput() - blank TH column (Workshop 1)", () => {
  // Every session has an empty TH cell, so no "*" leads the week dates.
  const row = (group: string, remaining: string, cells: string) =>
    `BA256IU\tBA256IU\t Workshop 1\t${group}\t\t3\t0\tBABA25IU02\t35\t${remaining}\t\n${cells}`;
  const edusoftCopy = [
    row(
      "02",
      "Hết",
      " \nSáu\n \nSáu\n7\n \n7\n5\n \n4\nA2.601\n \nA2.601\n \n26/04/2027--02/05/2027\n \n25/01/2027--25/04/2027"
    ),
    row(
      "04",
      "51",
      " \nBảy\n \nBảy\n7\n \n7\n4\n \n5\nA2.601\n \nA2.601\n \n25/01/2027--25/04/2027\n \n26/04/2027--02/05/2027"
    ),
  ].join("\n\t");

  it.each(["chromium", "firefox"] as const)(
    "should read the week dates and date ranges (%s)",
    (browser) => {
      const classesMap = parseClassInput(edusoftCopy, browser).get(
        "BA256IU"
      )?.classesMap;

      expect(classesMap?.get("BA256IU02")).toMatchObject({
        date: ["Fri", "Fri"],
        startPeriod: [7, 7],
        periodsCount: [5, 4],
        location: ["A2.601", "A2.601"],
        lecturer: ["-", "-"],
        dateRanges: ["26/04/2027--02/05/2027", "25/01/2027--25/04/2027"],
        remaining: "Hết",
        labMark: "",
      });
      expect(classesMap?.get("BA256IU04")).toMatchObject({
        date: ["Sat", "Sat"],
        periodsCount: [4, 5],
        remaining: "51",
      });
    }
  );
});
