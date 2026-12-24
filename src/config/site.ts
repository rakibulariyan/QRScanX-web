export const SITE = {
  name: 'QR ScanX Pro',
  developer: 'Barak Websoft',
  developerUrl: 'https://barakwebsoft.com/',
  domain: 'qrscanx.barakwebsoft.com',
  url: 'https://qrscanx.barakwebsoft.com',
  tagline: 'Scan. Generate. Simplify.',
  description:
    'Free privacy-first online QR code and barcode utilities by Barak Websoft. Create static QR codes directly in your browser and explore the QR ScanX Pro Android app.',
  gscVerification: import.meta.env.PUBLIC_GSC_VERIFICATION || '',
  supportEmail: 'connect@barakwebsoft.com',
  playStore: {
    // Centralized Google Play Store config — leave blank until officially published.
    // Do NOT invent a live listing URL, package ID, pricing, or ratings.
    url: import.meta.env.PUBLIC_PLAY_STORE_URL || '',
    packageId: import.meta.env.PUBLIC_ANDROID_PACKAGE_ID || '',
    isLive: Boolean(import.meta.env.PUBLIC_PLAY_STORE_URL),
  },
} as const;

export interface NavItem {
  label: string;
  href: string;
  phaseNote?: string;
}

// All production navigation routes active.
export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'QR Generator', href: '/qr-generator/' },
  { label: 'Barcode Generator', href: '/barcode-generator/' },
  { label: 'QR Scanner', href: '/qr-scanner/' },
  { label: 'Tools', href: '/#tools' },
  { label: 'Download App', href: '/app/' },
];

export interface OnlineToolCard {
  id: string;
  title: string;
  description: string;
  href: string;
  status: 'live' | 'upcoming';
  phaseLabel?: string;
  category: 'QR' | 'Barcode' | 'Scanner';
}

export const ONLINE_TOOLS: OnlineToolCard[] = [
  {
    id: 'qr-generator',
    title: 'QR Code Generator',
    description:
      'Create static QR codes for URLs, plain text, Wi-Fi, vCard, email, phone, SMS, and UPI payments with PNG and SVG export.',
    href: '/qr-generator/',
    status: 'live',
    category: 'QR',
  },
  {
    id: 'wifi-qr',
    title: 'Wi-Fi QR Generator',
    description:
      'Encode WPA/WPA2/WPA3, WEP, or open network credentials so guests connect without typing passwords.',
    href: '/wifi-qr-generator/',
    status: 'live',
    category: 'QR',
  },
  {
    id: 'upi-qr',
    title: 'UPI Payment QR',
    description:
      'Generate static UPI payment URIs locally with VPA validation and clear recipient verification guidance.',
    href: '/upi-qr-generator/',
    status: 'live',
    category: 'QR',
  },
  {
    id: 'vcard-qr',
    title: 'vCard Contact QR',
    description:
      'Share names, phone numbers, email addresses, companies, and websites using standard vCard 3.0 format.',
    href: '/vcard-qr-generator/',
    status: 'live',
    category: 'QR',
  },
  {
    id: 'barcode-generator',
    title: 'Barcode Generator',
    description:
      'Dedicated studio for Code 128, Code 39, EAN-13, EAN-8, UPC-A, ITF-14, Codabar, and MSI with check-digit validation.',
    href: '/barcode-generator/',
    status: 'live',
    category: 'Barcode',
  },
  {
    id: 'qr-scanner',
    title: 'Online QR Scanner',
    description:
      'Scan QR codes locally from your webcam or uploaded images with safe link confirmation and camera cleanup.',
    href: '/qr-scanner/',
    status: 'live',
    category: 'Scanner',
  },
  {
    id: 'barcode-scanner',
    title: 'Online Barcode Scanner',
    description:
      'Decode 1D retail and logistics barcodes inside the browser with zero server uploads.',
    href: '/barcode-scanner/',
    status: 'live',
    category: 'Scanner',
  },
];

export const WEBSITE_FEATURES = [
  {
    title: '100% Local Browser Processing',
    description:
      'Your URLs, Wi-Fi passwords, contact details, and UPI strings never leave your device or hit an external API.',
  },
  {
    title: 'Static Codes That Never Expire',
    description:
      'No redirect middlemen, no scan limits, and no hidden subscriptions. Every QR encodes your data directly.',
  },
  {
    title: 'Sharp PNG & Vector SVG Export',
    description:
      'Download crisp raster PNGs for digital sharing or lossless SVGs ready for print, signage, and packaging.',
  },
  {
    title: 'Fast & Lightweight Static Architecture',
    description:
      'Built as pure static HTML with self-hosted fonts and minimal JavaScript for quick loading on any connection.',
  },
  {
    title: 'Light, Dark & System Theme',
    description:
      'Switch seamlessly between high-contrast dark, clean light, or automatic system appearance with zero flicker.',
  },
  {
    title: 'Accessible & Keyboard Friendly',
    description:
      'Designed with readable contrast, clear labels, visible focus rings, and ~44–48px touch targets on mobile.',
  },
];

