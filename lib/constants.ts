export const CATEGORIES = [
  'Deep Work',
  'Meeting',
  'Learning',
  'Reading',
  'Useless Time',
  'Useful Time',
  'Sport',
] as const

export const ENERGY_LEVELS = ['Low', 'Medium', 'High'] as const

// Hex colors — used with inline styles to avoid Tailwind purging dynamic classes
export const CATEGORY_COLORS: Record<string, string> = {
  'Deep Work':    '#3b82f6', // blue
  'Meeting':      '#a855f7', // purple
  'Learning':     '#22c55e', // green
  'Reading':      '#14b8a6', // teal
  'Useless Time': '#ef4444', // red
  'Useful Time':  '#f59e0b', // amber
  'Sport':        '#10b981', // emerald
}

export const ENERGY_COLORS: Record<string, string> = {
  'Low':    '#ef4444',
  'Medium': '#f59e0b',
  'High':   '#22c55e',
}

export const ENERGY_ICONS: Record<string, string> = {
  'Low':    '↓',
  'Medium': '→',
  'High':   '↑',
}
