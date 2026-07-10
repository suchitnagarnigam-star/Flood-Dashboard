import React from 'react';

export type SegmentStatus = 'Completed' | 'In Progress' | 'Not Started';

export interface OverviewMetrics {
  totalLabel: string;
  completedLabel: string;
  totalValue: number;
  completedValue: number;
  percentComplete: number;
  notStartedCount: number;
  notStartedPercent: number;
  statusColor: 'red' | 'yellow' | 'green';
}

export interface ModuleConfig {
  id: string;
  name: string;
  department: string;
  liveTab: string;
  historyTab: string;
  liveHeaderRowIndex?: number;
  historyHeaderRowIndex?: number;
  
  // Data processing
  parseRow: (row: string[], headers: string[]) => Record<string, any>;
  statusLogic: (row: Record<string, any>) => SegmentStatus;
  getOverviewMetrics: (liveData: Record<string, any>[], daysRemaining: number) => OverviewMetrics;
  
  // Custom detail page component
  DetailView: React.ComponentType<{
    liveData: Record<string, any>[];
    historyData: Record<string, any>[];
    daysRemaining: number;
  }>;
}
