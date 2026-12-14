import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ClassObject,
  compressCoursesMap,
  CourseObject,
  CoursesMap,
  decompressCoursesStr,
  parseClassInputWithStats,
} from "lib/classInput";
import {
  deleteClass as deleteClassFrom,
  deleteCourse as deleteCourseFrom,
  mergeCourses,
  setDefaultClassStates,
  toggleAllState,
  toggleClassState,
  toggleCourseState,
} from "lib/courseAndClassUtils";
import { datedFileName, downloadText } from "lib/download";
import { errorMessage, Message } from "lib/i18n";
import {
  generateSchedule,
  mapColor,
  MAX_SCHEDULES,
  Schedule,
} from "lib/schedule";
import { browserDetection } from "lib/utils";
import {
  DEFAULT_SETTINGS,
  parseWorkspace,
  ScheduleSettings,
  serializeWorkspace,
  Workspace,
  WorkspaceError,
} from "lib/workspace";

export interface Notice {
  kind: "error" | "info";
  messages: Message[];
}

interface PendingImport {
  fileName: string;
  workspace: Workspace;
}

interface PlannerValue {
  coursesMap: CoursesMap;
  settings: ScheduleSettings;
  setSettings: (settings: ScheduleSettings) => void;
  schedules: Schedule[];
  hasAnyActive: boolean;
  isTruncated: boolean;
  isOverCredits: boolean;
  minCredits: number;
  selectedSchedule: Schedule | null;
  selectSchedule: (schedule: Schedule | null) => void;
  keepOnly: (schedule: Schedule) => void;
  notice: Notice | null;
  setNotice: (notice: Notice | null) => void;
  addInput: (rawInputString: string) => boolean;
  toggleClass: (classObject: ClassObject) => void;
  toggleCourse: (courseObject: CourseObject) => void;
  toggleAll: (state: boolean) => void;
  deleteClass: (classObject: ClassObject) => void;
  deleteCourse: (courseObject: CourseObject) => void;
  clearAll: () => void;
  pendingImport: PendingImport | null;
  requestImport: (file: File) => void;
  confirmImport: (mode: "replace" | "merge") => void;
  cancelImport: () => void;
  exportWorkspace: () => void;
  copyShareLink: () => Promise<boolean>;
}

const STORAGE_KEY = "iuhaha:workspace";
const MAX_URL_LENGTH = 2048;

const PlannerContext = createContext<PlannerValue | null>(null);

export const sameSchedule = (a: Schedule, b: Schedule) =>
  a.length == b.length &&
  a.every((classID) =>
    b.some(
      (other) =>
        other.courseKey == classID.courseKey &&
        other.classKey == classID.classKey
    )
  );

