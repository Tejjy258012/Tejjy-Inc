import type { Lead, DashboardStats } from "@/types";
import { isTodayDate, isThisWeekDate } from "./utils";

export function computeStats(leads: Lead[]): DashboardStats {
  const today = new Date().toISOString().split("T")[0];

  return {
    totalLeads: leads.length,
    newToday: leads.filter((l) => isTodayDate(l.fetchedAt)).length,
    contacted: leads.filter(
      (l) =>
        l.status === "contacted" ||
        l.status === "responded" ||
        l.status === "converted"
    ).length,
    followUpNeeded: leads.filter((l) => l.status === "new" || l.status === "reviewed").length,
    converted: leads.filter((l) => l.status === "converted").length,
    thisWeek: leads.filter((l) => isThisWeekDate(l.fetchedAt)).length,
  };
}
