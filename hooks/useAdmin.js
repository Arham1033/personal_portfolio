"use client";

import { useEffect, useState } from "react";
import { readJson } from "@/lib/safeJson";

// Asks the server whether the visitor is the logged-in owner.
// Used only to show or hide admin buttons; every API route still checks on its own.

let pending = null;
let generation = 0;

function checkAdmin(force) {
  if (force || !pending) {
    pending = fetch("/api/admin/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? readJson(res) : { isAdmin: false }))
      .then((data) => Boolean(data.isAdmin))
      .catch(() => false);
  }

  return pending;
}

export default function useAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let alive = true;

    const run = (force) => {
      // Logged out locally = not admin, immediately. Without this the
      // stale isAdmin=true survived until the logout request finished,
      // and admin fetches (notifications) fired into a cleared cookie
      // and threw HTTP 401 console errors.
      if (force && !localStorage.getItem("user")) {
        generation += 1;
        pending = null;
        setIsAdmin(false);
        setChecked(true);
        return;
      }
      const gen = generation;
      checkAdmin(force).then((value) => {
        if (!alive || gen !== generation) return;
        setIsAdmin(value);
        setChecked(true);
      });
    };

    run(false);

    const onAuthChange = () => run(true);
    window.addEventListener("authChange", onAuthChange);

    return () => {
      alive = false;
      window.removeEventListener("authChange", onAuthChange);
    };
  }, []);

  return { isAdmin, checked };
}
