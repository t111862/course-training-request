type PageHeadingProps = { title: string; intro: string };

export function PageHeading({ title, intro }: PageHeadingProps) {
  return (
    <div>
      <h1 className="text-3xl font-semibold text-balance sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-prose text-muted">{intro}</p>
    </div>
  );
}
