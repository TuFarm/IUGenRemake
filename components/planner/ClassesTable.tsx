import { TrashIcon } from "@heroicons/react/20/solid";
import { useEffect, useRef, useState } from "react";
import { ClassObject, CourseObject } from "lib/classInput";
import {
  getClassGroup,
  getCourseState,
  isClassFull,
} from "lib/courseAndClassUtils";
import { MessageKey, useI18n } from "lib/i18n";
import Tooltip from "../Tooltip";
import RoomTag from "./RoomTag";
import { usePlanner } from "./PlannerProvider";

// Only what matters for picking a class, as in the original IUGen, plus the
// seats left; the course name sits on each course's header row.
const COLUMNS: { key: MessageKey; tip: MessageKey }[] = [
  { key: "col.classCode", tip: "tip.col.classCode" },
  { key: "col.capacity", tip: "tip.col.capacity" },
  { key: "col.remaining", tip: "tip.col.remaining" },
  { key: "col.day", tip: "tip.col.day" },
  { key: "col.start", tip: "tip.col.start" },
  { key: "col.lecturer", tip: "tip.col.lecturer" },
  { key: "col.room", tip: "tip.col.room" },
];

const checkboxClass =
  "h-4 w-4 rounded-none border-enamel/60 text-enamel focus:ring-signal focus:ring-offset-0";

const Checkbox = ({
  checked,
  indeterminate = false,
  label,
  onChange,
}: {
  checked: boolean;
  indeterminate?: boolean;
  label: string;
  onChange: () => void;
}) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className={checkboxClass}
      checked={checked}
      aria-label={label}
      onChange={onChange}
    />
  );
};

const DeleteButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className="p-1 text-ink-faint transition-colors hover:text-ink"
  >
    <TrashIcon className="h-4 w-4" aria-hidden="true" />
  </button>
);

// Multi-session classes stack one line per session, like Edusoft.
const Lines = ({ values }: { values: (string | number)[] }) => (
  <>
    {values.map((value, index) => (
      <span key={index} className="block">
        {value === "" || value === "-" ? "—" : value}
      </span>
    ))}
  </>
);

const ClassRow = ({ classObject }: { classObject: ClassObject }) => {
  const { t, dayName } = useI18n();
  const { toggleClass, deleteClass } = usePlanner();
  const isFull = isClassFull(classObject);
  const group = getClassGroup(classObject);
  const cell = "px-2 py-1.5 text-center align-top";

  return (
    <tr
      className={`tabular border-b border-hairline text-[0.9rem] ${
        isFull ? "text-ink-faint" : "text-ink"
      } ${classObject.isActive ? "" : "bg-paper-raised/60"}`}
      title={isFull ? t("classes.fullHint") : undefined}
    >
      <td className="py-1.5 pl-2 pr-1 align-top">
        <Checkbox
          checked={classObject.isActive}
          label={t("classes.toggleClass", { group })}
          onChange={() => toggleClass(classObject)}
        />
      </td>
      <td className={cell}>{classObject.classCode || "—"}</td>
      <td className={cell}>{classObject.capacity || "—"}</td>
      <td className={cell}>
        {isFull ? (
          <Tooltip text={t("classes.fullHint")}>
            <span className="inline-block border-[1.5px] border-soldout px-1 text-[0.8rem] font-bold uppercase leading-4 tracking-board text-soldout">
              {t("classes.full")}
            </span>
          </Tooltip>
        ) : (
          classObject.remaining || "—"
        )}
      </td>
      <td className={cell}>
        <Lines values={classObject.date.map((date) => dayName(date))} />
      </td>
      <td className={cell}>
        <Lines values={classObject.startPeriod} />
      </td>
      <td className={cell}>
        <Lines values={classObject.lecturer} />
      </td>
      <td className={cell}>
        {classObject.location.map((room, index) => (
          <span key={index} className="block">
            <RoomTag room={room} />
          </span>
        ))}
      </td>
      <td className="py-1 pr-1 text-right align-top">
        <DeleteButton
          label={t("classes.deleteClass", { group })}
          onClick={() => deleteClass(classObject)}
        />
      </td>
    </tr>
  );
};

