---
title: How to Scan a QR Code from a Screenshot
seoTitle: How to Scan a QR Code from a Screenshot (PC & Phone) | QR ScanX Pro
description: Learn how to decode a QR code from a saved screenshot or image on Windows, Mac, Android, or iPhone without uploading the image to a server.
category: Scanning
readingTime: 4 min read
datePublished: "2026-12-25"
dateModified: "2026-12-25"
author: Rakibul Ariyan
relatedTool:
  label: Open QR Code Scanner Online
  href: /qr-scanner/
  description: Decode QR codes directly from an image or webcam in your browser with zero uploads.
relatedGuides:
  - static-vs-dynamic-qr-codes
  - how-to-create-wifi-qr-code
---

When someone emails you a ticket, shares a payment QR in chat, or shows a code on the same phone screen you are holding, you cannot point a camera at your own display. Decoding the QR directly from the **screenshot or image file** solves this in seconds.

## Method 1: Scan a Screenshot in Your Browser (PC, Mac, or Phone)

1. Save the screenshot as a **PNG**, **JPG**, or **WebP** file (crop loosely around the QR code if the screen is very cluttered, leaving a white margin around the square).
2. Open the [QR Code Scanner Online](/qr-scanner/) tool.
3. Click **Choose Image** and select the screenshot file.
4. Read the decoded output displayed as plain text first. If the payload is a web link, verify the domain name before clicking to open it.

Because decoding runs locally inside your browser using a lazy-loaded ZXing reader, your screenshot is **never uploaded** to a remote server. Temporary object URLs created for image decoding are released immediately afterward.

## Method 2: Scan a Screenshot on Android

If you prefer a mobile app with offline scan history and favorites:

- Use **QR ScanX Pro for Android** — tap the gallery icon on the scanner screen to pick a screenshot through the system **Android Photo Picker** (no broad gallery permission required).
- On newer Pixel and Samsung devices, you can also take a screenshot or long-press an image inside Google Photos and tap **Lens** to extract the QR content.

## Why Screenshot Scans Sometimes Fail (and Quick Fixes)

- **Missing quiet zone:** Cropping right against the black corner squares prevents decoders from detecting the finder borders. Leave at least a small empty border around the QR.
- **Very low resolution or heavy chat compression:** Ask for the original PNG or SVG file if messaging compression blurred the small squares.
- **Dark-mode inverted colors:** Light modules on a dark background fail in some decoders. Increase screen contrast or invert the image colors if needed.
- **Multiple codes in one image:** Crop the screenshot so only the single QR code you need fills the frame.

## Safety Check Before Opening a Scanned Link

Never trust a QR code blindly just because it came from a screenshot. Always inspect:

1. **The URL scheme:** Valid web pages begin with `https://` or `http://`. Be wary of unexpected schemes.
2. **The exact domain:** Check for subtle spelling changes (lookalike letters or extra subdomains).
3. **Payment details:** For UPI or payment screenshots, confirm the payee name and amount inside your payment app before approving any transfer.

Need to read 1D retail barcodes from an image instead? Switch to the [Online Barcode Scanner](/barcode-scanner/).
