import { useMemo, useState } from "react";
import { DAY_MS, dayOf, fmtDay } from "../workload";
import { STATUS_KEYS, STATUS_VAR, taskRow } from "../mobile";

const DEFAULT = ["Belum", "Sedang dikerjakan", "Revisi"];

export default function MobileTimeline({ tasks, today, lastImport, onImport }) {
  const t0 = dayOf(today);
  const rows = useMemo(() => tasks.map(taskRow), [tasks]);
  const [f, setF] = useState({ dv: "", pc: "", st: DEFAULT });
  const [showInc, setShowInc] = useState(false);

  const divisi = [...new Set(rows.map((r) => r.div).filter(Boolean))].sort();
  const pics = [...new Set(rows.flatMap((r) => r.pic))].sort();
  const dated = rows.filter((r) => r.s != null && r.e != null);
  const incomplete = rows.filter((r) => r.s == null || r.e == null);

  const rs = Math.min(...dated.map((r) => r.s), t0);
  const re = Math.max(...dated.map((r) => r.e), t0) + DAY_MS;
  const pct = (t) => Math.max(0, Math.min(100, ((t - rs) / (re - rs)) * 100));

  // penanda awal bulan di sumbu waktu
  const ticks = [];
  const d0 = new Date(rs);
  let c = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 1);
  while (c < re) {
    if (pct(c) > 12 && pct(c) < 88) ticks.push(c);
    const x = new Date(c);
    c = Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 1);
  }

  const shown = dated.filter(
    (r) => (!f.dv || r.div === f.dv) && (!f.pc || r.pic.includes(f.pc)) && f.st.includes(r.st)
  );
  const toggle = (k) => setF((s) => ({ ...s, st: s.st.includes(k) ? s.st.filter((x) => x !== k) : [...s.st, k] }));
  const reset = () => setF({ dv: "", pc: "", st: DEFAULT });

  return (
    <>
      <div className="titlebar">
        <div className="titleline">
          <h1>Timeline</h1>
          <span className="sub">
            {fmtDay(rs)} – {fmtDay(re - DAY_MS)}
            {lastImport && ` · diimpor ${lastImport.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}`}
          </span>
        </div>
        {onImport && <button className="btn" onClick={onImport}>Impor ulang</button>}
      </div>

      {incomplete.length > 0 && (
        <>
          <div className="banner">
            <div>
              <b>{incomplete.length} tugas datanya tidak lengkap</b><br />
              <span className="muted">Tanpa tanggal lengkap, tidak bisa digambar di Gantt.</span>
            </div>
            <button className="btn" onClick={() => setShowInc((v) => !v)}>{showInc ? "Tutup" : "Lihat daftar"}</button>
          </div>
          {showInc && (
            <div className="panel m-card">
              {incomplete.map((r, i) => (
                <div className="m-gi" key={`${r.id}-${i}`}>
                  <b>{r.nama}</b>
                  <div className="muted m-sub">{r.pic.join(", ") || "Tanpa PIC"} · {r.div} · tanggal kosong atau tidak lengkap</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="panel m-card">
        <label className="wi-label" style={{ marginTop: 0 }} htmlFor="mt-div">Divisi</label>
        <select id="mt-div" className="control m-in" value={f.dv} onChange={(e) => setF({ ...f, dv: e.target.value })}>
          <option value="">Semua</option>
          {divisi.map((d) => <option key={d}>{d}</option>)}
        </select>

        <label className="wi-label" htmlFor="mt-pic">PIC</label>
        <select id="mt-pic" className="control m-in" value={f.pc} onChange={(e) => setF({ ...f, pc: e.target.value })}>
          <option value="">Semua</option>
          {pics.map((p) => <option key={p}>{p}</option>)}
        </select>

        <div className="wi-label">Status</div>
        <div className="wi-chips">
          {STATUS_KEYS.map((k) => (
            <button type="button" key={k} className={`wi-chip${f.st.includes(k) ? " on" : ""}`} aria-pressed={f.st.includes(k)} onClick={() => toggle(k)}>
              {k}
            </button>
          ))}
        </div>

        <div className="m-row" style={{ marginTop: 14, alignItems: "center" }}>
          <span className="muted">{shown.length} dari {dated.length} tugas</span>
          <button className="btn" onClick={reset}>Reset filter</button>
        </div>
      </div>

      <div className="panel m-card">
        <div className="m-ax">
          <span style={{ left: 0 }}>{fmtDay(rs)}</span>
          {ticks.map((t) => <span key={t} style={{ left: `${pct(t)}%` }}>{fmtDay(t)}</span>)}
        </div>

        {shown.length ? (
          shown.map((r, i) => (
            <div className="m-gi" key={`${r.id}-${i}`}>
              <b>{r.nama}</b>
              <div className="muted m-sub">{r.pic.join(", ") || "Tanpa PIC"} · {r.div} · {fmtDay(r.s)} – {fmtDay(r.e)}</div>
              <div className="m-tk">
                <i className="m-td" style={{ left: `${pct(t0)}%` }} />
                <span
                  className="m-bar"
                  style={{
                    left: `${pct(r.s)}%`,
                    width: `${Math.max(pct(r.e + DAY_MS) - pct(r.s), 1.5)}%`,
                    background: `var(${STATUS_VAR[r.st]})`,
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="muted">Tidak ada tugas yang cocok dengan filter.</p>
        )}

        <div className="m-legend">
          {STATUS_KEYS.map((k) => <span key={k}><i style={{ background: `var(${STATUS_VAR[k]})` }} />{k}</span>)}
          <span><i style={{ background: "var(--today)", width: 3, height: 12 }} />Hari ini</span>
        </div>
      </div>
    </>
  );
}