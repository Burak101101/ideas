"use client";
import { useCallback, useEffect, useState } from "react";
import type { Claim } from "@/lib/claim";
import { localToday } from "@/lib/dates";
import { loadClaims, saveClaims } from "@/lib/storage";

export function useClaims() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    setClaims(loadClaims());
    setToday(localToday());
    setLoaded(true);
  }, []);
  /** Applies the update and persists it; returns false (and keeps the old state) if the browser refused to store it. */
  const update = useCallback((fn: (prev: Claim[]) => Claim[]) => {
    const next = fn(loadClaims());
    if (!saveClaims(next)) return false;
    setClaims(next);
    return true;
  }, []);
  return { claims, loaded, today, update };
}
