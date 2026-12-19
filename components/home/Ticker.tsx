import Marquee from "@/components/Marquee";

const phrases = [
  "Fixed price per person",
  "Pay after your event",
  "Verified catering partners",
  "Weddings, birthdays and corporate events",
  "Secure card payments",
];

export default function Ticker() {
  return (
    <div className="bg-marigold py-3 text-leaf-dark">
      <Marquee duration={35}>
        {phrases.map((p) => (
          <span key={p} className="whitespace-nowrap pr-10 text-lg font-semibold">
            {p} <span className="pl-10">✦</span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}