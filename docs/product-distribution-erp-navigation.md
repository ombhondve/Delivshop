# Product Distribution ERP – Complete Navigation & Operational Specification

## Executive Overview
This document specifies the comprehensive, **zero-redundancy** page-by-page functionality, navigation architecture, and operational workflows for the Product Distribution ERP. 

By eliminating redundant single-status pages, unifying receiving docks, standardizing AR/AP ledgers, and introducing **6 critical enterprise capabilities** (Driver Cash Settlement, Crate/Asset Ledger, Standing Subscriptions, Spotlight Search, E-Way Bill transit, and Live Alert Center), the platform condenses **86 fragmented screens into 32 high-velocity, tabbed operational hubs**. All 12 core business rules (BR-01 to BR-12) are strictly enforced.

---

## 1. Top Navigation & Command Layer

### 1.1 Top Application Navbar (Global Header)
- **Dynamic Breadcrumbs:** Clear hierarchical pathing (e.g. `Commerce / Orders / Orders Ledger`).
- **Multi-Warehouse Facility Selector (BR-08):** Pinned facility dropdown (`Pune Central Hub (WH-01)`, `Nashik Regional Depot (WH-02)`, `Mumbai Express Dock (WH-03)`). Switching the facility instantly scopes all inventory tables, dispatch runs, and dock manifests to the selected depot.
- **Global Spotlight Command Palette (`Ctrl + K` / `Cmd + K`):** Instant fuzzy-search jump modal indexing Orders (`ORD-10492`), Invoices (`INV-8821`), Retailers (`Krishna Dairy`), Products (`SKU-MILK-500`), and Fleet Vehicles (`MH-12-AB-1234`).
- **Live Notification Drawer (Alert Bell):** Real-time alert badges with audio/visual pings:
  - 🔴 Delivery exceptions (e.g. *Driver reported Store Closed on Route 4*).
  * 🟡 Credit limit breach warnings on incoming orders.
  * 🟠 Low-stock and near-expiry batch alerts.
- **Global Rapid Action Triggers:** One-click modal shortcuts: `+ New Order`, `Inward GRN`, `Receive Cash`.
- **Active User & Role Pill:** Displays logged-in staff name, photo, and active security role badge (`Super Admin`, `Warehouse Mgr`).

### 1.2 Two-Tier Collapsible Sidebar Navigation
- **Group 1: Overview:** *1. Dashboard*
- **Group 2: Commerce & Fulfillment:** *2. Products*, *3. Orders & Subscriptions*, *4. Inventory & Stock*, *5. Distribution & Fleet*
- **Group 3: Entities & Accounts:** *6. Retailers (360)*, *7. Suppliers & POs*, *8. Finance & Cashier*
- **Group 4: Governance:** *9. Reports & BI*, *10. Staff & RBAC*, *11. Settings & Audit*
- **Live Alert Count Badges:** Dynamic pill counts on menu items (e.g. `Orders [14]`, `Stock [3 Low]`, `Fleet [5 Active]`).
- **Dock Mini-Mode:** Toggle to collapse into a slim 64px icon-only dock for full-screen data tables and maps.

---

## 2. Dashboard (`/dashboard`)
*The central operational command center for executive and logistics leadership.*

### Key Displays:
- **Financial KPIs:** Real-time Daily/Weekly/Monthly Sales, Gross Revenue, and Collected Cash.
- **Operations Tracker:** Total Orders, Active In-Transit Delivery Runs, and Today's Delivered Drops.
- **Urgent Action Badges:** Pending Order Approvals, Low-Stock Warnings, Overdue Receivables, and Unsettled Driver Cash.
- **Interactive Widgets:** Live delivery vehicle map preview, stockout risk feed, and recent transaction stream.

---

## 3. Products Hub (`/products`)
*Comprehensive SKU, catalog, variant, pricing, and packaging management.*

