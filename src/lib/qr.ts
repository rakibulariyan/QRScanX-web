export type QrType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'phone'
  | 'sms'
  | 'upi';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface QrFormState {
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
  vcardFirstName: string;
  vcardLastName: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardOrg: string;
  vcardTitle: string;
  vcardWebsite: string;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  phone: string;
  smsPhone: string;
  smsMessage: string;
  upiVpa: string;
  upiName: string;
  upiAmount: string;
  upiNote: string;
}

export interface QrBuildResult {
  valid: boolean;
  payload: string;
  error?: string;
}

export const DEFAULT_QR_FORM: QrFormState = {
  url: 'https://qrscanx.barakwebsoft.com',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  vcardFirstName: '',
  vcardLastName: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardWebsite: '',
  emailTo: '',
  emailSubject: '',
  emailBody: '',
  phone: '',
  smsPhone: '',
  smsMessage: '',
  upiVpa: '',
  upiName: '',
  upiAmount: '',
  upiNote: '',
};

/** Escapes special characters in Wi-Fi QR fields per ZXing specification. */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

/** Escapes special characters for vCard 3.0 text properties. */
export function escapeVcardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Validates and normalizes a user-entered website URL.
 * Only http:// and https:// schemes are accepted.
 */
export function validateHttpUrl(raw: string): { valid: boolean; value: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, value: '', error: 'Enter a website URL.' };
  }

  // Reject dangerous or non-web schemes explicitly
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') {
      return {
        valid: false,
        value: '',
        error: `Unsupported URL scheme "${scheme}:". Use http:// or https://.`,
      };
    }
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, value: '', error: 'Only http:// and https:// URLs are supported.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      if (parsed.hostname !== 'localhost') {
        return { valid: false, value: '', error: 'Enter a valid domain name (e.g. example.com).' };
      }
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: '', error: 'Enter a valid website URL.' };
  }
}

/** Safe URL checker for rendering clickable external links. */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s\-().]{5,24}$/;
const UPI_VPA_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

