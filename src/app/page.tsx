import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { HeroSection } from '@/features/landing/HeroSection';
import { TestimonialsSection } from '@/features/landing/TestimonialsSection';
import { CTASection } from '@/features/landing/CTASection';
import { FeaturedDishes } from '@/features/landing/FeaturedDishes';

export default function HomePage() {
  return (
    <>
      <MarketingNavbar />
      <main>
        <HeroSection />
        <FeaturedDishes />
        <TestimonialsSection />
        <CTASection />
      </main>
      <MarketingFooter />
    </>
  );
}