### 3.1 Products & Variants (`/products/catalog`)
- **Master Table:** Product Name, Primary Image, SKU, Category, Brand, Purchase Cost, Base Selling Price, Available Stock, and Active/Inactive Status.
- **Variant Drawer:** Multi-attribute variants (Size, Color, Weight, Grade) with independent SKUs, barcodes, and stock levels.
- **Actions:** Quick search, faceted filters, inline status toggles, price history audit, and deletion guard (blocked if historical transactions exist).
- **Add / Edit Product Modal:** 
  - Details, images, category, brand, UoM (Units of Measurement with conversion ratios).
  - Pricing, tax slab (GST / HSN), minimum reorder point, and safety stock threshold.

### 3.2 Categories & Brands (`/products/taxonomy`)
- Unified taxonomy manager with tabs for **Product Categories** and **Manufacturer Brands**.

### 3.3 Pricing Matrix & Price Books (`/products/pricing`)
- Tiered price lists: Standard Wholesale, Modern Trade, Tier-1 Retailer, and Bulk Volume Discount rules.
- Effective date scheduling and versioned price change audit logs.

### 3.4 Barcode & Label Utility (`/products/barcodes`)
- Barcode/QR generator supporting Code-128, EAN-13, and QR codes.
- Batch thermal label printing utility with customizable label dimensions.

---

## 4. Orders & Subscriptions Pipeline (`/orders`)
*Unified B2B order lifecycle terminal from placement to fulfillment.*

### 4.1 Orders Ledger (`/orders/list`)
- Consolidated order data grid with status count tabs:
  - `All Orders`
  - `Pending Confirmation (Action Required)`
  - `Confirmed / Stock Reserved`
  - `Warehouse Processing & Packing`
  - `Dispatched & In Transit`
  - `Delivered (POD Verified)`
  - `Cancelled & Returned`
- **Columns:** Order #, Retailer Name, Order Date, Items/Crates, Total Value, Delivery Status, Payment Status (BR-09: strictly separate).
- **Bulk Actions:** Bulk Approve, Assign to Delivery Run, Print Commercial Invoices, Print Packing Slips.

### 4.2 Create Order Terminal (`/orders/create`)
- Step-by-step rapid order entry:
  1. Retailer selection (auto-verifies credit limit & overdue days per BR-10).
  2. Delivery address / branch selection.
  3. Live catalog picker with real-time available stock indication (BR-01).
  4. Automatic volume discounts, tax calculation (CGST/SGST/IGST), and MOQ checks.
  5. Payment terms (Net 15/30, Cash, Advance).

### 4.3 Standing Orders & Recurring Subscriptions (`/orders/subscriptions`)
- **Daily Merchant Indents:** Manages recurring daily/weekly standing orders for regular staples (e.g. 50 crates daily).
- **Midnight Auto-Generation:** Automated cron spawns next-day dispatch orders at 00:01 AM without manual sales entry.
- **Daily Adjustment Interface:** Allows merchants and sales reps to tweak quantities up or down before cut-off time.

### 4.4 Returns & RMA Hub (`/orders/returns`)
- Customer reverse logistics terminal enforcing BR-03:
  1. Select delivered order and returned line items.
  2. Log return reason (Damaged, Expired, Wrong Item).
  3. **Mandatory QC Inspection Stage:** Warehouse manager approves items as *Restockable* (adds to available stock) or *Damaged/Scrap* (moves to scrap ledger).
  4. Auto-issues Credit Note or schedules replacement.

---

## 5. Inventory, Warehouses & Crate Assets (`/inventory`)
*Multi-warehouse physical stock control, inbound receiving, and returnable packaging asset ledger.*

### 5.1 Stock Master Grid (`/inventory/stock`)
- Reactive inventory table with instant filter pills:
  - `All Stock` | `Available Stock` | `Low Stock Warnings ⚠️` | `Stockouts 🛑`
- **Warehouse Filter:** Multi-facility dropdown to isolate stock by branch/warehouse (BR-08).
- **Columns:** SKU, Product Name, Warehouse Facility, Physical On-Hand, Reserved Stock, **Available Stock (`Physical - Reserved`)**, Reorder Level.

