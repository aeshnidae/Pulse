import { useEffect, useState } from "react";

/**
 * Returns `value` once it has stopped changing for `delay` milliseconds.
 *
 * Use it to defer work that should only happen after the user pauses
 * (e.g. committing a color picker drag to the store), instead of firing
 * on every single change event.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // Every change resets the timer; only the last one survives.
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}