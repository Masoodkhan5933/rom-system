import { formatPrice, siteConfig } from '@/lib/config';
import type { Order } from '@/types';

function esc(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function paymentLabel(method: string) {
  if (method === 'cod') return 'Cash on delivery';
  if (method === 'card') return 'Card';
  if (method === 'cash') return 'Cash';
  return method;
}

export async function printOrderReceipt(order: Order) {
  const popup = window.open('', '_blank', 'width=320,height=800');
  if (!popup) {
    throw new Error('Allow pop-ups to print the receipt');
  }

  let name = order.restaurantName || siteConfig.name;
  let address = siteConfig.address;
  let phone = siteConfig.phone;
  let email = siteConfig.email;
  try {
    const [settingsRes, restaurantsRes] = await Promise.all([
      fetch('/api/settings?resource=settings'),
      fetch('/api/restaurants'),
    ]);
    const settingsData = await settingsRes.json();
    const restaurantsData = await restaurantsRes.json();
    const restaurant = (restaurantsData.restaurants ?? []).find(
      (row: { id: string; name?: string; address?: string; phone?: string; email?: string; city?: string }) =>
        row.id === order.restaurantId,
    );
    if (restaurant?.name) name = restaurant.name;
    if (restaurant?.address) {
      address = [restaurant.address, restaurant.city].filter(Boolean).join(', ');
    } else if (settingsData.settings?.address) {
      address = settingsData.settings.address;
    }
    phone = restaurant?.phone || settingsData.settings?.phone || phone;
    email = restaurant?.email || settingsData.settings?.email || email;
    if (!restaurant?.name && settingsData.settings?.name) name = settingsData.settings.name;
  } catch {
    /* keep the names already on the order */
  }

  const paid = order.paymentStatus === 'paid';
  const taxable = Math.max(0, order.subtotal - order.discount);
  const taxPercent = taxable > 0 && order.tax > 0 ? Math.round((order.tax / taxable) * 100) : null;

  const lines = order.items
    .map((item) => {
      const tag =
        item.adjustment === 'returned' ? 'Returned' : item.adjustment === 'comped' ? 'Free' : '';
      const note = [item.notes, item.adjustmentNote, tag].filter(Boolean).join(' · ');
      return `<tr>
        <td>${item.quantity} x ${esc(item.name)}${item.sizeName ? ` (${esc(item.sizeName)})` : ''}${note ? `<div class="muted">${esc(note)}</div>` : ''}</td>
        <td class="right">${formatPrice(item.subtotal)}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${esc(order.orderNumber)}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; }
    body {
      width: 72mm;
      margin: 0 auto;
      color: #111;
      font-family: "Courier New", Courier, monospace;
      font-size: 12px;
      line-height: 1.35;
    }
    h1 { font-size: 16px; margin: 0; letter-spacing: 0.5px; }
    .center { text-align: center; }
    .muted { font-size: 11px; }
    .rule { border: 0; border-top: 1px dashed #111; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 3px 0; vertical-align: top; }
    .right { text-align: right; white-space: nowrap; padding-left: 8px; }
    .grand td { font-size: 14px; font-weight: 700; padding-top: 6px; }
    .stamp {
      display: inline-block;
      margin: 8px 0;
      padding: 4px 10px;
      border: 3px solid;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 2px;
      transform: rotate(-8deg);
    }
    .paid { color: #067a3a; border-color: #067a3a; }
    .unpaid { color: #c41616; border-color: #c41616; }
    @media print { body { width: 72mm; } }
  </style>
</head>
<body>
  <div class="center">
    <h1>${esc(name)}</h1>
    <p class="muted">${esc(address)}<br/>${esc(phone)}${email ? `<br/>${esc(email)}` : ''}</p>
    <p><strong>RECEIPT</strong></p>
  </div>
  <hr class="rule" />
  <p>
    <strong>${esc(order.orderNumber)}</strong><br/>
    ${esc(new Date().toLocaleString())}<br/>
    ${esc(order.type)}${order.tableNumber ? ` · Table ${esc(order.tableNumber)}` : ''}<br/>
    ${esc(order.customerName)}<br/>
    ${esc(order.customerPhone)}<br/>
    Pay by ${esc(paymentLabel(order.paymentMethod))}
  </p>
  <div class="center">
    <div class="stamp ${paid ? 'paid' : 'unpaid'}">${paid ? 'PAID' : 'NOT PAID'}</div>
  </div>
  <hr class="rule" />
  <table>${lines}</table>
  <hr class="rule" />
  <table>
    <tr><td>Subtotal</td><td class="right">${formatPrice(order.subtotal)}</td></tr>
    ${order.discount > 0 ? `<tr><td>Discount${order.couponCode ? ` (${esc(order.couponCode)})` : ''}</td><td class="right">-${formatPrice(order.discount)}</td></tr>` : ''}
    ${order.tax > 0 ? `<tr><td>Tax${taxPercent != null ? ` (${taxPercent}%)` : ''}</td><td class="right">${formatPrice(order.tax)}</td></tr>` : ''}
    ${order.deliveryFee > 0 ? `<tr><td>Delivery</td><td class="right">${formatPrice(order.deliveryFee)}</td></tr>` : ''}
    <tr class="grand"><td>TOTAL</td><td class="right">${formatPrice(order.total)}</td></tr>
  </table>
  ${order.notes ? `<p class="muted">Note: ${esc(order.notes)}</p>` : ''}
  <hr class="rule" />
  <div class="center">
    <p>Thank you for dining with us.</p>
    <p>Please visit again.</p>
    <p><strong>${esc(name)}</strong></p>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
}
