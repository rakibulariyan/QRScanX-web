export type BarcodeFormatId =
  | 'CODE128'
  | 'CODE39'
  | 'EAN13'
  | 'EAN8'
  | 'UPC'
  | 'ITF14'
  | 'codabar'
  | 'MSI';

export interface BarcodeFormatMeta {
  id: BarcodeFormatId;
  label: string;
  shortLabel: string;
  description: string;
  placeholder: string;
  sampleValue: string;
  isRetailGs1: boolean;
  ruleHint: string;
}

export const BARCODE_FORMATS: BarcodeFormatMeta[] = [
  {
    id: 'CODE128',
    label: 'Code 128',
    shortLabel: 'Code 128',
    description: 'High-density alphanumeric barcode widely used in shipping, logistics, and internal labels.',
    placeholder: 'QRSCANX-10042',
    sampleValue: 'QRSCANX-10042',
    isRetailGs1: false,
    ruleHint: 'Supports standard ASCII characters (letters, numbers, punctuation).',
  },
  {
    id: 'CODE39',
    label: 'Code 39',
    shortLabel: 'Code 39',
    description: 'Industrial alphanumeric symbology compatible with legacy barcode scanners.',
    placeholder: 'ITEM-1234',
    sampleValue: 'ITEM-1234',
    isRetailGs1: false,
    ruleHint: 'Uppercase A–Z, digits 0–9, space, and - . $ / + %',
  },
  {
    id: 'EAN13',
    label: 'EAN-13',
    shortLabel: 'EAN-13',
    description: '13-digit retail barcode standard used globally for point-of-sale products.',
    placeholder: '5901234123457',
    sampleValue: '5901234123457',
    isRetailGs1: true,
    ruleHint: 'Enter 12 digits (check digit auto-added) or 13 digits with a valid check digit.',
  },
  {
    id: 'EAN8',
    label: 'EAN-8',
    shortLabel: 'EAN-8',
    description: 'Compact 8-digit retail barcode suited for small packages.',
    placeholder: '96385074',
    sampleValue: '96385074',
    isRetailGs1: true,
    ruleHint: 'Enter 7 digits (check digit auto-added) or 8 digits with a valid check digit.',
  },
  {
    id: 'UPC',
    label: 'UPC-A',
    shortLabel: 'UPC-A',
    description: '12-digit retail barcode commonly used across North America.',
    placeholder: '036000291452',
    sampleValue: '036000291452',
    isRetailGs1: true,
    ruleHint: 'Enter 11 digits (check digit auto-added) or 12 digits with a valid check digit.',
  },
  {
    id: 'ITF14',
    label: 'ITF-14',
    shortLabel: 'ITF-14',
    description: '14-digit carton and outer shipping case barcode format.',
    placeholder: '10012345678902',
    sampleValue: '10012345678902',
    isRetailGs1: true,
    ruleHint: 'Enter 13 digits (check digit auto-added) or 14 digits with a valid check digit.',
  },
  {
    id: 'codabar',
    label: 'Codabar',
    shortLabel: 'Codabar',
    description: 'Self-checking numeric format often seen in libraries, labs, and courier slips.',
    placeholder: 'A123456B',
    sampleValue: 'A123456B',
    isRetailGs1: false,
    ruleHint: 'Digits 0–9 and - $ : / . + (optional A–D start/stop characters).',
  },
  {
    id: 'MSI',
    label: 'MSI Plessey',
    shortLabel: 'MSI',
    description: 'Numeric barcode format used primarily for warehouse shelf tags and stock labels.',
    placeholder: '12345678',
    sampleValue: '12345678',
    isRetailGs1: false,
    ruleHint: 'Digits 0–9 only.',
  },
];

export function getBarcodeFormatMeta(id: BarcodeFormatId): BarcodeFormatMeta {
  return BARCODE_FORMATS.find((f) => f.id === id) ?? BARCODE_FORMATS[0];
}

/**
 * Computes the standard GS1 Modulo-10 check digit for EAN-13, EAN-8, UPC-A, and ITF-14.
 * Expects only digits representing the data body (without the check digit).
 */
