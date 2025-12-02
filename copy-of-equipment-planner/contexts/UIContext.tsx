import React, { createContext, useContext, useState, useCallback } from 'react';

// ---- TYPES ---- //
interface UIContextType {
  isProjectModalOpen: boolean;
  initialStartDate?: string;
  openProjectModal: (startDate?: Date) => void;
  closeProjectModal: () => void;
}

// ---- CONTEXT ---- //
const UIContext = createContext<UIContextType | undefined>(undefined);

// ---- HOOK ---- //
export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};

// ---- PROVIDER ---- //
export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [initialStartDate, setInitialStartDate] = useState<string | undefined>();

  const openProjectModal = useCallback((startDate?: Date) => {
    if (startDate) {
      const formattedDate = startDate.toISOString().slice(0, 16);
      setInitialStartDate(formattedDate);
    } else {
      setInitialStartDate(undefined);
    }
    setIsProjectModalOpen(true);
  }, []);

  const closeProjectModal = useCallback(() => {
    setIsProjectModalOpen(false);
    setInitialStartDate(undefined); // Clear date when closing
  }, []);

  const value = {
    isProjectModalOpen,
    initialStartDate,
    openProjectModal,
    closeProjectModal,
  };

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
};