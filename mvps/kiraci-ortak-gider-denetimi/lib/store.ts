"use client";
import { useSyncExternalStore } from "react";
import { EMPTY, sanitize } from "./state";
import type { State } from "./types";

const KEY = "commons-check:v1";
const listeners = new Set<() => void>();
let cache: { raw: string | null; state: State } = { raw: null, state: EMPTY };
/** Holds the data when the browser refuses to save, so typing still works in this tab. */
let unsaved: State | null = null;

function read(): State {
  if (unsaved) return unsaved;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cache.raw) return cache.state;
  let state: State | null = null;
  try {
    state = raw === null ? EMPTY : sanitize(JSON.parse(raw));
  } catch {}
  if (!state && raw !== null) {
    // Unreadable data is set aside rather than overwritten by the next save.
    try {
      localStorage.setItem(`${KEY}:unreadable`, raw);
    } catch {}
  }
  cache = { raw, state: state ?? EMPTY };
  return cache.state;
}

/** Always applies the change to what is stored now, so two open tabs do not undo each other. */
export function update(fn: (s: State) => State) {
  const next = fn(read());
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, raw);
    cache = { raw, state: next };
    unsaved = null;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

/** null while the page is still loading. */
export const useStore = (): State | null => useSyncExternalStore<State | null>(subscribe, read, () => null);
export const useSaveFailed = (): boolean => useSyncExternalStore(subscribe, () => unsaved !== null, () => false);
