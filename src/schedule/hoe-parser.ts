import { DomUtils, parseDocument } from "htmlparser2";
import {
  isQueueId,
  QUEUE_IDS,
  type QueueId,
  type QueueSchedule,
  type ScheduleSnapshot,
} from "./model";
import { parseOutageIntervals, ScheduleParseError } from "./parser";
import { isValidDate } from "./time";

function completeQueues(
  queues: Partial<Record<QueueId, QueueSchedule>>,
): queues is Record<QueueId, QueueSchedule> {
  return QUEUE_IDS.every((queue) => queues[queue] !== undefined);
}

export function parseHoeSchedule(
  html: string,
  checkedAt: number,
): ScheduleSnapshot {
  if (!Number.isFinite(checkedAt))
    throw new ScheduleParseError("Invalid check time");
  const posts = DomUtils.findAll(
    (element) => element.attribs.class?.split(/\s+/).includes("post") === true,
    parseDocument(html).children,
  );
  const post = posts[0];
  if (!post || posts.length !== 1)
    throw new ScheduleParseError("Missing or duplicate HOE schedule post");

  let date: string | undefined;
  const queues: Partial<Record<QueueId, QueueSchedule>> = {};
  for (const node of post.children) {
    if (node.type !== "tag") continue;
    if (node.name === "hr") break;
    if (node.name !== "p") continue;
    const text = DomUtils.getText(node);
    if (text.includes("графіки погодинних відключень")) {
      const dates = [...text.matchAll(/(\d{2})\.(\d{2})\.(\d{4})\s*р\./g)];
      const match = dates[0];
      if (date || !match || dates.length !== 1)
        throw new ScheduleParseError("Missing or ambiguous HOE schedule date");
      date = `${match[3]}-${match[2]}-${match[1]}`;
      if (!isValidDate(date))
        throw new ScheduleParseError("Invalid HOE schedule date");
    }
    for (const line of text.split("\n").map((value) => value.trim())) {
      if (!line.startsWith("Підчерга")) continue;
      const entry = /^Підчерга\s+(\d\.\d)\s*[-–—]\s*(.+?)\.?$/.exec(line);
      const queue = entry?.[1];
      if (!date || !queue || !isQueueId(queue) || queues[queue])
        throw new ScheduleParseError("Invalid or duplicate HOE queue");
      const intervals = entry?.[2]?.split(";").map((value) => value.trim());
      if (!intervals?.length || intervals.some((value) => !value))
        throw new ScheduleParseError("Invalid HOE queue intervals");
      queues[queue] = {
        status: "scheduled",
        intervals: parseOutageIntervals(intervals.join(" ")),
      };
    }
  }
  if (!date || !completeQueues(queues))
    throw new ScheduleParseError("Incomplete HOE schedule");
  return { checkedAt, days: [{ date, queues }] };
}
