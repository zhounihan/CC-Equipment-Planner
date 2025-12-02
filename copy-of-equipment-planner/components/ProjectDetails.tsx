import React, { useState, useRef, useEffect } from 'react';
import { Project, Equipment, Booking, User } from '../types';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import Avatar from './Avatar';
import UsersIcon from './icons/UsersIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import CancelIcon from './icons/CancelIcon';

interface ProjectDetailsProps {
  project: Project;
  projectBookings: Booking[];
  allEquipment: Equipment[];
  teamMembers: User[];
  onRemoveBooking: (bookingId: string) => void;
  onDeselectProject: () => void;
  onEdit: () => void;
  onCancelProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

const formatDate = (dateString: string) => {
    if (!dateString) return '...';
    return new Date(dateString).toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

const ProjectDetails: React.FC<ProjectDetailsProps> = ({ project, projectBookings, allEquipment, teamMembers, onRemoveBooking, onDeselectProject, onEdit, onCancelProject, onDeleteProject }) => {
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setIsActionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getEquipmentById = (id: string): Equipment | undefined => allEquipment.find(eq => eq.id === id);
  const assignedTeam = teamMembers.filter(member => project.assignedTeamMemberIds.includes(member.id));

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-start gap-2">
            <div className="w-4 h-4 rounded-full flex-shrink-0 mt-2" style={{backgroundColor: project.color}}></div>
            <div>
                <h2 className="text-2xl font-bold text-gray-800">{project.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                    <button 
                      onClick={onEdit} 
                      className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                      aria-label="Edit project"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      Edit
                    </button>
                     <div className="relative" ref={actionsRef}>
                        <button 
                            onClick={() => setIsActionsOpen(!isActionsOpen)}
                            className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                        >
                            Actions <ChevronDownIcon className={`h-3 w-3 transition-transform ${isActionsOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isActionsOpen && (
                            <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 ring-1 ring-black ring-opacity-5">
                                <button 
                                    onClick={() => { onCancelProject(project.id); setIsActionsOpen(false); }}
                                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-50"
                                >
                                    <CancelIcon className="h-4 w-4"/> Cancel Project
                                </button>
                                <button 
                                    onClick={() => { onDeleteProject(project.id); setIsActionsOpen(false); }}
                                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                                >
                                    <TrashIcon className="h-4 w-4"/> Move to Trash
                                </button>
                            </div>
                        )}
                     </div>
                </div>
            </div>
        </div>
        <button onClick={onDeselectProject} className="text-sm text-indigo-600 hover:text-indigo-800 flex-shrink-0">Close</button>
      </div>

      <div className="space-y-4 text-sm">
        <div>
            <h3 className="font-semibold text-gray-600">Created By</h3>
            <p className="text-gray-800 flex items-center gap-2">
                <Avatar user={{ name: project.creatorName, avatar: project.creatorAvatar}} />
                {project.creatorName}
            </p>
        </div>
        <div>
            <h3 className="font-semibold text-gray-600 mb-2 flex items-center gap-2">
                <UsersIcon className="h-5 w-5"/>
                Assigned Team
            </h3>
            {assignedTeam.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                    {assignedTeam.map(member => <Avatar key={member.id} user={member} />)}
                </div>
            ) : <p className="text-gray-500">No team members assigned.</p>}
        </div>
        <div>
            <h3 className="font-semibold text-gray-600">Duration</h3>
            <p className="text-gray-800">{formatDate(project.startDateTime)} to {formatDate(project.endDateTime)}</p>
        </div>
        <div>
            <h3 className="font-semibold text-gray-600">Location</h3>
            <p className="text-gray-800">{project.location}</p>
        </div>
        <div>
            <h3 className="font-semibold text-gray-600">Description</h3>
            <p className="text-gray-800 whitespace-pre-wrap">{project.description}</p>
        </div>
        {project.notes && (
            <div>
                <h3 className="font-semibold text-gray-600">Notes</h3>
                <p className="text-gray-800 bg-gray-50 p-2 rounded-md whitespace-pre-wrap">{project.notes}</p>
            </div>
        )}
      </div>
      
      <h3 className="text-lg font-semibold text-gray-700 mt-6 border-b pb-2 mb-3">Booked Equipment</h3>
      {projectBookings.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No equipment booked for this project yet.</p>
      ) : (
        <ul className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
          {projectBookings.map(booking => {
            const item = getEquipmentById(booking.equipmentId);
            if (!item) return null;
            
            return (
              <li key={booking.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                <div className="flex items-center">
                  <img src={item.imageUrl} alt={item.name} className="h-16 w-16 rounded-md object-cover mr-4" />
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                    <p className="text-xs text-indigo-600 font-semibold mt-1">{formatDate(booking.startDateTime)} - {formatDate(booking.endDateTime)}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onRemoveBooking(booking.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors"
                  aria-label={`Remove booking for ${item.name}`}
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  );
};

export default ProjectDetails;