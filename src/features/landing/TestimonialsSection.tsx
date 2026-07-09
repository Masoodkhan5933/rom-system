'use client';

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const testimonials = [
  {
    name: 'Emily Richardson',
    role: 'Food Blogger',
    text: 'The truffle mushroom soup is absolutely divine. Best restaurant ordering experience I have had — fast, accurate, and beautifully presented.',
    rating: 5,
  },
  {
    name: 'Michael Torres',
    role: 'Regular Customer',
    text: 'Real-time order tracking is a game changer. I love watching my food go from kitchen to table. The wagyu steak never disappoints.',
    rating: 5,
  },
  {
    name: 'Sarah Kim',
    role: 'Local Guide',
    text: 'Seamless delivery, incredible flavors, and the app makes reordering my favorites effortless. Savora has become our go-to spot.',
    rating: 5,
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-muted/30 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What Our Guests Say</h2>
          <p className="mt-3 text-muted-foreground">Trusted by thousands of happy diners</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full border-white/10 bg-card/60 backdrop-blur-sm">
                <CardContent className="p-6">
                  <Quote className="h-8 w-8 text-violet-200" />
                  <p className="mt-4 text-muted-foreground">&ldquo;{t.text}&rdquo;</p>
                  <div className="mt-6 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{t.name}</p>
                      <p className="text-sm text-muted-foreground">{t.role}</p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
