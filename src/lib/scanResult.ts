export type ScannedPayloadKind =
  | 'url'
  | 'wifi'
  | 'upi'
  | 'vcard'
  | 'email'
  | 'phone'
  | 'sms'
  | 'text';

export interface ClassifiedPayload {
  kind: ScannedPayloadKind;
  label: string;
  rawText: string;
  /** Strictly populated only for validated http: or https: URLs. */
  safeUrl?: string;
  hostname?: string;
  isHttps?: boolean;
  /** True when a dangerous or non-web URI scheme was detected. */
  isUnsafeScheme?: boolean;
  warning?: string;
}

const UNSAFE_SCHEMES = new Set([
  'javascript',
  'vbscript',
  'data',
  'file',
  'blob',
]);

/**
 * Classifies a decoded QR/barcode string safely without ever executing it
 * or opening external targets automatically.
 */
export function classifyScannedPayload(raw: string): ClassifiedPayload {
  const text = raw.trim();

  if (/^WIFI:/i.test(text)) {
    return {
      kind: 'wifi',
      label: 'Wi-Fi Network',
      rawText: raw,
    };
  }

  if (/^BEGIN:VCARD/i.test(text)) {
    return {
      kind: 'vcard',
      label: 'Contact (vCard)',
      rawText: raw,
    };
  }

  if (/^upi:\/\/pay\?/i.test(text)) {
    return {
      kind: 'upi',
      label: 'UPI Payment URI',
      rawText: raw,
      warning:
        'Payment links are never opened automatically. Verify the payee VPA, name, and amount inside your UPI app before paying.',
    };
  }

  if (/^mailto:/i.test(text)) {
    return {
      kind: 'email',
      label: 'Email',
      rawText: raw,
    };
  }

  if (/^tel:/i.test(text)) {
    return {
      kind: 'phone',
      label: 'Phone Number',
      rawText: raw,
    };
  }

  if (/^(smsto:|sms:)/i.test(text)) {
    return {
      kind: 'sms',
      label: 'SMS Message',
      rawText: raw,
    };
  }

  // Check explicit URI scheme first to block dangerous schemes clearly
  const schemeMatch = text.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (UNSAFE_SCHEMES.has(scheme)) {
      return {
        kind: 'text',
        label: 'Blocked Scheme (Text)',
        rawText: raw,
        isUnsafeScheme: true,
        warning: `Potentially unsafe URI scheme "${scheme}:" detected. It is displayed as plain text and will not be opened.`,
      };
    }

    if (scheme === 'http' || scheme === 'https') {
      try {
        const parsed = new URL(text);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          const isHttps = parsed.protocol === 'https:';
          return {
            kind: 'url',
            label: 'Website URL',
            rawText: raw,
            safeUrl: parsed.toString(),
            hostname: parsed.hostname,
            isHttps,
            warning: isHttps
              ? 'HTTPS encrypts the connection, but it does not guarantee a website is trustworthy. Check the hostname before opening.'
              : 'This link uses unencrypted HTTP. Verify the hostname carefully before opening.',
          };
        }
      } catch {
        // Fall through to plain text if malformed
      }
    }
  }

  return {
    kind: 'text',
    label: 'Plain Text',
    rawText: raw,
  };
}

/** Formats ZXing BarcodeFormat enum name cleanly for UI display. */
export function formatSymbologyLabel(rawFormatName: string): string {
  const map: Record<string, string> = {
    QR_CODE: 'QR Code',
    AZTEC: 'Aztec',
    DATA_MATRIX: 'Data Matrix',
    PDF_417: 'PDF417',
    EAN_13: 'EAN-13',
    EAN_8: 'EAN-8',
    UPC_A: 'UPC-A',
    UPC_E: 'UPC-E',
    CODE_128: 'Code 128',
    CODE_39: 'Code 39',
    CODE_93: 'Code 93',
    ITF: 'ITF',
    CODABAR: 'Codabar',
    RSS_14: 'RSS-14',
    RSS_EXPANDED: 'RSS Expanded',
  };
  return map[rawFormatName] ?? rawFormatName.replace(/_/g, ' ');
}
