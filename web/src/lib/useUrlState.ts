"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Filters that live in the address bar. The screen starts from what the URL says, so a link or the
 * back button brings the same view back, and every change is written to the URL without adding a
 * history entry. Values equal to their default are left out to keep links short.
 */
export function useUrlState<T extends Record<string, string>>(defaults: T) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [state, setState] = useState<T>(() => {
    const out = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const value = params.get(key);
      if (value !== null) (out as Record<string, string>)[key] = value;
    }
    return out;
  });
  const defaultsRef = useRef(defaults);

  const update = useCallback(
    (patch: Partial<T>) => {
      setState((prev) => {
        const next = { ...prev, ...patch };
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries(next)) {
          if (value !== defaultsRef.current[key]) query.set(key, value);
        }
        const qs = query.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        return next;
      });
    },
    [router, pathname],
  );
  return [state, update] as const;
}

const SCROLL_KEY = "ember:scroll:";

/**
 * Puts the main scroller back where it was when someone returns to a list. Call it with `ready`
 * false until the list has rendered, so there is something tall enough to scroll to.
 */
export function useScrollRestore(ready: boolean) {
  const pathname = usePathname();
  const params = useSearchParams();
  const key = `${SCROLL_KEY}${pathname}?${params.toString()}`;
  const restored = useRef(false);

  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    const save = () => {
      try {
        sessionStorage.setItem(key, String(main.scrollTop));
      } catch {
        // Private windows can refuse storage. The page still works without it.
      }
    };
    main.addEventListener("scroll", save, { passive: true });
    return () => main.removeEventListener("scroll", save);
  }, [key]);

  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(key);
    } catch {
      return;
    }
    const top = Number(saved);
    if (!top) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("main")?.scrollTo({ top });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, key]);
}
