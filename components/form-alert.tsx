/** Says that a form could not be saved. */
export function FormAlert({ message }: { message: string }) {
  return (
    <p role="alert" className="text-rejected sm:col-span-full">
      {message}
    </p>
  );
}
