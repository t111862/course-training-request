/** What a form gets back from the server. */
export type SaveResult<Errors> =
  | { status: "saved" }
  | { status: "invalid"; errors: Errors }
  | { status: "failed" };

/** What a one-click button gets back. */
export type ActionResult = "done" | "failed";

/** `pending`: open requests stop it. `archived`: it had people, requests or courses. */
export type DepartmentRemoval = "deleted" | "archived" | "pending" | "failed";
