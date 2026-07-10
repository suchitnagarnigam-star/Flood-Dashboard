import type { ModuleConfig } from '../types/module';
import { DesiltingDetail } from '../modules/desilting/DesiltingDetail';
import { GullyCleaningDetail } from '../modules/gullycleaning/GullyCleaningDetail';

export const MODULE_REGISTRY: ModuleConfig[] = [
  {
    id: 'desilting',
    name: 'Desilting of sewer lines',
    department: 'Municipal Corporation / O&M Cell',
    liveTab: 'Desilting_Live',
    historyTab: 'Desilting_History',
    
    parseRow: (row, headers) => {
      const obj: Record<string, any> = {};
      headers.forEach((header, index) => {
        const value = row[index] || '';
        // Map specific sheet columns to structured keys
        if (header === 'Sr. No.') obj.Sr_No = value;
        else if (header === 'Line') obj.Line = value;
        else if (header === 'Type') obj.Type = value;
        else if (header === 'Length') obj.Length = Number(value) || 0;
        else if (header === 'Size') obj.Size = value;
        else if (header === 'Contractor') obj.Contractor = value;
        else if (header.includes('Daily Progress')) obj.Daily_Progress = Number(value) || 0;
        else if (header.includes('Cumulative Progress')) obj.Cumulative_Progress = Number(value) || 0;
        else if (header.includes('% Progress')) obj.Percent_Progress = value;
        else if (header === 'Remarks') obj.Remarks = value;
        else {
          // Normalize column headers to camelCase keys for general properties
          const key = header
            .replace(/[^a-zA-Z0-9 ]/g, '')
            .split(' ')
            .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join('');
          obj[key] = value;
        }
      });
      return obj;
    },

    statusLogic: (row) => {
      const remarks = String(row.Remarks || '').toLowerCase();
      const length = Number(row.Length) || 0;
      const cumulative = Number(row.Cumulative_Progress) || 0;
      const pct = length > 0 ? (cumulative / length) : 0;

      // Status: Completed if 100% complete OR Remarks matches "completed"
      if (pct >= 1 || remarks.includes('completed')) {
        return 'Completed';
      }
      // Status: In Progress if any cumulative meters done OR progress reported
      if (pct > 0 || (row.Remarks && row.Remarks.trim().length > 0)) {
        return 'In Progress';
      }
      return 'Not Started';
    },

    getOverviewMetrics: (liveData, daysRemaining) => {
      let totalLength = 0;
      let completedLength = 0;
      let notStartedCount = 0;

      liveData.forEach((row) => {
        totalLength += Number(row.Length) || 0;
        completedLength += Number(row.Cumulative_Progress) || 0;
        if (row.status === 'Not Started') {
          notStartedCount++;
        }
      });

      const percentComplete = totalLength > 0 ? Math.round((completedLength / totalLength) * 100) : 0;
      const notStartedPercent = liveData.length > 0 ? Math.round((notStartedCount / liveData.length) * 100) : 0;

      // Aggregate Alert Logic:
      // Red: Meaningful (>10%) "Not Started" share within 30 days of monsoon target OR overall complete < 80% with <= 15 days left
      // Green: 100% complete OR no "Not Started" segments left
      // Yellow: Moderate progress or not close to monsoon date yet
      let statusColor: 'red' | 'yellow' | 'green' = 'yellow';
      if (percentComplete === 100 || notStartedCount === 0) {
        statusColor = 'green';
      } else if (daysRemaining <= 30 && notStartedPercent > 10) {
        statusColor = 'red';
      } else if (daysRemaining <= 15 && percentComplete < 80) {
        statusColor = 'red';
      }

      return {
        totalLabel: 'Total Sewer Length',
        completedLabel: 'Desilted Length',
        totalValue: totalLength,
        completedValue: completedLength,
        percentComplete,
        notStartedCount,
        notStartedPercent,
        statusColor,
      };
    },

    DetailView: DesiltingDetail,
  },
  {
    id: 'gully-cleaning',
    name: 'Road Gully Cleaning',
    department: 'Municipal Corporation / O&M Cell',
    liveTab: 'GullyCleaning_Live',
    historyTab: 'GullyCleaning_History',
    liveHeaderRowIndex: 1,
    historyHeaderRowIndex: 1,

    parseRow: (row, headers) => {
      const obj: Record<string, any> = {};
      headers.forEach((header, index) => {
        const value = row[index] || '';
        const trimmedHeader = header.trim();
        
        if (trimmedHeader === 'Sr. No.') {
          obj.Sr_No = value;
        } else if (trimmedHeader === 'Sub Zone') {
          obj.Sub_Zone = value;
          obj.Zone = value ? `Zone ${value.charAt(0).toUpperCase()}` : 'Unknown';
        } else if (trimmedHeader === 'Name of Locality') {
          obj.Name_of_Locality = value;
          obj.Ward = value || 'N/A'; // Compatibility
        } else if (trimmedHeader.includes('Total No. of Road Gullies Cleaned') || trimmedHeader.includes('Gullies Cleaned')) {
          obj.Gullies_Cleaned = Number(value) || 0;
        } else if (trimmedHeader.includes('Total No. of Road Gullies') || trimmedHeader.includes('Total Gullies')) {
          obj.Total_Gullies = Number(value) || 0;
        } else if (trimmedHeader.includes('Today Cleaning road gullies') || trimmedHeader.includes('Today Cleaned')) {
          obj.Today_Cleaned = Number(value) || 0;
        } else if (trimmedHeader === 'Balance') {
          obj.Balance = Number(value) || 0;
        } else if (trimmedHeader === 'Percentage') {
          obj.Percentage = value;
        } else if (trimmedHeader.includes('Today Recleaning Road Gullies')) {
          obj.Today_Recleaning = Number(value) || 0;
        } else if (trimmedHeader.includes('Total Recleaning Gullies to till date')) {
          obj.Total_Recleaning = Number(value) || 0;
        } else {
          const key = header
            .replace(/[^a-zA-Z0-9 ]/g, '')
            .split(' ')
            .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join('');
          obj[key] = value;
        }
      });
      return obj;
    },

    statusLogic: (row) => {
      const total = Number(row.Total_Gullies) || 0;
      const cleaned = Number(row.Gullies_Cleaned) || 0;

      if (cleaned === 0) {
        return 'Not Started';
      }
      if (cleaned >= total) {
        return 'Completed';
      }
      return 'In Progress';
    },

    getOverviewMetrics: (liveData, daysRemaining) => {
      let totalGullies = 0;
      let cleanedGullies = 0;
      let notStartedCount = 0;

      liveData.forEach((row) => {
        totalGullies += Number(row.Total_Gullies) || 0;
        cleanedGullies += Number(row.Gullies_Cleaned) || 0;
        if (row.status === 'Not Started') {
          notStartedCount++;
        }
      });

      const percentComplete = totalGullies > 0 ? Math.round((cleanedGullies / totalGullies) * 100) : 0;
      const notStartedPercent = liveData.length > 0 ? Math.round((notStartedCount / liveData.length) * 100) : 0;

      let statusColor: 'red' | 'yellow' | 'green' = 'yellow';
      if (percentComplete === 100 || notStartedCount === 0) {
        statusColor = 'green';
      } else if (daysRemaining <= 30 && notStartedPercent > 10) {
        statusColor = 'red';
      } else if (daysRemaining <= 15 && percentComplete < 80) {
        statusColor = 'red';
      }

      return {
        totalLabel: 'Total Road Gullies',
        completedLabel: 'Cleaned Gullies',
        totalValue: totalGullies,
        completedValue: cleanedGullies,
        percentComplete,
        notStartedCount,
        notStartedPercent,
        statusColor,
      };
    },

    DetailView: GullyCleaningDetail,
  },
];