function countClasses(coursesMap: CoursesMap) {
  let count = 0;
  coursesMap.forEach((courseObject) => (count += courseObject.classesMap.size));
  return count;
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [coursesMap, setCoursesMap] = useState<CoursesMap>(new Map());
  const [settings, setSettings] = useState<ScheduleSettings>(DEFAULT_SETTINGS);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null
  );
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null
  );
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore the last visit, unless the URL shares a different course list.
  // The page keeps its own share link in the URL, so a reload of it should
  // keep the chosen timetable and settings that only the stored copy has.
  useEffect(() => {
    const share = new URLSearchParams(window.location.search).get("share");
    let stored: Workspace | null = null;
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (text) stored = parseWorkspace(text);
    } catch {}

    if (share && (!stored || compressCoursesMap(stored.coursesMap) != share)) {
      try {
        setCoursesMap(mapColor(decompressCoursesStr(share)));
      } catch (error) {
        if (error instanceof Error)
          setNotice({ kind: "error", messages: [errorMessage(error.message)] });
      }
    } else if (stored) {
      setCoursesMap(mapColor(stored.coursesMap));
      setSettings(stored.settings);
      setSelectedSchedule(stored.selectedSchedule);
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        serializeWorkspace({ coursesMap, selectedSchedule, settings })
      );
    } catch {}

    // Only the planner page carries the share link.
    if (window.location.pathname != "/") return;
    const compressed = encodeURIComponent(compressCoursesMap(coursesMap));
    const search = compressed ? "?share=" + compressed : "";
    const fitsInUrl =
      (window.location.origin + "/" + search).length <= MAX_URL_LENGTH;
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (fitsInUrl ? search : "")
    );
  }, [coursesMap, selectedSchedule, settings, isHydrated]);

  const deferredCoursesMap = useDeferredValue(coursesMap);
  const { schedules, hasAnyActive, isTruncated, isOverCredits, minCredits } =
    useMemo(
      () =>
        generateSchedule(
          deferredCoursesMap,
          settings.noAdjacent,
          settings.minFreeDays,
          MAX_SCHEDULES,
          settings.avoidCampusMove
        ),
      [deferredCoursesMap, settings]
    );

  // Drop a chosen timetable whose classes were deleted.
  useEffect(() => {
    if (
      selectedSchedule?.some(
        ({ courseKey, classKey }) =>
          !coursesMap.get(courseKey)?.classesMap.has(classKey)
      )
    )
      setSelectedSchedule(null);
  }, [coursesMap, selectedSchedule]);

  // The utils mutate class objects in place, so run them once, outside of a
  // state updater (which React may call twice).
  const update = useCallback(
    (mutate: (next: CoursesMap) => void) => {
      const next = new Map(coursesMap);
      mutate(next);
      setCoursesMap(next);
    },
    [coursesMap]
  );

  const addInput = useCallback((rawInputString: string) => {
    if (!rawInputString.trim()) return false;
    try {
      const { coursesMap: parsed, skippedCount } = parseClassInputWithStats(
        rawInputString,
        browserDetection()
      );
      setDefaultClassStates(parsed);
      setCoursesMap((prev) => mapColor(mergeCourses(prev, parsed)));
      const added: Message = {
        key: "paste.added",
        vars: { classes: countClasses(parsed), courses: parsed.size },
      };
      setNotice({
        kind: "info",
        messages: skippedCount
          ? [added, { key: "paste.skipped", vars: { count: skippedCount } }]
          : [added],
      });
      return true;
    } catch (error) {
      if (error instanceof Error)
        setNotice({ kind: "error", messages: [errorMessage(error.message)] });
      return false;
    }
  }, []);

  const keepOnly = useCallback(
    (schedule: Schedule) => {
      update((next) => {
        next.forEach((courseObject) =>
          courseObject.classesMap.forEach((classObject) => {
            classObject.isActive = schedule.some(
              (classID) => classID.classKey == classObject.id
            );
          })
        );
      });
      setSelectedSchedule(schedule);
    },
    [update]
  );

  const requestImport = useCallback(
    (file: File) => {
      file
        .text()
        .then((text) => {
          const workspace = parseWorkspace(text);
          if (coursesMap.size == 0) {
            setCoursesMap(mapColor(workspace.coursesMap));
            setSettings(workspace.settings);
            setSelectedSchedule(workspace.selectedSchedule);
            setNotice({
              kind: "info",
              messages: [
                {
                  key: "import.done",
                  vars: { courses: workspace.coursesMap.size },
                },
              ],
            });
          } else {
            setPendingImport({ fileName: file.name, workspace });
          }
        })
        .catch((error) => {
          const message: Message =
            error instanceof WorkspaceError
              ? {
                  key:
                    error.code == "notJson"
                      ? "error.fileNotJson"
                      : error.code == "notWorkspace"
                      ? "error.fileNotWorkspace"
                      : "error.fileInvalid",
                }
              : { key: "error.file", vars: { detail: String(error) } };
          setNotice({ kind: "error", messages: [message] });
        });
    },
    [coursesMap.size]
  );

  const confirmImport = useCallback(
    (mode: "replace" | "merge") => {
      if (!pendingImport) return;
      const { workspace } = pendingImport;
      setCoursesMap((prev) =>
        mapColor(
          mode == "replace"
            ? workspace.coursesMap
            : mergeCourses(prev, workspace.coursesMap)
        )
      );
      setSettings(workspace.settings);
      if (workspace.selectedSchedule || mode == "replace")
        setSelectedSchedule(workspace.selectedSchedule);
      setPendingImport(null);
      setNotice({
        kind: "info",
        messages: [
          { key: "import.done", vars: { courses: workspace.coursesMap.size } },
        ],
      });
    },
    [pendingImport]
  );

  const exportWorkspace = useCallback(() => {
    downloadText(
      datedFileName("iuhaha", "json"),
      serializeWorkspace({ coursesMap, selectedSchedule, settings }),
      "application/json"
    );
  }, [coursesMap, selectedSchedule, settings]);

  const copyShareLink = useCallback(async () => {
    const compressed = encodeURIComponent(compressCoursesMap(coursesMap));
    const url =
      window.location.origin + "/" + (compressed ? "?share=" + compressed : "");
    if (url.length > MAX_URL_LENGTH) {
      setNotice({ kind: "error", messages: [{ key: "error.shareTooLong" }] });
      return false;
    }
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  }, [coursesMap]);

  const value: PlannerValue = {
    coursesMap,
    settings,
    setSettings,
    schedules,
    hasAnyActive,
    isTruncated,
    isOverCredits,
    minCredits,
    selectedSchedule,
    selectSchedule: setSelectedSchedule,
    keepOnly,
    notice,
    setNotice,
    addInput,
    toggleClass: (classObject) =>
      update((next) => toggleClassState(next, classObject)),
    toggleCourse: (courseObject) =>
      update((next) => toggleCourseState(next, courseObject)),
    toggleAll: (state) => update((next) => toggleAllState(next, state)),
    deleteClass: (classObject) =>
      update((next) => deleteClassFrom(next, classObject)),
    deleteCourse: (courseObject) =>
      update((next) => deleteCourseFrom(next, courseObject)),
    clearAll: () => {
      setCoursesMap(new Map());
      setSelectedSchedule(null);
    },
    pendingImport,
    requestImport,
    confirmImport,
    cancelImport: () => setPendingImport(null),
    exportWorkspace,
    copyShareLink,
  };

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner() {
  const value = useContext(PlannerContext);
  if (!value) throw Error("usePlanner() must be used inside <PlannerProvider>");
  return value;
}
