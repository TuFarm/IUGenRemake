import { ClassObject } from "./classInput";
import { CompleteSchedule, WeekDate, _parseDateRange } from "./schedule";

// A run of periods inside a block. Periods held in every week of the block
// are the main segment; periods held only in some weeks (e.g. one longer
// make-up week) are drawn hatched with their dates.
export interface BoardSegment {
  start: number; // first period
  end: number; // last period
  isMain: boolean;
  dateRange?: string; // "17/05–23/05", for segments that aren't main
}

// One session as Edusoft lists it, for the block's hover text.
export interface BoardSession {
  start: number;
  end: number;
  location: string;
  dateRange?: string;
}

// One class on one day on the timetable board.
export interface BoardBlock {
  key: string;
  classObject: ClassObject;
  color: string;
  weekDate: WeekDate;
  start: number; // first period
  end: number; // last period
  location: string;
  lecturer: string;
  segments: BoardSegment[];
  sessions: BoardSession[];
  // Shown on blocks sharing periods with another class in other weeks.
  dateRange?: string;
  lane: number;
  lanes: number;
}

// "17/05/2027--23/05/2027" -> "17/05–23/05"
export function shortDateRange(dateRange?: string) {
  const match = (dateRange ?? "").match(
    /^(\d{1,2}\/\d{1,2})\/\d{4}--(\d{1,2}\/\d{1,2})\/\d{4}$/
  );
  return match ? `${match[1]}–${match[2]}` : undefined;
}

const DAY_MS = 86400000;

// Day numbers back to "dd/mm–dd/mm".
function formatDays(from: number, to: number) {
  if (!isFinite(from) || !isFinite(to)) return undefined;
  const format = (day: number) => {
    const date = new Date(day * DAY_MS);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}`;
  };
  return `${format(from)}–${format(to)}`;
}

const joinUnique = (values: string[]) =>
  Array.from(new Set(values.filter((v) => v && v != "-"))).join(", ");

interface Session {
  index: number;
  start: number;
  end: number;
  from: number;
  to: number;
}

const weight = (session: Session) =>
  isFinite(session.to - session.from) ? session.to - session.from + 1 : 1e6;

// Splits the periods of sessions that overlap into runs held by the same
// sessions; the run held on the most days is the main one.
function toSegments(group: Session[]): BoardSegment[] {
  const start = Math.min(...group.map((s) => s.start));
  const end = Math.max(...group.map((s) => s.end));
  const runs: { start: number; end: number; held: Session[] }[] = [];
  for (let period = start; period <= end; period++) {
    const held = group.filter((s) => s.start <= period && period <= s.end);
    const last = runs[runs.length - 1];
    if (
      last &&
      last.held.length == held.length &&
      last.held.every((s) => held.includes(s))
    )
      last.end = period;
    else runs.push({ start: period, end: period, held });
  }

  const days = (run: typeof runs[number]) =>
    run.held.reduce((sum, s) => sum + weight(s), 0);
  const main = runs.reduce((best, run) =>
    days(run) > days(best) ? run : best
  );

  return runs.map((run) => ({
    start: run.start,
    end: run.end,
    isMain: run == main,
    dateRange:
      run == main
        ? undefined
        : formatDays(
            Math.min(...run.held.map((s) => s.from)),
            Math.max(...run.held.map((s) => s.to))
          ),
  }));
}

// Edusoft can split a class into sessions on the same day and periods but in
// different weeks, e.g. Wed 1-4 until 16/05 then Wed 1-5 for one week. They
// can't clash, so they are drawn as one block instead of stacked blocks, and
// blocks of different classes that share periods are put side by side.
export function toBoardBlocks(completeSchedule: CompleteSchedule) {
  const blocks: BoardBlock[] = [];

  for (const { classObject, color } of completeSchedule) {
    const byDay = new Map<WeekDate, Session[]>();
    classObject.date.forEach((weekDate, index) => {
      const start = classObject.startPeriod[index];
      const [from, to] = _parseDateRange(classObject.dateRanges?.[index]);
      const session = {
        index,
        start,
        end: start + classObject.periodsCount[index] - 1,
        from,
        to,
      };
      byDay.set(weekDate, [...(byDay.get(weekDate) ?? []), session]);
    });

    byDay.forEach((sessions, weekDate) => {
      // Merge the sessions whose periods overlap.
      const groups: Session[][] = [];
      for (const session of [...sessions].sort((a, b) => a.start - b.start)) {
        const group = groups[groups.length - 1];
        const groupEnd = group && Math.max(...group.map((s) => s.end));
        if (group && session.start <= groupEnd) group.push(session);
        else groups.push([session]);
      }

      for (const group of groups) {
        const pick = (values: string[]) =>
          joinUnique(group.map(({ index }) => values[index] ?? ""));
        blocks.push({
          key: `${classObject.id}-${group.map((s) => s.index).join("-")}`,
          classObject,
          color,
          weekDate,
          start: Math.min(...group.map((s) => s.start)),
          end: Math.max(...group.map((s) => s.end)),
          location: pick(classObject.location),
          lecturer: pick(classObject.lecturer),
          segments: toSegments(group),
          sessions: [...group]
            .sort((a, b) => a.from - b.from || a.start - b.start)
            .map(({ index, start, end }) => ({
              start,
              end,
              location: classObject.location[index] ?? "",
              dateRange: shortDateRange(classObject.dateRanges?.[index]),
            })),
          lane: 0,
          lanes: 1,
        });
      }
    });
  }

  // Side by side lanes for blocks of different classes sharing periods.
  const days = new Set(blocks.map((block) => block.weekDate));
  days.forEach((weekDate) => {
    const dayBlocks = blocks
      .filter((block) => block.weekDate == weekDate)
      .sort((a, b) => a.start - b.start || a.end - b.end);
    let cluster: BoardBlock[] = [];
    let clusterEnd = -Infinity;
    const close = () => {
      const lanes = Math.max(0, ...cluster.map((block) => block.lane)) + 1;
      for (const block of cluster) {
        block.lanes = lanes;
        if (lanes > 1 && block.sessions.length == 1)
          block.dateRange = block.sessions[0].dateRange;
      }
      cluster = [];
    };
    for (const block of dayBlocks) {
      if (block.start > clusterEnd) {
        close();
        clusterEnd = -Infinity;
      }
      const laneEnds: number[] = [];
      for (const other of cluster)
        laneEnds[other.lane] = Math.max(
          laneEnds[other.lane] ?? -Infinity,
          other.end
        );
      let lane = 0;
      while (laneEnds[lane] !== undefined && laneEnds[lane] >= block.start)
        lane++;
      block.lane = lane;
      cluster.push(block);
      clusterEnd = Math.max(clusterEnd, block.end);
    }
    close();
  });

  return blocks;
}
