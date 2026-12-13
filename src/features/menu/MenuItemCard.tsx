'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { formatPrice } from '@/lib/config';
import { useCartStore } from '@/stores/cart-store';
import type { MenuItem } from '@/types';
import { toast } from 'sonner';

interface MenuItemCardProps {
  item: MenuItem;
  index?: number;
}

export function MenuItemCard({ item, index = 0 }: MenuItemCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const setRestaurant = useCartStore((s) => s.setRestaurant);
  const price = item.discountPercent
    ? Math.round(item.basePrice * (1 - item.discountPercent / 100))
    : item.basePrice;

  const outOfStock = item.inStock === false || item.stockStatus === 'out' || !item.isAvailable;

  const handleAdd = () => {
    if (outOfStock) {
      toast.error(`${item.name} is out of stock`);
      return;
    }
    if (item.restaurantId) {
      setRestaurant(item.restaurantId, item.restaurantName ?? 'Restaurant');
    }
    addItem({
      menuItemId: item.id,
      quantity: 1,
      sizeId: item.sizes[0]?.id,
      addonIds: [],
    });
  };

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="group flex h-full flex-col overflow-hidden border-white/10 bg-card/60 backdrop-blur-sm transition-all hover:shadow-xl">
        <div className="relative aspect-[4/3] overflow-hidden">
          <RemoteImage
            src={item.image}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {item.isPopular && !outOfStock && (
            <Badge className="absolute left-3 top-3 bg-violet-600">Popular</Badge>
          )}
          {outOfStock && (
            <Badge variant="destructive" className="absolute left-3 top-3">
              Out of stock
            </Badge>
          )}
          {item.discountPercent && (
            <Badge className="absolute right-3 top-3 bg-emerald-600">-{item.discountPercent}%</Badge>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold leading-tight">{item.name}</h3>
              {item.restaurantName && (
                <p className="mt-0.5 text-sm font-medium text-violet-600">{item.restaurantName}</p>
              )}
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {item.prepTimeMinutes} min
            </span>
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              4.8
            </span>
          </div>
          <div className="mt-auto flex items-center justify-between pt-4">
            <div>
              {item.discountPercent ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-violet-600">{formatPrice(price)}</span>
                  <span className="text-sm text-muted-foreground line-through">{formatPrice(item.basePrice)}</span>
                </div>
              ) : (
                <span className="text-lg font-bold">{formatPrice(item.basePrice)}</span>
              )}
            </div>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={outOfStock}
              className="bg-gradient-to-r from-violet-600 to-indigo-600"
            >
              <Plus className="mr-1 h-4 w-4" />
              {outOfStock ? 'Unavailable' : 'Add'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function MenuItemCardLink({ item, index }: MenuItemCardProps) {
  return (
    <Link href={`/menu/${item.id}`}>
      <MenuItemCard item={item} index={index} />
    </Link>
  );
}
