import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyScannedPayload, formatSymbologyLabel } from '../src/lib/scanResult.ts';

test('HTTPS URL is classified safely with hostname and non-trust warning', () => {
  const res = classifyScannedPayload('https://qrscanx.barakwebsoft.com/barcode-generator/?test=1');
  assert.equal(res.kind, 'url');
  assert.equal(res.hostname, 'qrscanx.barakwebsoft.com');
  assert.equal(res.isHttps, true);
  assert.equal(res.safeUrl, 'https://qrscanx.barakwebsoft.com/barcode-generator/?test=1');
  assert.match(res.warning, /does not guarantee/i);
});

test('HTTP URL is classified with unencrypted HTTP warning', () => {
  const res = classifyScannedPayload('http://example.com');
  assert.equal(res.kind, 'url');
  assert.equal(res.isHttps, false);
  assert.match(res.warning, /unencrypted HTTP/i);
});

test('Unsafe URI schemes are blocked and never exposed as safeUrl', () => {
  for (const payload of [
    'javascript:alert(1)',
    'JAVASCRIPT:void(0)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
  ]) {
    const res = classifyScannedPayload(payload);
    assert.equal(res.safeUrl, undefined, `must block ${payload}`);
    assert.equal(res.isUnsafeScheme, true, `must flag unsafe ${payload}`);
    assert.equal(res.kind, 'text');
  }
});

test('UPI, Wi-Fi, vCard, Email, Phone, SMS, and Plain Text classify accurately', () => {
  const upi = classifyScannedPayload('upi://pay?pa=store@bank&pn=Store');
  assert.equal(upi.kind, 'upi');
  assert.equal(upi.safeUrl, undefined);
  assert.match(upi.warning, /never opened automatically/i);

  assert.equal(classifyScannedPayload('WIFI:T:WPA;S:Guest;P:pass1234;;').kind, 'wifi');
  assert.equal(classifyScannedPayload('BEGIN:VCARD\nVERSION:3.0\nFN:Asha\nEND:VCARD').kind, 'vcard');
  assert.equal(classifyScannedPayload('mailto:test@example.com').kind, 'email');
  assert.equal(classifyScannedPayload('tel:+919876543210').kind, 'phone');
  assert.equal(classifyScannedPayload('smsto:+919876543210:Hello').kind, 'sms');
  assert.equal(classifyScannedPayload('8901030865421').kind, 'text');
});

test('Symbology label formatter maps ZXing names cleanly', () => {
  assert.equal(formatSymbologyLabel('QR_CODE'), 'QR Code');
  assert.equal(formatSymbologyLabel('EAN_13'), 'EAN-13');
  assert.equal(formatSymbologyLabel('CODE_128'), 'Code 128');
  assert.equal(formatSymbologyLabel('CUSTOM_CODE'), 'CUSTOM CODE');
});
