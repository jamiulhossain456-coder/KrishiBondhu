# KrishiBondhu (কৃষিবন্ধু)

A responsive, mobile-first Bangladesh agritech prototype built with React, TypeScript, Vite, Tailwind CSS and Lucide icons. It connects crop-care guidance, closed-loop input credit, verified input purchasing, quality grading and a dual-channel crop marketplace in one local demo flow.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local Vite URL printed in your terminal. To create a production bundle:

```bash
npm run build
npm run preview
```

## Prototype flows

- **Home:** bilingual header, offline/online simulation, demo-fill button, weather advisory, sample 200-market price comparison, quick actions.
- **Crop Doctor:** local image preview/drop, crop and decimal/bigha/acre inputs, rule-based demo matches for regional diseases, bilingual symptom and treatment panels, area-scaled example dosage estimates, safety/PHI instructions, profile-scoped recent scans and input-credit handoff.
- **Agricultural Loan & Input Credit:** progressive loan-amount check, purpose/crop/harvest inputs, repayment calculator, sorted sample bank/NGO offers, gated demo applications, plus the existing explainable score and input-voucher tools.
- **Market & Delivery:** land/region-based seed advisory, crop-specific fertilizer information, Bangladesh-unit calculator, agri-input marketplace and persistent cart. Confirmed input orders generate itemized printable receipts, tracking IDs, four-stage trackers and timestamped activity logs. The tab also includes the dual-channel crop marketplace with authenticated live auctions, grade-adjusted local/average price references, direct-sale stock and bids.
- **Quality Grading:** create and browse inspected crop batches; eligible farmer-owned Grade A/B/C batches can be linked to marketplace listings.

## Agricultural loan prototype limitations

The loan calculator and lender directory are local simulations. Verification is a per-profile demo toggle, not KYC; providers are fictional demo partners; the available pool, eligibility limit, simple-interest rates, ৳50 website confirmation charge and 1% monthly extended-term charge are illustrative assumptions. Installment scheduling adds ৳0. Weather and harvest estimates are editable sample values, not live forecasts. Requests and drafts are stored in browser `localStorage` and are never submitted to a bank or NGO; no loan is approved or disbursed.

## Crop diagnosis and pesticide advisory limitations

The photo stays on the device. Diagnosis uses filename matching, a simple colour-tone heuristic and a built-in sample knowledge base; it is not computer vision, a laboratory result or a confirmed field diagnosis. Crop disease symptoms overlap, so a trained extension officer should confirm any suspected disease.

The seed, fertilizer and agri-input catalogs, agronomic estimates, prices, dealer availability, handling fees and order tracking are local demo data. Input receipts, cart state, preferences and simulated delivery-stage logs are stored in browser `localStorage`; they do not submit a real payment or notify a dealer or courier.

The calculator supports decimal/shotok, katha, bigha, acre and hectare conversions, using an illustrative water estimate of 80 L per bigha (1 bigha = 33 decimals; 1 acre = 100 decimals). Product dilution rates and PHI values in `src/lib/cropDisease.ts` are examples only, not verified or authoritative Bangladesh label recommendations. The UI explicitly warns users not to mix or spray from those figures. Before deployment, replace them with a maintained, locally registered product-label dataset verified by the Department of Agricultural Extension (DAE), and include crop-specific use restrictions, maximum application counts, re-entry intervals and pre-harvest intervals. Never infer a treatment or label rate from image confidence.

Treatment options show an area-scaled example amount, a connected application-step flow and prevention guidance. The nearby agro-store panel uses a small synthetic Bangladesh directory, estimates distances from saved profile coordinates/address, browser GPS or a manually selected area, and opens Google Maps search links. Store names, locations, stock and prices are not verified or live. Pesticide-order confirmations are local demo records in browser `localStorage`; they do not contact a shop or place a real order.

For a real diagnosis service, send an opted-in image from `LeafDropzone` to a server-side endpoint (for example, a FastAPI route). Keep API keys server-side, validate uploads, add retention controls, treat model results as advisory, and require crop-specific recommendations to be reviewed against registered labels and local DAE guidance.

1. Add a typed `POST /api/crop-diagnosis` endpoint accepting an image upload and crop/location metadata.
2. Return structured fields such as `disease`, `confidence`, `severity`, `observations`, `non-chemical-options` and `follow_up_questions`.
3. Replace the local heuristics in `src/lib/cropDisease.ts` and `chooseDisease` in `src/pages/DoctorPage.tsx` with the endpoint response and validated loading/error states.
4. Keep dosage calculations server-configurable from a vetted crop/product label database. Current amounts are **illustrative demo calculations**, not spray recommendations.

## Important prototype notes

- Prices, score, diagnosis, auction bids, settlement timing, voucher activation and orders are demo data. Nothing is sent to a lender, buyer or mobile-money provider.
- Crop-health scan history is stored in browser `localStorage`, scoped to the current local profile; uploaded crop photos are not persisted or sent to a server.
- Crop listings, authentication tokens, bid histories and receipts are stored in the current browser's `localStorage`. Auction timers and updates run locally; this prototype does not provide cross-device synchronization or a real payment/auction service.
- The generated voucher QR is a visual demo and is not a scannable payment credential.
- The bilingual toggle switches key headings, labels, alerts and navigation copy. Spoken advice is simulated with an animated soundwave and does not play real audio.
- Decorative leaf artwork and photographic backgrounds have been removed from the visual design. The real image upload control remains available for a future crop-diagnosis API integration.


