# Meditrax - Professional Medical Retail POS

Meditrax is a standalone, performance-optimized Retail POS (Point of Sale) specifically designed for modern pharmacies and medical vendors. Built with **Electron.js** and **SQLite3**, it offers a seamless desktop experience with offline-first data integrity.

![Pharmacy Mockup](docs/pharmacy_pos_mockup_1774749401294.png)

## Core Features

-   **Modular Sales Engine**: High-speed drug search and transaction processing.
-   **Advanced Inventory Control**: Real-time stock tracking with "Low Stock" warnings and vendor management.
-   **Business Analytics**: Dynamic daily/monthly reports with interactive Chart.js visualizations.
-   **Audit & History**: Comprehensive sales history with customer identity editing.
-   **Secure Data Layer**: Local SQLite database for maximum privacy and performance.

---

## Technical Stack

-   **Framework**: Electron.js
-   **Database**: SQLite3 (Local)
-   **Frontend**: Vanilla HTML5, CSS3 (Custom Design System), ES6+ Modules
-   **Visualization**: Chart.js 4.x

---

## Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Run Locally
Start the development server:
```bash
npm start
```

### 3. Build & Deploy
Meditrax uses `electron-builder` to generate production-ready installers.

#### For Windows:
```bash
npm run dist --win
```
This generates a `.exe` setup file in the `dist/` directory.

#### For Mac:
```bash
npm run dist --mac
```
This generates a `.dmg` or `.app` file in the `dist/` directory.

---

## Project Structure

-   `main.js`: Electron main process & IPC handlers.
-   `src/index.html`: Application shell.
-   `src/js/`: Modular application logic (Sales, Inventory, Reports, etc.).
-   `src/styles.css`: Custom design tokens and premium layout styles.
-   `src/database/`: Database initialization and schema management.

---

## License
MIT License - 2026 Meditrax Systems.
