"use client";
import { useEffect, useState } from "react";

/**
 * Live status card for the contact page black header (right side).
 * Pulsing green "Available now" dot, live ticking Asia/Karachi time,
 * location label and reply-time note. Ivory/oxblood editorial style.
 */
export default function LiveStatusCard() {
  const [time, setTime] = useState(null); // null until mounted: no hydration mismatch

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full sm:w-auto shrink-0 border-2 border-ivory/40 bg-ivory/5 px-4 py-3 text-left">
      <div className="flex items-center gap-2.5">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="status-pulse absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500"></span>
        </span>
        <span className="index-label text-ivory">Available now</span>
      </div>
      <p className="mt-2 font-mono text-lg md:text-xl font-bold tabular-nums text-ivory leading-none">
        {time ? `${time} PKT` : "--:--:-- PKT"}
      </p>
      <p className="mt-1.5 text-xs text-sand">Chowk Azam, Pakistan</p>
      <p className="mt-1 text-xs text-sand border-t border-ivory/20 pt-1.5">
        Replies within 24 hours
      </p>
    </div>
  );
}
