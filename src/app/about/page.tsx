import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { siteConfig } from '@/lib/config';

export const metadata = { title: 'About Us' };

export default function AboutPage() {
  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold">About {siteConfig.name}</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {siteConfig.name} is a modern restaurant experience built around exceptional food,
          seamless technology, and warm hospitality. Our order management platform connects
          customers, waitstaff, kitchen teams, and management in one unified system.
        </p>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          From dine-in to delivery, we ensure every order is accurate, timely, and delicious.
          Our chefs craft each dish with premium ingredients, and our technology ensures your
          experience is smooth from order to table.
        </p>
      </main>
      <MarketingFooter />
    </>
  );
}
