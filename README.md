# 💧 WaterTrack — Water Bill Tracker Dashboard

![WaterTrack Dashboard Preview](assets/dashboard-preview.jpg)

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.0.0-blueviolet?style=for-the-badge&logo=water" alt="Version 2.0.0" />
  <img src="https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge" alt="License MIT" />
  <img src="https://img.shields.io/badge/Vanilla-JS-yellow?style=for-the-badge&logo=javascript" alt="Vanilla JS" />
  <img src="https://img.shields.io/badge/CSS3-Flexbox%20%26%20Grid-blue?style=for-the-badge&logo=css3" alt="CSS3 Layout" />
  <img src="https://img.shields.io/badge/LocalStorage-Persisted-success?style=for-the-badge" alt="LocalStorage" />
</p>

---

## 🌟 Overview

**WaterTrack** is a modern, responsive, dark-themed web application for managing, calculating, tracking, and exporting customer water bills. Built with pure **HTML5, CSS3, and Vanilla JavaScript**, it requires no external libraries or backend servers, making it lightweight, fast, and easy to deploy anywhere.

---

## ✨ Key Features

- **📊 Interactive Analytics Dashboard**: Real-time counter metrics for Total Customers Billed, Total Water Consumption (in Liters), Gross Revenue (₹), and Average Bill Amount.
- **🔢 Automatic Consumer ID Generation**: Sequential Consumer ID generation (`CUST-001`, `CUST-002`, etc.) when adding new customer records.
- **⚡ Real-time Bill Calculation**: Automatic calculation of `Total Bill = Usage (Liters) × Rate (₹/L)` as you type.
- **📄 Printable PDF Receipt Export**: Export individual styled water bill receipts directly via browser print-to-PDF functionality with custom receipt numbering (`WBT-XXXXXX`).
- **💾 LocalStorage Data Persistence**: All records persist across browser refreshes and sessions.
- **🌱 Pre-seeded Demo Data**: Ships with 6 realistic customer billing entries on initial load.
- **🔍 Quick Search & Filtering**: Instantly search records by Customer Name or Consumer ID.
- **✏️ Complete CRUD Operations**: Add, View, Edit, and Delete records with confirmation modals and error handling.
- **🎨 Glassmorphism & Modern Dark UI**: Designed with a deep space purple palette (`#07071a`), responsive sidebar, fluid grid layouts, and micro-interactions.

---

## 📁 Repository Structure

```text
Water-Bill-Tracker/
├── index.html        # Main HTML layout, sidebar, section views & modals
├── style.css         # Custom CSS design system, typography, animations & print styles
├── app.js            # Core application logic, CRUD state, calculations & local storage
├── assets/
│   └── dashboard-preview.jpg   # Preview image for repository documentation
├── README.md         # Comprehensive project documentation
├── .gitignore        # Files & directories ignored by Git
└── LICENSE           # MIT License file
```

---

## 🚀 Quick Start Guide

### Option 1: Direct Local Execution
No installation, npm packages, or server environment required!
1. **Clone or Download** the repository:
   ```bash
   git clone https://github.com/nareshkumarpunganoor-crypto/Water-Bill-Tracker.git
   ```
2. Open `index.html` in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).

### Option 2: Live Server (VS Code Extension)
1. Open the project folder in VS Code.
2. Click **Go Live** via the Live Server extension.

---

## 🛠️ Built With

* **HTML5**: Semantic markup, custom SVG icons, and modal dialogs.
* **CSS3**: Modern Flexbox, CSS Grid, custom properties (CSS variables), glassmorphism effects, and print media queries (`@media print`).
* **JavaScript (ES6+)**: Event listeners, dynamic DOM manipulation, array manipulation, `localStorage` API, and standard window print trigger.

---

## 📸 Screenshots

| View | Feature Description |
|---|---|
| **Dashboard** | Stat counter cards, quick metrics, and recent billing transactions table. |
| **All Bills** | Search bar filtering, color-coded avatar initials, and action buttons (Edit / Download / Delete). |
| **Add New Bill** | Auto-generated Consumer ID, input validation, and real-time live receipt preview card. |
| **Print / Export PDF** | Clean printable receipt layout with bill numbers and itemized breakdown. |

---

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

---

<p align="center">
  Developed by <a href="https://github.com/nareshkumarpunganoor-crypto">Naresh Kumar Punganoor</a> 💧
</p>
Check Here👉 https://nareshkumarpunganoor-crypto.github.io/Water-Bill-Tracker/