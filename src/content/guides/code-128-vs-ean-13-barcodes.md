---
title: Code 128 vs EAN-13 Barcodes — Format Guide
seoTitle: Code 128 vs EAN-13 Barcodes Explained | QR ScanX Pro
description: Learn the differences between Code 128 and EAN-13 linear barcodes, including character support, check digits, retail vs warehouse uses, and printing rules.
category: Barcodes
readingTime: 5 min read
datePublished: "2026-12-25"
dateModified: "2026-12-25"
author: Rakibul Ariyan
relatedTool:
  label: Open Online Barcode Generator
  href: /barcode-generator/
  description: Generate Code 128, EAN-13, EAN-8, UPC-A, Code 39, ITF-14, and Codabar barcodes with PNG/SVG export.
relatedGuides:
  - how-to-scan-qr-code-from-screenshot
  - static-vs-dynamic-qr-codes
---

Linear (1D) barcodes remain the backbone of retail checkout, warehouse inventory, shipping labels, and asset tracking. Two of the most common formats are **Code 128** and **EAN-13**—and choosing the wrong one can cause labels to be rejected by scanners or retail partners.

## What Is Code 128?

**Code 128** is a high-density, general-purpose alphanumeric barcode. It supports all 128 standard ASCII characters—uppercase and lowercase letters, digits, hyphens, and common symbols—at a compact width.

- **Length:** Variable (ideal for SKUs like `INV-2026-A04`, serial numbers, or order IDs).
- **Check digit:** Automatically calculated internally using Modulo-103.
- **Common uses:** Shipping cartons, warehouse bins, internal inventory labels, library books, medical samples, and asset tags.
- **Ownership:** No global licensing prefix required for internal business use.

## What Is EAN-13?

**EAN-13** (European Article Number / GTIN-13) is a fixed-length, **digits-only** barcode standardized for point-of-sale retail checkout worldwide (outside North America, where 12-digit **UPC-A** is still widely used alongside EAN-13).

- **Length:** Strictly 13 digits (12 data digits + 1 Modulo-10 check digit).
- **Character set:** Numbers `0–9` only—no letters or hyphens.
- **Common uses:** Packaged consumer goods sold at supermarkets, pharmacies, bookstores, and e-commerce fulfillment centers.
- **Ownership:** Commercial retail numbers should be licensed from **GS1** so your product code does not collide with another brand.

## Side-by-Side Comparison

| Feature | Code 128 | EAN-13 |
| --- | --- | --- |
| Data type | Full ASCII (letters, digits, symbols) | Digits only (`0–9`) |
| Length | Variable | Fixed (13 digits total) |
| Check digit | Modulo-103 (internal) | Modulo-10 (13th digit, visible) |
| Typical use | Warehouses, shipping, internal SKUs | Global retail checkout |
| GS1 registration | Not required for internal labels | Required for official retail distribution |
| Compactness | Very high density | Standardized retail footprint |

## When Should You Choose Other Formats?

- **EAN-8:** Smaller retail packages where an EAN-13 label will not fit.
- **UPC-A:** 12-digit point-of-sale retail standard primarily used in the United States and Canada.
- **ITF-14:** Outer shipping cartons and corrugated boxes containing retail units.
- **Code 39:** Legacy industrial and automotive labels that only need uppercase letters, digits, and a small symbol set.

## Practical Printing & Verification Rules

1. **Validate the check digit:** For EAN-13, EAN-8, UPC-A, and ITF-14, entering the wrong final digit makes many scanners reject the label. Always let the generator verify or compute the Modulo-10 check digit.
2. **Export vector SVG for thermal and offset printers:** Avoid blurry screenshots or stretched JPEG images—fuzzy bar edges ruin readability.
3. **Use pure dark bars on white paper:** Laser and LED barcode scanners rely on strong infrared contrast between bars and background. Avoid red bars on white paper, as red-light scanners cannot see them.
4. **Keep generous quiet zones:** Blank white space to the left and right of the barcode is required for the scanner to detect where the symbol starts and ends.
5. **Test with a real scanner:** After generating your label, upload or scan it with the [Online Barcode Scanner](/barcode-scanner/) and with a physical handheld scanner before printing a full batch.

Generate print-ready labels locally in your browser using the [Online Barcode Generator](/barcode-generator/).
