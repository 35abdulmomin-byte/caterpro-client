import Link from "next/link";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <h1 className="max-w-2xl text-4xl font-bold text-leaf sm:text-6xl">
        Good food for your next gathering
      </h1>
      <p className="mt-4 max-w-xl text-lg">
        Compare catering packages and book for weddings, birthdays and office events.
      </p>
      <Link href="/packages" className="mt-8 inline-block rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
        Explore catering services
      </Link>
    </section>
  );
}