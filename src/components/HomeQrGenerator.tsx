import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  Globe,
  IndianRupee,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Type,
  UserSquare2,
  Wifi,
} from 'lucide-react';
import {
  DEFAULT_QR_FORM,
  buildQrPayload,
  getContrastRatio,
  isInvertedQrColors,
  type ErrorCorrectionLevel,
  type QrFormState,
  type QrType,
  type WifiEncryption,
} from '../lib/qr';

interface Props {
  playStoreUrl?: string;
  playStoreIsLive?: boolean;
  initialType?: QrType;
  lockedType?: boolean;
}

const QR_TABS: Array<{ id: QrType; label: string; icon: typeof Globe }> = [
  { id: 'url', label: 'URL', icon: Globe },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'vcard', label: 'vCard', icon: UserSquare2 },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'upi', label: 'UPI', icon: IndianRupee },
];

const SIZE_OPTIONS = [
  { value: 256, label: '256 px' },
  { value: 512, label: '512 px' },
  { value: 1024, label: '1024 px' },
];

const ECC_OPTIONS: Array<{ value: ErrorCorrectionLevel; label: string; hint: string }> = [
  { value: 'L', label: 'L (7%)', hint: 'Smallest matrix' },
  { value: 'M', label: 'M (15%)', hint: 'Balanced default' },
  { value: 'Q', label: 'Q (25%)', hint: 'Print friendly' },
  { value: 'H', label: 'H (30%)', hint: 'Highest resilience' },
];

