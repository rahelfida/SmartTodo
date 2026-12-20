"use client";

import { useEffect, useState } from "react";

export type ViewMode = "list" | "board";
const KEY = "project-view-mode";

export function useViewMode() {
  const [mode, setMode] = useState<ViewMode>("list");

  // Read the saved choice after mount, so the server and browser render the same first frame
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "list" || saved === "board") setMode(saved);
    } catch {
      /* storage unavailable: keep the default */
    }
  }, []);

  function change(next: ViewMode) {
    setMode(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
  }

  return [mode, change] as const;
}