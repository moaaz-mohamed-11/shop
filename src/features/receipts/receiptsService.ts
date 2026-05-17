import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { formatPrice } from '@utils/format';
import { SUPPORTED_CURRENCIES } from '@constants/currency';
import type { CurrencyCode } from '@features/locale/localeSlice';
import type { OrderWithItems } from '@/types/order';

/** A receipt shows the amounts in the currency the order was stored in. */
function orderCurrency(code: string): CurrencyCode {
  return (SUPPORTED_CURRENCIES as string[]).includes(code) ? (code as CurrencyCode) : 'USD';
}

function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function renderReceiptHtml(order: OrderWithItems, brand: string = 'expo-shop'): string {
  // Show every amount in the order's own currency (target === base → no conversion).
  const cur = orderCurrency(order.currency);
  const money = (amount: number) => formatPrice(amount, cur, 'en', cur);
  const rows = order.items
    .map(
      (it) => `
        <tr>
          <td>${escapeHtml(it.name)}</td>
          <td class="num">${escapeHtml(it.quantity)}</td>
          <td class="num">${escapeHtml(money(it.unit_price))}</td>
          <td class="num">${escapeHtml(money(it.unit_price * it.quantity))}</td>
        </tr>`,
    )
    .join('');

  const a = order.shipping_address;
  const addressLines = [
    a.name,
    a.line1,
    a.line2,
    [a.city, a.region, a.postal_code].filter(Boolean).join(', '),
    a.country,
    a.phone,
  ]
    .filter(Boolean)
    .map((line) => `<div>${escapeHtml(line)}</div>`)
    .join('');

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Receipt ${escapeHtml(order.id)}</title>
    <style>
      :root { color-scheme: light; }
      * { box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111; padding: 32px; }
      header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
      h1 { margin: 0 0 4px 0; font-size: 24px; }
      .muted { color: #666; font-size: 12px; }
      .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #ede7f6; color: #6750a4; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 24px 0; }
      .card { border: 1px solid #e5e5e5; border-radius: 12px; padding: 16px; }
      .card h2 { margin: 0 0 8px 0; font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { padding: 10px 8px; text-align: left; border-bottom: 1px solid #eee; font-size: 13px; }
      th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #666; background: #fafafa; }
      td.num, th.num { text-align: right; }
      .totals { margin-top: 16px; margin-left: auto; width: 280px; }
      .totals .row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
      .totals .row.total { border-top: 1px solid #ddd; margin-top: 6px; padding-top: 12px; font-weight: 700; font-size: 18px; color: #6750a4; }
      footer { margin-top: 40px; text-align: center; color: #888; font-size: 11px; }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>${escapeHtml(brand)}</h1>
        <div class="muted">Order receipt</div>
      </div>
      <div style="text-align:right">
        <div class="badge">${escapeHtml(order.status)}</div>
        <div class="muted" style="margin-top:6px">#${escapeHtml(order.id.slice(0, 8).toUpperCase())}</div>
        <div class="muted">${escapeHtml(formatDateTime(order.created_at))}</div>
      </div>
    </header>

    <div class="grid">
      <div class="card">
        <h2>Ship to</h2>
        ${addressLines}
      </div>
      <div class="card">
        <h2>Payment</h2>
        <div>${escapeHtml(order.payment_method ?? '—')}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th class="num">Qty</th>
          <th class="num">Unit</th>
          <th class="num">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <div class="totals">
      <div class="row">
        <span>Subtotal</span>
        <span>${escapeHtml(money(order.subtotal))}</span>
      </div>
      ${
        order.tax > 0
          ? `<div class="row"><span>Tax</span><span>${escapeHtml(money(order.tax))}</span></div>`
          : ''
      }
      <div class="row total">
        <span>Total</span>
        <span>${escapeHtml(money(order.total))}</span>
      </div>
    </div>

    <footer>
      Thank you for shopping with ${escapeHtml(brand)}.
    </footer>
  </body>
</html>`;
}

/**
 * Renders the receipt to a PDF on disk and opens the share sheet.
 * Returns the file URI even if sharing isn't available.
 */
export async function exportReceiptPdf(order: OrderWithItems): Promise<string> {
  const html = renderReceiptHtml(order);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Order ${order.id.slice(0, 8).toUpperCase()} receipt`,
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
}
