import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import {
  DEFAULT_QR_FORM,
  buildQrPayload,
  escapeWifiValue,
  getContrastRatio,
  isInvertedQrColors,
  validateHttpUrl,
} from '../src/lib/qr.ts';

test('URL validation accepts valid https/http and normalizes missing scheme', () => {
  const bare = validateHttpUrl('qrscanx.barakwebsoft.com');
  assert.equal(bare.valid, true);
  assert.equal(bare.value, 'https://qrscanx.barakwebsoft.com/');

  const http = validateHttpUrl('http://example.com/path?a=1');
  assert.equal(http.valid, true);
  assert.equal(http.value, 'http://example.com/path?a=1');
});

test('URL validation rejects dangerous schemes and invalid domains', () => {
  assert.equal(validateHttpUrl('javascript:alert(1)').valid, false);
  assert.equal(validateHttpUrl('data:text/html,<script>alert(1)</script>').valid, false);
  assert.equal(validateHttpUrl('not a url').valid, false);
  assert.equal(validateHttpUrl('').valid, false);
});

test('Wi-Fi QR escaping and payload structure match standard format', () => {
  assert.equal(escapeWifiValue('My;Net:Work\\Name"'), 'My\\;Net\\:Work\\\\Name\\"');

  const res = buildQrPayload('wifi', {
    ...DEFAULT_QR_FORM,
    wifiSsid: 'Office;5G',
    wifiPassword: 'StrongPassword:123',
    wifiEncryption: 'WPA',
    wifiHidden: true,
  });
  assert.equal(res.valid, true);
  assert.equal(res.payload, 'WIFI:T:WPA;S:Office\\;5G;P:StrongPassword\\:123;H:true;;');

  const shortPass = buildQrPayload('wifi', {
    ...DEFAULT_QR_FORM,
    wifiSsid: 'HomeNet',
    wifiPassword: '123',
    wifiEncryption: 'WPA',
  });
  assert.equal(shortPass.valid, false);

  const openNet = buildQrPayload('wifi', {
    ...DEFAULT_QR_FORM,
    wifiSsid: 'GuestWiFi',
    wifiEncryption: 'nopass',
  });
  assert.equal(openNet.valid, true);
  assert.equal(openNet.payload, 'WIFI:T:nopass;S:GuestWiFi;;');
});

test('vCard 3.0 payload validates fields and escapes delimiters', () => {
  const res = buildQrPayload('vcard', {
    ...DEFAULT_QR_FORM,
    vcardFirstName: 'Asha',
    vcardLastName: 'Rao',
    vcardOrg: 'Barak, Websoft',
    vcardPhone: '+91 98765 43210',
    vcardEmail: 'hello@example.com',
    vcardWebsite: 'qrscanx.barakwebsoft.com',
  });
  assert.equal(res.valid, true);
  assert.match(res.payload, /^BEGIN:VCARD\r\nVERSION:3\.0/);
  assert.match(res.payload, /N:Rao;Asha;;;/);
  assert.match(res.payload, /ORG:Barak\\, Websoft/);
  assert.match(res.payload, /TEL;TYPE=CELL:\+919876543210/);
  assert.match(res.payload, /END:VCARD$/);

  assert.equal(
    buildQrPayload('vcard', { ...DEFAULT_QR_FORM }).valid,
    false,
  );
});

test('Email, Phone, and SMS payloads format properly', () => {
  const email = buildQrPayload('email', {
    ...DEFAULT_QR_FORM,
    emailTo: 'support@example.com',
    emailSubject: 'QR Help',
    emailBody: 'Hello team',
  });
  assert.equal(email.valid, true);
  assert.equal(email.payload, 'mailto:support@example.com?subject=QR%20Help&body=Hello%20team');

  const phone = buildQrPayload('phone', {
    ...DEFAULT_QR_FORM,
    phone: '+91 (987) 654-3210',
  });
  assert.equal(phone.valid, true);
  assert.equal(phone.payload, 'tel:+919876543210');

  const sms = buildQrPayload('sms', {
    ...DEFAULT_QR_FORM,
    smsPhone: '+91 98765 43210',
    smsMessage: 'Hi there',
  });
  assert.equal(sms.valid, true);
  assert.equal(sms.payload, 'smsto:+919876543210:Hi there');
});

test('UPI payment QR validates VPA and amount bounds', () => {
  const valid = buildQrPayload('upi', {
    ...DEFAULT_QR_FORM,
    upiVpa: 'merchant@okaxis',
    upiName: 'Demo Store',
    upiAmount: '250.5',
    upiNote: 'Order 42',
  });
  assert.equal(valid.valid, true);
  assert.match(valid.payload, /^upi:\/\/pay\?/);
  assert.match(valid.payload, /pa=merchant%40okaxis/);
  assert.match(valid.payload, /am=250\.50/);
  assert.match(valid.payload, /cu=INR/);

  assert.equal(
    buildQrPayload('upi', { ...DEFAULT_QR_FORM, upiVpa: 'invalid-vpa' }).valid,
    false,
  );
  assert.equal(
    buildQrPayload('upi', { ...DEFAULT_QR_FORM, upiVpa: 'ok@bank', upiAmount: '-10' }).valid,
    false,
  );
  assert.equal(
    buildQrPayload('upi', { ...DEFAULT_QR_FORM, upiVpa: 'ok@bank', upiAmount: '999999' }).valid,
    false,
  );
});

test('Color contrast and inverted QR warnings work accurately', () => {
  assert.ok(getContrastRatio('#0B2239', '#FFFFFF') > 12);
  assert.ok(getContrastRatio('#CCCCCC', '#FFFFFF') < 3);
  assert.equal(isInvertedQrColors('#FFFFFF', '#031525'), true);
  assert.equal(isInvertedQrColors('#0B2239', '#FFFFFF'), false);
});

test('All 8 QR payload types render valid SVG matrices via qrcode library', async () => {
  const samples = [
    buildQrPayload('url', DEFAULT_QR_FORM),
    buildQrPayload('text', { ...DEFAULT_QR_FORM, text: 'QR ScanX Pro local test' }),
    buildQrPayload('wifi', { ...DEFAULT_QR_FORM, wifiSsid: 'TestWiFi', wifiPassword: 'password123' }),
    buildQrPayload('vcard', { ...DEFAULT_QR_FORM, vcardFirstName: 'Asha', vcardPhone: '+919876543210' }),
    buildQrPayload('email', { ...DEFAULT_QR_FORM, emailTo: 'a@example.com' }),
    buildQrPayload('phone', { ...DEFAULT_QR_FORM, phone: '+919876543210' }),
    buildQrPayload('sms', { ...DEFAULT_QR_FORM, smsPhone: '+919876543210', smsMessage: 'Hello' }),
    buildQrPayload('upi', { ...DEFAULT_QR_FORM, upiVpa: 'test@upi', upiAmount: '100' }),
  ];

  for (const sample of samples) {
    assert.equal(sample.valid, true);
    const svg = await QRCode.toString(sample.payload, { type: 'svg', errorCorrectionLevel: 'M' });
    assert.match(svg, /^<svg /);
    assert.match(svg, /<\/svg>\s*$/);
  }
});
