import "server-only";
import { refresh } from "next/cache";
import type { ActionResult, SaveResult } from "@/lib/save-result";

/** Runs a change, then reloads what the page shows. */
export async function runAction(
  change: () => Promise<ActionResult | void>,
): Promise<ActionResult> {
  try {
    const result = await change();
    refresh();
    return result ?? "done";
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

/** The same for a form that can come back with errors. */
export async function runSave<Errors>(
  save: () => Promise<Errors | void>,
): Promise<SaveResult<Errors>> {
  try {
    const errors = await save();
    if (errors) return { status: "invalid", errors };
    refresh();
    return { status: "saved" };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}
