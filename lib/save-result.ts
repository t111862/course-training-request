/** What an account form gets back from the server. */
export type SaveResult<Errors> =
  | { status: "saved" }
  | { status: "invalid"; errors: Errors }
  | { status: "failed" };
