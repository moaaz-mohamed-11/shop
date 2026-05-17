import type { LocaleNamespace } from '@i18n/types';

/** Scanner / store locator / shared component strings. Populated during screen translation. */
export const misc: LocaleNamespace = {
  en: {
    // Scanner
    scanner_no_product_match: 'No product matches "{{code}}".',
    scanner_permission_title: 'Camera access needed',
    scanner_permission_body:
      'We use the camera to scan product barcodes and look them up in the catalog.',
    scanner_grant_access: 'Grant access',
    scanner_open_settings: 'Open settings',
    scanner_align_hint: 'Align a barcode inside the frame',
    scanner_looking_up: 'Looking up…',
    // Store locator
    store_hours: 'Hours: {{hours}}',
    store_phone: 'Phone: {{phone}}',
    store_call: 'Call',
    store_directions: 'Directions',
    // Low battery banner
    battery_low: 'Battery low — background updates paused',
    battery_low_pct: 'Battery low ({{pct}}) — background updates paused',
    battery_low_power_mode: 'Low Power Mode — background updates paused',
  },
  ar: {
    // Scanner
    scanner_no_product_match: 'لا يوجد منتج يطابق "{{code}}".',
    scanner_permission_title: 'مطلوب الوصول إلى الكاميرا',
    scanner_permission_body:
      'نستخدم الكاميرا لمسح الباركود الخاص بالمنتجات والبحث عنها في الكتالوج.',
    scanner_grant_access: 'منح الإذن',
    scanner_open_settings: 'فتح الإعدادات',
    scanner_align_hint: 'حاذِ الباركود داخل الإطار',
    scanner_looking_up: 'جارٍ البحث…',
    // Store locator
    store_hours: 'ساعات العمل: {{hours}}',
    store_phone: 'الهاتف: {{phone}}',
    store_call: 'اتصال',
    store_directions: 'الاتجاهات',
    // Low battery banner
    battery_low: 'البطارية منخفضة — تم إيقاف التحديثات في الخلفية',
    battery_low_pct: 'البطارية منخفضة ({{pct}}) — تم إيقاف التحديثات في الخلفية',
    battery_low_power_mode: 'وضع توفير الطاقة — تم إيقاف التحديثات في الخلفية',
  },
};
