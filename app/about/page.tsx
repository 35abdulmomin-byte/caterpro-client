import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";

const values = [
  { title: "Transparent", text: "Every package has a fixed price per person, so you always know your total before you book." },
  { title: "Trustworthy", text: "Catering partners are approved by our admin team, and every event ends with a review." },
  { title: "Convenient", text: "Browse, book, track and pay in one place instead of calling many caterers." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-leaf-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="mb-3 font-semibold uppercase tracking-widest text-marigold">About CaterPro</p>
          <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">Making event catering simple, clear and fair</h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-3xl font-bold text-leaf">Why we built CaterPro</h2>
          <p className="mt-4">
            Booking food for a wedding, birthday or office meeting often means calling several caterers, comparing menus
            and negotiating prices. It takes time and it is hard to trust the final bill.
          </p>
          <p className="mt-3">
            CaterPro brings customers and professional catering businesses together on one platform. Caterers publish
            clear packages with menus and fixed prices. Customers compare, request a date and pay only after the event
            has been delivered.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image src="/food-3.jpg" alt="Boxes of sandwiches and pastries on a catering table" fill sizes="(min-width: 1024px) 36rem, 90vw" className="object-cover" />
          </div>
        </Reveal>
      </section>

      <section className="bg-leaf/5">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <h2 className="mb-10 text-center text-3xl font-bold text-leaf">What we stand for</h2>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.1} className="h-full">
                <div className="h-full rounded-2xl bg-white p-6">
                  <h3 className="text-xl font-bold text-leaf">{v.title}</h3>
                  <p className="mt-2 text-ink/70">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 md:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full rounded-2xl border border-leaf/10 bg-white p-8">
            <h2 className="text-2xl font-bold text-leaf">For customers</h2>
            <p className="mt-2 text-ink/70">
              Explore packages, see exactly which dishes are included, send a booking request and follow your event
              from your dashboard.
            </p>
            <Link href="/packages" className="mt-5 inline-block font-semibold text-chili underline">Explore packages</Link>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="h-full">
          <div className="h-full rounded-2xl border border-leaf/10 bg-white p-8">
            <h2 className="text-2xl font-bold text-leaf">For catering businesses</h2>
            <p className="mt-2 text-ink/70">
              Publish your packages, manage booking requests and events, and receive secure payments once your service
              is completed.
            </p>
            <Link href="/contact" className="mt-5 inline-block font-semibold text-chili underline">Become a partner</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}