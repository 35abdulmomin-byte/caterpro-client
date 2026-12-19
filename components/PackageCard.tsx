import Link from "next/link";

export type Package = {
  _id: string; name: string; description: string; image: string;
  categoryName: string; pricePerPerson: number; minGuests: number;
};

export default function PackageCard({ item }: { item: Package }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-leaf/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        <span className="absolute left-3 top-3 rounded-full bg-marigold px-3 py-1 text-sm font-semibold text-leaf-dark">
          {item.categoryName}
        </span>
        <span className="absolute bottom-3 right-3 rounded-lg bg-leaf-dark/90 px-3 py-1 text-sm font-bold text-white">
          {item.pricePerPerson} BDT / person
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-xl font-bold text-leaf">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-ink/70">{item.description}</p>
        <p className="mb-4 mt-3 text-sm font-medium">Minimum {item.minGuests} guests</p>
        <Link href={`/packages/${item._id}`} className="mt-auto rounded-lg bg-leaf py-2 text-center font-semibold text-white transition hover:bg-leaf-dark">
          View details
        </Link>
      </div>
    </article>
  );
}