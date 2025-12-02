
import { Equipment, User } from './types';

// REPLACE THIS WITH YOUR DEPLOYED WEB APP URL
export const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxdWd-U7Z2feB_h2V473qs4TD2hYnBDVm3XZPMq6Rm9Wv8H8ZLHO_WFo_crkalHlZ41/exec';

export const INITIAL_EQUIPMENT: Equipment[] = [
  { id: 'cam-001', name: 'Sony FX9 Cinema Camera', category: 'Camera', imageUrl: 'https://picsum.photos/seed/cam001/300/200' },
  { id: 'cam-002', name: 'ARRI Alexa Mini LF', category: 'Camera', imageUrl: 'https://picsum.photos/seed/cam002/300/200' },
  { id: 'cam-003', name: 'RED Komodo 6K', category: 'Camera', imageUrl: 'https://picsum.photos/seed/cam003/300/200' },
  { id: 'lens-001', name: 'Zeiss Supreme Prime Set', category: 'Lenses', imageUrl: 'https://picsum.photos/seed/lens001/300/200' },
  { id: 'lens-002', name: 'Angenieux Optimo Zoom', category: 'Lenses', imageUrl: 'https://picsum.photos/seed/lens002/300/200' },
  { id: 'light-001', name: 'Aputure 600d Pro Light', category: 'Lighting', imageUrl: 'https://picsum.photos/seed/light001/300/200' },
  { id: 'light-002', name: 'Astera Titan Tube Kit', category: 'Lighting', imageUrl: 'https://picsum.photos/seed/light002/300/200' },
  { id: 'grip-001', name: 'Dana Dolly Kit', category: 'Grip', imageUrl: 'https://picsum.photos/seed/grip001/300/200' },
  { id: 'grip-002', name: 'C-Stand Package (10)', category: 'Grip', imageUrl: 'https://picsum.photos/seed/grip002/300/200' },
  { id: 'audio-001', name: 'Sound Devices 833 Mixer', category: 'Audio', imageUrl: 'https://picsum.photos/seed/audio001/300/200' },
  { id: 'audio-002', name: 'Sennheiser MKH-416 Mic', category: 'Audio', imageUrl: 'https://picsum.photos/seed/audio002/300/200' },
  { id: 'power-001', name: 'Honda EU2200i Generator', category: 'Power', imageUrl: 'https://picsum.photos/seed/power001/300/200' },
];

export const PROJECT_COLORS = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#eab308', // yellow-500
  '#84cc16', // lime-500
  '#22c55e', // green-500
  '#14b8a6', // teal-500
  '#06b6d4', // cyan-500
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#d946ef', // fuchsia-500
  '#ec4899', // pink-500
];

export const INITIAL_TEAM_MEMBERS: User[] = [
    { id: 'user-001', name: 'Alex Johnson', email: 'alex.j@corp.com', avatar: 'https://i.pravatar.cc/150?u=alex.j@corp.com' },
    { id: 'user-002', name: 'Brenda Smith', email: 'brenda.s@corp.com', avatar: 'https://i.pravatar.cc/150?u=brenda.s@corp.com' },
    { id: 'user-003', name: 'Carlos Gomez', email: 'carlos.g@corp.com', avatar: 'https://i.pravatar.cc/150?u=carlos.g@corp.com' },
    { id: 'user-004', name: 'Diana Chen', email: 'diana.c@corp.com', avatar: 'https://i.pravatar.cc/150?u=diana.c@corp.com' },
    { id: 'user-005', name: 'Ethan Williams', email: 'ethan.w@corp.com', avatar: 'https://i.pravatar.cc/150?u=ethan.w@corp.com' },
];
