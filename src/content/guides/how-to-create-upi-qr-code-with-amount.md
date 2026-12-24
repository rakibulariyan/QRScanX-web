---
title: How to Create a UPI QR Code with an Amount
seoTitle: How to Create a UPI QR Code with an Amount | QR ScanX Pro
description: Understand upi://pay URI parameters and learn how to create a free static UPI payment QR code with a fixed INR amount and note in India.
category: Payments
readingTime: 4 min read
datePublished: "2026-12-25"
dateModified: "2026-12-25"
author: Rakibul Ariyan
relatedTool:
  label: Open Free UPI QR Code Generator
  href: /upi-qr-generator/
  description: Build static upi://pay QR codes locally with VPA validation and optional INR amount.
relatedGuides:
  - static-vs-dynamic-qr-codes
  - how-to-scan-qr-code-from-screenshot
---

Freelancers, small shops, and event organizers in India often need a clean QR code that pre-fills a **fixed INR amount** and note so customers do not mistype figures when paying.

## Inside a Standard `upi://pay` URI

UPI payment QR codes are plain static strings using the `upi://pay` scheme:

```text
upi://pay?pa=example@bank&pn=Example+Store&am=250.00&cu=INR&tn=Invoice+104
```

| Parameter | Meaning | Required? |
| :--- | :--- | :--- |
| `pa` | Payee Virtual Payment Address (UPI ID, e.g. `name@bank`) | **Yes** |
| `pn` | Payee display name shown in the payer's app | Optional (recommended) |
| `am` | Fixed payment amount in INR (up to 2 decimal places) | Optional (leave blank for open amount) |
| `cu` | Currency code (`INR`) | Recommended |
| `tn` | Short transaction note or invoice reference | Optional |

## Step-by-Step: Generate a Fixed-Amount UPI QR

1. Open the [Free UPI QR Code Generator](/upi-qr-generator/).
2. Enter your exact **UPI ID (VPA)** carefully — check every letter, dot, hyphen, and bank handle.
3. Optionally enter a **Payee Name** to make verification clearer for payers.
4. Enter the **Amount (INR)** if you want a fixed-price invoice or product QR. Leave it empty if customers should type their own amount.
5. Add a short **Transaction Note** (such as an order or invoice number).
6. Export **SVG** for printed invoices/standees or **PNG** for WhatsApp and email.

All encoding happens locally in your browser. Neither your UPI ID nor amount is sent to any external server.

## Important Safety & Verification Rules

- **A QR generator cannot verify account ownership:** Encoding a `upi://pay` URI simply turns text into a matrix. Always scan your newly generated QR with your own UPI app and verify the registered bank payee name before sharing it.
- **Watch for sticker tampering:** If you display a printed payment QR at a physical counter, check periodically that no third party has pasted another sticker over it.
- **Remind payers to check before authorizing:** Payers should always confirm the recipient name and amount inside their UPI app prior to entering their PIN.

To double-check what text a printed or emailed payment QR actually holds before using it, decode it safely with the [QR Code Scanner Online](/qr-scanner/).
