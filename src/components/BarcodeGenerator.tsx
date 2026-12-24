import { useEffect, useMemo, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  Info,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  BARCODE_FORMATS,
  getBarcodeFormatMeta,
  validateBarcodeInput,
  type BarcodeFormatId,
} from '../lib/barcode';
import { getContrastRatio, isInvertedQrColors } from '../lib/qr';

interface Props {
  playStoreUrl?: string;
  playStoreIsLive?: boolean;
}

export default function BarcodeGenerator({ playStoreUrl = '', playStoreIsLive = false }: Props) {
  const [format, setFormat] = useState<BarcodeFormatId>('CODE128');
  const [rawValue, setRawValue] = useState('QRSCANX-10042');
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(90);
  const [margin, setMargin] = useState(12);
  const [displayValue, setDisplayValue] = useState(true);
  const [lineColor, setLineColor] = useState('#031525');
  const [background, setBackground] = useState('#FFFFFF');
  const [renderError, setRenderError] = useState('');
  const [copied, setCopied] = useState(false);
  const [hasExported, setHasExported] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const meta = useMemo(() => getBarcodeFormatMeta(format), [format]);
  const validation = useMemo(() => validateBarcodeInput(format, rawValue), [format, rawValue]);
  const contrastRatio = useMemo(
    () => getContrastRatio(lineColor, background),
    [lineColor, background],
  );
  const isInverted = useMemo(
    () => isInvertedQrColors(lineColor, background),
    [lineColor, background],
  );

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    if (!validation.valid || !validation.normalizedValue) {
      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
      setRenderError('');
      return;
    }

    try {
      JsBarcode(svgEl, validation.normalizedValue, {
        format,
        width: barWidth,
        height: barHeight,
        margin,
        displayValue,
        lineColor,
        background,
        font: 'monospace',
        fontSize: 16,
        textMargin: 6,
        valid: (isValid) => {
          if (!isValid) {
            setRenderError(`Value is not valid for ${meta.label}.`);
          }
        },
      });
      setRenderError('');
    } catch (err: unknown) {
      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
      setRenderError(
        err instanceof Error ? err.message : `Unable to render ${meta.label} barcode.`,
      );
    }
  }, [format, validation.valid, validation.normalizedValue, barWidth, barHeight, margin, displayValue, lineColor, background, meta.label]);

  const handleFormatChange = (nextFormat: BarcodeFormatId) => {
    setFormat(nextFormat);
    const nextMeta = getBarcodeFormatMeta(nextFormat);
    setRawValue(nextMeta.sampleValue);
    setRenderError('');
    setCopied(false);
  };

  const handleReset = () => {
    setFormat('CODE128');
    setRawValue('QRSCANX-10042');
    setBarWidth(2);
    setBarHeight(90);
    setMargin(12);
    setDisplayValue(true);
    setLineColor('#031525');
    setBackground('#FFFFFF');
    setRenderError('');
    setCopied(false);
    setHasExported(false);
  };

  const serializeSvg = (): string | null => {
    const svgEl = svgRef.current;
    if (!svgEl || !validation.valid || renderError) return null;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return source;
  };

  const handleDownloadSvg = () => {
    const svgString = serializeSvg();
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qrscanx-${format.toLowerCase()}-${validation.normalizedValue}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setHasExported(true);
  };

  const handleDownloadPng = () => {
    if (!validation.valid || !validation.normalizedValue || renderError) return;
    try {
      const canvas = document.createElement('canvas');
      JsBarcode(canvas, validation.normalizedValue, {
        format,
        width: barWidth * 2,
        height: barHeight * 2,
        margin: margin * 2,
        displayValue,
        lineColor,
        background,
        font: 'monospace',
        fontSize: 32,
        textMargin: 12,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `qrscanx-${format.toLowerCase()}-${validation.normalizedValue}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setHasExported(true);
    } catch (err: unknown) {
      setRenderError(err instanceof Error ? err.message : 'Unable to export PNG.');
    }
  };

  const handleCopyValue = async () => {
    if (!validation.valid || !validation.normalizedValue) return;
    try {
      await navigator.clipboard.writeText(validation.normalizedValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setRenderError('Clipboard access was denied by your browser.');
    }
  };

  const appHref = playStoreIsLive && playStoreUrl ? playStoreUrl : '/#download-app';

  return (
    <div className="brand-card overflow-hidden rounded-2xl">
      {/* Symbology Tabs */}
      <div
        className="flex gap-1.5 overflow-x-auto border-b border-border bg-surface-2/40 p-3 sm:flex-wrap"
        role="tablist"
        aria-label="Barcode format"
      >
        {BARCODE_FORMATS.map((f) => {
          const active = format === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleFormatChange(f.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-primary text-white'
                  : 'bg-surface/70 text-text-muted hover:bg-surface-2 hover:text-text-strong'
              }`}
            >
              {f.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12">
        {/* Left: Controls */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="bc-value" className="block text-sm font-semibold text-text-strong">
                {meta.label} Value
              </label>
              <button
                type="button"
                onClick={() => setRawValue(meta.sampleValue)}
                className="text-xs font-medium text-primary hover:text-primary-hover"
              >
                Use sample value
              </button>
            </div>
            <input
              id="bc-value"
              type="text"
              className="input-control font-mono tabular-nums"
              placeholder={meta.placeholder}
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <p className="text-xs leading-relaxed text-text-muted">{meta.ruleHint}</p>

            {validation.valid && validation.checkDigitInfo && (
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-medium text-accent">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {validation.checkDigitInfo}
              </p>
            )}
          </div>

          {meta.isRetailGs1 && (
            <div className="flex gap-2.5 rounded-xl border border-warning/40 bg-[var(--warning-soft)] p-3.5 text-xs leading-relaxed text-text-strong">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                <strong>GS1 Notice:</strong> Generating an {meta.label} barcode here does <strong>not</strong> register an official GS1 retail identifier. For commercial retail distribution, obtain licensed prefixes from GS1.
              </p>
            </div>
          )}

          {/* Dimensions & Appearance */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-text-muted">
              Dimensions & Appearance
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="bc-width" className="flex justify-between text-xs font-semibold text-text-muted">
                  <span>Bar Width</span>
                  <span className="font-mono text-text-strong tabular-nums">{barWidth} px</span>
                </label>
                <input
                  id="bc-width"
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={barWidth}
                  onChange={(e) => setBarWidth(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bc-height" className="flex justify-between text-xs font-semibold text-text-muted">
                  <span>Bar Height</span>
                  <span className="font-mono text-text-strong tabular-nums">{barHeight} px</span>
                </label>
                <input
                  id="bc-height"
                  type="range"
                  min={40}
                  max={160}
                  step={10}
                  value={barHeight}
                  onChange={(e) => setBarHeight(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bc-margin" className="flex justify-between text-xs font-semibold text-text-muted">
                  <span>Quiet Zone</span>
                  <span className="font-mono text-text-strong tabular-nums">{margin} px</span>
                </label>
                <input
                  id="bc-margin"
                  type="range"
                  min={4}
                  max={28}
                  step={2}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="bc-fg" className="block text-xs font-semibold text-text-muted">
                  Bar Color
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  <input
                    id="bc-fg"
                    type="color"
                    value={lineColor}
                    onChange={(e) => setLineColor(e.target.value)}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs uppercase text-text-strong">{lineColor}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bc-bg" className="block text-xs font-semibold text-text-muted">
                  Background
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  <input
                    id="bc-bg"
                    type="color"
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs uppercase text-text-strong">{background}</span>
                </div>
              </div>

              <label className="mt-auto inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-[var(--bg-elevated)] px-3.5 text-sm font-medium text-text-strong">
                <input
                  type="checkbox"
                  checked={displayValue}
                  onChange={(e) => setDisplayValue(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <span>Show text</span>
              </label>
            </div>

            {(contrastRatio < 3 || isInverted) && (
              <div className="mt-3 flex gap-2.5 rounded-xl border border-warning/40 bg-[var(--warning-soft)] p-3 text-xs text-text-strong">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  {isInverted
                    ? 'Inverted light bars on a dark background fail on many laser and retail barcode scanners.'
                    : `Low contrast (${contrastRatio.toFixed(1)}:1). Use dark bars on a light background for reliable scanning.`}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-text-strong">
            <span className="inline-flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              Rendered locally in your browser. Zero server uploads.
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

        {/* Right: Live Barcode Preview & Export */}
        <div className="generator-preview-pane flex flex-col items-center justify-between rounded-2xl border border-border bg-[var(--bg-elevated)] p-6 lg:col-span-5">
          <div className="flex w-full flex-col items-center">
            <span className="mb-3 rounded-full bg-surface-2 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-text-muted">
              {meta.label} Preview
            </span>

            <div className="flex min-h-[190px] w-full items-center justify-center overflow-x-auto rounded-2xl border border-border bg-white p-4 shadow-sm">
              <svg
                ref={svgRef}
                role="img"
                aria-label={
                  validation.valid
                    ? `${meta.label} barcode for ${validation.normalizedValue}`
                    : `${meta.label} barcode preview`
                }
                className={validation.valid && !renderError ? 'max-h-[220px] max-w-full' : 'hidden'}
              />
              {(!validation.valid || renderError) && (
                <p className="px-4 text-center text-sm font-medium text-[#1b3650]">
                  {renderError || validation.error || 'Enter a value to preview the barcode.'}
                </p>
              )}
            </div>

            {(!validation.valid && validation.error) || renderError ? (
              <p
                role="alert"
                className="mt-3 w-full rounded-lg border border-danger/30 bg-[var(--danger-soft)] px-3 py-2 text-center text-xs font-medium text-danger"
              >
                {renderError || validation.error}
              </p>
            ) : (
              <p className="mt-3 text-center text-xs text-text-muted tabular-nums">
                Encoded: <span className="font-mono text-text-strong">{validation.normalizedValue}</span>
              </p>
            )}

            <p className="mt-2 inline-flex items-start gap-1.5 text-center text-[0.75rem] text-text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {meta.description}
            </p>
          </div>

          <div className="mt-6 w-full space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!validation.valid || Boolean(renderError)}
                onClick={handleDownloadPng}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                disabled={!validation.valid || Boolean(renderError)}
                onClick={handleDownloadSvg}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-text-strong transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <FileCode2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                SVG
              </button>
            </div>

            <button
              type="button"
              disabled={!validation.valid}
              onClick={handleCopyValue}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-border bg-surface-2/50 px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-45"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                  Value copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy encoded value
                </>
              )}
            </button>

            {hasExported && (
              <div className="mt-3 rounded-xl border border-primary/30 bg-[var(--primary-soft)] p-3 text-xs leading-relaxed text-text-strong">
                <p className="flex items-start gap-2">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Scan and organize printed labels in batches with CSV export on{' '}
                    <a
                      href={appHref}
                      target={playStoreIsLive ? '_blank' : undefined}
                      rel={playStoreIsLive ? 'noopener noreferrer' : undefined}
                      className="font-semibold text-primary underline underline-offset-2"
                    >
                      QR ScanX Pro for Android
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
