// lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const characterColors = [
  { name: 'Slate', value: 'slate', bg: 'bg-slate-500', ring: 'ring-slate-500' },
  { name: 'Red', value: 'red', bg: 'bg-red-500', ring: 'ring-red-500' },
  { name: 'Orange', value: 'orange', bg: 'bg-orange-500', ring: 'ring-orange-500' },
  { name: 'Amber', value: 'amber', bg: 'bg-amber-500', ring: 'ring-amber-500' },
  { name: 'Green', value: 'green', bg: 'bg-green-500', ring: 'ring-green-500' },
  { name: 'Teal', value: 'teal', bg: 'bg-teal-500', ring: 'ring-teal-500' },
  { name: 'Blue', value: 'blue', bg: 'bg-blue-500', ring: 'ring-blue-500' },
  { name: 'Indigo', value: 'indigo', bg: 'bg-indigo-500', ring: 'ring-indigo-500' },
  { name: 'Purple', value: 'purple', bg: 'bg-purple-500', ring: 'ring-purple-500' },
  { name: 'Pink', value: 'pink', bg: 'bg-pink-500', ring: 'ring-pink-500' },
];

export const characterRoles = [
  'Protagonist',
  'Antagonist',
  'Love Interest',
  'Mentor',
  'Sidekick',
  'Rival',
  'Friend',
  'Parent',
  'Narrator',
  'Mysterious Figure',
];

export const characterEmojis = [
  '👨', '👩', '👦', '👧', '🧑', '👴', '👵',
  '🧙‍♂️', '🧙‍♀️', '🧝‍♂️', '🧝‍♀️', '🧛‍♂️', '🧛‍♀️',
  '🦸‍♂️', '🦸‍♀️', '🦹‍♂️', '🦹‍♀️', '👑', '💂',
  '🥷', '👼', '😈', '👻', '🤖', '👽'
];