import Categories from "@/components/home/Categories";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import Gallery from "@/components/home/Gallery";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import PartnerCTA from "@/components/home/PartnerCTA";
import Testimonials from "@/components/home/Testimonials";
import Ticker from "@/components/home/Ticker";
import WhyChoose from "@/components/home/WhyChoose";
import MotionProvider from "@/components/MotionProvider";

export default function HomePage() {
  return (
    <MotionProvider>
      <Hero />
      <Ticker />
      <FeaturedPackages />
      <HowItWorks />
      <Gallery />
      <Categories />
      <WhyChoose />
      <Testimonials />
      <PartnerCTA />
    </MotionProvider>
  );
}