export function computeMod10CheckDigit(bodyDigits: string): number {
  if (!/^\d+$/.test(bodyDigits)) {
    throw new Error('Body must contain digits only.');
  }
  let sum = 0;
  // Walk right-to-left: rightmost body digit has weight 3, alternating 3 and 1
  for (let i = 0; i < bodyDigits.length; i++) {
    const digit = Number(bodyDigits[bodyDigits.length - 1 - i]);
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

export interface BarcodeValidationResult {
  valid: boolean;
  normalizedValue: string;
  checkDigitInfo?: string;
  error?: string;
}

function validateFixedMod10(
  raw: string,
  bodyLength: number,
  label: string,
): BarcodeValidationResult {
  const digits = raw.replace(/\s+/g, '');
  if (!digits) {
    return { valid: false, normalizedValue: '', error: `Enter ${bodyLength} or ${bodyLength + 1} digits for ${label}.` };
  }
  if (!/^\d+$/.test(digits)) {
    return { valid: false, normalizedValue: '', error: `${label} accepts digits 0–9 only.` };
  }
  if (digits.length === bodyLength) {
    const cd = computeMod10CheckDigit(digits);
    return {
      valid: true,
      normalizedValue: `${digits}${cd}`,
      checkDigitInfo: `Auto-calculated check digit: ${cd}`,
    };
  }
  if (digits.length === bodyLength + 1) {
    const body = digits.slice(0, bodyLength);
    const provided = Number(digits[bodyLength]);
    const expected = computeMod10CheckDigit(body);
    if (provided !== expected) {
      return {
        valid: false,
        normalizedValue: '',
        error: `Invalid ${label} check digit (${provided}). Expected ${expected} for ${body}.`,
      };
    }
    return {
      valid: true,
      normalizedValue: digits,
      checkDigitInfo: `Verified check digit: ${expected}`,
    };
  }
  return {
    valid: false,
    normalizedValue: '',
    error: `${label} requires ${bodyLength} digits (auto check digit) or ${bodyLength + 1} digits. You entered ${digits.length}.`,
  };
}

export function validateBarcodeInput(
  format: BarcodeFormatId,
  rawValue: string,
): BarcodeValidationResult {
  const trimmed = rawValue.trim();

  switch (format) {
    case 'CODE128': {
      if (!trimmed) {
        return { valid: false, normalizedValue: '', error: 'Enter text or digits for Code 128.' };
      }
      if (trimmed.length > 80) {
        return {
          valid: false,
          normalizedValue: '',
          error: 'Keep Code 128 content under 80 characters for reliable printing and scanning.',
        };
      }
      // Printable ASCII range 0x20 - 0x7E
      if (!/^[\x20-\x7E]+$/.test(trimmed)) {
        return {
          valid: false,
          normalizedValue: '',
          error: 'Code 128 supports standard printable ASCII characters only.',
        };
      }
      return { valid: true, normalizedValue: trimmed };
    }

    case 'CODE39': {
      if (!trimmed) {
        return { valid: false, normalizedValue: '', error: 'Enter content for Code 39.' };
      }
      const upper = trimmed.toUpperCase();
      if (upper.length > 48) {
        return {
          valid: false,
          normalizedValue: '',
          error: 'Keep Code 39 content under 48 characters so bars remain easy to scan.',
        };
      }
      if (!/^[A-Z0-9\-. $/+%]+$/.test(upper)) {
        return {
          valid: false,
          normalizedValue: '',
          error: 'Code 39 supports A–Z, 0–9, space, and - . $ / + % only.',
        };
      }
      return {
        valid: true,
        normalizedValue: upper,
        checkDigitInfo: upper !== trimmed ? 'Converted lowercase letters to uppercase for Code 39.' : undefined,
      };
    }

    case 'EAN13':
      return validateFixedMod10(trimmed, 12, 'EAN-13');

    case 'EAN8':
      return validateFixedMod10(trimmed, 7, 'EAN-8');

    case 'UPC':
      return validateFixedMod10(trimmed, 11, 'UPC-A');

    case 'ITF14':
      return validateFixedMod10(trimmed, 13, 'ITF-14');

    case 'codabar': {
      if (!trimmed) {
        return { valid: false, normalizedValue: '', error: 'Enter digits for Codabar.' };
      }
      const upper = trimmed.toUpperCase();
      if (upper.length > 40) {
        return { valid: false, normalizedValue: '', error: 'Keep Codabar content under 40 characters.' };
      }
      if (!/^[A-D]?[0-9\-$:/.+]+[A-D]?$/.test(upper)) {
        return {
          valid: false,
          normalizedValue: '',
          error: 'Codabar accepts digits 0–9 and - $ : / . + (with optional A–D start/stop symbols).',
        };
      }
      return { valid: true, normalizedValue: upper };
    }

    case 'MSI': {
      const digits = trimmed.replace(/\s+/g, '');
      if (!digits) {
        return { valid: false, normalizedValue: '', error: 'Enter digits for MSI Plessey.' };
      }
      if (!/^\d+$/.test(digits)) {
        return { valid: false, normalizedValue: '', error: 'MSI Plessey accepts digits 0–9 only.' };
      }
      if (digits.length > 32) {
        return { valid: false, normalizedValue: '', error: 'Keep MSI Plessey content under 32 digits.' };
      }
      return { valid: true, normalizedValue: digits };
    }
  }
}
