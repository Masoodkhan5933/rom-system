export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? 'Savora',
  tagline: 'Modern Restaurant Order Management',
  description:
    'Order delicious food for dine-in, takeaway, or delivery. Real-time tracking, seamless payments, and premium dining experience.',
  logo: '/images/logo.svg',
  email: process.env.NEXT_PUBLIC_COMPANY_EMAIL ?? 'hello@savora.com',
  supportEmail: process.env.ORDER_NOTIFICATION_EMAIL ?? 'orders@savora.com',
  phone: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? '+1 (555) 123-4567',
  address: '123 Culinary Avenue, Food District, NY 10001',
  currency: 'usd',
  currencySymbol: '$',
  taxRate: 0.08,
  deliveryFee: 499,
  freeDeliveryThreshold: 3500,
  openingHours: 'Mon–Sun: 10:00 AM – 11:00 PM',
};

export function formatPrice(cents: number): string {
  return `${siteConfig.currencySymbol}${(cents / 100).toFixed(2)}`;
}

export function formatPriceWhole(cents: number): string {
  return `${siteConfig.currencySymbol}${Math.round(cents / 100)}`;
}

export const roleRoutes: Record<string, string> = {
  customer: '/dashboard',
  waiter: '/staff',
  kitchen: '/kitchen',
  manager: '/admin',
  admin: '/admin',
};

export const roleLabels: Record<string, string> = {
  customer: 'Customer',
  waiter: 'Waiter',
  kitchen: 'Kitchen Staff',
  manager: 'Manager',
  admin: 'Administrator',
};
