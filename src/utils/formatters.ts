// Utility functions for formatting data in the ACLS Timer app

/**
 * Format seconds to MM:SS format
 */
export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Format seconds to HH:MM:SS format for longer durations
 */
export const formatLongTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  
  return formatTime(seconds);
};

/**
 * Format date to localized string
 */
export const formatDate = (date: Date, locale: string = 'pt-BR'): string => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
};

/**
 * Format date and time to localized string
 */
export const formatDateTime = (date: Date, locale: string = 'pt-BR'): string => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
};

/**
 * Format time to HH:MM format
 */
export const formatTimeShort = (date: Date, locale: string = 'pt-BR'): string => {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export const formatRelativeTime = (date: Date, locale: string = 'pt-BR'): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Agora';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} min atrás`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h atrás`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} dias atrás`;
  }
  
  return formatDate(date, locale);
};

/**
 * Format medication count with proper pluralization
 */
export const formatMedicationCount = (count: number, medicationName: string): string => {
  if (count === 0) return `Nenhuma ${medicationName.toLowerCase()}`;
  if (count === 1) return `1 dose de ${medicationName}`;
  return `${count} doses de ${medicationName}`;
};

/**
 * Format shock count with proper pluralization
 */
export const formatShockCount = (count: number, shockType: string): string => {
  if (count === 0) return `Nenhuma ${shockType.toLowerCase()}`;
  if (count === 1) return `1 ${shockType.toLowerCase()}`;
  return `${count} ${shockType.toLowerCase()}s`;
};

/**
 * Format cycle information
 */
export const formatCycleInfo = (currentCycle: number, totalCycles: number): string => {
  return `Ciclo ${currentCycle} de ${totalCycles}`;
};

/**
 * Format duration between two dates
 */
export const formatDuration = (startDate: Date, endDate?: Date): string => {
  const end = endDate || new Date();
  const durationInSeconds = Math.floor((end.getTime() - startDate.getTime()) / 1000);
  return formatLongTime(durationInSeconds);
};

/**
 * Format file size in bytes to human readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Format percentage with specified decimal places
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * Format compression rate for display
 */
export const formatCompressionRate = (rate: number): string => {
  return `${rate} comp/min`;
};

/**
 * Format energy level for defibrillation
 */
export const formatEnergyLevel = (joules: number): string => {
  return `${joules}J`;
};

/**
 * Format dose with unit
 */
export const formatDose = (dose: string, weight?: number): string => {
  if (weight && dose.includes('mg/kg')) {
    const mgPerKg = parseFloat(dose);
    const totalMg = mgPerKg * weight;
    return `${totalMg}mg (${dose})`;
  }
  return dose;
};

/**
 * Format quality score
 */
export const formatQualityScore = (score: number): string => {
  return `${Math.round(score)}%`;
};

/**
 * Format countdown timer (shows negative values as positive)
 */
export const formatCountdown = (seconds: number): string => {
  const absSeconds = Math.abs(seconds);
  const sign = seconds < 0 ? '+' : '';
  return `${sign}${formatTime(absSeconds)}`;
};

/**
 * Format arrest type for display
 */
export const formatArrestType = (arrestType: string): string => {
  const typeMap: Record<string, string> = {
    'VF_VT': 'FV/TV',
    'TV_SP': 'TV sem Pulso',
    'FV_TV': 'FV/TV',
    'ASYSTOLE': 'Assistolia',
    'Assistolia': 'Assistolia',
    'PEA': 'AESP',
    'AESP': 'AESP'
  };
  
  return typeMap[arrestType] || arrestType;
};

/**
 * Format outcome for display
 */
export const formatOutcome = (outcome: string): string => {
  const outcomeMap: Record<string, string> = {
    'RCE': 'Retorno da Circulação Espontânea',
    'OBITO': 'Óbito',
    'EM_ANDAMENTO': 'Em Andamento'
  };
  
  return outcomeMap[outcome] || outcome;
};

/**
 * Format user role for display
 */
export const formatUserRole = (role: string): string => {
  const roleMap: Record<string, string> = {
    'medico': 'Médico',
    'enfermeiro': 'Enfermeiro',
    'tecnico': 'Técnico',
    'estudante': 'Estudante'
  };
  
  return roleMap[role] || role;
};

/**
 * Capitalize first letter of each word
 */
export const capitalizeWords = (text: string): string => {
  return text.replace(/\b\w/g, l => l.toUpperCase());
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};