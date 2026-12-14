import { ClassObject } from "./classInput";
import { CompleteSchedule, WeekDate, _parseDateRange } from "./schedule";

export interface BoardPart {
  start: number; // first period
  end: number; // last period
  dateRange?: string; // "01/03–16/05"
}

// One block on the timetable board.
export interface BoardBlock {
  key: string;
  classObject: ClassObject;
  color: string;
  weekDate: WeekDate;
  sessions: number[]; // indexes into the class's per-session fields
  start: number; // first period
  end: number; // last period
  location: string;
  lecturer: string;
  // Date ranges to show: the merged sessions of one class, or a block
  // sharing its periods with another class in a different part of the term.
  parts: BoardPart[];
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

const joinUnique = (values: string[]) =>
  Array.from(new Set(values.filter((v) => v && v != "-"))).join(", ");

interface Session {
  index: number;
  start: number;
  end: number;
  from: number;
  to: number;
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
        const meets =
          group &&
          session.start <= groupEnd &&
          // Same periods in the same weeks would really be one session twice.
          group.every((s) => s.from > session.to || session.from > s.to);
        if (meets) group.push(session);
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
          sessions: group.map((s) => s.index),
          start: Math.min(...group.map((s) => s.start)),
          end: Math.max(...group.map((s) => s.end)),
          location: pick(classObject.location),
          lecturer: pick(classObject.lecturer),
          parts:
            group.length > 1
              ? [...group]
                  .sort((a, b) => a.from - b.from)
                  .map(({ index, start, end }) => ({
                    start,
                    end,
                    dateRange: shortDateRange(classObject.dateRanges?.[index]),
                  }))
              : [],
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
        if (lanes > 1 && !block.parts.length) {
          const dateRange = shortDateRange(
            block.classObject.dateRanges?.[block.sessions[0]]
          );
          if (dateRange)
            block.parts = [{ start: block.start, end: block.end, dateRange }];
        }
      }
      cluster = [];
    };
    for (const block of dayBlocks) {
      if (block.start > clusterEnd) {
        close();
        clusterEnd = -Infinity;
      }
      const laneEnds = cluster.reduce<number[]>((ends, other) => {
        ends[other.lane] = Math.max(ends[other.lane] ?? -Infinity, other.end);
        return ends;
      }, []);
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
