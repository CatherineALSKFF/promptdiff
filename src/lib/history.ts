export interface HistoryEntry {
  id: string;
  timestamp: number;
  label: string;
  versionA: string;
  versionB: string;
}

const STORAGE_KEY = "promptdiff_history";
const MAX_ENTRIES = 50;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function saveToHistory(
  versionA: string,
  versionB: string,
  label?: string,
): HistoryEntry {
  const entry: HistoryEntry = {
    id: generateId(),
    timestamp: Date.now(),
    label: label || `Diff ${new Date().toLocaleString()}`,
    versionA,
    versionB,
  };

  const history = getHistory();
  history.unshift(entry);

  if (history.length > MAX_ENTRIES) {
    history.splice(MAX_ENTRIES);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return entry;
}

export function deleteFromHistory(id: string): void {
  const history = getHistory().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function encodeShareURL(versionA: string, versionB: string): string {
  const data = JSON.stringify({ a: versionA, b: versionB });
  const encoded = btoa(encodeURIComponent(data));
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  return `${baseUrl}?d=${encoded}`;
}

export function decodeShareURL(url: string): { a: string; b: string } | null {
  try {
    const params = new URL(url).searchParams;
    const encoded = params.get("d");
    if (!encoded) return null;
    const data = JSON.parse(decodeURIComponent(atob(encoded)));
    return { a: data.a || "", b: data.b || "" };
  } catch {
    return null;
  }
}