### 5.2 Inward Dock & GRN Terminal (`/inventory/inward`)
- Unified physical receiving dock (consolidates Goods Received and Stock Inward):
  - Inward receipts from **Supplier Purchase Orders (POs)**, **Inter-Warehouse Transfers**, or **Approved Customer Returns**.
  - Dock receiving workflow: inspect count, verify vendor challan, record batch numbers & manufacturing/expiry dates.
  - Generates official **Goods Received Note (GRN)** and increments available stock (BR-02).

### 5.3 Returnable Crate & Asset Ledger (`/inventory/crates`)
- **Returnable Transport Packaging (RTP) Tracking (BR-12):**
  - Tracks physical inventory of returnable plastic crates, insulated boxes, and wooden pallets across warehouses and customer stores.
  - Monitors total crates issued vs empty crates returned on each delivery run to prevent packaging asset loss.

### 5.4 Outward & Transfers (`/inventory/transfers`)
- Inter-warehouse stock transfers and non-sales outward movements (scrap, sample).
- Two-phase transfer: Dispatched from Source (`In-Transit`) -> Received & Verified at Destination.

### 5.5 Batch & Expiry Tracker (`/inventory/batches`)
- Perishable / batch inventory managed under **FEFO (First-Expired, First-Out)** rules with automated picking blocks for expired lots.

### 5.6 Stock Audits & Cycle Counting (`/inventory/audit`)
- Scheduled blind counts and physical warehouse audits with automated variance calculation.

---

## 6. Distribution, Fleet & Driver Cash Settlement (`/distribution`)
*Fleet operations, route corridors, automated dispatch, live tracking, and day-end driver settlement.*

### 6.1 Dispatch & Run Builder (`/distribution/dispatch`)
- Integrated 3-panel dispatch command board:
  - **Panel A (Orders Queue):** Unassigned confirmed orders grouped by geographic corridor.
  - **Panel B (Assignment Engine):** Vehicle capacity matching (crate volume/weight), driver qualification check, departure scheduling.
  - **Panel C (Dock Gate Pass & E-Way Bill):** Loading manifest checklist, driver signoff, digital gate pass, and **E-Way Bill generation (for consignments > ₹50,000)**.

### 6.2 Driver Cash Handover & Day-End Settlement (`/distribution/settlement`)
- **Cashier Reconciliation Terminal (BR-11):**
  - End-of-shift driver reconciliation: Expected cash/cheque collected on route vs actual cash handed over to the depot cashier.
  - Reconciles collected amounts against customer invoice balances.
  - Flags driver cash shortages/excesses and issues an official Cashier Settlement Receipt.
  - Delivery run is locked and marked fully closed only upon cashier sign-off.

### 6.3 Live Delivery Tracking (`/distribution/tracking`)
- Interactive map showing active fleet vans, driver coordinates, stop sequences, and real-time ETAs.
- Route exception alerts (delayed stops, unexpected route deviations).

### 6.4 Fleet & Driver Roster (`/distribution/fleet`)
- Integrated view of **Vehicles** (registration, RC, fitness expiry, maintenance logs) and **Active Drivers** (shift status, license validity, active run assignment, linked to Employee Directory).

### 6.5 Route Corridors (`/distribution/routes`)
- Pre-defined delivery corridors and customer stop sequences with distance and estimated drive times.

### 6.6 Proof of Delivery (POD) Archive (`/distribution/pod`)
- Searchable POD records: merchant signatures, receiver stamps, geotagged photos, and PIN verification.

---

## 7. Retailers & Customer 360 Hub (`/retailers`)
*B2B merchant directory, credit risk control, and complete Customer 360 drawers.*

### 7.1 Retailer Master Directory (`/retailers/list`)
- Complete directory showing Trade Name, Legal Entity, Primary Contact, Assigned Route, Credit Ceiling, Outstanding Balance, and Account Status.

