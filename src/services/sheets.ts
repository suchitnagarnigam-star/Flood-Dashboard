// Helper to check if environment variables are set
export const hasSheetConfig = (): boolean => {
  return (
    !!import.meta.env.VITE_GOOGLE_SHEETS_API_KEY &&
    !!import.meta.env.VITE_MASTER_SHEET_ID
  );
};

// Fetch tab data from Google Sheets API
export async function fetchSheetTab(tabName: string): Promise<string[][]> {
  const apiKey = import.meta.env.VITE_GOOGLE_SHEETS_API_KEY;
  const sheetId = import.meta.env.VITE_MASTER_SHEET_ID;

  if (!apiKey || !sheetId) {
    console.warn(`Sheets config missing. Falling back to mock data for tab: ${tabName}`);
    return getMockDataForTab(tabName);
  }

  try {
    const range = encodeURIComponent(tabName);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?key=${apiKey}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    if (!data.values || data.values.length === 0) {
      throw new Error(`No data found in tab: ${tabName}`);
    }
    
    return data.values;
  } catch (error) {
    console.error(`Failed to fetch sheet data for tab: ${tabName}. Falling back to mock data.`, error);
    return getMockDataForTab(tabName);
  }
}

// Complete mock data fallback to let the app work out of the box and demo nicely
function getMockDataForTab(tabName: string): string[][] {
  const today = new Date();
  
  // Format date helper
  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  // Helper to generate past dates
  const getPastDate = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    return formatDate(d);
  };

  // --- DESILTING MOCK DATA ---
  if (tabName === 'Desilting_Live') {
    return [
      [
        'Sr. No.',
        'Line',
        'Type',
        'Length',
        'Size',
        'Contractor',
        'Daily Progress (in m)',
        'Cumulative Progress (in m)',
        '% Progress',
        'Remarks'
      ],
      ['1', 'Arora Palace Chowk to Kwality Kanda', 'Main', '1200', '48"', 'Singla Builders', '50', '1200', '100%', 'Completed'],
      ['2', 'Gill Road to Cycle Market', 'Main', '850', '36"', 'Sandhu & Co.', '20', '680', '80%', 'In Progress'],
      ['3', 'Ferozepur Road Branch Sewer', 'Branch', '600', '24"', 'Gill Construction', '0', '0', '0%', ''],
      ['4', 'Model Town Extension Block A', 'Branch', '450', '18"', 'Punjab Infrastructure', '15', '270', '60%', 'in progress'],
      ['5', 'Jalandhar Bypass Trunk Line', 'Main', '2000', '60"', 'Ludhiana Sewerage Corp', '80', '1800', '90%', 'In Progress'],
      ['6', 'Link Road to Bus Stand', 'Main', '1100', '48"', 'Singla Builders', '0', '1100', '100%', 'completed'],
      ['7', 'Sarabha Nagar Market Internal', 'Branch', '300', '12"', 'Sandhu & Co.', '0', '300', '100%', 'completed'],
      ['8', 'Sunder Nagar Main Line', 'Main', '1500', '42"', 'Gill Construction', '0', '0', '0%', 'Not Started'],
      ['9', 'Shivpuri Road Branch', 'Branch', '500', '18"', 'Punjab Infrastructure', '0', '150', '30%', 'slow progress'],
      ['10', 'Haibowal Dairy Complex line', 'Main', '1800', '36"x48"', 'Ludhiana Sewerage Corp', '40', '900', '50%', '']
    ];
  }

  if (tabName === 'Desilting_History') {
    // Columns: Date, Sr. No., Line, Type, Length, Size, Contractor, Daily Progress, Cumulative Progress, % Progress, Remarks
    const headers = [
      'Date',
      'Sr. No.',
      'Line',
      'Type',
      'Length',
      'Size',
      'Contractor',
      'Daily Progress (in m)',
      'Cumulative Progress (in m)',
      '% Progress',
      'Remarks'
    ];

    const historyRows: string[][] = [headers];

    // Let's generate history for the last 7 days
    for (let day = 7; day >= 0; day--) {
      const dateStr = getPastDate(day);
      
      // We scale back the cumulative progress for previous days to show a nice upward trend
      const progressScale = (7 - day) / 7; // goes from 0 to 1

      const segments = [
        ['1', 'Arora Palace Chowk to Kwality Kanda', 'Main', '1200', '48"', 'Singla Builders', '100', Math.round(400 + 800 * progressScale).toString(), '', ''],
        ['2', 'Gill Road to Cycle Market', 'Main', '850', '36"', 'Sandhu & Co.', '40', Math.round(200 + 480 * progressScale).toString(), '', ''],
        ['3', 'Ferozepur Road Branch Sewer', 'Branch', '600', '24"', 'Gill Construction', '0', '0', '', ''],
        ['4', 'Model Town Extension Block A', 'Branch', '450', '18"', 'Punjab Infrastructure', '20', Math.round(50 + 220 * progressScale).toString(), '', ''],
        ['5', 'Jalandhar Bypass Trunk Line', 'Main', '2000', '60"', 'Ludhiana Sewerage Corp', '100', Math.round(800 + 1000 * progressScale).toString(), '', ''],
        ['6', 'Link Road to Bus Stand', 'Main', '1100', '48"', 'Singla Builders', '150', Math.round(300 + 800 * progressScale).toString(), '', ''],
        ['7', 'Sarabha Nagar Market Internal', 'Branch', '300', '12"', 'Sandhu & Co.', '50', Math.round(100 + 200 * progressScale).toString(), '', ''],
        ['8', 'Sunder Nagar Main Line', 'Main', '1500', '42"', 'Gill Construction', '0', '0', '', ''],
        ['9', 'Shivpuri Road Branch', 'Branch', '500', '18"', 'Punjab Infrastructure', '10', Math.round(20 + 130 * progressScale).toString(), '', ''],
        ['10', 'Haibowal Dairy Complex line', 'Main', '1800', '36"x48"', 'Ludhiana Sewerage Corp', '50', Math.round(100 + 800 * progressScale).toString(), '', '']
      ];

      segments.forEach(seg => {
        const cumulative = parseInt(seg[8]);
        const len = parseInt(seg[3]);
        const percent = Math.min(100, Math.round((cumulative / len) * 100));
        seg[9] = `${percent}%`;
        if (percent === 100) {
          seg[10] = 'Completed';
        } else if (percent > 0) {
          seg[10] = 'In Progress';
        } else {
          seg[10] = 'Not Started';
        }
        
        historyRows.push([dateStr, ...seg]);
      });
    }

    return historyRows;
  }

  // --- ROAD GULLY CLEANING MOCK DATA (Module 2 Placeholder/Demo) ---
  if (tabName === 'GullyCleaning_Live') {
    return [
      ['Report of Road gullies'], // Row 0: Title row
      [ // Row 1: Headers
        'Sr. No.',
        'Date',
        'Sub Zone',
        'Total No. of Road Gullies',
        'Name of Locality',
        'Total No. of Road Gullies Cleaned',
        'Today Cleaning road gullies',
        'Balance',
        'Percentage',
        'Today Recleaning Road Gullies  ',
        'Total Recleaning Gullies to till date'
      ],
      // Row 2+: Data rows
      ['1', '04.07.2026', 'A1', '2098', 'Civil Lines', '2098', '0', '0', '100', '44', '252'],
      ['2', '', 'A2', '1823', 'Ghumar Mandi', '1823', '0', '0', '100', '17', '67'],
      ['3', '', 'A3', '2630', 'Model Town', '2630', '53', '0', '100', '0', '0'],
      ['4', '', 'A4', '5708', 'Sarabha Nagar', '5708', '64', '0', '100', '89', '134'],
      ['5', '', 'B1', '2011', 'Tajpur Road', '2011', '0', '0', '100', '0', '0'],
      ['6', '', 'B2', '1720', 'Tibba Road', '1720', '0', '0', '100', '40', '566'],
      ['7', '', 'B3', '2980', 'Sundar Nagar', '2980', '0', '0', '100', '110', '244'],
      ['8', '', 'B4', '1130', 'Shivpuri', '1130', '0', '0', '100', '43', '194'],
      ['9', '', 'C1', '1768', 'Ferozepur Road', '1768', '0', '0', '100', '11', '47'],
      ['10', '', 'C2', 'Gill Road', '1880', 'Gill Road', '1880', '0', '0', '100', '17', '60'],
      ['11', '', 'C3', '1678', 'Link Road', '1678', '0', '0', '100', '18', '56'],
      ['12', '', 'C4', '2261', 'Bus Stand Area', '2261', '0', '0', '100', '15', '51'],
      ['13', '', 'D1', '6152', 'Haibowal Kalan', '5816', '70', '336', '94.5', '24', '55'],
      ['14', '', 'D2', '3194', 'Haibowal Khurd', '2967', '46', '227', '92.8', '62', '361'],
      ['15', '', 'D3', '4824', 'Ladowal', '4824', '0', '0', '100', '179', '1941'],
      ['16', '', 'D4', '3924', 'Hambran Road', '3924', '0', '0', '100', '49', '231']
    ];
  }

  if (tabName === 'GullyCleaning_History') {
    const headers = [
      'Sr. No.',
      'Date',
      'Sub Zone',
      'Total No. of Road Gullies',
      'Name of Locality',
      'Total No. of Road Gullies Cleaned',
      'Today Cleaning road gullies',
      'Balance',
      'Percentage',
      'Today Recleaning Road Gullies  ',
      'Total Recleaning Gullies to till date'
    ];

    const historyRows: string[][] = [
      ['Date', 'Report of Road gullies'], // Row 0
      ['Date_Header', ...headers] // Row 1 (Note that in live history Google Apps Script prepends date)
    ];

    // Generate history records for past 7 days
    for (let day = 7; day >= 0; day--) {
      const dateStr = getPastDate(day);
      const progressScale = (7 - day) / 7;

      const items = [
        ['1', '04.07.2026', 'A1', '2098', 'Civil Lines', Math.round(1500 + 598 * progressScale).toString(), '0', '0', '100', '44', '252'],
        ['2', '', 'A2', '1823', 'Ghumar Mandi', Math.round(1200 + 623 * progressScale).toString(), '0', '0', '100', '17', '67'],
        ['3', '', 'A3', '2630', 'Model Town', Math.round(1800 + 830 * progressScale).toString(), '53', '0', '100', '0', '0'],
        ['4', '', 'A4', '5708', 'Sarabha Nagar', Math.round(3000 + 2708 * progressScale).toString(), '64', '0', '100', '89', '134'],
        ['5', '', 'B1', '2011', 'Tajpur Road', Math.round(1500 + 511 * progressScale).toString(), '0', '0', '100', '0', '0'],
        ['6', '', 'B2', '1720', 'Tibba Road', Math.round(1200 + 520 * progressScale).toString(), '0', '0', '100', '40', '566'],
        ['7', '', 'B3', '2980', 'Sundar Nagar', Math.round(2000 + 980 * progressScale).toString(), '0', '0', '100', '110', '244'],
        ['8', '', 'B4', '1130', 'Shivpuri', Math.round(800 + 330 * progressScale).toString(), '0', '0', '100', '43', '194'],
        ['9', '', 'C1', '1768', 'Ferozepur Road', Math.round(1200 + 568 * progressScale).toString(), '0', '0', '100', '11', '47'],
        ['10', '', 'C2', 'Gill Road', '1880', Math.round(1300 + 580 * progressScale).toString(), '0', '0', '100', '17', '60'],
        ['11', '', 'C3', '1678', 'Link Road', Math.round(1100 + 578 * progressScale).toString(), '0', '0', '100', '18', '56'],
        ['12', '', 'C4', '2261', 'Bus Stand Area', Math.round(1500 + 761 * progressScale).toString(), '0', '0', '100', '15', '51'],
        ['13', '', 'D1', '6152', 'Haibowal Kalan', Math.round(4000 + 1816 * progressScale).toString(), '70', '336', '94.5', '24', '55'],
        ['14', '', 'D2', '3194', 'Haibowal Khurd', Math.round(2000 + 967 * progressScale).toString(), '46', '227', '92.8', '62', '361'],
        ['15', '', 'D3', '4824', 'Ladowal', Math.round(3000 + 1824 * progressScale).toString(), '0', '0', '100', '179', '1941'],
        ['16', '', 'D4', '3924', 'Hambran Road', Math.round(2500 + 1424 * progressScale).toString(), '0', '0', '100', '49', '231']
      ];

      items.forEach(row => {
        historyRows.push([dateStr, ...row]);
      });
    }

    return historyRows;
  }

  return [];
}
