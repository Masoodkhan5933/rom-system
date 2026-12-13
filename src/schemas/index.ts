import { z } from 'zod';
import { formatPkPhone, normalizePkPhone, PK_PHONE_ERROR } from '@/lib/phone';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signupSchema = z
  .object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.string().email('Please enter a valid email address'),
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (v) => !v || v === '+92' || normalizePkPhone(v) !== null,
        PK_PHONE_ERROR,
      ),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain an uppercase letter')
      .regex(/[0-9]/, 'Must contain a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const addressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  line1: z.string().min(3, 'Address is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  postcode: z.string().min(3, 'Postcode is required'),
  isDefault: z.boolean().default(false),
  latitude: z.number().finite().nullish().transform((v) => v ?? undefined),
  longitude: z.number().finite().nullish().transform((v) => v ?? undefined),
});

export const cartItemSchema = z.object({
  menuItemId: z.string(),
  quantity: z.number().int().min(1).max(99),
  sizeId: z.string().nullish().transform((v) => v ?? undefined),
  addonIds: z.array(z.string()).default([]),
  notes: z.string().max(200).nullish().transform((v) => v ?? undefined),
});

export const checkoutSchema = z.object({
  type: z.enum(['dine-in', 'takeaway', 'delivery']),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z
    .string()
    .trim()
    .refine((v) => normalizePkPhone(v) !== null, PK_PHONE_ERROR)
    .transform((v) => formatPkPhone(normalizePkPhone(v)!)),
  items: z.array(cartItemSchema).min(1),
  tableNumber: z.string().nullish().transform((v) => v ?? undefined),
  addressId: z.string().nullish().transform((v) => v ?? undefined),
  deliveryAddress: addressSchema.nullish().transform((v) => v ?? undefined),
  notes: z.string().max(500).nullish().transform((v) => v ?? undefined),
  couponCode: z.string().nullish().transform((v) => v ?? undefined),
  paymentMethod: z.enum(['card', 'cash', 'cod']),
  restaurantId: z.string().uuid().nullish().transform((v) => v ?? undefined),
  stripePaymentIntentId: z.string().nullish().transform((v) => v ?? undefined),
}).superRefine((data, ctx) => {
  if (data.type === 'delivery' && data.paymentMethod !== 'cod') {
    ctx.addIssue({
      code: 'custom',
      message: 'Delivery orders are paid cash on delivery only',
      path: ['paymentMethod'],
    });
  }
  if (data.type !== 'delivery' && data.paymentMethod === 'cod') {
    ctx.addIssue({
      code: 'custom',
      message: 'Cash on delivery is only available for delivery',
      path: ['paymentMethod'],
    });
  }
});

export const orderItemAdjustmentSchema = z.object({
  action: z.literal('adjust-item'),
  itemId: z.string().min(1),
  adjustment: z.enum(['returned', 'comped', 'none']),
  note: z.string().max(300).optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'out-for-delivery',
    'delivered',
    'completed',
    'cancelled',
  ]),
  note: z.string().optional(),
});

export const menuItemSchema = z.object({
  categoryId: z.string(),
  subcategoryId: z.string().optional(),
  name: z.string().min(2),
  description: z.string().min(10),
  image: z.string().url().or(z.literal('')),
  basePrice: z.number().int().min(0),
  isAvailable: z.boolean(),
  isPopular: z.boolean(),
  isFeatured: z.boolean(),
  prepTimeMinutes: z.number().int().min(1),
  tags: z.array(z.string()),
  discountPercent: z.number().min(0).max(100).optional(),
});

export const ingredientSchema = z.object({
  name: z.string().min(2),
  unit: z.string().min(1),
  unitKind: z.enum(['weight', 'piece', 'volume']).optional(),
  quantity: z.number().min(0),
  minStock: z.number().min(0),
  expiryDate: z.string().optional(),
  supplier: z.string().optional(),
});

export const couponSchema = z
  .object({
    code: z.string().min(3).max(20),
    description: z.string().min(5),
    discountType: z.enum(['percentage', 'fixed']),
    discountValue: z.number().min(1),
    minOrderAmount: z.number().min(0),
    maxUses: z.number().int().min(1),
    isActive: z.boolean(),
    expiresAt: z.string().min(1, 'Expiry date is required'),
  })
  .superRefine((data, ctx) => {
    if (data.discountType === 'percentage' && data.discountValue > 100) {
      ctx.addIssue({
        code: 'custom',
        message: 'Percentage discount cannot exceed 100',
        path: ['discountValue'],
      });
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
