import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Project, Booking, GoogleCalendarEvent, OverrideLog, RecurrenceRule, AppData } from '../types';
import { useAuth } from './AuthContext';
import { useEquipment } from './EquipmentContext';
import { PROJECT_COLORS } from '../constants';
import { loadData, saveData } from '../services/api';

// ---- TYPES ---- //
interface ProjectContextType {
  projects: Project[];
  bookings: Booking[];
  addProject: (projectData: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => Promise<void>;
  updateProject: (id: string, updatedData: Partial<Project>) => Promise<void>;
  cancelProject: (id: string, reason: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  restoreProject: (id: string) => Promise<void>;
  permanentlyDeleteProject: (id: string) => Promise<void>;
  addBooking: (projectId: string, bookingData: Omit<Booking, 'id' | 'projectId'>, options: { force: boolean }) => Promise<void>;
  removeBooking: (bookingId: string) => Promise<void>;
  checkBookingConflict: (equipmentId: string, start: string, end: string, options?: { excludeBookingId?: string, currentProjectId?: string }, customBookings?: Booking[]) => { conflictingProject: Project, type: 'double-book' | 'buffer' } | undefined;
  importGoogleEventAsProject: (event: GoogleCalendarEvent) => Promise<void>;
}

// ---- CONTEXT ---- //
const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

// ---- HOOK ---- //
export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};

// ---- PROVIDER ---- //
export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { allEquipment } = useEquipment();
  const [projects, setProjects] = useState<Project[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Initial Load
  useEffect(() => {
    const fetchData = async () => {
        try {
            const data = await loadData();
            setProjects(data.projects.sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()));
            setBookings(data.bookings);
        } catch (e) {
            console.error("Failed to load project data:", e);
        }
    };
    fetchData();
  }, []);

  const addProject = useCallback(async (projectData: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => {
    if (!currentUser) return;
    
    // Fetch latest data first (Read)
    const data = await loadData();
    
    const newProjects: Project[] = [];
    const { recurrenceRule, ...restOfData } = projectData;

    if (!recurrenceRule) {
      // Single Project Creation
      newProjects.push({
        ...restOfData,
        id: `proj-${Date.now()}`,
        creatorId: currentUser.id,
        creatorName: currentUser.name,
        creatorAvatar: currentUser.avatar,
        assignedTeamMemberIds: restOfData.assignedTeamMemberIds || [],
        overrideLogs: [],
        status: 'active',
      });
    } else {
      // Recurring Project Creation
      const recurringEventId = `recur-${Date.now()}`;
      let currentStartDate = new Date(projectData.startDateTime);
      const projectDuration = new Date(projectData.endDateTime).getTime() - currentStartDate.getTime();
      const recurrenceEndDate = new Date(recurrenceRule.endDate);
      recurrenceEndDate.setHours(23, 59, 59, 999);

      while(currentStartDate <= recurrenceEndDate) {
        const currentEndDate = new Date(currentStartDate.getTime() + projectDuration);
        if (currentEndDate > recurrenceEndDate) break;

        newProjects.push({
          ...restOfData,
          id: `proj-${Date.now()}-${newProjects.length}`,
          startDateTime: currentStartDate.toISOString().slice(0,16),
          endDateTime: currentEndDate.toISOString().slice(0,16),
          creatorId: currentUser.id,
          creatorName: currentUser.name,
          creatorAvatar: currentUser.avatar,
          assignedTeamMemberIds: restOfData.assignedTeamMemberIds || [],
          overrideLogs: [],
          status: 'active',
          recurringEventId,
          recurrenceRule,
        });

        switch(recurrenceRule.frequency) {
          case 'daily': currentStartDate.setDate(currentStartDate.getDate() + 1); break;
          case 'weekly': currentStartDate.setDate(currentStartDate.getDate() + 7); break;
          case 'monthly': currentStartDate.setMonth(currentStartDate.getMonth() + 1); break;
        }
      }
    }
    
    // Modify
    const updatedProjects = [...data.projects, ...newProjects].sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime());
    
    // Write
    await saveData({ ...data, projects: updatedProjects });
    setProjects(updatedProjects);
  }, [currentUser]);

