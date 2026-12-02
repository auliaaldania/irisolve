import { useMemo, useState } from "react";
import { DAY_MS, dayOf, fmtDay } from "../workload";
import { STATUS_VAR, taskRow } from "../mobile";

export default function MobileTugasSaya({ tasks, today, user }) {
  const t0 = dayOf(today);
  const rows = useMemo(() => tasks.map(taskRow), [tasks]);
  const pics = [...new Set(rows.flatMap((r) => r.pic))].sort();
  const own = user?.picName;
  const [pic, setPic] = useState("");
  const who = own || pic || pics[0] || "";

  const mine = rows
    .filter((r) => r.pic.includes(who))
    .sort((a, b) => (a.e ?? Infinity) - (b.e ?? Infinity));

  const late = (r) => r.st !== "Selesai" && r.e != null && r.e < t0;
  const dueText = (r) => {
    if (r.st === "Selesai") return "Selesai";
    if (r.e == null) return "Tanggal deadline kosong";
    if (r.e < t0) return `Terlambat ${(t0 - r.e) / DAY_MS} hari`;
    if (r.e === t0) return "Deadline hari ini";
    return `Deadline ${(r.e - t0) / DAY_MS} hari lagi`;
  };

  return (
    <>
      <div className="titlebar">
        <div className="titleline">
          <h1>Tugas saya</h1>
          <span className="sub">{who || "Belum ada PIC"} · urut deadline terdekat</span>
        </div>
      </div>

      {!own && pics.length > 0 && (
        <div className="panel m-card">
          <label className="wi-label" style={{ marginTop: 0 }} htmlFor="mt-who">PIC</label>
          <select id="mt-who" className="control m-in" value={who} onChange={(e) => setPic(e.target.value)}>
            {pics.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      )}

      {mine.length ? (
        mine.map((r, i) => (
          <div className="panel m-card" key={`${r.id}-${i}`}>
            <div className="m-row">
              <b>{r.nama}</b>
              <span className="m-pill" style={{ background: `color-mix(in srgb, var(${STATUS_VAR[r.st]}) 32%, transparent)` }}>{r.st}</span>
            </div>
            <div className="muted" style={{ marginTop: 2 }}>
              {r.div} · {r.s != null && r.e != null ? `${fmtDay(r.s)} – ${fmtDay(r.e)}` : "Tanpa tanggal lengkap"}
            </div>
            <div className={`m-due${late(r) ? " late" : ""}`}>{dueText(r)}</div>
          </div>
        ))
      ) : (
        <div className="state">Belum ada tugas untuk akun ini.</div>
      )}
    </>
  );
}