export default function HomeQrGenerator({
  playStoreUrl = '',
  playStoreIsLive = false,
  initialType = 'url',
  lockedType = false,
}: Props) {
  const [activeType, setActiveType] = useState<QrType>(initialType);
  const [form, setForm] = useState<QrFormState>(DEFAULT_QR_FORM);
  const [fgColor, setFgColor] = useState('#031525');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(512);
  const [ecc, setEcc] = useState<ErrorCorrectionLevel>('M');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [renderError, setRenderError] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [hasExported, setHasExported] = useState(false);

  const built = useMemo(() => buildQrPayload(activeType, form), [activeType, form]);
  const contrastRatio = useMemo(() => getContrastRatio(fgColor, bgColor), [fgColor, bgColor]);
  const isInverted = useMemo(() => isInvertedQrColors(fgColor, bgColor), [fgColor, bgColor]);

  // Allow switching QR type smoothly from tool cards via URL hash query or custom event
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<QrType>).detail;
      if (detail && QR_TABS.some((t) => t.id === detail)) {
        setActiveType(detail);
      }
    };
    window.addEventListener('qrscanx:select-qr-type', handler);
    return () => window.removeEventListener('qrscanx:select-qr-type', handler);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!built.valid || !built.payload) {
      setPreviewUrl('');
      setRenderError('');
      return;
    }

    QRCode.toDataURL(built.payload, {
      errorCorrectionLevel: ecc,
      width: size,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setPreviewUrl(url);
          setRenderError('');
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPreviewUrl('');
          setRenderError(
            err instanceof Error
              ? `Could not generate QR code: ${err.message}`
              : 'Could not generate QR code for this input.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [built.valid, built.payload, ecc, size, fgColor, bgColor]);

  const updateField = <K extends keyof QrFormState>(key: K, value: QrFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setForm(DEFAULT_QR_FORM);
    setFgColor('#031525');
    setBgColor('#FFFFFF');
    setSize(512);
    setEcc('M');
    setCopied(false);
    setHasExported(false);
    setRenderError('');
  };

  const handleDownloadPng = () => {
    if (!previewUrl || !built.valid) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `qrscanx-${activeType}-${size}px.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setHasExported(true);
  };

  const handleDownloadSvg = async () => {
    if (!built.valid || !built.payload) return;
    try {
      const svg = await QRCode.toString(built.payload, {
        type: 'svg',
        errorCorrectionLevel: ecc,
        width: size,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qrscanx-${activeType}.svg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setHasExported(true);
    } catch (err: unknown) {
      setRenderError(
        err instanceof Error ? err.message : 'Unable to export SVG file.',
      );
    }
  };

  const handleCopyPayload = async () => {
    if (!built.valid || !built.payload) return;
    try {
      await navigator.clipboard.writeText(built.payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setRenderError('Clipboard access was denied by your browser.');
    }
  };

  const appHref = playStoreIsLive && playStoreUrl ? playStoreUrl : '#download-app';

  return (
    <div className="brand-card overflow-hidden rounded-2xl">
      {/* QR Type Tabs */}
      {!lockedType && (
        <div
          className="generator-tabs flex gap-1.5 overflow-x-auto border-b border-border bg-surface-2/40 p-3 sm:flex-wrap"
          role="tablist"
          aria-label="QR code content type"
        >
          {QR_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeType === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveType(id)}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-white'
                    : 'bg-surface/70 text-text-muted hover:bg-surface-2 hover:text-text-strong'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12">
        {/* Left: Form Inputs & Customization */}
        <div className="space-y-6 lg:col-span-7">
          {activeType === 'url' && (
            <div className="space-y-2">
              <label htmlFor="qr-url" className="block text-sm font-semibold text-text-strong">
                Website URL
              </label>
              <input
                id="qr-url"
                type="url"
                className="input-control"
                placeholder="https://example.com"
                value={form.url}
                onChange={(e) => updateField('url', e.target.value)}
                autoComplete="url"
              />
              <p className="text-xs text-text-muted">
                Only <code className="font-mono">http://</code> and <code className="font-mono">https://</code> links are encoded. No redirect wrapper is added.
              </p>
            </div>
          )}

          {activeType === 'text' && (
            <div className="space-y-2">
              <label htmlFor="qr-text" className="block text-sm font-semibold text-text-strong">
                Plain Text
              </label>
              <textarea
                id="qr-text"
                rows={4}
                className="input-control resize-y"
                placeholder="Enter a note, serial number, message, or short text..."
                value={form.text}
                onChange={(e) => updateField('text', e.target.value)}
                maxLength={2000}
              />
              <p className="text-right text-xs text-text-muted tabular-nums">
                {form.text.length} / 2000
              </p>
            </div>
          )}

          {activeType === 'wifi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="wifi-ssid" className="block text-sm font-semibold text-text-strong">
                  Network Name (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  className="input-control"
                  placeholder="Office_5G"
                  value={form.wifiSsid}
                  onChange={(e) => updateField('wifiSsid', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wifi-enc" className="block text-sm font-semibold text-text-strong">
                  Security Type
                </label>
                <select
                  id="wifi-enc"
                  className="input-control"
                  value={form.wifiEncryption}
                  onChange={(e) => updateField('wifiEncryption', e.target.value as WifiEncryption)}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP (Legacy)</option>
                  <option value="nopass">No Password (Open)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wifi-pass" className="block text-sm font-semibold text-text-strong">
                  Password
                </label>
                <input
                  id="wifi-pass"
                  type="text"
                  className="input-control disabled:opacity-50"
                  placeholder={form.wifiEncryption === 'nopass' ? 'Not required' : 'At least 8 characters'}
                  value={form.wifiPassword}
                  disabled={form.wifiEncryption === 'nopass'}
                  onChange={(e) => updateField('wifiPassword', e.target.value)}
                  autoComplete="off"
                />
              </div>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-text sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.wifiHidden}
                  onChange={(e) => updateField('wifiHidden', e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>Hidden network (SSID not broadcast)</span>
              </label>
            </div>
          )}

          {activeType === 'vcard' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="vc-first" className="block text-sm font-semibold text-text-strong">
                  First Name
                </label>
                <input
                  id="vc-first"
                  type="text"
                  className="input-control"
                  placeholder="Asha"
                  value={form.vcardFirstName}
                  onChange={(e) => updateField('vcardFirstName', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vc-last" className="block text-sm font-semibold text-text-strong">
                  Last Name
                </label>
                <input
                  id="vc-last"
                  type="text"
                  className="input-control"
                  placeholder="Rao"
                  value={form.vcardLastName}
                  onChange={(e) => updateField('vcardLastName', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vc-phone" className="block text-sm font-semibold text-text-strong">
                  Phone Number
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  className="input-control"
                  placeholder="+91 98765 43210"
                  value={form.vcardPhone}
                  onChange={(e) => updateField('vcardPhone', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vc-email" className="block text-sm font-semibold text-text-strong">
                  Email Address
                </label>
                <input
                  id="vc-email"
                  type="email"
                  className="input-control"
                  placeholder="name@example.com"
                  value={form.vcardEmail}
                  onChange={(e) => updateField('vcardEmail', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vc-org" className="block text-sm font-semibold text-text-strong">
                  Organization
                </label>
                <input
                  id="vc-org"
                  type="text"
                  className="input-control"
                  placeholder="Company name"
                  value={form.vcardOrg}
                  onChange={(e) => updateField('vcardOrg', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vc-title" className="block text-sm font-semibold text-text-strong">
                  Role / Job Title
                </label>
                <input
                  id="vc-title"
                  type="text"
                  className="input-control"
                  placeholder="Operations Lead"
                  value={form.vcardTitle}
                  onChange={(e) => updateField('vcardTitle', e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="vc-url" className="block text-sm font-semibold text-text-strong">
                  Website
                </label>
                <input
                  id="vc-url"
                  type="url"
                  className="input-control"
                  placeholder="https://example.com"
                  value={form.vcardWebsite}
                  onChange={(e) => updateField('vcardWebsite', e.target.value)}
                />
              </div>
            </div>
          )}

          {activeType === 'email' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email-to" className="block text-sm font-semibold text-text-strong">
                  Recipient Email
                </label>
                <input
                  id="email-to"
                  type="email"
                  className="input-control"
                  placeholder="recipient@example.com"
                  value={form.emailTo}
                  onChange={(e) => updateField('emailTo', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="email-subj" className="block text-sm font-semibold text-text-strong">
                  Subject (Optional)
                </label>
                <input
                  id="email-subj"
                  type="text"
                  className="input-control"
                  placeholder="Quick inquiry"
                  value={form.emailSubject}
                  onChange={(e) => updateField('emailSubject', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="email-body" className="block text-sm font-semibold text-text-strong">
                  Message (Optional)
                </label>
                <textarea
                  id="email-body"
                  rows={3}
                  className="input-control resize-y"
                  placeholder="Write a pre-filled message..."
                  value={form.emailBody}
                  onChange={(e) => updateField('emailBody', e.target.value)}
                />
              </div>
            </div>
          )}

          {activeType === 'phone' && (
            <div className="space-y-2">
              <label htmlFor="qr-phone" className="block text-sm font-semibold text-text-strong">
                Phone Number
              </label>
              <input
                id="qr-phone"
                type="tel"
                className="input-control"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
              />
              <p className="text-xs text-text-muted">
                Include the country code for international compatibility.
              </p>
            </div>
          )}

          {activeType === 'sms' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="sms-phone" className="block text-sm font-semibold text-text-strong">
                  Recipient Phone Number
                </label>
                <input
                  id="sms-phone"
                  type="tel"
                  className="input-control"
                  placeholder="+91 98765 43210"
                  value={form.smsPhone}
                  onChange={(e) => updateField('smsPhone', e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sms-msg" className="block text-sm font-semibold text-text-strong">
                  Message Text (Optional)
                </label>
                <textarea
                  id="sms-msg"
                  rows={3}
                  className="input-control resize-y"
                  placeholder="Pre-filled SMS text..."
                  value={form.smsMessage}
                  onChange={(e) => updateField('smsMessage', e.target.value)}
                />
              </div>
            </div>
          )}

          {activeType === 'upi' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="upi-vpa" className="block text-sm font-semibold text-text-strong">
                    UPI ID (VPA)
                  </label>
                  <input
                    id="upi-vpa"
                    type="text"
                    className="input-control"
                    placeholder="merchant@bank"
                    value={form.upiVpa}
                    onChange={(e) => updateField('upiVpa', e.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="upi-name" className="block text-sm font-semibold text-text-strong">
                    Payee Name (Optional)
                  </label>
                  <input
                    id="upi-name"
                    type="text"
                    className="input-control"
                    placeholder="Store or person name"
                    value={form.upiName}
                    onChange={(e) => updateField('upiName', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="upi-amount" className="block text-sm font-semibold text-text-strong">
                    Amount in INR (Optional)
                  </label>
                  <input
                    id="upi-amount"
                    type="text"
                    inputMode="decimal"
                    className="input-control tabular-nums"
                    placeholder="250.00"
                    value={form.upiAmount}
                    onChange={(e) => updateField('upiAmount', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="upi-note" className="block text-sm font-semibold text-text-strong">
                    Transaction Note (Optional)
                  </label>
                  <input
                    id="upi-note"
                    type="text"
                    className="input-control"
                    placeholder="Invoice #104"
                    maxLength={80}
                    value={form.upiNote}
                    onChange={(e) => updateField('upiNote', e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2.5 rounded-xl border border-warning/40 bg-[var(--warning-soft)] p-3.5 text-xs leading-relaxed text-text-strong">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  <strong>Notice:</strong> Generating a UPI QR code does <strong>not</strong> verify the recipient or process payments. It only encodes the UPI URI locally. Always confirm the payee name and amount inside your UPI app before paying.
                </p>
              </div>
            </div>
          )}

          {/* Appearance & Precision Controls */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-3.5 font-display text-sm font-semibold uppercase tracking-wider text-text-muted">
              Customization
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label htmlFor="qr-fg" className="block text-xs font-semibold text-text-muted">
                  Foreground
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  <input
                    id="qr-fg"
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs text-text-strong uppercase">{fgColor}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="qr-bg" className="block text-xs font-semibold text-text-muted">
                  Background
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  <input
                    id="qr-bg"
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs text-text-strong uppercase">{bgColor}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="qr-size" className="block text-xs font-semibold text-text-muted">
                  Export Size
                </label>
                <select
                  id="qr-size"
                  className="input-control text-sm"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                >
                  {SIZE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="qr-ecc" className="block text-xs font-semibold text-text-muted">
                  Error Correction
                </label>
                <select
                  id="qr-ecc"
                  className="input-control text-sm"
                  value={ecc}
                  onChange={(e) => setEcc(e.target.value as ErrorCorrectionLevel)}
                >
                  {ECC_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(contrastRatio < 3 || isInverted) && (
              <div className="mt-3 flex gap-2.5 rounded-xl border border-warning/40 bg-[var(--warning-soft)] p-3 text-xs text-text-strong">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  {isInverted
                    ? 'Light dots on a dark background may fail on older scanners. Prefer dark foreground on a light background.'
                    : `Low contrast (${contrastRatio.toFixed(1)}:1). Choose darker foreground and lighter background colors for reliable scanning.`}
                </p>
              </div>
            )}
          </div>

          {/* Privacy Guarantee Strip */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-text-strong">
            <span className="inline-flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              Generated locally in your browser. Zero server uploads.
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-text-strong transition-colors hover:bg-surface/60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Right: Preview & Actions */}
        <div className="generator-preview-pane flex flex-col items-center justify-between rounded-2xl border border-border bg-[var(--bg-elevated)] p-6 lg:col-span-5">
          <div className="flex w-full flex-col items-center">
            <span className="mb-3 rounded-full bg-surface-2 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-text-muted">
              Live Preview
            </span>

            <div className="flex aspect-square w-full max-w-[260px] items-center justify-center rounded-2xl border border-border bg-white p-3 shadow-sm">
              {previewUrl && built.valid ? (
                <img
                  src={previewUrl}
                  alt={`Generated ${activeType.toUpperCase()} QR code preview`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="px-4 text-center">
                  <p className="text-sm font-medium text-[#1b3650]">
                    {built.error || renderError || 'Enter details to preview your QR code.'}
                  </p>
                </div>
              )}
            </div>

            {(!built.valid && built.error) || renderError ? (
              <p
                role="alert"
                className="mt-3 w-full rounded-lg border border-danger/30 bg-[var(--danger-soft)] px-3 py-2 text-center text-xs font-medium text-danger"
              >
                {renderError || built.error}
              </p>
            ) : (
              <p className="mt-3 text-center text-xs text-text-muted tabular-nums">
                Static QR · {size}×{size} px · ECC {ecc}
              </p>
            )}
          </div>

          <div className="mt-6 w-full space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!built.valid || !previewUrl}
                onClick={handleDownloadPng}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                disabled={!built.valid}
                onClick={handleDownloadSvg}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-text-strong transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <FileCode2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                SVG
              </button>
            </div>

            <button
              type="button"
              disabled={!built.valid}
              onClick={handleCopyPayload}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-border bg-surface-2/50 px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-45"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                  Payload copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy encoded text
                </>
              )}
            </button>

            {hasExported && (
              <div className="mt-3 rounded-xl border border-primary/30 bg-[var(--primary-soft)] p-3 text-xs leading-relaxed text-text-strong">
                <p className="flex items-start gap-2">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Need saved history, custom finder eyes, center badges, or batch scanning offline?{' '}
                    <a
                      href={appHref}
                      target={playStoreIsLive ? '_blank' : undefined}
                      rel={playStoreIsLive ? 'noopener noreferrer' : undefined}
                      className="font-semibold text-primary underline underline-offset-2"
                    >
                      Explore QR ScanX Pro for Android
                    </a>
                    .
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
