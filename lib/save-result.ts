/** What an account form gets back from the server. */
export type SaveResult<Errors> =
  | { status: "saved" }
  | { status: "invalid"; errors: Errors }
  | { status: "failed" };

/** What a delete, approve or reject button gets back. */
export type ActionResult = "done" | "in-use" | "failed";
