import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { parseHoeSchedule } from "../../src/schedule/hoe-parser";
import { ScheduleParseError } from "../../src/schedule/parser";

const html = readFileSync(
  "tests/fixtures/disconnections/hoe-observed-2026-11-30.html",
  "utf8",
);

test("reads the published HOE date and all 12 queues with multiple intervals", () => {
  const { days } = parseHoeSchedule(html, 123);
  expect(days.map((day) => day.date)).toEqual(["2026-11-30"]);
  expect(Object.keys(days[0]?.queues ?? {})).toHaveLength(12);
  expect(days[0]?.queues["2.2"]).toEqual({
    status: "scheduled",
    intervals: [
      { startMinute: 600, endMinute: 780 },
      { startMinute: 960, endMinute: 1200 },
      { startMinute: 1380, endMinute: 1440 },
    ],
  });
});

test.each([
  html.replace("30.11.2026", "31.11.2026"),
  html.replace("Підчерга 6.2", "Підчерга 6.1"),
  html.replace("Підчерга 6.2 – 08:00-11:00; 14:00-18:00.", ""),
  html.replace("23:00-24:00", "23:00-24:01"),
  html.replace("11:00-14:00;", "11:00-14:00;;"),
])("rejects ambiguous or invalid HOE schedules", (source) => {
  expect(() => parseHoeSchedule(source, 123)).toThrow(ScheduleParseError);
});
