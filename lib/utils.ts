import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function formatTime(timestamp: Date | string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function getMoodEmoji(mood: string): string {
  const moodEmojis: { [key: string]: string } = {
    happy: '😊',
    excited: '🤩',
    calm: '😌',
    sad: '😢',
    anxious: '😰',
    lonely: '😔',
  };
  return moodEmojis[mood] || '😐';
}

export function getMoodLabel(mood: string): string {
  const moodLabels: { [key: string]: string } = {
    happy: 'Mutlu',
    excited: 'Heyecanlı',
    calm: 'Sakin',
    sad: 'Üzgün',
    anxious: 'Endişeli',
    lonely: 'Yalnız',
  };
  return moodLabels[mood] || mood;
}