// Verified features present in the QRScanXPro Android repository
export const ANDROID_FEATURES = [
  {
    title: 'Advanced QR & Barcode Scanning',
    description:
      'Powered by CameraX and Google ML Kit for live viewfinder scanning, torch control, zoom, and Android Photo Picker imports.',
  },
  {
    title: 'Safe Link Inspection',
    description:
      'Decoded URLs never open automatically. View hostnames and schemes first and confirm explicitly before opening.',
  },
  {
    title: 'Local Scan History',
    description:
      'Store scan records on-device in Room SQLite with search, category filtering, date grouping, and bulk actions.',
  },
  {
    title: 'Favorites & Collection Vaults',
    description:
      'Bookmark important scans and organize related QR codes and barcodes into named local collections.',
  },
  {
    title: 'Continuous Batch Scanning',
    description:
      'Scan multiple codes back-to-back with real-time duplicate detection, audio/haptic cues, and a live review queue.',
  },
  {
    title: 'RFC-4180 CSV Export',
    description:
      'Export history, collections, or batch scan sessions as properly escaped CSV files for spreadsheets.',
  },
  {
    title: 'Custom QR & Barcode Studios',
    description:
      'Customize colors, finder eye styles, module shapes, center badges, and 1D barcode dimensions with SVG/PNG export.',
  },
  {
    title: 'Offline-First Utility',
    description:
      'Core scanning, generation, history, and collections work offline without requiring an account or cloud login.',
  },
];

export const APP_PREVIEWS = [
  {
    src: '/images/app-previews/home-dashboard.webp',
    alt: 'QR ScanX Pro Android app home dashboard UI preview mockup',
    title: 'Home Dashboard',
    caption: 'Quick access to live scanning, creation tools, and batch workflows.',
  },
  {
    src: '/images/app-previews/live-scanner.webp',
    alt: 'QR ScanX Pro live QR and barcode scanner viewfinder UI preview mockup',
    title: 'Live Scanner',
    caption: 'Precision viewfinder with torch, zoom, gallery import, and batch mode.',
  },
  {
    src: '/images/app-previews/qr-studio.webp',
    alt: 'QR ScanX Pro dynamic QR generator customization studio UI preview mockup',
    title: 'QR Customization Studio',
    caption: 'Tailor colors, styles, error correction, and export sharp PNG or SVG.',
  },
  {
    src: '/images/app-previews/barcode-studio.webp',
    alt: 'QR ScanX Pro 1D barcode generator UI preview mockup',
    title: '1D Barcode Studio',
    caption: 'Support for EAN-13, UPC-A, Code 128, Code 39, ITF-14, and more.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Are the QR codes generated on this website free and permanent?',
    answer:
      'Yes. All QR codes generated here are static codes created directly in your browser. They contain your actual payload instead of a redirect URL, so they do not expire and have no scan limit.',
  },
  {
    question: 'Is my data sent to a server when I create a Wi-Fi, vCard, or UPI QR code?',
    answer:
      'No. QR generation happens completely client-side inside your browser using JavaScript. Your URLs, Wi-Fi passwords, contact information, and UPI details are never transmitted to Barak Websoft or any third-party service.',
  },
  {
    question: 'Does generating a UPI payment QR verify the recipient or process a payment?',
    answer:
      'No. A UPI QR code simply encodes the payment URI string (such as VPA, optional name, amount, and note) into a scannable matrix. Always double-check the payee name and amount inside your UPI app before confirming any payment.',
  },
  {
    question: 'Which format should I download: PNG or SVG?',
    answer:
      'Choose PNG for websites, chat apps, slides, and quick sharing. Choose SVG when printing posters, flyers, business cards, or packaging because vector graphics scale sharply to any size.',
  },
  {
    question: 'What does Error Correction Level (L, M, Q, H) mean?',
    answer:
      'Error correction allows a QR code to remain scannable even if part of it is smudged, worn, or obscured. Level M (15%) balances size and reliability for most uses; Q (25%) or H (30%) works best for outdoor stickers or printed labels.',
  },
  {
    question: 'How is the QR ScanX Pro Android app different from the website?',
    answer:
      'The website gives you fast, no-install browser tools. The native Android app adds high-speed CameraX + ML Kit scanning, offline scan history, favorites, collection vaults, continuous batch scanning with duplicate detection, RFC-4180 CSV export, and custom QR and 1D barcode studios.',
  },
];
