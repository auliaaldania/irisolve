import { useEffect, useState } from "react";
import { dayOf } from "./workload";

export const STATUS_KEYS = ["Belum", "Sedang dikerjakan", "Selesai", "Revisi"];
export const STATUS_VAR = { Belum: "--belum", "Sedang dikerjakan": "--sedang", Selesai: "--selesai", Revisi: "--revisi" };

// true kalau lebar layar <= 640px (HP)
export function useIsMobile(query = "(max-width: 640px)") {
  const [m, setM] = useState(() => typeof matchMedia === "function" && matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    on();
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

export function statusKey(s) {
  const x = String(s ?? "").trim().toLowerCase();
  if (x.startsWith("selesai")) return "Selesai";
  if (x.startsWith("revisi")) return "Revisi";
  if (x.startsWith("sedang")) return "Sedang dikerjakan";
  return "Belum";
}

// satu tugas dalam bentuk seragam untuk tampilan mobile
export function taskRow(t) {
  const pic = Array.isArray(t.pic)
    ? t.pic
    : String(t.pic ?? "").split(/[,&]/).map((x) => x.trim()).filter(Boolean);
  return {
    id: t.id,
    nama: t.nama ?? t.name ?? "(tanpa nama)",
    div: t.divisi ?? t.division ?? "",
    pic,
    s: dayOf(t.start),
    e: dayOf(t.deadline),
    st: statusKey(t.status),
  };
}