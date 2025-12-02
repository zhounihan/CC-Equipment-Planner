import React, { createContext, useContext, useState } from 'react';
import { GoogleCalendarEvent } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

// ---- TYPES ---- //
interface GoogleCalendarContextType {
  googleCalendarEvents: GoogleCalendarEvent[];
  showGoogleCalendar: boolean;
  toggleShowGoogleCalendar: () => void;
  removeEvent: (eventId: string) => void;
}

// ---- CONTEXT ---- //
const GoogleCalendarContext = createContext<GoogleCalendarContextType | undefined>(undefined);

// ---- HOOK ---- //
export const useGoogleCalendar = () => {
  const context = useContext(GoogleCalendarContext);
  if (context === undefined) {
    throw new Error('useGoogleCalendar must be used within a GoogleCalendarProvider');
  }
  return context;
};

// ---- PROVIDER ---- //
export const GoogleCalendarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [googleCalendarEvents, setGoogleCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [showGoogleCalendar, setShowGoogleCalendar] = useState<boolean>(true);

  const toggleShowGoogleCalendar = () => {
    setShowGoogleCalendar(prev => !prev);
  };

  const removeEvent = (eventId: string) => {
    setGoogleCalendarEvents(prev => prev.filter(e => e.id !== eventId));
  };

  const value = {
    googleCalendarEvents,
    showGoogleCalendar,
    toggleShowGoogleCalendar,
    removeEvent,
  };

  return (
    <GoogleCalendarContext.Provider value={value}>
      {children}
    </GoogleCalendarContext.Provider>
  );
};