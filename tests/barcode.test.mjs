import test from 'node:test';
import assert from 'node:assert/strict';
import JsBarcode from 'jsbarcode';
import {
  BARCODE_FORMATS,
  computeMod10CheckDigit,
  validateBarcodeInput,
} from '../src/lib/barcode.ts';

test('GS1 Modulo-10 check digit calculation matches known standards', () => {
  assert.equal(computeMod10CheckDigit('590123412345'), 7); // EAN-13
  assert.equal(computeMod10CheckDigit('9638507'), 4);      // EAN-8
  assert.equal(computeMod10CheckDigit('03600029145'), 2);  // UPC-A
  assert.equal(computeMod10CheckDigit('1001234567890'), 2); // ITF-14
});

test('EAN-13 auto-calculates check digit and rejects mismatches or wrong lengths', () => {
  const auto = validateBarcodeInput('EAN13', '590123412345');
  assert.equal(auto.valid, true);
  assert.equal(auto.normalizedValue, '5901234123457');

  const ok = validateBarcodeInput('EAN13', '5901234123457');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedValue, '5901234123457');

  const badCheck = validateBarcodeInput('EAN13', '5901234123450');
  assert.equal(badCheck.valid, false);
  assert.match(badCheck.error, /Expected 7/);

  assert.equal(validateBarcodeInput('EAN13', '12345').valid, false);
  assert.equal(validateBarcodeInput('EAN13', '59012341234A').valid, false);
});

test('EAN-8, UPC-A, and ITF-14 validation rules work correctly', () => {
  assert.equal(validateBarcodeInput('EAN8', '9638507').normalizedValue, '96385074');
  assert.equal(validateBarcodeInput('EAN8', '96385079').valid, false);

  assert.equal(validateBarcodeInput('UPC', '03600029145').normalizedValue, '036000291452');
  assert.equal(validateBarcodeInput('UPC', '036000291459').valid, false);

  assert.equal(validateBarcodeInput('ITF14', '1001234567890').normalizedValue, '10012345678902');
  assert.equal(validateBarcodeInput('ITF14', '10012345678905').valid, false);
});

test('Code 128, Code 39, Codabar, and MSI validate character sets', () => {
  assert.equal(validateBarcodeInput('CODE128', 'QRSCANX-10042').valid, true);
  assert.equal(validateBarcodeInput('CODE128', 'héllo').valid, false);
  assert.equal(validateBarcodeInput('CODE128', '').valid, false);

  const c39 = validateBarcodeInput('CODE39', 'item-12');
  assert.equal(c39.valid, true);
  assert.equal(c39.normalizedValue, 'ITEM-12');
  assert.equal(validateBarcodeInput('CODE39', 'BAD_CHAR!').valid, false);

  assert.equal(validateBarcodeInput('codabar', 'A12345B').valid, true);
  assert.equal(validateBarcodeInput('codabar', 'XYZ123').valid, false);

  assert.equal(validateBarcodeInput('MSI', '12345678').valid, true);
  assert.equal(validateBarcodeInput('MSI', '1234AB').valid, false);
});

test('All 8 supported sample values encode cleanly via JsBarcode', () => {
  for (const fmt of BARCODE_FORMATS) {
    const check = validateBarcodeInput(fmt.id, fmt.sampleValue);
    assert.equal(check.valid, true, `${fmt.id} sample should be valid`);
    const target = {};
    JsBarcode(target, check.normalizedValue, { format: fmt.id });
    assert.ok(Array.isArray(target.encodings) && target.encodings.length > 0, `${fmt.id} should produce encodings`);
  }
});
