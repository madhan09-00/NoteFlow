import { useEffect, useState } from "react";
export function useStored(key, init, check) {
  const [start] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { value: raw === null ? init() : check(JSON.parse(raw)) };
    } catch {
      return { value: init(), failed: true };
    }
  });
  const [value, set] = useState(start.value);
  const [status, report] = useState(
    start.failed ? "Recovered defaults" : "Saving…",
  );
  useEffect(() => {
    try {
      if (start.failed) {
        const raw = localStorage.getItem(key);
        if (raw !== null) localStorage.setItem(key + ".damaged", raw);
        start.failed = false;
        report("Recovered defaults");
      } else report("Saved");
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      report("Unsaved — check storage");
    }
  }, [key, start, value]);
  return [value, set, status];
}
