import type { TrainingRequest } from "@/data/requests";

/** The request saved most recently in this visit, used for the confirmation. */
let savedRequest: TrainingRequest | null = null;
const listeners = new Set<() => void>();

export function setSavedRequest(request: TrainingRequest) {
  savedRequest = request;
  listeners.forEach((listener) => listener());
}

export function getSavedRequest() {
  return savedRequest;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
