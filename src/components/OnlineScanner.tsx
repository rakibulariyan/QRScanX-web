import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { IScannerControls } from '@zxing/browser';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Check,
  Copy,
  ExternalLink,
  ImageUp,
  Loader2,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { classifyScannedPayload, formatSymbologyLabel } from '../lib/scanResult';

interface Props {
  mode: 'qr' | 'barcode';
  playStoreUrl?: string;
  playStoreIsLive?: boolean;
}

interface ScanOutput {
  text: string;
  formatLabel: string;
  source: 'camera' | 'image';
}

interface CameraOption {
  deviceId: string;
  label: string;
}

export default function OnlineScanner({
  mode,
  playStoreUrl = '',
  playStoreIsLive = false,
}: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'scanning' | 'decoding'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [cameras, setCameras] = useState<CameraOption[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [result, setResult] = useState<ScanOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [cameraSupported, setCameraSupported] = useState<boolean>(true);
  const [isSecure, setIsSecure] = useState<boolean>(true);
  const [isDragOver, setIsDragOver] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const sessionIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const classified = useMemo(
    () => (result ? classifyScannedPayload(result.text) : null),
    [result],
  );

  const stopCamera = useCallback(() => {
    sessionIdRef.current += 1;

    try {
      controlsRef.current?.stop();
    } catch {
      // Ignore stop errors during teardown
    }
    controlsRef.current = null;

    const videoEl = videoRef.current;
    if (videoEl && videoEl.srcObject) {
      const stream = videoEl.srcObject as MediaStream;
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignore track stop errors
      }
      videoEl.srcObject = null;
    }

    if (isMountedRef.current) {
      setStatus((prev) => (prev === 'scanning' || prev === 'loading' ? 'idle' : prev));
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const secure = typeof window !== 'undefined' ? window.isSecureContext : true;
    const supported =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices) &&
      typeof navigator.mediaDevices.getUserMedia === 'function';
    setIsSecure(secure);
    setCameraSupported(supported);

    const handlePageHide = () => stopCamera();
    const handleVisibility = () => {
      if (document.hidden) stopCamera();
    };

    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibility);
      stopCamera();
    };
  }, [stopCamera]);

  const loadZxingReader = useCallback(async () => {
    const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
      import('@zxing/browser'),
      import('@zxing/library'),
    ]);

    const hints = new Map();
    const formats =
      mode === 'qr'
        ? [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.DATA_MATRIX,
            BarcodeFormat.AZTEC,
            BarcodeFormat.PDF_417,
          ]
        : [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.CODE_93,
            BarcodeFormat.ITF,
            BarcodeFormat.CODABAR,
            BarcodeFormat.QR_CODE,
          ];
    hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);
    hints.set(DecodeHintType.TRY_HARDER, true);

    return {
      reader: new BrowserMultiFormatReader(hints),
      BrowserMultiFormatReader,
    };
  }, [mode]);

  const mapCameraError = (err: unknown): string => {
    if (err instanceof DOMException) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        return 'Camera permission was denied. Allow camera access in your browser site settings and try again, or scan from an image instead.';
      }
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        return 'No camera was detected on this device. You can still upload an image to decode a code.';
      }
      if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        return 'Your camera appears to be in use by another app or tab. Close it and try again.';
      }
      if (err.name === 'OverconstrainedError') {
        return 'The selected camera is unavailable. Switch to another camera or use image upload.';
      }
    }
    return err instanceof Error
      ? `Unable to start camera: ${err.message}`
      : 'Unable to access the camera on this browser.';
  };

  const startCamera = useCallback(
    async (deviceIdOverride?: string) => {
      setErrorMessage('');
      setCopied(false);

      if (!window.isSecureContext) {
        setErrorMessage(
          'Live camera scanning requires HTTPS (or localhost). Open this page over https:// or upload an image below.',
        );
        return;
      }

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        setErrorMessage(
          'This browser does not support live camera access. Please use image upload scanning below.',
        );
        return;
      }

      // Clean up any previous session cleanly
      stopCamera();
      const mySession = sessionIdRef.current;
      setStatus('loading');

      try {
        const { reader, BrowserMultiFormatReader } = await loadZxingReader();
        if (sessionIdRef.current !== mySession || !videoRef.current) return;

        const targetDeviceId = deviceIdOverride || selectedCameraId || undefined;

        const controls = await reader.decodeFromVideoDevice(
          targetDeviceId,
          videoRef.current,
          (scanResult, err) => {
            if (sessionIdRef.current !== mySession) return;
            if (scanResult) {
              const formatName =
                typeof scanResult.getBarcodeFormat === 'function'
                  ? String(scanResult.getBarcodeFormat())
                  : mode === 'qr'
                    ? 'QR_CODE'
                    : 'BARCODE';
              // Avoid enum numeric string by looking up friendly label below
              setResult({
                text: scanResult.getText(),
                formatLabel: formatName,
                source: 'camera',
              });
              stopCamera();
            } else if (err && err.name !== 'NotFoundException') {
              // Ignore routine per-frame NotFoundException; log nothing sensitive
            }
          },
        );

        if (sessionIdRef.current !== mySession) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;
        setStatus('scanning');

        // Enumerate cameras cleanly once permission has been granted
        try {
          const devices = await BrowserMultiFormatReader.listVideoInputDevices();
          if (isMountedRef.current && devices.length > 0) {
            setCameras(
              devices.map((d, idx) => ({
                deviceId: d.deviceId,
                label: d.label || `Camera ${idx + 1}`,
              })),
            );
            if (!targetDeviceId && devices[0]) {
              setSelectedCameraId(devices[0].deviceId);
            }
          }
        } catch {
          // Device enumeration is optional
        }
      } catch (err: unknown) {
        if (sessionIdRef.current === mySession && isMountedRef.current) {
          setStatus('idle');
          setErrorMessage(mapCameraError(err));
        }
      }
    },
    [loadZxingReader, mode, selectedCameraId, stopCamera],
  );

  // Convert numeric BarcodeFormat enum values lazily once ZXing has been imported
  const resolvedFormatLabel = useMemo(() => {
    if (!result) return '';
    if (!/^\d+$/.test(result.formatLabel)) {
      return formatSymbologyLabel(result.formatLabel);
    }
    const zxingNames: Record<string, string> = {
      '0': 'AZTEC',
      '1': 'CODABAR',
      '2': 'CODE_39',
      '3': 'CODE_93',
      '4': 'CODE_128',
      '5': 'DATA_MATRIX',
      '6': 'EAN_8',
      '7': 'EAN_13',
      '8': 'ITF',
      '9': 'MAXICODE',
      '10': 'PDF_417',
      '11': 'QR_CODE',
      '12': 'RSS_14',
      '13': 'RSS_EXPANDED',
      '14': 'UPC_A',
      '15': 'UPC_E',
      '16': 'UPC_EAN_EXTENSION',
    };
    return formatSymbologyLabel(zxingNames[result.formatLabel] ?? result.formatLabel);
  }, [result]);

  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }

    stopCamera();
    setErrorMessage('');
    setCopied(false);
    setStatus('decoding');

    const objectUrl = URL.createObjectURL(file);
    try {
      const { reader } = await loadZxingReader();
      const decoded = await reader.decodeFromImageUrl(objectUrl);
      const formatName =
        typeof decoded.getBarcodeFormat === 'function'
          ? String(decoded.getBarcodeFormat())
          : mode === 'qr'
            ? 'QR_CODE'
            : 'BARCODE';
      if (isMountedRef.current) {
        setResult({
          text: decoded.getText(),
          formatLabel: formatName,
          source: 'image',
        });
      }
    } catch {
      if (isMountedRef.current) {
        setErrorMessage(
          mode === 'qr'
            ? 'No QR code detected in this image. Try a sharper, well-lit image with clear margins.'
            : 'No barcode detected in this image. Make sure the bars are horizontal, sharp, and well-lit.',
        );
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
      if (isMountedRef.current) setStatus('idle');
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage('Clipboard access was denied by your browser.');
    }
  };

  const handleClear = () => {
    setResult(null);
    setErrorMessage('');
    setCopied(false);
  };

  const appHref = playStoreIsLive && playStoreUrl ? playStoreUrl : '/#download-app';

  return (
    <div className="brand-card overflow-hidden rounded-2xl">
      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12">
        {/* Left: Live Camera & Image Upload Controls */}
        <div className="space-y-5 lg:col-span-7">
          {/* Camera Preview Box */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-[#031525] aspect-[4/3] sm:aspect-[16/10]">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`h-full w-full object-cover ${status === 'scanning' ? 'opacity-100' : 'opacity-0'}`}
            />

            {status === 'scanning' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  className={`relative border-2 border-primary/80 ${
                    mode === 'qr' ? 'h-48 w-48 rounded-2xl' : 'h-32 w-72 max-w-[82%] rounded-xl'
                  }`}
                >
                  <div className="absolute inset-x-2 top-1/2 h-0.5 bg-accent/90" />
                </div>
              </div>
            )}

            {status !== 'scanning' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                {status === 'loading' || status === 'decoding' ? (
                  <>
                    <Loader2 className="h-9 w-9 animate-spin text-primary" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-[#d1e5fc]">
                      {status === 'decoding'
                        ? 'Scanning image locally...'
                        : 'Loading scanner engine & requesting camera...'}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#102b42] text-primary">
                      <Camera className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <p className="mt-4 max-w-sm text-sm font-medium text-[#d1e5fc]">
                      {mode === 'qr'
                        ? 'Start your camera to scan QR codes locally, or upload an image below.'
                        : 'Start your camera to scan 1D/2D barcodes locally, or upload an image below.'}
                    </p>
                    <p className="mt-1.5 text-xs text-[#aec4da]">
                      The scanning library loads only when you start scanning.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Camera Action Row */}
          <div className="flex flex-wrap items-center gap-3">
            {status === 'scanning' ? (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-danger/50 bg-[var(--danger-soft)] px-6 text-sm font-semibold text-danger transition-colors hover:bg-danger/20"
              >
                <CameraOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                Stop Camera
              </button>
            ) : (
              <button
                type="button"
                disabled={status === 'loading' || status === 'decoding' || !cameraSupported || !isSecure}
                onClick={() => startCamera()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                Start Camera
              </button>
            )}

            {cameras.length > 1 && (
              <div className="flex-1 min-w-[180px]">
                <label htmlFor="scanner-camera" className="sr-only">
                  Select camera
                </label>
                <select
                  id="scanner-camera"
                  className="input-control text-sm"
                  value={selectedCameraId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedCameraId(nextId);
                    if (status === 'scanning') {
                      startCamera(nextId);
                    }
                  }}
                >
                  {cameras.map((cam) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {(!isSecure || !cameraSupported) && (
            <div className="flex gap-2.5 rounded-xl border border-warning/40 bg-[var(--warning-soft)] p-3.5 text-xs text-text-strong">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                {!isSecure
                  ? 'Live camera access requires HTTPS. Visit https://qrscanx.barakwebsoft.com or use image upload below.'
                  : 'Your browser does not expose camera access (getUserMedia). You can still scan from an image below.'}
              </p>
            </div>
          )}

          {/* Image Upload Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleImageFile(file);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition-colors sm:flex-row sm:justify-between sm:text-left ${
              isDragOver
                ? 'border-primary bg-[var(--primary-soft)]'
                : 'border-border bg-[var(--bg-elevated)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-primary">
                <ImageUp className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-strong">
                  Or scan from an image
                </p>
                <p className="text-xs text-text-muted">
                  PNG, JPG, or WebP — decoded locally with zero uploads.
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={status === 'decoding'}
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-semibold text-text-strong transition-colors hover:bg-surface-2 sm:mt-0"
            >
              Choose Image
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex gap-2.5 rounded-xl border border-danger/35 bg-[var(--danger-soft)] p-3.5 text-xs leading-relaxed text-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{errorMessage}</p>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-medium text-text-strong">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            Camera frames and images stay inside your browser. Resources release automatically when stopped.
          </div>
        </div>

        {/* Right: Scan Result Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-[var(--bg-elevated)] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-surface-2 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-text-muted">
                Scan Result
              </span>
              {result && (
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.6875rem] font-semibold text-accent">
                  {resolvedFormatLabel}
                </span>
              )}
            </div>

            {result && classified ? (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  <span className="font-semibold text-text-strong">{classified.label}</span>
                  <span>·</span>
                  <span>Source: {result.source === 'camera' ? 'Camera' : 'Image upload'}</span>
                </div>

                {classified.hostname && (
                  <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5">
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-wide text-text-muted">
                      Destination Hostname
                    </p>
                    <p className="mt-0.5 break-all font-mono text-sm font-semibold text-text-strong">
                      {classified.hostname}
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="mb-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-text-muted">
                    Decoded Content (Plain Text)
                  </p>
                  <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-text-strong">
                    {classified.rawText}
                  </pre>
                </div>

                {classified.warning && (
                  <div
                    className={`flex gap-2.5 rounded-xl border p-3 text-xs leading-relaxed text-text-strong ${
                      classified.isUnsafeScheme
                        ? 'border-danger/40 bg-[var(--danger-soft)]'
                        : 'border-warning/40 bg-[var(--warning-soft)]'
                    }`}
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        classified.isUnsafeScheme ? 'text-danger' : 'text-warning'
                      }`}
                      aria-hidden="true"
                    />
                    <p>{classified.warning}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface/40 px-5 py-10 text-center">
                <p className="text-sm font-medium text-text-strong">No code scanned yet</p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                  Decoded text appears here strictly as plain text. Links are never opened automatically.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {classified?.safeUrl && (
              <a
                href={classified.safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                Open {classified.hostname}
              </a>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!result}
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-text-strong transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!result}
                onClick={handleClear}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-surface-2/50 px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>

            {result && (
              <div className="mt-3 rounded-xl border border-primary/30 bg-[var(--primary-soft)] p-3 text-xs leading-relaxed text-text-strong">
                <p className="flex items-start gap-2">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Want continuous batch scanning with duplicate alerts, torch, zoom, history vaults, and CSV export?{' '}
                    <a
                      href={appHref}
                      target={playStoreIsLive ? '_blank' : undefined}
                      rel={playStoreIsLive ? 'noopener noreferrer' : undefined}
                      className="font-semibold text-primary underline underline-offset-2"
                    >
                      Check out QR ScanX Pro for Android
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