export function buildQrPayload(type: QrType, form: QrFormState): QrBuildResult {
  switch (type) {
    case 'url': {
      const res = validateHttpUrl(form.url);
      return { valid: res.valid, payload: res.value, error: res.error };
    }

    case 'text': {
      const value = form.text.trim();
      if (!value) {
        return { valid: false, payload: '', error: 'Enter text to encode in the QR code.' };
      }
      if (value.length > 2000) {
        return {
          valid: false,
          payload: '',
          error: 'Keep plain text under 2,000 characters for reliable scanning.',
        };
      }
      return { valid: true, payload: value };
    }

    case 'wifi': {
      const ssid = form.wifiSsid.trim();
      if (!ssid) {
        return { valid: false, payload: '', error: 'Enter the Wi-Fi network name (SSID).' };
      }
      if (form.wifiEncryption !== 'nopass' && !form.wifiPassword) {
        return {
          valid: false,
          payload: '',
          error: 'Enter the Wi-Fi password or select "No Password (Open)".',
        };
      }
      if (form.wifiEncryption === 'WPA' && form.wifiPassword.length < 8) {
        return {
          valid: false,
          payload: '',
          error: 'WPA/WPA2/WPA3 passwords are typically at least 8 characters.',
        };
      }
      const parts = [
        `T:${form.wifiEncryption}`,
        `S:${escapeWifiValue(ssid)}`,
      ];
      if (form.wifiEncryption !== 'nopass') {
        parts.push(`P:${escapeWifiValue(form.wifiPassword)}`);
      }
      if (form.wifiHidden) {
        parts.push('H:true');
      }
      return { valid: true, payload: `WIFI:${parts.join(';')};;` };
    }

    case 'vcard': {
      const first = form.vcardFirstName.trim();
      const last = form.vcardLastName.trim();
      const fullName = `${first} ${last}`.trim();
      const phone = form.vcardPhone.trim();
      const email = form.vcardEmail.trim();
      const org = form.vcardOrg.trim();
      const title = form.vcardTitle.trim();
      const website = form.vcardWebsite.trim();

      if (!fullName && !org) {
        return { valid: false, payload: '', error: 'Enter at least a name or organization.' };
      }
      if (email && !EMAIL_PATTERN.test(email)) {
        return { valid: false, payload: '', error: 'Enter a valid contact email address.' };
      }
      if (phone && !PHONE_PATTERN.test(phone)) {
        return { valid: false, payload: '', error: 'Enter a valid contact phone number.' };
      }
      let normalizedSite = '';
      if (website) {
        const checked = validateHttpUrl(website);
        if (!checked.valid) {
          return { valid: false, payload: '', error: `Website: ${checked.error}` };
        }
        normalizedSite = checked.value;
      }

      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVcardValue(last)};${escapeVcardValue(first)};;;`,
        `FN:${escapeVcardValue(fullName || org)}`,
      ];
      if (org) lines.push(`ORG:${escapeVcardValue(org)}`);
      if (title) lines.push(`TITLE:${escapeVcardValue(title)}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone.replace(/[^\d+]/g, '')}`);
      if (email) lines.push(`EMAIL:${escapeVcardValue(email)}`);
      if (normalizedSite) lines.push(`URL:${escapeVcardValue(normalizedSite)}`);
      lines.push('END:VCARD');

      return { valid: true, payload: lines.join('\r\n') };
    }

    case 'email': {
      const to = form.emailTo.trim();
      if (!to || !EMAIL_PATTERN.test(to)) {
        return { valid: false, payload: '', error: 'Enter a valid recipient email address.' };
      }
      const params = new URLSearchParams();
      if (form.emailSubject.trim()) params.set('subject', form.emailSubject.trim());
      if (form.emailBody.trim()) params.set('body', form.emailBody.trim());
      const query = params.toString().replace(/\+/g, '%20');
      return { valid: true, payload: query ? `mailto:${to}?${query}` : `mailto:${to}` };
    }

    case 'phone': {
      const raw = form.phone.trim();
      if (!raw || !PHONE_PATTERN.test(raw)) {
        return {
          valid: false,
          payload: '',
          error: 'Enter a valid phone number (include country code if needed).',
        };
      }
      const cleaned = raw.replace(/[^\d+]/g, '');
      return { valid: true, payload: `tel:${cleaned}` };
    }

    case 'sms': {
      const raw = form.smsPhone.trim();
      if (!raw || !PHONE_PATTERN.test(raw)) {
        return { valid: false, payload: '', error: 'Enter a valid recipient phone number.' };
      }
      const cleaned = raw.replace(/[^\d+]/g, '');
      const message = form.smsMessage.trim();
      return { valid: true, payload: message ? `smsto:${cleaned}:${message}` : `smsto:${cleaned}` };
    }

    case 'upi': {
      const vpa = form.upiVpa.trim();
      if (!vpa || !UPI_VPA_PATTERN.test(vpa)) {
        return {
          valid: false,
          payload: '',
          error: 'Enter a valid UPI ID (for example: name@bank).',
        };
      }
      const params = new URLSearchParams();
      params.set('pa', vpa);
      if (form.upiName.trim()) {
        params.set('pn', form.upiName.trim());
      }
      const amountRaw = form.upiAmount.trim();
      if (amountRaw) {
        if (!/^\d+(\.\d{1,2})?$/.test(amountRaw)) {
          return {
            valid: false,
            payload: '',
            error: 'Amount must be a positive number with up to 2 decimals.',
          };
        }
        const num = Number(amountRaw);
        if (!Number.isFinite(num) || num <= 0 || num > 100000) {
          return {
            valid: false,
            payload: '',
            error: 'Enter an amount between 0.01 and 100,000 INR.',
          };
        }
        params.set('am', num.toFixed(2));
        params.set('cu', 'INR');
      }
      if (form.upiNote.trim()) {
        params.set('tn', form.upiNote.trim().slice(0, 80));
      }
      return { valid: true, payload: `upi://pay?${params.toString()}` };
    }
  }
}

function relativeLuminance(hex: string): number | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG contrast ratio between foreground and background hex colors (1 to 21). */
export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  if (l1 === null || l2 === null) return 21;
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

/** Returns true when foreground is noticeably brighter than background (inverted QR risk). */
export function isInvertedQrColors(fgHex: string, bgHex: string): boolean {
  const fg = relativeLuminance(fgHex);
  const bg = relativeLuminance(bgHex);
  if (fg === null || bg === null) return false;
  return fg > bg;
}
