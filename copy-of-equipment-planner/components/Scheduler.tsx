import React, { useState, useMemo, useCallback } from 'react';
import { Project, Booking, GoogleCalendarEvent, OverrideLog } from '../types';
import ProjectList from './ProjectList';
import ProjectForm from './ProjectForm';
import ProjectDetails from './ProjectDetails';
import EquipmentManager from './EquipmentManager';
import CalendarView from './CalendarView';
import { useAuth } from '../contexts/AuthContext';
import { useProjects } from '../contexts/ProjectContext';
import { useEquipment } from '../contexts/EquipmentContext';
import { useUI } from '../contexts/UIContext';
import Modal from './Modal';
import ProjectEditForm from './ProjectEditForm';
import XIcon from './icons/XIcon';
import { useGoogleCalendar } from '../contexts/GoogleCalendarContext';
import WarningIcon from './icons/WarningIcon';
import Avatar from './Avatar';
import CancelIcon from './icons/CancelIcon';
import TrashIcon from './icons/TrashIcon';

const Scheduler: React.FC = () => {
  const { currentUser, teamMembers } = useAuth();
  const { projects, addProject, updateProject, bookings, addBooking, removeBooking, checkBookingConflict, importGoogleEventAsProject, cancelProject, deleteProject } = useProjects();
  const { allEquipment } = useEquipment();
  const { isProjectModalOpen, openProjectModal, closeProjectModal, initialStartDate } = useUI();
  const { removeEvent: removeGoogleEvent } = useGoogleCalendar();

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Editing state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [projectToUpdate, setProjectToUpdate] = useState<Project | null>(null);

  // Calendar search state
  const [searchText, setSearchText] = useState('');

  // Google Event Import state
  const [googleEventToImport, setGoogleEventToImport] = useState<GoogleCalendarEvent | null>(null);

  // Override Log Modal State
  const [viewingOverridesFor, setViewingOverridesFor] = useState<string | null>(null);

  // Cancel/Delete Modal State
  const [projectToCancel, setProjectToCancel] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  
  const activeProjects = useMemo(() => projects.filter(p => p.status === 'active'), [projects]);

  const overrideProject = useMemo(() => projects.find(p => p.id === viewingOverridesFor), [projects, viewingOverridesFor]);
  
  const selectedProject = useMemo(() => {
    return projects.find(p => p.id === selectedProjectId) || null;
  }, [projects, selectedProjectId]);

  const projectBookings = useMemo(() => {
    if (!selectedProject) return [];
    return bookings.filter(b => b.projectId === selectedProject.id);
  }, [bookings, selectedProject]);


  const handleCreateProject = useCallback((projectData: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => {
    if (!currentUser) return;
    addProject(projectData);
    closeProjectModal();
  }, [currentUser, addProject, closeProjectModal]);

  const handleSelectProject = useCallback((id: string) => {
    setEditingProjectId(null); // Exit edit mode when selecting a different project
    setSelectedProjectId(id);
  }, []);

  const handleDeselectProject = useCallback(() => {
    setEditingProjectId(null);
    setSelectedProjectId(null);
  }, []);

  // --- Edit Project Handlers ---
  const handleStartEdit = () => setEditingProjectId(selectedProjectId);
  const handleCancelEdit = () => setEditingProjectId(null);

  const handleSaveChanges = (updatedData: Omit<Project, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'status'>) => {
    if (!editingProjectId) return;
    const originalProject = projects.find(p => p.id === editingProjectId);
    if (!originalProject) return;

    const updatedProject: Project = { ...originalProject, ...updatedData };
    setProjectToUpdate(updatedProject);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmUpdate = () => {
    if (!projectToUpdate) return;
    updateProject(projectToUpdate.id, projectToUpdate);
    setIsConfirmModalOpen(false);
    setProjectToUpdate(null);
    setEditingProjectId(null);
  };

  const handleUpdateProjectDates = useCallback((projectId: string, newStartDate: Date) => {
    const projectToMove = projects.find(p => p.id === projectId);
    if (!projectToMove) return;

    const originalStart = new Date(projectToMove.startDateTime);
    const originalEnd = new Date(projectToMove.endDateTime);
    const duration = originalEnd.getTime() - originalStart.getTime();

    const newStart = new Date(newStartDate);
    newStart.setHours(originalStart.getHours(), originalStart.getMinutes());
    
    const newEnd = new Date(newStart.getTime() + duration);

    updateProject(projectId, {
        ...projectToMove,
        startDateTime: newStart.toISOString().slice(0, 16),
        endDateTime: newEnd.toISOString().slice(0, 16),
    });
  }, [projects, updateProject]);

  const handleDayClick = useCallback((date: Date) => {
    date.setHours(9, 0, 0, 0); // Default to 9 AM
    openProjectModal(date);
  }, [openProjectModal]);

  const handleAddBookingWithConflict = useCallback((bookingData: Omit<Booking, 'id' | 'projectId'>, options: { force: boolean }) => {
    if (!selectedProject) return;
    addBooking(selectedProject.id, bookingData, options);
  }, [selectedProject, addBooking]);

  const handleSelectGoogleEvent = (event: GoogleCalendarEvent) => {
    setGoogleEventToImport(event);
  };

  const handleConfirmImport = () => {
    if (!googleEventToImport) return;
    importGoogleEventAsProject(googleEventToImport);
    removeGoogleEvent(googleEventToImport.id);
    setGoogleEventToImport(null);
  };

  const handleConfirmCancelProject = () => {
    if(!projectToCancel || !cancellationReason) return;
    cancelProject(projectToCancel, cancellationReason);
    setProjectToCancel(null);
    setCancellationReason('');
    handleDeselectProject();
  };

  const handleConfirmDeleteProject = () => {
    if(!projectToDelete) return;
    deleteProject(projectToDelete);
    setProjectToDelete(null);
    handleDeselectProject();
  };

  const getUserById = (id: string) => teamMembers.find(m => m.id === id);


  return (
    <>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 space-y-8">
        <CalendarView 
          projects={activeProjects} 
          onSelectProject={handleSelectProject}
          onSelectGoogleEvent={handleSelectGoogleEvent}
          onUpdateProjectDates={handleUpdateProjectDates}
          onDayClick={handleDayClick}
          bookings={bookings}
          allEquipment={allEquipment}
          searchText={searchText}
          onSearchChange={setSearchText}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 space-y-6">
            <ProjectList 
              projects={activeProjects}
              selectedProjectId={selectedProjectId}
              onSelectProject={handleSelectProject}
              onShowOverrides={setViewingOverridesFor}
            />
          </div>
          <div className="lg:col-span-2 space-y-8">
            {selectedProject ? (
              <>
                 {editingProjectId === selectedProject.id ? (
                    <ProjectEditForm 
                        project={selectedProject}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelEdit}
                        teamMembers={teamMembers}
                    />
                 ) : (
                    <ProjectDetails 
                        project={selectedProject} 
                        projectBookings={projectBookings}
                        allEquipment={allEquipment}
                        teamMembers={teamMembers}
                        onRemoveBooking={removeBooking}
                        onDeselectProject={handleDeselectProject}
                        onEdit={handleStartEdit}
                        onCancelProject={setProjectToCancel}
                        onDeleteProject={setProjectToDelete}
                    />
                 )}
                 
                 <EquipmentManager 
                    allEquipment={allEquipment}
                    selectedProject={selectedProject}
                    projectBookings={projectBookings}
                    onAddBooking={handleAddBookingWithConflict}
                    checkConflict={(equipmentId, start, end) => checkBookingConflict(equipmentId, start, end, { currentProjectId: selectedProject.id })}
                 />
              </>
            ) : (
              <div className="flex items-center justify-center h-48 bg-white rounded-lg shadow-lg">
                <p className="text-gray-500 text-lg text-center p-4">Select a project to see its details, or create a new one.</p>
              </div>
            )}
          </div>
        </div>
        <Modal
            isOpen={isConfirmModalOpen}
            onClose={() => setIsConfirmModalOpen(false)}
            onConfirm={handleConfirmUpdate}
            title="Confirm Project Changes"
            variant="confirmation"
            confirmText="Save Changes"
        >
            Are you sure you want to save the changes made to this project?
        </Modal>

        <Modal
            isOpen={!!googleEventToImport}
            onClose={() => setGoogleEventToImport(null)}
            onConfirm={handleConfirmImport}
            title="Import Google Calendar Event"
            variant="confirmation"
            confirmText="Import as Project"
        >
            Do you want to import "<strong>{googleEventToImport?.title}</strong>" as a new project? This will allow you to assign team members and book equipment.
        </Modal>
        
        <Modal
            isOpen={!!projectToDelete}
            onClose={() => setProjectToDelete(null)}
            onConfirm={handleConfirmDeleteProject}
            title="Move Project to Trash?"
            variant="warning"
            confirmText="Yes, Move to Trash"
        >
            Are you sure you want to move "<strong>{projects.find(p => p.id === projectToDelete)?.name}</strong>" to the trash? It will be permanently deleted after 30 days.
        </Modal>

        {/* Cancellation Modal */}
        {projectToCancel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" onClick={() => setProjectToCancel(null)}>
             <div className="bg-white rounded-lg shadow-xl max-w-lg w-full m-4" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                   <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2"><CancelIcon className="h-6 w-6 text-yellow-500" />Cancel Project</h3>
                   <p className="text-sm text-gray-500 mt-2">Please provide a reason for canceling "<strong>{projects.find(p => p.id === projectToCancel)?.name}</strong>". This will be logged.</p>
                   <textarea 
                     value={cancellationReason}
                     onChange={e => setCancellationReason(e.target.value)}
                     className="mt-4 w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                     placeholder="Reason for cancellation..."
                     rows={3}
                   />
                </div>
                <div className="bg-gray-50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
                  <button onClick={() => setProjectToCancel(null)} className="py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Back</button>
                  <button onClick={handleConfirmCancelProject} disabled={!cancellationReason.trim()} className="py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-300">Confirm Cancellation</button>
                </div>
             </div>
          </div>
        )}

        {/* Override Log Modal */}
        {overrideProject && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" onClick={() => setViewingOverridesFor(null)}>
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full m-4 relative max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
               <div className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <WarningIcon className="h-6 w-6 text-yellow-500" />
                            Booking Override Log
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">For project: <strong>{overrideProject.name}</strong></p>
                    </div>
                    <button 
                        onClick={() => setViewingOverridesFor(null)} 
                        className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <XIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="mt-4 space-y-3 border-t pt-4">
                  {(overrideProject.overrideLogs || []).map(log => {
                    const user = getUserById(log.overriddenById);
                    return (
                      <div key={log.id} className="bg-gray-50 p-3 rounded-md text-sm">
                        <p className="font-semibold text-gray-800">{log.equipmentName}</p>
                        <p className="text-gray-600">
                          <span className={`font-semibold ${log.conflictType === 'buffer' ? 'text-yellow-700' : 'text-red-700'}`}>
                            {log.conflictType === 'buffer' ? 'Buffer Override' : 'Double-Book Override'}
                          </span>
                          {' '} vs. project "{log.conflictingProjectName}"
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-2 pt-2 border-t">
                          <div className="flex items-center gap-2">
                            {user && <Avatar user={user}/>}
                            <span>By: {log.overriddenByName}</span>
                          </div>
                          <span>On: {new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
               </div>
            </div>
           </div>
        )}

        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" aria-modal="true" role="dialog">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full m-4 relative max-h-[90vh] overflow-y-auto">
               <button 
                 onClick={closeProjectModal} 
                 className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors z-10"
                 aria-label="Close"
               >
                 <XIcon className="h-6 w-6" />
               </button>
               <ProjectForm
                 key={initialStartDate || 'new'} // Use key to reset form state
                 onCreateProject={handleCreateProject}
                 initialStartDate={initialStartDate}
                 onCancel={closeProjectModal}
                 teamMembers={teamMembers}
               />
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default Scheduler;