  const updateProject = useCallback(async (id: string, updatedData: Partial<Project>) => {
    const data = await loadData();
    const updatedProjects = data.projects.map(p => p.id === id ? { ...p, ...updatedData } : p)
      .sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime());
    
    await saveData({ ...data, projects: updatedProjects });
    setProjects(updatedProjects);
  }, []);

  const cancelProject = useCallback(async (id: string, reason: string) => {
    await updateProject(id, { status: 'canceled', cancellationReason: reason, canceledAt: new Date().toISOString() });
  }, [updateProject]);

  const deleteProject = useCallback(async (id: string) => {
    await updateProject(id, { status: 'trashed', deletedAt: new Date().toISOString() });
  }, [updateProject]);

  const restoreProject = useCallback(async (id: string) => {
    await updateProject(id, { 
        status: 'active', 
        deletedAt: undefined,
        cancellationReason: undefined,
        canceledAt: undefined,
    });
  }, [updateProject]);

  const permanentlyDeleteProject = useCallback(async (id: string) => {
    const data = await loadData();
    const updatedProjects = data.projects.filter(p => p.id !== id);
    const updatedBookings = data.bookings.filter(b => b.projectId !== id);
    
    await saveData({ ...data, projects: updatedProjects, bookings: updatedBookings });
    setProjects(updatedProjects);
    setBookings(updatedBookings);
  }, []);


  const checkBookingConflict = useCallback((
    equipmentId: string, 
    start: string, 
    end: string, 
    options: { excludeBookingId?: string, currentProjectId?: string } = {}, 
    customBookings?: Booking[]
  ): { conflictingProject: Project; type: 'double-book' | 'buffer' } | undefined => {
    const checkStart = new Date(start);
    const checkEnd = new Date(end);
    const bufferMilliseconds = 30 * 60 * 1000; // 30 minutes
    const checkStartWithBuffer = new Date(checkStart.getTime() - bufferMilliseconds);
    const checkEndWithBuffer = new Date(checkEnd.getTime() + bufferMilliseconds);

    const bookingsToCheck = customBookings || bookings;

    for (const booking of bookingsToCheck) {
      if (booking.id === options.excludeBookingId || booking.equipmentId !== equipmentId || booking.projectId === options.currentProjectId) {
        continue;
      }
      
      const conflictingProject = projects.find(p => p.id === booking.projectId && p.status === 'active');
      if (!conflictingProject) continue;

      const bookingStart = new Date(booking.startDateTime);
      const bookingEnd = new Date(booking.endDateTime);

      // Check for direct overlap
      if (checkStart < bookingEnd && bookingStart < checkEnd) {
        return { conflictingProject, type: 'double-book' };
      }

      // Check for buffer overlap
      if (checkStartWithBuffer < bookingEnd && bookingStart < checkEndWithBuffer) {
        return { conflictingProject, type: 'buffer' };
      }
    }

    return undefined;
  }, [bookings, projects]);

  const addBooking = useCallback(async (projectId: string, bookingData: Omit<Booking, 'id' | 'projectId'>, options: { force: boolean }) => {
    const { force } = options;
    
    // Fetch fresh data for validation
    const data = await loadData();
    
    // Re-check conflict with fresh data
    const conflict = checkBookingConflict(
        bookingData.equipmentId, 
        bookingData.startDateTime, 
        bookingData.endDateTime, 
        { currentProjectId: projectId },
        data.bookings // Use fresh bookings
    );
    
    if (!force && conflict) {
      console.warn("Booking conflict detected", conflict);
      // You might want to trigger a UI notification here that data changed
      return; 
    }
    
    let currentProjects = data.projects;
    
    if (force && conflict && currentUser) {
      const projectIndex = currentProjects.findIndex(p => p.id === projectId);
      const equipment = data.equipment.find(e => e.id === bookingData.equipmentId) || allEquipment.find(e => e.id === bookingData.equipmentId);
      
      if (projectIndex !== -1 && equipment) {
        const logEntry: OverrideLog = {
          id: `log-${Date.now()}`,
          overriddenById: currentUser.id,
          overriddenByName: currentUser.name,
          equipmentId: equipment.id,
          equipmentName: equipment.name,
          conflictType: conflict.type,
          timestamp: new Date().toISOString(),
          conflictingProjectId: conflict.conflictingProject.id,
          conflictingProjectName: conflict.conflictingProject.name,
        };
        const updatedLogs = [...(currentProjects[projectIndex].overrideLogs || []), logEntry];
        currentProjects[projectIndex] = { ...currentProjects[projectIndex], overrideLogs: updatedLogs };
      }
    }

    const newBooking: Booking = {
      ...bookingData,
      id: `book-${Date.now()}`,
      projectId: projectId,
    };
    
    const updatedBookings = [...data.bookings, newBooking];
    
    await saveData({ ...data, bookings: updatedBookings, projects: currentProjects });
    setBookings(updatedBookings);
    setProjects(currentProjects);
  }, [checkBookingConflict, currentUser, allEquipment]);
  
  const removeBooking = useCallback(async (bookingId: string) => {
    const data = await loadData();
    const updatedBookings = data.bookings.filter(b => b.id !== bookingId);
    
    await saveData({ ...data, bookings: updatedBookings });
    setBookings(updatedBookings);
  }, []);
  
  const importGoogleEventAsProject = useCallback(async (event: GoogleCalendarEvent) => {
    if (!currentUser) return;
    const projectData = {
        name: event.title,
        description: `Imported from Google Calendar.`,
        location: 'TBD',
        notes: '',
        color: PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
        startDateTime: event.startDateTime,
        endDateTime: event.endDateTime,
        assignedTeamMemberIds: [],
    };
    await addProject(projectData);
  }, [currentUser, addProject]);

  const value = {
    projects,
    bookings,
    addProject,
    updateProject,
    cancelProject,
    deleteProject,
    restoreProject,
    permanentlyDeleteProject,
    addBooking,
    removeBooking,
    checkBookingConflict,
    importGoogleEventAsProject,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};