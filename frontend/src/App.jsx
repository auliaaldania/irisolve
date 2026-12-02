import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthError, fetchLatestImport, fetchTasks, logout as apiLogout, restoreSession } from "./services/api";
import Login from "./pages/Login";
import Timeline from "./pages/Timeline";
import TugasSaya from "./pages/TugasSaya";
import RingkasanGM from "./pages/RingkasanGM";
import BebanKerja from "./pages/BebanKerja";
import Konflik from "./pages/Konflik";
import WhatIf from "./pages/WhatIf";
import MobileTimeline from "./pages/MobileTimeline";
import MobileTugasSaya from "./pages/MobileTugasSaya";
import ImportDialog from "./components/ImportDialog";
import ThemeToggle from "./components/ThemeToggle";
import MobileNav from "./components/MobileNav";
import { useIsMobile } from "./mobile";
import { dayOf, findConflicts, toEntries } from "./workload";
import "./pages.css";

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "tugas-saya", label: "Tugas saya" },
  { id: "beban-kerja", label: "Beban kerja" },
  { id: "konflik", label: "Konflik" },
  { id: "what-if", label: "What-if" },
  { id: "ringkasan-gm", label: "Ringkasan GM" },
];

const roleLabel = (u) =>
  u.role === "gm" ? "General Manager" : u.role === "koordinator" ? `Koordinator ${u.division}` : `${u.picName ?? "Staff"} · ${u.division}`;

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = sedang dicek, null = belum login
  const [tab, setTab] = useState("timeline");
  const [tasks, setTasks] = useState([]);
  const [imports, setImports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showImport, setShowImport] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => { restoreSession().then(setSession).catch(() => setSession(null)); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [t, i] = await Promise.all([fetchTasks(), fetchLatestImport().catch(() => [])]);
      setTasks(t);
      setImports(i);
    } catch (e) {
      if (e instanceof AuthError) setSession(null);
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { if (session) load(); }, [session, load]);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // konflik aktif = jadwal bentroknya belum berakhir; hilang sendiri kalau data terbaru sudah bersih
  const conflictCount = useMemo(
    () => findConflicts(toEntries(tasks)).filter((c) => c.e >= dayOf(today)).length,
    [tasks, today]
  );

  if (session === undefined) return <div className="page"><div className="state">Memuat…</div></div>;
  if (session === null) return <Login onLogin={(s) => { setTab("timeline"); setSession(s); }} />;

  const tabs = TABS.filter((t) => session.menu.includes(t.id));
  const active = tabs.find((t) => t.id === tab) ?? tabs[0];
  const lastImport = imports.length ? new Date(Math.max(...imports.map((i) => i.importedAt))) : null;
  const canImport = session.menu.includes("import-csv");
  const signOut = () => { apiLogout(); setTasks([]); setSession(null); };
  const openImport = canImport ? () => setShowImport(true) : null;

  let body;
  if (error)
    body = (
      <div className="state error">
        <p>{error}. Cek apakah backend sudah jalan atau alamat API sudah benar.</p>
        <button className="btn" onClick={load}>Coba lagi</button>
      </div>
    );
  else if (loading) body = <div className="state">Memuat tugas…</div>;
  else if (active.id === "timeline")
    body = isMobile
      ? <MobileTimeline tasks={tasks} today={today} lastImport={lastImport} onImport={openImport} />
      : <Timeline tasks={tasks} today={today} lastImport={lastImport} onImport={openImport} />;
  else if (active.id === "tugas-saya")
    body = isMobile
      ? <MobileTugasSaya tasks={tasks} today={today} user={session.user} />
      : <TugasSaya tasks={tasks} today={today} user={session.user} />;
  else if (active.id === "beban-kerja") body = <BebanKerja tasks={tasks} today={today} lastImport={lastImport} />;
  else if (active.id === "konflik") body = <Konflik tasks={tasks} today={today} lastImport={lastImport} onGoTimeline={() => setTab("timeline")} />;
  else if (active.id === "what-if") body = <WhatIf tasks={tasks} today={today} />;
  else body = <RingkasanGM tasks={tasks} today={today} />;

  return (
    <div className="page">
      {isMobile ? (
        <MobileNav
          tabs={tabs}
          active={active.id}
          onSelect={setTab}
          conflictCount={conflictCount}
          roleText={roleLabel(session.user)}
          onSignOut={signOut}
        />
      ) : (
        <nav className="topnav">
          <span className="brand">IRISolve</span>
          {tabs.map((t) => (
            <button key={t.id} className={`navbtn ${active.id === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === "konflik" && conflictCount > 0 && <span className="conflictbadge">{conflictCount}</span>}
            </button>
          ))}
          <span className="who">{roleLabel(session.user)}</span>
          <ThemeToggle />
          <button className="btn ghost" onClick={signOut}>Keluar</button>
        </nav>
      )}
      {body}
      {showImport && <ImportDialog role={session.user.role} onClose={() => setShowImport(false)} onDone={load} />}
    </div>
  );
}