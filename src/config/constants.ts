// Configurable Monsoon Target Date for Ludhiana (Punjab)
export const MONSOON_TARGET_DATE = '2026-07-10'; // yyyy-MM-dd

// Shared status colors for consistency across overview cards, donuts, badges, and trends
export const STATUS_COLORS = {
  Completed: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    hex: '#34d399', // For charts (Tailwind Emerald-400)
    hoverBg: 'hover:bg-emerald-500/20',
  },
  'In Progress': {
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    hex: '#fbbf24', // For charts (Tailwind Amber-400)
    hoverBg: 'hover:bg-amber-500/20',
  },
  'Not Started': {
    text: 'text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    hex: '#f87171', // For charts (Tailwind Rose-400)
    hoverBg: 'hover:bg-rose-500/20',
  },
};

// Global function to calculate days remaining from a target date
export function getDaysRemaining(targetDateStr: string): number {
  const target = new Date(targetDateStr);
  const today = new Date();
  
  // Set times to midnight to calculate pure day differences
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
