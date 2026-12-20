# Attendance Manager

A zero-dependency, browser-based **Attendance Manager** built with HTML, CSS, and JavaScript. Designed with a calm, classy **dark mode by default**, it stores all records locally on your device and exports UTF-8 CSV files ready for Microsoft Excel and Office workflows.

[![Live Demo](https://img.shields.io/badge/demo-GitHub%20Pages-0f172a?style=flat-square)](https://tanvirhossainsamrat-dotcom.github.io/attendance-manager/)
[![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-1e293b?style=flat-square)](#tech-stack)
[![Storage](https://img.shields.io/badge/storage-Local%20Device-1e293b?style=flat-square)](#privacy--local-storage)
[![Export](https://img.shields.io/badge/export-Microsoft%20Office%20CSV-1e293b?style=flat-square)](#microsoft-office--excel-compatibility)

## Highlights

- **Dark Mode by Default:** Minimal, high-contrast dark interface with an optional light-mode toggle.
- **Local-Only Persistence:** Groups, members, and daily attendance logs are saved directly in browser storage (`localStorage`) with no server or login required.
- **Microsoft Office Ready:** Exports UTF-8 encoded `.csv` files formatted to open cleanly in Excel without broken characters.
- **Single-File Deployment:** Runs directly from `index.html` locally or via GitHub Pages.

## Project Structure

```text
attendance-manager/
├── index.html      # Complete application (markup, styles, and client-side logic)
└── README.md       # Project documentation
```

## Quick Start

1. Clone or download the repository:
   ```bash
   git clone [https://github.com/tanvirhossainsamrat-dotcom/attendance-manager.git](https://github.com/tanvirhossainsamrat-dotcom/attendance-manager.git)
   cd attendance-manager
   ```
2. Open `index.html` in any modern desktop or mobile browser.
3. Create your groups and members, record daily attendance, and export reports when needed.

## Microsoft Office & Excel Compatibility

- Exports use UTF-8 encoding so names and labels preserve special characters in Excel.
- For long-term archiving or sharing across devices, export a spreadsheet copy periodically and keep a backup alongside your browser data (clearing site data removes `localStorage` entries).

## Privacy & Local Storage

All attendance data stays on the device where you enter it. Nothing is transmitted to an external database by the app itself.

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, dark-first theming, responsive layout
- **Vanilla JavaScript** — State management, `localStorage` persistence, CSV generation

## Roadmap Ideas

- JSON backup and restore for moving data between browsers or machines
- Date-range filtering and summary rate columns in exports
- Optional `.xlsx` workbook export

## Author

**Tanvir Hossain **  
GitHub: [@tanvirhossainsamrat-dotcom](https://github.com/tanvirhossainsamrat-dotcom)

## License

Add a `LICENSE` file (such as MIT) if you plan to allow reuse or contributions.
