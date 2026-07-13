import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { HeroSection } from '@/features/landing/HeroSection';
import { CategoriesSection } from '@/features/landing/CategoriesSection';
import { TestimonialsSection } from '@/features/landing/TestimonialsSection';
import { CTASection } from '@/features/landing/CTASection';
import { MenuItemCard } from '@/features/menu/MenuItemCard';
import { getCategories, getMenuItems } from '@/services/order-service';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  const categories = getCategories();
  const featured = getMenuItems({ featured: true });

  return (
    <>
      <MarketingNavbar />
      <main>
        <HeroSection />
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Featured Dishes</h2>
                <p className="mt-3 text-muted-foreground">Chef&apos;s special selections</p>
              </div>
              <Link href="/menu">
                <Button variant="ghost">
                  View All <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((item, i) => (
                <MenuItemCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </div>
        </section>
        <CategoriesSection categories={categories} />
        <TestimonialsSection />
        <CTASection />
      </main>
      <MarketingFooter />
    </>
  );
 
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
    )
  export { Button, buttonVariants }

}

}
