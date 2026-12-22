# Ishaan Infotech – EV Dealer & Distributor Management System

> **Powering the Future of Electric Mobility**  
> Smart Digital Solutions for EV Manufacturers, Dealers and Distributors.

A complete, interactive **frontend-only** enterprise SaaS demonstration platform built for **Ishaan Infotech** to showcase end-to-end EV dealer network software at industry exhibitions.

---

## Live Demo Portals & Credentials

> **Disclaimer:** These credentials are strictly for frontend demonstration using sample data. There is no real authentication, backend, or security enforcement.

| Portal | Login Credential | Password |
| :--- | :--- | :--- |
| **Super Admin / Company Portal** | `admin@evcompany.com` | `admin123` |
| **Dealer Portal** | `DEALER001` *(or any Dealer ID)* | `demo123` |

Both portals also support **one-click instant role switching** inside the top header and sidebar without signing out.

---

## Key Modules Included

### A. Super Admin / Company Portal (`/admin/*`)
- **Executive Dashboard:** Dynamic KPI cards, Monthly Revenue Trend, State-wise Dealer Distribution, Order Status Donut Chart, Top Products, Top Dealers, Low Stock Alerts & Quick Actions.
- **Dealer Management:** 16 seeded Indian dealers, search, city/state/status filters, sorting, pagination, Add/Edit/Activate/Suspend, detailed profile pages.
- **Dealer Applications:** 10 seeded applications with Approve (auto-creates active Dealer ID & updates KPIs), Reject, Request Info & Admin Remarks.
- **Product Catalogue:** 14 EV products across 5 categories with studio images, image upload preview, Add/Edit/Delete, synced live to Dealer Portal.
- **Inventory Management:** Stock KPIs, Add/Reduce/Set stock, editable low-stock thresholds, movement ledger, automatic deduction on order placement & single-time restoration on cancellation.
- **Spare Parts Orders:** 22 seeded orders, Approve/Dispatch (with courier & tracking)/Deliver/Cancel workflows, interactive timeline, GST Invoice preview/print/PDF download.
- **Warranty Claims:** 14 seeded claims, review workflow, admin remarks, info requests, approve/reject/resolve, live sync with Dealer Portal.
- **Sales & Revenue Analytics:** INR charts, date range filters, transactions table, CSV export.
- **Lead Management / CRM:** Table & Kanban board pipeline views, add/edit/delete leads, follow-up notes & stages.
- **Reports & Analytics:** 6 filterable reports with charts & CSV exports.
- **Settings:** Company profile, GST details, admin profile, notification toggles, Reset Demo Data.
- **Demo Control Center:** Quick portal switching, sample application/order/claim injectors, reset/restore dataset, and 7 live expo demo scenarios.

### B. Dealer Portal (`/dealer/*`)
- **Dealer Dashboard:** Order metrics, recent orders, status overview, frequently purchased products, notifications, HQ low-stock info.
- **Browse Products:** E-commerce-style catalogue synced live with Admin inventory & pricing.
- **Spare Parts Ordering & Checkout:** Cart management, quantity limits against HQ stock, GST calculation, simulated payment options (`Credit Account`, `Demo COD`, `Simulated Online Payment`).
- **My Orders:** Live status updates, courier tracking details, order timelines, PDF invoice downloads.
- **Warranty Registration:** Digital end-customer warranty registration with generated ID & expiry calculation.
- **Warranty Claims:** Submit claims, track admin remarks, respond to info requests.
- **Invoices:** Indian GST-style invoice preview, print (`window.print()`), and client-side PDF generation (`jsPDF`).
- **My Profile:** Edit permitted showroom & contact fields.

---

## Tech Stack

- React 18 + TypeScript + Vite 6
- Tailwind CSS 3 + Lucide React Icons
- Recharts (interactive analytics charts)
- React Router DOM 6 (SPA routing)
- React Context + `localStorage` persistence (`ishaan_infotech_ev_dms_v1`)
- `jsPDF` + `jspdf-autotable` (real client-side PDF GST invoices)

---

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

Build output directory: `dist`

---

## Netlify Deployment

1. Push this repository to GitHub/GitLab (or drag-and-drop the built `dist/` folder into Netlify).
2. Configure build settings (already included in `netlify.toml`):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. SPA deep-link routing is pre-configured in both `public/_redirects` (`/* /index.html 200`) and `netlify.toml`.

---

## Frontend-Only Limitations

- **No backend / database / external API:** All data is seeded in memory and persisted locally in browser `localStorage`.
- **Simulated workflows only:** No real payment gateway, live vehicle GPS tracking, SMS/WhatsApp messaging, or hardware/BMS connectivity is implemented.
- **Use Demo Control Center → Reset Demo Data** at any time to restore the initial exhibition dataset.
