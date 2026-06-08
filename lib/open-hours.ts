import { WorkingHours } from "@workspace/db";

export type WorkingHourRow = { openTime: string; closeTime: string; isOff: boolean } | null | undefined;

export function getAlgeriaTime(): { dayOfWeek: number; minutes: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Algiers",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekdayMap: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  const weekday = parts.find(p => p.type === "weekday")?.value ?? "Sun";
  const hourStr  = parts.find(p => p.type === "hour")?.value   ?? "0";
  const minStr   = parts.find(p => p.type === "minute")?.value ?? "0";

  const hour = parseInt(hourStr, 10) % 24;
  const min  = parseInt(minStr, 10);

  return { dayOfWeek: weekdayMap[weekday] ?? 0, minutes: hour * 60 + min };
}

export function computeIsOpen(wh: WorkingHourRow): boolean {
  if (!wh || wh.isOff) return false;
  const { minutes } = getAlgeriaTime();
  const [openH, openM]   = wh.openTime.split(":").map(Number);
  const [closeH, closeM] = wh.closeTime.split(":").map(Number);
  return minutes >= openH * 60 + openM && minutes < closeH * 60 + closeM;
}

export async function fetchTodayHours(doctorIds: string[] | number[]): Promise<Map<string, WorkingHourRow>> {
  if (doctorIds.length === 0) return new Map();
  const { dayOfWeek } = getAlgeriaTime();
  const rows = await WorkingHours.find({
    doctorId: { $in: doctorIds },
    dayOfWeek
  });
  const map = new Map();
  for (const r of rows) map.set(r.doctorId.toString(), r);
  return map;
}

export async function fetchTodayHoursForDoctor(doctorId: string | number): Promise<WorkingHourRow> {
  const { dayOfWeek } = getAlgeriaTime();
  const row = await WorkingHours.findOne({ doctorId, dayOfWeek });
  return row;
}
