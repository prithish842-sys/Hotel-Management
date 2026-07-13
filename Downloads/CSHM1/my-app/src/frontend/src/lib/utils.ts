import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format a backend Timestamp (nanos since epoch) as a readable string. */
export function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleString();
}

/** Format a backend Timestamp as a short time (HH:MM). */
export function formatTime(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Truncate a principal string for compact display. */
export function shortPrincipal(p: string): string {
  if (p.length <= 14) return p;
  return `${p.slice(0, 6)}…${p.slice(-4)}`;
}
