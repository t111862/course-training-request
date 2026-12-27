type SavedNoticeProps = { message: string; course: string; id: string };

export function SavedNotice({ message, course, id }: SavedNoticeProps) {
  return (
    <p
      role="status"
      className="mt-6 rounded-lg bg-approved-soft px-4 py-3 text-approved wrap-anywhere"
    >
      <strong className="font-semibold">{message}</strong> <bdi>{course}</bdi> (
      <bdi>{id}</bdi>)
    </p>
  );
}
