export default function StatusPage({
  code,
  title,
  text,
  children,
}: {
  code: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-display text-8xl font-bold text-marigold">{code}</p>
      <h1 className="mt-2 text-3xl font-bold text-leaf">{title}</h1>
      <p className="mt-3 text-ink/70">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </section>
  );
}