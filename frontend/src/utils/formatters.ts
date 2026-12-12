export const formatNumber = (value: number) => new Intl.NumberFormat('en-IN').format(value);
export const formatPercent = (value: number) => `${value.toFixed(1)}%`;
export const formatTime = (date: string | Date) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export const titleCase = (value: string) => value.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
