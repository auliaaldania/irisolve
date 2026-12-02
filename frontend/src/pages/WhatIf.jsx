import { useMemo, useState } from "react";
import { DAY_MS, LEVEL_LABEL, dayOf, fmtDay, levelOf, toEntries } from "../workload";
import { batasBeban, summarize } from "../insights";

const iso = (ts) => new Date(ts).toISOString().slice(0, 10);

const Pill = ({ n, high }) => {
  const lv = levelOf(n, high);
  return <span className={`wl-pill lv-${lv}`}>{LEVEL_LABEL[lv]}</span>;
};

export default function WhatIf({ tasks, today }) {
  const t0 = dayOf(today);
  const entries = useMemo(() => toEntries(tasks), [tasks]);
  const members = useMemo(() => summarize(entries, t0).members, [entries, t0]);

  const [name, setName] = useState("Proyek baru");
  const [start, setStart] = useState(iso(t0));
  const [end, setEnd] = useState(iso(t0 + 14 * DAY_MS));
  const [sel, setSel] = useState([]);
  const [res, setRes] = useState(null);

  const toggle = (m) => setSel((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]));

  const reset = () => {
    setName("Proyek baru");
    setStart(iso(t0));
    setEnd(iso(t0 + 14 * DAY_MS));
    setSel([]);
    setRes(null);
  };

  const run = () => {
    const s = dayOf(start);
    const e = dayOf(end);
    if (s == null || e == null || e < s || sel.length === 0) {
      setRes({ error: "Isi tanggal dengan benar (selesai ≥ mulai) dan pilih minimal satu anggota." });
      return;
    }
    const nama = name.trim() || "Proyek hipotetis";
    const high = batasBeban();
    const divOf = (m) => members.find((x) => x.m === m)?.div ?? "";
    const hyp = sel.map((m) => ({ m, n: nama, div: divOf(m), s, e, status: "Sedang dikerjakan", dated: true, hyp: true }));
    const before = summarize(entries, t0, high);
    const after = summarize([...entries, ...hyp], t0, high);
    const peak = (sum, m) => sum.peaks.find((p) => p.m === m)?.peak ?? 0;
    const nc = after.konflik - before.konflik;
    setRes({
      nama, s, e, high, before, after, nc,
      risk: nc > 0 || after.tinggi > before.tinggi,
      rows: sel.map((m) => ({
        m,
        div: divOf(m),
        b: peak(before, m),
        a: peak(after, m),
        baru: after.konflikList.filter((c) => c.m === m && (c.a.hyp || c.b.hyp)),
      })),
    });
  };

  let hasil;
  if (!res) {
    hasil = <div className="state">Pilih anggota dan tanggal proyek, lalu klik Jalankan simulasi.</div>;
  } else if (res.error) {
    hasil = <div className="banner"><span>{res.error}</span></div>;
  } else {
    hasil = (
      <>
        <div className={`banner${res.risk ? "" : " ok"}`}>
          <div>
            <b>{res.risk ? "Berisiko:" : "Aman:"}</b> {res.nama} ({fmtDay(res.s)} – {fmtDay(res.e)}){" "}
            {res.risk ? "menambah beban atau bentrok jadwal." : "tidak menimbulkan konflik atau lonjakan beban."}
          </div>
        </div>

        <div className="cards three">
          <div className="card">
            <span>Konflik aktif</span>
            <b>{res.before.konflik}<span className="wi-arrow">→</span>{res.after.konflik}</b>
          </div>
          <div className="card">
            <span>Anggota berbeban tinggi</span>
            <b>{res.before.tinggi}<span className="wi-arrow">→</span>{res.after.tinggi}</b>
          </div>
          <div className="card">
            <span>Konflik baru</span>
            <b style={{ color: res.nc > 0 ? "var(--today)" : "var(--selesai)" }}>{res.nc > 0 ? "+" : ""}{res.nc}</b>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 8 }}>Dampak per anggota</h3>
          {res.rows.map((r) => (
            <div className="wi-row" key={r.m}>
              <div className="t">
                <span><b>{r.m}</b> <span className="muted">· {r.div}</span></span>
                <span>
                  Beban puncak {r.b} <Pill n={r.b} high={res.high} />
                  <span className="wi-arrow">→</span>
                  {r.a} <Pill n={r.a} high={res.high} />
                </span>
              </div>
              <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
                {r.baru.length
                  ? r.baru.map((c) => `Bentrok dengan ${(c.a.hyp ? c.b : c.a).n} (${fmtDay(c.s)} – ${fmtDay(c.e)})`).join("; ")
                  : "Tidak ada bentrok baru."}
              </div>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12, margin: "8px 0 0" }}>
            Beban dihitung pada jendela 8 minggu (2 minggu lalu sampai 5 minggu ke depan), dengan batas tinggi ≥ {res.high} tugas per minggu.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="titlebar">
        <div className="titleline">
          <h1>Simulasi what-if</h1>
          <span className="sub">Uji proyek baru sebelum disetujui</span>
        </div>
      </div>

      <div className="wi-grid">
        <div className="panel">
          <h3>Proyek hipotetis</h3>
          <label className="wi-label" htmlFor="wi-nama">Nama proyek</label>
          <input id="wi-nama" className="control wi-in" value={name} onChange={(e) => setName(e.target.value)} />

          <div className="wi-dates">
            <div>
              <label className="wi-label" htmlFor="wi-mulai">Mulai</label>
              <input id="wi-mulai" type="date" className="control wi-in" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <label className="wi-label" htmlFor="wi-selesai">Selesai</label>
              <input id="wi-selesai" type="date" className="control wi-in" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>

          <div className="wi-label">Anggota yang dibutuhkan</div>
          <div className="wi-chips">
            {members.map((mm) => (
              <button
                type="button"
                key={mm.m}
                className={`wi-chip${sel.includes(mm.m) ? " on" : ""}`}
                aria-pressed={sel.includes(mm.m)}
                onClick={() => toggle(mm.m)}
              >
                {mm.m}
              </button>
            ))}
          </div>

          <div className="wi-actions">
            <button className="btn primary" onClick={run}>Jalankan simulasi</button>
            <button className="btn" onClick={reset}>Reset</button>
          </div>
          <p className="muted" style={{ marginTop: 12 }}>
            Mode simulasi: data asli di spreadsheet dan database tidak berubah.
          </p>
        </div>

        <div>{hasil}</div>
      </div>
    </>
  );
}