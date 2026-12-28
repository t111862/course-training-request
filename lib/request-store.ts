import { trainingRequests, type TrainingRequest } from "@/data/requests";

// There is no database yet, so new requests are kept in this browser only.
const storageKey = "training-requests";

type Snapshot = {
  requests: TrainingRequest[];
  /** The request saved most recently in this visit, used for the confirmation. */
  justAdded: TrainingRequest | null;
};

const initialSnapshot: Snapshot = {
  requests: trainingRequests,
  justAdded: null,
};

let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

function readSaved(): TrainingRequest[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return [];
    // Requests saved before currencies were added are all in KWD.
    return saved.map((item) => ({ currency: "KWD", ...item }));
  } catch {
    return [];
  }
}

function update(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== storageKey && event.key !== null) return;
  update({ requests: [...readSaved(), ...trainingRequests], justAdded: null });
}

export function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function getSnapshot(): Snapshot {
  snapshot ??= {
    requests: [...readSaved(), ...trainingRequests],
    justAdded: null,
  };
  return snapshot;
}

export function getServerSnapshot(): Snapshot {
  return initialSnapshot;
}

export type NewRequest = Omit<TrainingRequest, "id" | "submittedOn" | "status">;

/** Saves a request at the top of the list. Throws if the browser blocks storage. */
export function addRequest(details: NewRequest, submittedOn: string) {
  // Read again first, so a request saved in another tab is not lost.
  const saved = readSaved();
  const lastNumber = Math.max(
    ...[...saved, ...trainingRequests].map((item) => Number(item.id.slice(3))),
  );
  const request: TrainingRequest = {
    ...details,
    id: `TR-${lastNumber + 1}`,
    submittedOn,
    status: "pending",
  };
  const nextSaved = [request, ...saved];
  localStorage.setItem(storageKey, JSON.stringify(nextSaved));
  update({ requests: [...nextSaved, ...trainingRequests], justAdded: request });
}
