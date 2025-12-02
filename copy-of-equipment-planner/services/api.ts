
import { GOOGLE_SCRIPT_URL, INITIAL_EQUIPMENT, INITIAL_TEAM_MEMBERS } from '../constants';
import { AppData } from '../types';

export const loadData = async (): Promise<AppData> => {
  // Use 'load' to match backend convention
  const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=load`);
  
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }
  
  const result = await response.json();
  
  if (result.status === 'error') {
    throw new Error(result.message);
  }

  // The backend returns the data directly or wrapped. 
  // Based on the script, we expect the object to be the data itself or standard response.
  // Assuming the backend returns the AppData object directly on success.
  const data: AppData = result; 
  
  // --- SEEDING LOGIC ---
  // We use the 'initialized' flag to distinguish between a brand new database
  // and a database where the user intentionally deleted everything.
  let isDirty = false;
  let seededData: AppData = {
      projects: data.projects || [],
      bookings: data.bookings || [],
      equipment: data.equipment || [],
      users: data.users || [],
      initialized: data.initialized || false
  };

  // Only seed if we haven't initialized before
  if (!seededData.initialized) {
      seededData.users = [...INITIAL_TEAM_MEMBERS];
      seededData.equipment = [...INITIAL_EQUIPMENT];
      seededData.initialized = true;
      isDirty = true;
  }

  // If we seeded data, save it back to the server immediately.
  if (isDirty) {
      saveData(seededData).catch(e => console.warn("Background seeding failed:", e));
      return seededData;
  }
  
  return seededData;
};

export const saveData = async (data: AppData): Promise<void> => {
  // We use text/plain for the content type to avoid CORS preflight (OPTIONS) requests
  // which can fail in some Apps Script environments.
  const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=save`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'text/plain;charset=utf-8', 
    },
  });

  if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
  }
  
  const result = await response.json();
  if (result.status === 'error') {
      throw new Error(result.message);
  }
};