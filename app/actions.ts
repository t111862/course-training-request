"use server";

import { refresh } from "next/cache";
import type { TrainingRequest } from "@/data/requests";
import { insertRequest } from "@/lib/requests-db";
import {
  getToday,
  validateRequest,
  type RequestErrors,
} from "@/lib/validate-request";

export type CreateRequestResult =
  | { status: "saved"; request: TrainingRequest }
  | { status: "invalid"; errors: RequestErrors }
  | { status: "failed" };

// There is no sign-in yet, so anyone who can open the app can add a request.
export async function createRequest(
  form: FormData,
): Promise<CreateRequestResult> {
  // Checked again here, because the checks in the browser can be skipped.
  const { errors, request } = validateRequest(form, getToday());
  if (!request) return { status: "invalid", errors };

  try {
    const saved = await insertRequest(request);
    refresh();
    return { status: "saved", request: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}