### 7.2 Retailer 360 Detail Drawer (`/retailers/:id`)
- Clicking any retailer opens their consolidated profile drawer with 6 dedicated tabs:
  - **Tab 1 — Profile & Locations:** Legal info, GSTIN, multiple delivery doors/docks, GPS coordinates, unloading time windows.
  - **Tab 2 — Order History:** Filterable historical orders and fulfillment metrics.
  - **Tab 3 — Standing Subscriptions:** Daily recurring order schedules.
  - **Tab 4 — Invoices & Overdue:** All unpaid/partial invoices with aging buckets (15, 30, 60+ days).
  - **Tab 5 — Statement of Account (Ledger):** Chronological debit/credit statement (Invoices, Receipts, Credit Notes).
  - **Tab 6 — Crate Asset Balance:** Running balance of plastic crates held by the retailer (`Crates Delivered - Empty Crates Returned`).
  - **Tab 7 — Credit Control:** Approved credit limit, active utilization bar, temporary credit overrides (BR-10).

---

## 8. Suppliers & Procurement Hub (`/suppliers`)
*Vendor management, purchase orders, and accounts payable statements.*

### 8.1 Supplier Master Directory (`/suppliers/list`)
- Vendor registry: Company Name, Contact, Address, GSTIN, Bank Details (NEFT/RTGS), Agreed Payment Terms.

### 8.2 Purchase Orders (POs) (`/suppliers/orders`)
- PO generation wizard: Select vendor, target warehouse, items, contracted rates, and delivery date.
- PO lifecycle tracking: `Draft` -> `Approved` -> `Sent to Vendor` -> `Partially Received` -> `Completed`.
- Direct one-click shortcut to **Inward Dock (GRN)** upon vehicle arrival.

### 8.3 Supplier Payables Ledger (`/suppliers/ledger`)
- Supplier Statement of Account: vendor bills (+ liability), payment vouchers (- liability), debit notes for damaged/short items (- liability), and net balance owed.

---

## 9. Finance & Cashier Hub (`/finance`)
*Company-wide financial controls, accounts receivable, accounts payable, cashier settlement, and GST filing.*

### 9.1 Executive Financial Overview (`/finance/overview`)
- Consolidated cockpit: Gross Sales, Net Collections, Total Accounts Receivable (AR), Total Accounts Payable (AP), Operating Expenses, and Net Cash Flow.

### 9.2 Invoices & Billing (`/finance/invoices`)
- Master repository of GST sales invoices with PDF generation, thermal print layouts, and digital dispatch.

### 9.3 Payments Received Terminal (`/finance/payments`)
- Customer collection recording: Cash, UPI, Cheque, Bank Transfer.
- Multi-invoice payment allocation engine (FIFO or custom line-item allocation).

### 9.4 Accounts Receivable (AR Aging) (`/finance/receivables`)
- Company-wide debtor aging schedule: Current, 1-15 days, 16-30 days, 31-60 days, 60+ days overdue with collection follow-up logs.

### 9.5 Accounts Payable (AP Aging) (`/finance/payables`)
- Company-wide supplier liability schedule and scheduled disbursement queue.

### 9.6 Cashier Daily Settlement Desk (`/finance/cashier`)
- Central depot cash desk reconciling all driver route handovers into the physical cash safe.

### 9.7 Expenses & Credit Notes (`/finance/adjustments`)
- Operating overheads (fuel, vehicle maintenance, warehouse rent) with receipt upload.
- Formal customer credit notes linked to return RMAs or pricing adjustments.

### 9.8 Tax & GST Compliance (`/finance/tax`)
- GSTR-1 (outward supplies) and GSTR-3B (inward ITC) summaries, HSN code sales reports, and JSON export.

---

## 10. Reports & Analytics Center (`/reports`)
*Consolidated business intelligence and operational reporting.*

### 10.1 Sales & Revenue BI (`/reports/sales`)
- Sales trends by product category, geographic corridor, retailer tier, and customer lifetime value (LTV).

### 10.2 Operations & Inventory Velocity (`/reports/operations`)
- Warehouse throughput, stock turn ratios, dead stock analysis, fleet fuel efficiency, on-time delivery percentages, driver scorecards, and crate loss analysis.

