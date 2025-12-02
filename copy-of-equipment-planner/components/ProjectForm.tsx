import React, { useState } from 'react';
import { Project, User, RecurrenceRule } from '../types';
import PlusIcon from './icons/PlusIcon';
import { PROJECT_COLORS } from '../constants';
import TeamMemberSelector from './TeamMemberSelector';
import UsersIcon from './icons/UsersIcon';
import CalendarIcon from './icons/CalendarIcon';

interface ProjectFormProps {
  onCreateProject: (project: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => void;
  initialStartDate?: string;
  onCancel: () => void;
  teamMembers: User[];
}

const ProjectForm: React.FC<ProjectFormProps> = ({ onCreateProject, initialStartDate, onCancel, teamMembers }) => {
  const getInitialEndDate = (start: string): string => {
    if (!start) return '';
    const startDate = new Date(start);
    startDate.setHours(startDate.getHours() + 1);
    return startDate.toISOString().slice(0, 16);
  };
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [startDateTime, setStartDateTime] = useState(initialStartDate || '');
  const [endDateTime, setEndDateTime] = useState(initialStartDate ? getInitialEndDate(initialStartDate) : '');
  const [assignedTeamMemberIds, setAssignedTeamMemberIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule>({ frequency: 'daily', endDate: ''});


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !startDateTime || !endDateTime || !location || !description) {
      setError('Please fill out all required fields.');
      return;
    }
    if (new Date(startDateTime) >= new Date(endDateTime)) {
        setError('End date & time must be after start date & time.');
        return;
    }
    if (isRecurring) {
        if (!recurrenceRule.endDate) {
            setError('Please select an end date for the recurring project.');
            return;
        }
        if (new Date(endDateTime) > new Date(recurrenceRule.endDate)) {
            setError('The recurrence end date must be on or after the project\'s end date.');
            return;
        }
    }

    setError('');
    onCreateProject({ 
      name, 
      description, 
      location, 
      notes, 
      color, 
      startDateTime, 
      endDateTime, 
      assignedTeamMemberIds,
      recurrenceRule: isRecurring ? recurrenceRule : undefined,
    });
    
    // Reset form
    setName('');
    setDescription('');
    setLocation('');
    setNotes('');
    setColor(PROJECT_COLORS[0]);
    setStartDateTime('');
    setEndDateTime('');
    setAssignedTeamMemberIds([]);
    setIsRecurring(false);
    setRecurrenceRule({ frequency: 'daily', endDate: '' });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 pt-2">Create New Project</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="projectName" className="block text-sm font-medium text-gray-700">Project Name</label>
          <input
            type="text"
            id="projectName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Summer Commercial Shoot"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            id="description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="A brief description of the project."
          />
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
          <input
            type="text"
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Downtown Studio"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDateTime" className="block text-sm font-medium text-gray-700">Start Date & Time</label>
            <input
              type="datetime-local"
              id="startDateTime"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="endDateTime" className="block text-sm font-medium text-gray-700">End Date & Time</label>
            <input
              type="datetime-local"
              id="endDateTime"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-md border">
            <div className="flex items-center">
                <input
                    id="isRecurring"
                    type="checkbox"
                    checked={isRecurring}
                    onChange={e => setIsRecurring(e.target.checked)}
                    className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <label htmlFor="isRecurring" className="ml-3 block text-sm font-medium text-gray-700">
                    This is a recurring project
                </label>
            </div>
            {isRecurring && (
                <div className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="frequency" className="block text-xs font-medium text-gray-600">Frequency</label>
                        <select
                            id="frequency"
                            value={recurrenceRule.frequency}
                            onChange={e => setRecurrenceRule(r => ({ ...r, frequency: e.target.value as RecurrenceRule['frequency'] }))}
                            className="mt-1 block w-full text-sm px-2 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="endDate" className="block text-xs font-medium text-gray-600">Repeat Until</label>
                        <input
                            type="date"
                            id="endDate"
                            value={recurrenceRule.endDate}
                            onChange={e => setRecurrenceRule(r => ({ ...r, endDate: e.target.value }))}
                            className="mt-1 block w-full text-sm px-2 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                </div>
            )}
        </div>
        
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                <UsersIcon className="h-5 w-5" />
                Assign Team Members
            </label>
            <TeamMemberSelector 
                allTeamMembers={teamMembers}
                selectedMemberIds={assignedTeamMemberIds}
                onChange={setAssignedTeamMemberIds}
            />
        </div>

        <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
            <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Any additional details, contact info, etc."
            />
        </div>
         <div>
            <label className="block text-sm font-medium text-gray-700">Project Color</label>
            <div className="mt-2 flex space-x-2">
                {PROJECT_COLORS.map((c) => (
                    <button
                        type="button"
                        key={c}
                        onClick={() => setColor(c)}
                        className={`h-8 w-8 rounded-full border-2 transition-transform transform hover:scale-110 ${color === c ? 'ring-2 ring-offset-2 ring-indigo-500 border-white' : 'border-gray-200'}`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                    />
                ))}
            </div>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
                type="button"
                onClick={onCancel}
                className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                Cancel
            </button>
            <button
                type="submit"
                className="flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                <PlusIcon className="h-5 w-5" />
                Create Project
            </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectForm;