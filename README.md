# Monsoon Preparedness Dashboard — Commissioner, Municipal Corporation, Ludhiana

A modular, real-time tracking dashboard developed for the **Commissioner, Municipal Corporation, Ludhiana (Punjab, India)**. This application aggregates preparedness updates across multiple municipal components (e.g., desilting, gully cleaning) and presents unified KPIs, progress metrics, contractor performance, and historical trends for municipal reviews and senior officials.

---

## 🌟 Key Features

1. **Fully Modular Architecture**
   - Built around a central module registry (`src/config/registry.tsx`).
   - Adding a new preparedness component (e.g., Road Gully Cleaning, Ward Relief Centres) is completely configuration-driven. No changes to the global navigation, layouts, or overview pages are required.
2. **Real-time Google Sheets API Integration**
   - Reads directly from a single consolidated Master Google Sheet.
   - Automatic polling every 5 minutes + a manual "Sync Live Data" refresh button.
   - **Local Mock Fallback:** If API keys are missing or network requests fail, the dashboard transparently falls back to rich mock datasets to ensure the app is immediately testable and never crashes.
3. **Dynamic Operations Management**
   - A configurable "Monsoon Target Date" controller is built into the portal, dynamically calculating countdown limits and adjusting department status ratings (Red/Yellow/Green) in real time.
4. **Rich Data Visualization**
   - High-fidelity stacked contractor charts, category split tracking, status donut distributions (toggleable by count vs volume), and historical trend charts showing progress slope over time.

---

## 📁 Project Directory Structure

```text
├── public/
│   └── _redirects              # Netlify client-side routing redirect config
├── src/
│   ├── components/             # Reusable, generic UI widgets
│   │   ├── CategorySplitChart.tsx  # Horizontal progress split comparisons
│   │   ├── ContractorBarChart.tsx   # Stacked contractor charts
│   │   ├── KpiCard.tsx              # Glowing KPI indicators
│   │   ├── Layout.tsx               # Sidebar, header, & sync controllers
│   │   ├── SegmentTable.tsx         # Sortable, filterable paginated data table
│   │   ├── StatusDonut.tsx          # Toggleable radial donut chart
│   │   └── TrendLineChart.tsx       # Historic sync area chart
│   ├── config/
│   │   ├── constants.ts        # Global target dates and color palettes
│   │   └── registry.tsx        # Central registration of all modules
│   ├── context/
│   │   └── DashboardContext.tsx # Global state provider (polling, date hooks)
│   ├── modules/                # Self-contained department code
│   │   ├── desilting/          # Desilting detail components
│   │   └── gullycleaning/      # Road Gully Cleaning detail components
│   ├── pages/
│   │   ├── ModuleDetail.tsx    # Router-level detail page wrapper
│   │   └── Overview.tsx        # Aggregated executive summary card view
│   ├── services/
│   │   └── sheets.ts           # Fetching layer with mock fallbacks
│   ├── types/
│   │   └── module.ts           # Standard interfaces for configs
│   ├── App.tsx                 # Core router and provider tree
│   ├── index.css               # Tailwind baseline and variables
│   └── main.tsx                # Client entrypoint
├── .env.example                # Template for Google Sheet API parameters
└── package.json
```

---

## 🚀 Quick Start

### 1. Installation
Ensure you have Node.js installed. Clone the repository, navigate into the directory, and install dependencies:
```bash
npm install
```

### 2. Run Development Server
Start the local server. The application will run in **Demo Mock Mode** by default if no `.env` file is present:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Build for Production
Generate a minified bundle ready for deployment:
```bash
npm run build
```

---

## 📊 Google Sheets API v4 Integration

The dashboard integrates with a Google Sheet through a **Read-Only API Key**.

### Step A: Make the Google Sheet Accessible
The Google Sheets API requires the spreadsheet to be readable. 
1. Open your **Master Google Sheet**.
2. Click **Share** (top-right).
3. Under *General Access*, change restricted to **"Anyone with the link can view"** (Viewer).
*Note: Only read-access is required. The dashboard will never write to or modify the sheet.*

### Step B: Generate a Google Sheets API Key
To query Google Sheets without complex OAuth user logins, generate an API key from Google Cloud Console:
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Search for and enable the **Google Sheets API**.
4. Navigate to **APIs & Services > Credentials**.
5. Click **+ Create Credentials** and select **API Key**.
6. **(Recommended)** Restrict the API key:
   - Click edit on the generated key.
   - Under *API restrictions*, select *Restrict key* and check **Google Sheets API**.
   - Save the key.

### Step C: Configure Local Environment
Create a `.env` file in the root folder of your project (copying `.env.example`):
```bash
cp .env.example .env
```
Fill in your credentials:
```env
VITE_GOOGLE_SHEETS_API_KEY=AIzaSyA1...your_key_here...
VITE_MASTER_SHEET_ID=1aBCdEfGhI...your_sheet_id_here...
```
*Vite environment variables must be prefixed with `VITE_` to be exposed to the client.*

---

## 🛠️ Registering a New Module (Future Expandability)

To add a new component (e.g., `RoadGullyCleaning` or `PotholeRepair`) to the dashboard, follow this two-step pattern:

### Step 1: Create a Custom Detail View
Create a folder inside `src/modules/` (e.g., `src/modules/roadgully/`) and implement its custom views using the shared generic components:
```tsx
// Example DetailView definition
import React from 'react';
import { KpiCard } from '../../components/KpiCard';
import { SegmentTable } from '../../components/SegmentTable';
// ... import other generic charts

export const RoadGullyDetail: React.FC<{
  liveData: Record<string, any>[];
  historyData: Record<string, any>[];
  daysRemaining: number;
}> = ({ liveData, historyData, daysRemaining }) => {
  // 1. Process custom data structure
  // 2. Return layout rendering KpiCard, StatusDonut, ContractorBarChart, SegmentTable
};
```

### Step 2: Register in `src/config/registry.tsx`
Add a new entry to the `MODULE_REGISTRY` array:
```tsx
import { RoadGullyDetail } from '../modules/roadgully/RoadGullyDetail';

export const MODULE_REGISTRY: ModuleConfig[] = [
  // ... existing Desilting module
  {
    id: 'roadgully',
    name: 'Road Gully Cleaning',
    department: 'Municipal Corporation / Health Cell',
    liveTab: 'RoadGully_Live',     // Spreadsheet Tab Name
    historyTab: 'RoadGully_History', // History Sync Tab Name
    
    // Parsing row columns
    parseRow: (row, headers) => {
      const obj: Record<string, any> = {};
      headers.forEach((h, idx) => {
        // Map columns to structured keys
        if (h === 'Ward') obj.Ward = row[idx];
        else if (h === 'Total') obj.Total = Number(row[idx]) || 0;
        // ...
      });
      return obj;
    },
    
    // Custom status logic
    statusLogic: (row) => {
      return row.Cleaned >= row.Total ? 'Completed' : 'In Progress';
    },
    
    // Rollup details for the main Overview page
    getOverviewMetrics: (liveData, daysRemaining) => {
      // Return label names, sum totals, percent complete, and alert status (red/yellow/green)
    },
    
    DetailView: RoadGullyDetail
  }
];
```
Once added, the module will automatically appear on the Overview page, display its aggregated progress, color-code its status card, and generate routing sub-paths.

---

## ☁️ Netlify Deployment Steps

This project is fully client-side and can be hosted statically on Netlify:

### Method 1: Continuous Deployment via GitHub (Recommended)
1. Push your code to a GitHub repository.
2. Log in to [Netlify](https://www.netlify.com/) and click **Add new site > Import from Git**.
3. Choose your repository.
4. Set the Build Settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Show advanced** and add your Environment Variables:
   - Key: `VITE_GOOGLE_SHEETS_API_KEY`, Value: `[your-api-key]`
   - Key: `VITE_MASTER_SHEET_ID`, Value: `[your-sheet-id]`
6. Click **Deploy Site**.

### Method 2: Manual Drag-and-Drop Deploy
1. Run `npm run build` locally. This compiles your files into the `dist/` folder.
2. Log in to Netlify, go to **Sites**, and scroll to the bottom.
3. Drag and drop the `dist/` folder into the upload area.
4. Navigate to **Site configuration > Environment variables** to add your `VITE_GOOGLE_SHEETS_API_KEY` and `VITE_MASTER_SHEET_ID`. Rerun the build or trigger redeploy for changes to take effect.

---

*Prepared for Commissioner, Municipal Corporation, Ludhiana. Developed for municipal review.*
