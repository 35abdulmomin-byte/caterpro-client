import Link from "next/link";

export type Package = {
  _id: string; name: string; description: string; image: string;
  categoryName: string; pricePerPerson: number; minGuests: number;
};

export default function PackageCard({ item }: { item: Package }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-leaf/10 bg-white transition hover:shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt={item.name} className="h-48 w-full object-cover" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-medium text-chili">{item.categoryName}</p>
        <h3 className="line-clamp-1 text-xl font-bold text-leaf">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-ink/70">{item.description}</p>
        <p className="mt-3 font-semibold">{item.pricePerPerson} BDT per person</p>
        <p className="mb-4 text-sm">Minimum {item.minGuests} guests</p>
        <Link href={`/packages/${item._id}`} className="mt-auto rounded-lg bg-leaf py-2 text-center font-semibold text-white hover:bg-leaf-dark">
          View details
        </Link>
      </div>
    </article>
  );
}