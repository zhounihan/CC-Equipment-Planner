
export interface Equipment {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // Image URL
}

export interface OverrideLog {
  id: string;
  overriddenByName: string;
  overriddenById: string;
  equipmentName: string;
  equipmentId: string;
  conflictType: 'double-book' | 'buffer';
  timestamp: string;
  conflictingProjectName: string;
  conflictingProjectId: string;
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly';
  endDate: string;
}

export interface Project {
  id:string;
  name: string;
  description: string;
  location: string;
  notes: string;
  color: string;
  startDateTime: string; // YYYY-MM-DDTHH:mm
  endDateTime: string;   // YYYY-MM-DDTHH:mm
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  assignedTeamMemberIds: string[];
  overrideLogs?: OverrideLog[];
  status: 'active' | 'canceled' | 'trashed';
  cancellationReason?: string;
  canceledAt?: string;
  deletedAt?: string;
  recurringEventId?: string;
  recurrenceRule?: RecurrenceRule;
}

export interface Booking {
  id: string;
  projectId: string;
  equipmentId: string;
  startDateTime: string;
  endDateTime: string;
}

export interface GoogleCalendarEvent {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime: string;
}

export interface AppData {
  projects: Project[];
  bookings: Booking[];
  equipment: Equipment[];
  users: User[];
  initialized?: boolean;
}