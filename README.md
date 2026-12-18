# PackWise: The Packing Depot

**A 2D Packaging Simulation, Space Optimization (2D-BPP), and Warehouse Management Game**
Developed for the **Logika Pemrograman (LPP)** final project using Node.js, Express.js, EJS, Sequelize ORM, SQLite, HTML5/CSS3, Vanilla JavaScript, and custom 2D SVG illustrations.

---

## Features

- **Interactive 2D Packing Workbench (`/play`)**: Top-down cozy depot interface featuring an animated conveyor belt with readiness indicators, honey-oak wooden supply shelf (5 handling stamp stacks, packing peanuts, shipping labels, bubble wrap, leakproof seals, approved stamp), label printer, corkboard with pinned customer invoices, blue self-healing cutting mat, foldable 2D cardboard boxes, live efficiency tablet, stacked flat box rail, and product tray.
- **40+ Custom 2D SVG Product Illustrations**: Recognizable, thick-outlined illustrations across Plush & Toys, Candy & Sweets, Clothing & Fashion (with folded/unfolded variants), Books & Stationery, Electronics, Household/Liquid, Heavy Cargo, Rare/Legendary collectibles, and Live Pets — cleanly separated from their mathematical AABB collision rectangles.
- **Clothing Shop Mode (`/clothing`)**: Distinct sage-teal boutique cutting mat where players fold garments to shrink their 2D footprint, choose pastel tissue paper colors, and finish boxes with personal stickers.
- **Product Handling & OOP Polymorphism**: `Product` base class extended by `FragileProduct`, `HeavyProduct`, `LiquidProduct` (upright-locked), and `LivePetProduct` (requires ventilated Pet Carrier).
- **2D Bin Packing Algorithms (CPMK-1)**: Real JavaScript implementations of **First Fit Decreasing (FFD)** and **Best Fit Decreasing (BFD)** with an explicit candidate scoring function, live ghost overlay guides, and side-by-side comparison against manual arrangements.
- **Smaller Box, Bigger Pay**: Rewards selecting the tightest safe carton, high space utilization, low material cost, and speed — while capping unsafe packages at 54/100 and 1 star.
- **8 Progressive Campaign Levels + Rare & Legendary Customers**: Progressively introduces rotation, fragile wrapping, multi-box selection, weight limits, multi-order queues, live pet carriers, and Legendary VIP customers (Lady Aurelia).
- **Warehouse, CRUD & Upgrades (`/warehouse`, `/upgrades`, `/statistics`, `/settings`)**: Restock boxes and supplies, full Create/Read/Update/Delete custom orders stored in SQLite via Sequelize, 6 permanent upgrades, lifetime statistics, and asynchronous JSON/CSV report exports via `fs/promises`.

---

## Getting Started

### Prerequisites
- **Node.js v22.12+** (recommended **v22.18+ LTS** or **v24 LTS** so `npm start` runs `server.ts` and built-in `node:sqlite` directly without extra flags or native compilation; on Node 20, install `sqlite3` via `npm install sqlite3` and run via `npm run dev` or `node app.js`)
- **npm v9+**

### Installation & Run (VS Code / Local Terminal)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

To run directly with Node.js (Node 22.18+ / 24 LTS):
```bash
npm start
```

You can also run `node app.js` directly. To customize the port or database settings (for example, switching `DB_DIALECT=mysql`), copy `.env.example` to `.env` before starting the server.

### Run Automated Tests

```bash
npm test
```

Runs `tests/run-tests.mjs` covering product rotation, boundary validation, AABB collision & overlap prevention, space utilization & wasted space, FFD & BFD (including infeasible edge cases), weight limits, polymorphic fragile/liquid/live-pet handling, order completion validation, Sequelize relational CRUD, and asynchronous `fs/promises` file operations.
<img width="699" height="292" alt="Screenshot 2026-12-18 223535" src="https://github.com/user-attachments/assets/36aa9699-7ee3-4783-b36b-dcb3582649be" />
<img width="862" height="337" alt="Screenshot 2026-12-18 223604" src="https://github.com/user-attachments/assets/2cfbec03-9bb6-4c18-ac12-154cc71ddb40" />
<img width="851" height="418" alt="Screenshot 2026-12-18 223640" src="https://github.com/user-attachments/assets/beda7bc3-45e7-4ae9-a593-f6f65dd9d80a" />


---

## Project Structure

```text
├── app.js                     # Express application & EJS configuration
├── server.ts                  # Entry point used by npm run dev / npm start
├── data/
│   ├── config.json            # Async-loaded configuration file
│   └── packwise.sqlite        # Auto-created Sequelize SQLite database
├── reports/                   # Auto-written JSON/CSV packing reports (fs/promises)
├── src/
│   ├── config/database.js     # Sequelize SQLite / optional MySQL setup
│   ├── models/                # User, Order, Product, PackingResult + associations
│   ├── classes/               # OOP class exports (Product hierarchy, PackingBox, PackingAlgorithm, Order)
│   ├── algorithms/            # FFD, BFD, collision, validation, optimization
│   ├── controllers/           # REST API & EJS page controllers
│   ├── routes/                # api.js & pages.js
│   ├── services/              # fileService.js (fs/promises) & statsService.js
│   └── utils/                 # safeJson.js & validators
├── views/
│   ├── layouts/layout.ejs     # Shared navigation, header, and footer
│   ├── home.ejs               # Home & 8-level progression map
│   ├── game.ejs               # Interactive 2D packing workbench
│   ├── results.ejs            # Animated report & FFD/BFD comparison
│   ├── warehouse.ejs          # Restock shop & full Order CRUD
│   ├── upgrades.ejs           # 6 warehouse upgrades
│   ├── statistics.ejs         # Lifetime analytics & report exports
│   └── settings.ejs           # Profile preferences & config.json editor
├── public/
│   ├── css/main.css           # Tactile 2D workbench & responsive styles
│   └── js/                    # Shared ESM OOP classes, algorithms, SVG art, Web Audio, game.js
└── tests/
    └── run-tests.mjs          # Node.js built-in test runner suite
```

---

## Mathematical Formulas (2D-BPP)

- **Product Area**: `A_i = w_i × h_i`
- **Box Area**: `A_box = W_box × H_box`
- **Space Utilization**: `SU = (Σ A_packed / A_box) × 100%`
- **Wasted Space**: `Wasted = A_box − Σ A_packed`
- **BFD Scoring Function**:
  `Score = 45 × (contactPerimeter / perimeter) + 25 × (1 − bboxArea / boxArea) + 20 × gravityBias + 10 × edgeFit`

*Note*: FFD and BFD are deterministic Operations Research heuristics, not artificial intelligence. A packing layout is flagged as proven-optimal only when `SU = 100%` in a single box with zero unplaced items.

---

## AI-Assisted Development Documentation (CPMK-2)

AI-assisted software development tools were used during construction for:
1. **Architecture & Code Generation**: Scaffolding Express routes, Sequelize ORM models, EJS views with `express-ejs-layouts`, and the interactive pointer drag-and-drop workbench controller.
2. **2D Visual Asset Authoring**: Creating custom inline SVG product illustrations, customer avatars, and OOP/ERD diagrams in a consistent thick-outlined 2D game style inspired by the provided reference image.
3. **Algorithm Review & Testing**: Structuring the FFD/BFD candidate search, explicit scoring function, and automated `node:test` edge-case assertions.
