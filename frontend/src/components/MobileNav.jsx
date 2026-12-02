import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

const ICON = { timeline: "▦", "tugas-saya": "☑", "beban-kerja": "▥", konflik: "⚠", "what-if": "◈", "ringkasan-gm": "▣" };

export default function MobileNav({ tabs, active, onSelect, conflictCount, roleText, onSignOut }) {
  const [open, setOpen] = useState(false);
  const pick = (id) => { onSelect(id); setOpen(false); window.scrollTo(0, 0); };

  return (
    <>
      <div className="m-top">
        <div className="m-lh">
          <button className="m-ib" onClick={() => setOpen(true)} aria-label="Buka menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="m-logo">IRISolve</span>
        </div>
        <span className="m-tag">{roleText}</span>
      </div>

      {open && (
        <div className="m-overlay" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="m-drawer" role="dialog" aria-label="Menu">
            <div className="m-drawer-head">
              <span className="m-logo">IRISolve</span>
              <button className="m-ib" onClick={() => setOpen(false)} aria-label="Tutup menu">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="m-who">
              <div className="m-av">{roleText[0]}</div>
              <b>{roleText}</b>
            </div>

            {tabs.map((t) => (
              <button key={t.id} className={`m-mi${active === t.id ? " on" : ""}`} onClick={() => pick(t.id)}>
                <span>{ICON[t.id] ?? "•"}&nbsp; {t.label}</span>
                {t.id === "konflik" && conflictCount > 0 && <span className="conflictbadge">{conflictCount}</span>}
              </button>
            ))}

            <div className="m-sep" />
            <div className="m-theme"><ThemeToggle /></div>
            <button className="m-mi m-out" onClick={onSignOut}>Keluar</button>
          </div>
        </div>
      )}
    </>
  );
}