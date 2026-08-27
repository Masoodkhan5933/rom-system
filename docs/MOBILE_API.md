# Mobile API Contract (`/api/v1`)

Base URL: `https://<your-host>/api/v1`

Auth: send Supabase access token as:

```
Authorization: Bearer <access_token>
```

Web browsers may rely on Supabase SSR cookies instead.

## Response envelope

```json
{
  "data": {},
  "error": null,
  "meta": {}
}
```

On failure: `data` is `null`, `error` is a string, HTTP status is non-2xx.

## Auth

| Method | Path | Body | Notes |
|--------|------|------|-------|
| POST | `/auth/login` | `{ email, password }` | Returns `user`, `accessToken`, `refreshToken` |
| POST | `/auth/signup` | `{ firstName, lastName, email, phone?, password, confirmPassword }` | Customer role |
| POST | `/auth/logout` | — | Clears session cookie |
| GET | `/auth/me` | — | Current user + accessToken |
| POST | `/auth/forgot-password` | `{ email }` | Sends Supabase recovery email |
| POST | `/auth/reset-password` | `{ password, confirmPassword }` | Requires recovery session |

## Menu

| Method | Path | Notes |
|--------|------|-------|
| GET | `/menu?categories=1&featured=1&search=` | Public |
| GET | `/menu/:id` | Public |
| POST | `/menu` | Manager+ |
| PATCH | `/menu/:id` | Manager+ |
| DELETE | `/menu/:id` | Manager+ |

## Orders & checkout

| Method | Path | Notes |
|--------|------|-------|
| GET | `/orders` | Customer: own; Staff: all. `?status=pending,preparing` |
| POST | `/orders` | Checkout payload (see schema) |
| GET | `/orders/:id` | Owner or staff |
| PATCH | `/orders/:id` | Staff: `{ status, note? }` |
| POST | `/checkout` | `action: create-payment-intent \| quote \|` full checkout |

### Checkout body (place order)

```json
{
  "type": "dine-in|takeaway|delivery",
  "customerName": "Alex Johnson",
  "customerEmail": "customer@demo.com",
  "customerPhone": "+15550101",
  "items": [{ "menuItemId": "...", "quantity": 1, "sizeId": null, "addonIds": [] }],
  "tableNumber": "5",
  "addressId": "...",
  "notes": "",
  "couponCode": "WELCOME20",
  "paymentMethod": "card|cash|cod|wallet",
  "stripePaymentIntentId": "pi_..."
}
```

## Customer

| Method | Path | Notes |
|--------|------|-------|
| GET | `/customer?resource=profile\|addresses\|favorites\|orders` | Auth required |
| POST | `/customer` | `{ action: "address" \| "favorite", ... }` |
| PATCH | `/customer` | Profile fields |
| DELETE | `/customer?addressId=` | Delete address |

## Staff / admin

| Method | Path | Notes |
|--------|------|-------|
| GET/POST/PATCH/DELETE | `/inventory` | Staff read / manager manage |
| GET/POST/PATCH/DELETE | `/users` | Admin+ |
| GET/POST/PATCH/DELETE | `/meta?resource=settings\|coupons\|analytics\|tables` | See route |

## Roles

`superadmin` | `admin` | `manager` | `waiter` | `kitchen` | `customer`

## Demo accounts

Password for all: `Demo1234!`

- `superadmin@demo.com`
- `admin@demo.com`
- `manager@demo.com`
- `waiter@demo.com`
- `kitchen@demo.com`
- `customer@demo.com`

## Realtime (optional for RN)

Subscribe to Supabase Realtime on `public.orders` and `public.restaurant_tables` using the same project credentials.