## Navigation update

The app now uses a responsive sticky frosted-glass top navigation with no photographic/image assets in the bar. The five views are linked from the top navigation on desktop and a horizontally scrollable row on mobile. The previous desktop sidebar and mobile bottom navigation are no longer rendered.

## Authentication prototype

The app now includes a bilingual Sign In / Sign Up view while keeping Home, Crop Doctor, Input Credit, Market & Delivery and Quality Grading browsable without an account.

- **Sign in:** enter email/mobile contact and choose Password or demo OTP. The OTP is always `123456` in this prototype and is not delivered over SMS or email.
- **Location import format:** JSON files can use `address`, `latitude`, and `longitude` fields (also accepts `lat` / `lng` aliases). Text files can use one `key=value` per line, for example `address=Bogura Sadar`, `latitude=24.8465`, `longitude=89.3711`, or a latitude/longitude pair such as `24.8465, 89.3711`.
- **Register:** enter full name, email/mobile contact, password and confirmation, and choose Farmer or Visitor. Farmer accounts require a location (manual address, GPS coordinates, or an imported `.json` / `.txt` file). The Google Maps button opens Maps separately; without a configured Maps API, coordinates/address must be entered or imported back into the form.
- **Profile:** optional profile photos are resized in-browser before being stored. The sticky top bar shows the user's name, role badge, avatar and logout menu.
- **Persistence:** users and the active session are stored in the current browser's `localStorage`. Passwords are stored as salted PBKDF2 hashes via Web Crypto, not plaintext. Refreshing the page restores the session; logout clears only the active session.

**Security note:** this is a local frontend demo, not production authentication. Users can alter browser storage, and the demo OTP is intentionally not sent to a real contact. A production release requires server-side user/session handling, server-side authorization, secure session cookies and an actual SMS/email OTP provider with expiry and rate limiting. Browser geolocation usually requires localhost or HTTPS and explicit user permission.


## Profile certificates

The signed-in profile menu now includes **Profile Info**, with a Certificates section. Users can generate a profile membership certificate and, when eligible quality batch records exist in the browser's quality ledger, select a Grade A/B/C batch certificate. Generated certificates are saved per user in localStorage and can be previewed from certificate history. Generation never starts a download automatically; the user must choose the download action. Export uses the browser print dialog, where **Save as PDF** creates a print-ready certificate without an additional PDF dependency.

The certificate stamp is a visual demo indicator, not a scannable QR credential or independent identity verification. LocalStorage records can be changed by the browser user; production use requires server-side certificate records and a public verification endpoint.

## Dual-channel crop marketplace

The Crop Marketplace tab is available from Market & Delivery. Farmer accounts can import their own eligible Grade A/B/C quality batch or enter crop details manually and publish to:

- **Channel A — Live Crop Auction:** auction lots require either a linked inspection batch or a sample photo, crop variety, confirmed harvest date and a location match to the registered address/GPS coordinates. Auctions support 2-minute, 6-hour, 12-hour and 24-hour durations, minimum increments, optional reserve prices, bid history, early acceptance, automatic close and deal/pickup receipts.
- **Channel B — Local / Average Market Direct Sale:** farmers can use the grade-adjusted regional average or enter a custom price, choose pickup/drop-off, and sell full or partial quantities. Buyers must review the order, confirm the terms and enter a generated four-digit PIN before stock is deducted.

Every confirmed auction or direct-sale order creates a persisted fulfillment tracker with channel-specific milestones, timestamps, activity history, progress, ETA/route simulation and role-aware stage controls. Farmers and buyers can reopen active or completed trackers from the **Track Orders / Live Shipments** tab; confirmation opens the new order's tracker immediately.

Farmers choose either **Personal Self-Delivery (0% service charge)** or **Platform-Managed Logistics / Collection Hub (5%)**. Listing and bid estimates, direct-sale verification, receipts, trackers and the farmer payout ledger show gross value, deducted service charge and net payout. Farmers can switch eligible listings or pre-dispatch orders to self-delivery; ledger totals are derived from the persisted per-order payout fields. Existing orders are kept as legacy, zero-recorded-fee entries rather than being retroactively charged.

Visitors can browse both channels; a signed-in buyer/visitor account is required to bid or buy. The price board, PIN flow, service fees, fulfillment tracking and all transactions are illustrative local-demo data. Browser storage is user-editable, and localStorage cannot provide production-grade concurrent bidding, inventory locking, PIN delivery or shipment verification; production deployment requires a server-authoritative marketplace API and real fulfillment integrations.

### Certificate feature optimization notes
- Certificate history is capped at 50 records per user to limit localStorage growth.
- Stored records are validated before rendering and include a bounded profile-photo snapshot so historical certificates do not unexpectedly change when the profile photo changes.
- Print export uses the saved certificate snapshot and permits only common image URL schemes for the photo.
- Browser-native print is used for PDF export; users choose “Save as PDF” in the print dialog.
