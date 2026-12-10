# FleetKhata — Tractor & Heavy Infra Fleet, Dispatch & Khata OS

[![Next.js](https://img.shields.io/badge/Next.js-15-14171a?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-0f3d33?logo=react)](https://react.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Offline%20Engine-ea580c?logo=sqlite)](https://www.sqlite.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Optional%20Cloud%20Sync-3ECF8E?logo=supabase)](https://supabase.com/)
[![Bilingual](https://img.shields.io/badge/Language-English%20%7C%20%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80-ea580c)](#-bilingual--role-based-access)

A bilingual (**English & हिंदी**), offline-first fleet operations, dispatch scheduling, fuel audit, and digital khata platform built for **construction contractors, earthmoving fleet owners, and rural custom hiring centers (CHCs)** operating **Tractors, JCB Backhoe Loaders, Excavators (Poclain), Tippers / Dump Trucks, Road Rollers, Graders, Cranes, Harvesters, and Heavy Attachments**.

---

## Live Application Screenshots

### 1. Industrial Entry Portal & Equipment Showcase
Role-gated authentication paired with a live catalog showcase of supported heavy construction and agricultural machinery.

![Auth Showcase](docs/screenshots/01-auth-showcase.png)

### 2. Financial & Fleet Insights Dashboard
Real-time receivables, billed revenue, operating expenses (diesel, spares, operator bhatta), expenditure donut ring, equipment revenue distribution, and verified dispatch logs.

![Dashboard Overview](docs/screenshots/02-dashboard-overview.png)

### 3. Fleet Catalog, Document Vault & Spares Ledger
Category-filtered machine catalog (`Tractor`, `JCB / Backhoe`, `Excavator`, `Dump Truck / Tipper`, `Roller & Grader`, `Crane & Loader`, `Harvester`, `Mixers & Dozers`) with Hour/KM meters, fuel tank gauges, automatic RC/Insurance/PUC/Fitness expiry alerts, and spare-parts logging.

![Fleet Catalog and Spares](docs/screenshots/03-fleet-catalog.png)

### 4. Dispatch & Booking Calendar (Double-Booking Guard)
Schedule upcoming equipment shifts with automatic double-booking conflict alerts, weather advisories, 1-click WhatsApp confirmations, and direct booking-to-job conversion.

![Dispatch Booking Schedule](docs/screenshots/04-booking-schedule.png)

### 5. Client / Contractor Khata & Scannable UPI QR Invoices
Supports both **Farmers** (village, mandi day, grain/fodder barter offsets) and **Infra Contractors / Sites** (GSTIN, site chainage, challan numbers, partial payments, credit limit alerts) with instant WhatsApp bills featuring a real scannable UPI QR code.

![WhatsApp Digital Invoice with UPI QR](docs/screenshots/05-whatsapp-qr-invoice.png)

### 6. Bank P&L & Equipment ROI Statement
Print-ready and CSV-exportable profit & loss statement detailing gross revenue, collected cash, pending credit, diesel costs, operator bhatta, maintenance expenses, and per-machine net margins.

![Bank P&L and Machinery ROI Statement](docs/screenshots/06-bank-pnl-report.png)

### 7. Operators, Attendance & Daily Bhatta Ledger
Manage JCB, Excavator, Tipper, and Tractor operators with license tracking, 1-click daily attendance & bhatta credits, overtime calculations, cash advances, and net payout tracking.

![Operators Attendance and Bhatta Ledger](docs/screenshots/07-operators-bhatta.png)

### 8. Anti-Tamper Operator Shift Mode
Dedicated high-contrast operator console with company rates and financial totals completely hidden—capturing Start/Stop meter readings, meter photo proofs, and live GPS coordinates.

![Anti-Tamper Operator Mode](docs/screenshots/08-operator-mode.png)

---

## Key Capabilities

### Heavy Construction & Agricultural Equipment Coverage
- **8 Equipment Classes:** Tractors, Backhoe Loaders (JCB), Excavators (Poclain), Dump Trucks / Tippers, Road Rollers & Graders, Cranes & Loaders, Combine Harvesters, and Concrete Mixers / Bulldozers.
- **Category-Aware Implements:** Automatically filters attachments per equipment type—Rotavators, Super Seeders, Laser Land Levelers, Hydraulic Rock Breakers, GP/Trenching Buckets, Earth Augers, Murrum/Sand/Aggregate Tipping, Vibratory Drums, and Telescopic Crane Hooks.
- **9 Billing Metrics:** `Per Hour`, `Per Acre`, `Per Bigha`, `Per Trip`, `Per Cu.M / Brass`, `Per Ton`, `Per KM`, `Per Shift (8hr)`, and `Flat Rate` with customizable rate cards.

### Anti-Theft Diesel Audit & Spares Maintenance
- **Real Burn-Rate Anomaly Detection:** Compares fuel filled against actual meter delta (`L/hr` for heavy machinery and `km/L` for tippers/trucks) and tank capacity to flag potential siphon theft, leakage, or meter tampering.
- **Maintenance & Compliance Vault:** Tracks spare-parts and workshop bills (`maintenance_logs`), resets service countdowns on full servicing, and highlights expiring `Insurance`, `RC`, `PUC`, and `Fitness/Permit` dates.

### Role-Based Access & Bilingual Support
| Role | Access Level | Primary Workflows |
| :--- | :--- | :--- |
| **Owner / Admin** | Full Access | Financial P&L, bank reports, client khata, fleet ROI, diesel audit, bookings, operator bhatta, settings |
| **Accountant (Munshi)** | Operations & Billing | Recording site/field jobs, fuel slips, bookings, customer payments, WhatsApp QR invoices |
| **Machine Operator (Driver)** | Shift Meter Only | Anti-tamper Start/Stop meter readings, photo proof upload, live GPS lock (financials hidden) |

- **Instant Language Toggle:** Switch seamlessly between **English (`EN`)** and **Hindi (`हिंदी`)** across authentication and workspace navigation.
- **Live Voice & Slip Scanner:** Query live receivables, fuel theft alerts, service due dates, and bookings via microphone (`SpeechRecognition`) or text, plus upload handwritten logbook/challan slips to prefill job entries.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Local Persistence:** [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) in crash-safe **WAL Mode** (`tractor_record.db`) with salted `scrypt` password hashing and parameterized queries
- **Optional Cloud Sync:** [Supabase](https://supabase.com/) (PostgreSQL + Auth + Row Level Security)
- **QR & Icons:** `qrcode` for genuine scannable UPI QR invoices, `lucide-react` for industrial iconography
- **Mobile Shell (Optional):** [Capacitor Android](https://capacitorjs.com/)

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `v18.17.0` or higher (verified on `v25.1.0`)
- **npm** `v9+`
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/vishesh-i-tech/TRACTOR-RECORD-.git
cd TRACTOR-RECORD-
```

### 2. Install Dependencies
```bash
npm install
```
> Note: `better-sqlite3` uses native bindings. If installing on a fresh Windows/Linux machine without prebuilt binaries, ensure standard build tools (or Node LTS) are available.

### 3. Configure Environment Variables (Optional)
The app runs **100% offline out-of-the-box** using the built-in SQLite WAL engine (`tractor_record.db`). To optionally enable Supabase cloud sync:
```bash
cp .env.example .env.local
```
Update `.env.local` with your Supabase Project URL and Anon Key:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run the Application

**Development Mode:**
```bash
npm run dev
```

**Production Build & Start:**
```bash
npm run build
npm run start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

- On the login portal, you can **Sign Up** with any mobile number or email, or use **Instant 1-Click Role Access** (`Owner`, `Munshi`, `Operator`).
- On an empty database, click **`Load Sample Fleet & Khata`** on the dashboard banner (or inside **Settings & Roles**) to load sample Tractors, JCBs, Excavators, Tippers, Contractors, Farmers, Bookings, and Fuel Logs—or start registering your own fleet right away.

---

## Running Verification & Security Audit Tests

Run the automated database, security, and domain arithmetic test suite (`22` assertions covering SQLite WAL mode, all 10 tables, salted `scrypt` password hashing, SQL injection resistance, contractor khata, maintenance counter reset, bookings, and operator bhatta):

```bash
node scripts/security-audit-test.js
```

---

## Optional: Supabase Cloud Setup

1. Create a project on [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and execute [`supabase_schema.sql`](./supabase_schema.sql).
3. Enter your Project URL and Anon Key in `.env.local` or via **Settings & Roles → Configure Cloud** inside the app.

---

## Project Structure

```text
TRACTOR-RECORD/
├── src/
│   ├── app/
│   │   ├── api/db/route.js           # Unified SQLite REST API controller
│   │   ├── globals.css               # Industrial & financial design tokens + print styles
│   │   ├── layout.jsx                # Root layout with Auth & Language providers
│   │   └── page.jsx                  # Main workspace shell & dashboard views
│   ├── components/
│   │   ├── AddCustomerModal.jsx      # Farmer & Contractor/Site registration (with GSTIN)
│   │   ├── AddDieselModal.jsx        # Fuel slip logger & L/hr / km/L siphon audit
│   │   ├── AddJobModal.jsx           # Multi-unit job entry, rate card & credit guard
│   │   ├── AddMachineModal.jsx       # 8-category equipment registration & doc expiries
│   │   ├── AddMaintenanceModal.jsx   # Spares, repair bills & service counter reset
│   │   ├── AuthModal.jsx             # Role switcher, business UPI profile & demo loader
│   │   ├── AuthView.jsx              # Industrial hero, catalog showcase & auth gate
│   │   ├── BankReportModal.jsx       # Bank P&L, machine ROI & CSV/PDF export
│   │   ├── BookingsView.jsx          # Dispatch calendar & double-booking detector
│   │   ├── CustomerKhataModal.jsx    # Client ledger, credit bar & payment/barter entry
│   │   ├── DriverModeView.jsx        # Anti-tamper operator shift & GPS meter logger
│   │   ├── FleetHealthView.jsx       # Catalog cards, doc vault & spares ledger
│   │   ├── Navbar.jsx                # Top utility bar, search, EN/HI & voice trigger
│   │   ├── OperatorsView.jsx         # Operator roster, daily bhatta, OT & advances
│   │   ├── Sidebar.jsx               # Desktop navigation sidebar & mobile drawer
│   │   ├── SqliteInfoModal.jsx       # Live SQLite WAL table inspector
│   │   ├── SupabaseConfigModal.jsx   # In-app Supabase cloud connector
│   │   ├── VoiceAssistantModal.jsx   # Live DB voice query assistant & slip scanner
│   │   └── WhatsAppInvoiceModal.jsx  # Branded invoice & scannable UPI QR generator
│   ├── context/
│   │   ├── AuthContext.jsx           # Local SQLite + Supabase hybrid auth state
│   │   └── LanguageContext.jsx       # Bilingual EN/HI context
│   ├── data/
│   │   ├── catalog.js                # 8 machine classes, implements, 9 billing units & demo seed
│   │   └── translations.js           # English & Hindi localization dictionary
│   └── lib/
│       ├── dbService.js              # Client API wrappers for SQLite & Supabase
│       ├── sqliteDb.js               # better-sqlite3 WAL schema & atomic transactions
│       └── supabaseClient.js         # Supabase JS client initializer & health guard
├── docs/
│   └── screenshots/                  # Verified live application screenshots
├── public/
│   ├── images/fleet/                 # High-res studio equipment & site visuals
│   ├── icon-192.png                  # PWA app icon (192x192)
│   ├── icon-512.png                  # PWA app icon (512x512)
│   └── manifest.json                 # Web app manifest
├── scripts/
│   └── security-audit-test.js        # Database, security & domain audit suite
├── android/                          # Capacitor Android wrapper
├── supabase_schema.sql               # PostgreSQL schema for optional cloud sync
├── next.config.js                    # Next.js configuration
├── package.json                      # Dependencies and npm scripts
└── README.md                         # Project documentation & setup guide
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).
