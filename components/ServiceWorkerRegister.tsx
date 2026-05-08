"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) {
      console.warn("Service worker is not supported in this browser.");
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      console.warn("Service worker registration failed.");
    });
  }, []);

  return null;
}
