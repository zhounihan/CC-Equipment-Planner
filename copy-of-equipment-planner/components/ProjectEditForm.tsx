import React, { useState } from 'react';
import { Project, User } from '../types';
import { PROJECT_COLORS } from '../constants';
import TeamMemberSelector from './TeamMemberSelector';
import UsersIcon from './icons/UsersIcon';

interface ProjectEditFormProps {
  project: Project;
  // FIX: Omitted 'status' from the data type as it's not edited by this form.
  onSave: (data: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => void;
  onCancel: () => void;
  teamMembers: User[];
}

const ProjectEditForm: React.FC<ProjectEditFormProps> = ({ project, onSave, onCancel, teamMembers }) => {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [location, setLocation] = useState(project.location);
  const [notes, setNotes] = useState(project.notes);
  const [color, setColor] = useState(project.color);
  const [startDateTime, setStartDateTime] = useState(project.startDateTime);
  const [endDateTime, setEndDateTime] = useState(project.endDateTime);
  const [assignedTeamMemberIds, setAssignedTeamMemberIds] = useState<string[]>(project.assignedTeamMemberIds || []);
  const [error, setError] = useState('');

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
    setError('');
    onSave({ name, description, location, notes, color, startDateTime, endDateTime, assignedTeamMemberIds });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Edit Project</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="editProjectName" className="block text-sm font-medium text-gray-700">Project Name</label>
          <input
            type="text"
            id="editProjectName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="editDescription" className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            id="editDescription"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="editLocation" className="block text-sm font-medium text-gray-700">Location</label>
          <input
            type="text"
            id="editLocation"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="editStartDateTime" className="block text-sm font-medium text-gray-700">Start Date & Time</label>
            <input
              type="datetime-local"
              id="editStartDateTime"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="editEndDateTime" className="block text-sm font-medium text-gray-700">End Date & Time</label>
            <input
              type="datetime-local"
              id="editEndDateTime"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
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
            <label htmlFor="editNotes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
            <textarea
                id="editNotes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
        <div className="flex justify-end gap-3">
            <button
                type="button"
                onClick={onCancel}
                className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                Cancel
            </button>
            <button
                type="submit"
                className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                Save Changes
            </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectEditForm;
