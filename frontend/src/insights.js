import { buildMembers, findConflicts, isActive, levelOf, loadIn, weeksFrom } from "./workload";

const KEY = "iris-batas-beban";

// batas beban tinggi: nilai yang sama dengan pengatur di halaman Beban kerja
export const batasBeban = () => {
  try { return Number(localStorage.getItem(KEY)) || 3; } catch { return 3; }
};

export function summarize(entries, t0, high = batasBeban()) {
  const act = entries.filter((e) => e.dated && isActive(e.status));
  const weeks = weeksFrom(t0); // 2 minggu lalu sampai 5 minggu ke depan
  const peaks = buildMembers(entries).map((mm) => ({
    ...mm,
    peak: Math.max(...weeks.map((w) => loadIn(act, mm.m, w))),
  }));
  const konflikList = findConflicts(entries).filter((c) => c.e >= t0); // konflik yang masih aktif
  return {
    high,
    peaks,
    members: peaks,
    tinggi: peaks.filter((p) => levelOf(p.peak, high) === "h").length,
    konflik: konflikList.length,
    konflikList,
  };
}