### 10.3 Profit & Loss (P&L) Statement (`/reports/pnl`)
- Monthly/Quarterly P&L: Gross Revenue, COGS, Gross Margin, Logistics & Warehouse Overheads, Net Operating Profit.

---

## 11. Employees & Access Hub (`/employees`)
*Staff administration and granular Role-Based Access Control (RBAC).*

### 11.1 Staff Directory (`/employees/list`)
- Unified directory for all employees (Sales, Warehouse, Logistics Drivers, Accounts, Admins) with KYC, contact info, and employment status.

### 11.2 Roles & Access Matrix (`/employees/roles`)
- Granular permissions (View, Create, Edit, Delete, Approve, Export) enforced across all 11 modules.
- Strict segregation of duties (e.g. Drivers cannot edit prices; Sales cannot post financial ledger entries).

---

## 12. System Settings & Governance (`/settings`)
*Global configurations, facility definitions, automation rules, and security logs.*

### 12.1 Company Profile & Multi-Warehouse Hubs (`/settings/facilities`)
- Corporate legal identity, GSTIN, PAN, and configuration of physical warehouse branches/depots.

### 12.2 Automation & Business Rules (`/settings/rules`)
- Order prefix numbering, mandatory approval thresholds, minimum order values, stock valuation method (FIFO/Weighted Avg), negative stock blocks.

### 12.3 Integrations & Webhooks (`/settings/integrations`)
- Third-party API keys: Payment Gateways (Razorpay/Cashfree), SMS/WhatsApp APIs, Maps/GPS routing, external accounting sync.

### 12.4 Security & Audit Trail (`/settings/audit`)
- Unified audit log capturing all system events: Authentication events (logins, failed passwords) and Data mutations (price revisions, cancellations, stock adjustments, credit changes).

---

## Complete Core Business Rules Matrix

| Rule # | Domain | Core Business Rule | Architectural Implementation |
|---|---|---|---|
| **BR-01** | **Order & Stock** | When an order is confirmed, stock is immediately *reserved* (`available = physical - reserved`). At dispatch, physical stock is deducted. | Atomic updates on `warehouse_stock` table. |
| **BR-02** | **Procurement & Stock** | Physical stock increases only upon verified Goods Received Note (GRN) sign-off, not upon PO creation. | Inward GRN receipt approval event. |
| **BR-03** | **Returns & QC** | Returned goods are placed in quarantine and only added to available inventory after formal QC sign-off. | Two-stage return inspection workflow. |
| **BR-04** | **Payment & Invoice Link** | Every payment collection must be linked to a specific invoice or designated as unallocated account credit. | Foreign key linking payments to invoices with allocation ledger. |
| **BR-05** | **Delivery & Order Sync** | Delivery completion (POD capture) automatically triggers order status change to `DELIVERED`. | Event listener on `delivery_run.stop_completed`. |
| **BR-06** | **Role-Based Security** | Users can only view and mutate records permitted by their active assigned role. | RBAC token authorization middleware. |
| **BR-07** | **Immutable Audit Trail** | Critical transactions (orders, stock, prices, ledger, permissions) cannot be hard deleted. | Soft deletes with mandatory `activity_logs`. |
| **BR-08** | **Multi-Warehouse Isolation** | All stock balances, transfers, and reservations are tracked strictly per warehouse facility. | Compound key `(product_id, warehouse_id)`. |
| **BR-09** | **Separation of Delivery & Cash** | An order being marked `DELIVERED` does not mark it `PAID`. Delivery and payment are separate lifecycles. | Two independent state machines. |
| **BR-10** | **Approval Controls** | Critical actions (stock write-offs, credit limit increases, discounts > 10%) require manager sign-off. | Multi-tier approval workflow engine. |
| **BR-11** | **Driver Cash Settlement** | A delivery run cannot be closed until all route collections (cash/cheque) are handed over and verified by the depot cashier. | Cashier reconciliation terminal with shortage tracking. |
| **BR-12** | **Returnable Asset (Crate) Balance** | Reusable crates and pallets delivered to retailers must be tracked with a running empty-crate balance on every delivery run. | RTP ledger `(crates_delivered - crates_returned)`. |
