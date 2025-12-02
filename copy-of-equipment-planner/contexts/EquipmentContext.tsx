
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Equipment } from '../types';
import { INITIAL_EQUIPMENT } from '../constants';
import { loadData, saveData } from '../services/api';

// ---- TYPES ---- //
interface EquipmentContextType {
  allEquipment: Equipment[];
  addEquipment: (equipment: Omit<Equipment, 'id'>) => Promise<void>;
  updateEquipment: (id: string, updatedEquipment: Omit<Equipment, 'id'>) => Promise<void>;
  deleteEquipment: (id: string) => Promise<void>;
}

// ---- CONTEXT ---- //
const EquipmentContext = createContext<EquipmentContextType | undefined>(undefined);

// ---- HOOK ---- //
export const useEquipment = () => {
  const context = useContext(EquipmentContext);
  if (context === undefined) {
    throw new Error('useEquipment must be used within an EquipmentProvider');
  }
  return context;
};

// ---- PROVIDER ---- //
export const EquipmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allEquipment, setAllEquipment] = useState<Equipment[]>([]);

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        // loadData now handles seeding if the DB is empty.
        const data = await loadData();
        setAllEquipment(data.equipment || []);
      } catch (e) {
        console.error("Failed to load equipment:", e);
        // Fallback to defaults to keep UI usable if backend fails
        setAllEquipment(INITIAL_EQUIPMENT);
      }
    };
    fetchEquipment();
  }, []);

  const addEquipment = async (equipmentData: Omit<Equipment, 'id'>) => {
    const data = await loadData();
    const newEquipment: Equipment = {
      ...equipmentData,
      id: `eq-${Date.now()}`,
    };
    const updatedList = [...data.equipment, newEquipment];
    
    await saveData({ ...data, equipment: updatedList });
    setAllEquipment(updatedList);
  };

  const updateEquipment = async (id: string, updatedData: Omit<Equipment, 'id'>) => {
    const data = await loadData();
    const updatedList = data.equipment.map(eq => (eq.id === id ? { id, ...updatedData } : eq));
    
    await saveData({ ...data, equipment: updatedList });
    setAllEquipment(updatedList);
  };

  const deleteEquipment = async (id: string) => {
    const data = await loadData();
    const updatedList = data.equipment.filter(eq => eq.id !== id);
    
    await saveData({ ...data, equipment: updatedList });
    setAllEquipment(updatedList);
  };
  
  const value = {
    allEquipment,
    addEquipment,
    updateEquipment,
    deleteEquipment,
  };

  return (
    <EquipmentContext.Provider value={value}>
      {children}
    </EquipmentContext.Provider>
  );
};