const CourseRows = ({ courseObject }: { courseObject: CourseObject }) => {
  const { t } = useI18n();
  const { toggleCourse, deleteCourse } = usePlanner();
  const classes = Array.from(courseObject.classesMap.values());
  const activeCount = classes.filter((c) => c.isActive).length;
  const isChecked = getCourseState(courseObject);
  const credits = classes.find((c) => c.credits)?.credits;

  return (
    <tbody>
      <tr className="border-b border-hairline bg-paper-raised">
        <td className="py-2 pl-2 pr-1">
          <Tooltip text={t("tip.toggleCourse")} align="start">
            <Checkbox
              checked={isChecked && activeCount > 0}
              indeterminate={!isChecked && activeCount > 0}
              label={t("classes.toggleCourse", { course: courseObject.id })}
              onChange={() => toggleCourse(courseObject)}
            />
          </Tooltip>
        </td>
        <th
          scope="rowgroup"
          colSpan={COLUMNS.length}
          className="py-2 pl-1.5 text-left"
        >
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span
              className="h-3 w-3 shrink-0 self-center"
              style={{ background: courseObject.color }}
              aria-hidden="true"
            />
            <span className="tabular font-cond text-[0.95rem] font-bold text-enamel">
              {courseObject.id}
            </span>
            <span className="text-sm font-semibold text-ink">
              {courseObject.name}
            </span>
            {credits && (
              <span className="font-cond text-sm text-ink-soft">
                {t("classes.credits", { credits })}
              </span>
            )}
          </span>
        </th>
        <td className="py-1 pr-1 text-right">
          <DeleteButton
            label={t("classes.deleteCourse", { course: courseObject.id })}
            onClick={() => deleteCourse(courseObject)}
          />
        </td>
      </tr>
      {classes.map((classObject) => (
        <ClassRow key={classObject.id} classObject={classObject} />
      ))}
    </tbody>
  );
};

const EmptyState = () => {
  const { t } = useI18n();
  return (
    <p className="border border-dashed border-hairline-strong bg-white px-4 py-8 text-center text-sm text-ink-soft">
      {t("classes.empty")}
    </p>
  );
};

const ClassesTable = () => {
  const { t } = useI18n();
  const { coursesMap, toggleAll, clearAll } = usePlanner();
  const [confirmClear, setConfirmClear] = useState(false);

  let classCount = 0;
  let fullCount = 0;
  coursesMap.forEach((courseObject) =>
    courseObject.classesMap.forEach((classObject) => {
      classCount++;
      if (isClassFull(classObject)) fullCount++;
    })
  );

  return (
    <section aria-labelledby="classes-title" className="print-hide">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h2
            id="classes-title"
            className="font-cond text-[0.95rem] font-semibold uppercase tracking-label text-ink-soft"
          >
            {t("classes.title")}
          </h2>
          {coursesMap.size > 0 && (
            <p className="tabular font-cond text-sm text-ink-faint">
              {t("classes.summary", {
                courses: coursesMap.size,
                classes: classCount,
                full: fullCount,
              })}
            </p>
          )}
        </div>
        {coursesMap.size > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
            <Tooltip text={t("tip.checkAll")}>
              <button
                type="button"
                className="text-enamel hover:underline"
                onClick={() => toggleAll(true)}
              >
                {t("classes.checkAll")}
              </button>
            </Tooltip>
            <Tooltip text={t("tip.uncheckAll")}>
              <button
                type="button"
                className="text-enamel hover:underline"
                onClick={() => toggleAll(false)}
              >
                {t("classes.uncheckAll")}
              </button>
            </Tooltip>
            <Tooltip text={t("tip.clear")} align="end">
              <button
                type="button"
                className={`hover:underline ${
                  confirmClear
                    ? "font-bold text-ink underline"
                    : "text-ink-soft"
                }`}
                onBlur={() => setConfirmClear(false)}
                onClick={() => {
                  if (!confirmClear) return setConfirmClear(true);
                  clearAll();
                  setConfirmClear(false);
                }}
              >
                {confirmClear ? `${t("classes.clear")}?` : t("classes.clear")}
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {coursesMap.size == 0 ? (
        <EmptyState />
      ) : (
        <div className="relative max-h-[max(16rem,calc(100vh-25rem))] overflow-auto border border-hairline-strong bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-enamel">
                <th className="sticky top-0 z-10 w-7 bg-white pl-2">
                  <span className="sr-only">{t("classes.checkAll")}</span>
                </th>
                {COLUMNS.map(({ key, tip }, index) => (
                  <th
                    key={key}
                    scope="col"
                    className="sticky top-0 z-10 bg-white px-2 py-2 text-center align-bottom text-sm font-bold leading-tight text-enamel shadow-[inset_0_-1px_0_#2E3192]"
                  >
                    <Tooltip
                      text={t(tip)}
                      align={index == COLUMNS.length - 1 ? "end" : "center"}
                    >
                      <span
                        tabIndex={0}
                        className="cursor-help underline decoration-enamel-muted decoration-dotted underline-offset-4"
                      >
                        {t(key)}
                      </span>
                    </Tooltip>
                  </th>
                ))}
                <th className="sticky top-0 z-10 w-8 bg-white">
                  <span className="sr-only">{t("classes.clear")}</span>
                </th>
              </tr>
            </thead>
            {Array.from(coursesMap.values()).map((courseObject) => (
              <CourseRows key={courseObject.id} courseObject={courseObject} />
            ))}
          </table>
        </div>
      )}
    </section>
  );
};

export default ClassesTable;
