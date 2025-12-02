import React, { useState, useMemo } from 'react';
import { Equipment, Project, Booking } from '../types';
import WarningIcon from './icons/WarningIcon';
import CalendarIcon from './icons/CalendarIcon';

interface EquipmentManagerProps {
  allEquipment: Equipment[];
  selectedProject: Project;
  projectBookings: Booking[];
  onAddBooking: (booking: Omit<Booking, 'id' | 'projectId'>, options: { force: boolean }) => void;
  checkConflict: (equipmentId: string, start: string, end: string) => { conflictingProject: Project; type: 'double-book' | 'buffer' } | undefined;
}

const EquipmentManager: React.FC<EquipmentManagerProps> = ({ allEquipment, selectedProject, projectBookings, onAddBooking, checkConflict }) => {
  const [activeBookingForm, setActiveBookingForm] = useState<string | null>(null);
  const [startDateTime, setStartDateTime] = useState(selectedProject.startDateTime);
  const [endDateTime, setEndDateTime] = useState(selectedProject.endDateTime);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState<{ conflictingProject: Project; type: 'double-book' | 'buffer' } | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const projectBookingIds = new Set(projectBookings.map(b => b.equipmentId));

  const categories = useMemo(() => ['All', ...new Set(allEquipment.map(e => e.category))], [allEquipment]);
  
  const isSingleDayShoot = useMemo(() => {
    const start = new Date(selectedProject.startDateTime);
    const end = new Date(selectedProject.endDateTime);
    const sameDay = start.toDateString() === end.toDateString();
    const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return sameDay || durationHours < 24;
  }, [selectedProject.startDateTime, selectedProject.endDateTime]);

  const filteredEquipment = useMemo(() => {
    if (activeCategory === 'All') return allEquipment;
    return allEquipment.filter(e => e.category === activeCategory);
  }, [allEquipment, activeCategory]);

  const handleToggleBookingForm = (equipmentId: string) => {
    if (activeBookingForm === equipmentId) {
      setActiveBookingForm(null);
    } else {
      setActiveBookingForm(equipmentId);
      // Reset state when opening a new form
      setStartDateTime(selectedProject.startDateTime);
      setEndDateTime(selectedProject.endDateTime);
      setError('');
      setConflict(null);
    }
  };

  const handleAddBooking = (equipmentId: string, force: boolean = false) => {
    const bookingStart = isSingleDayShoot ? selectedProject.startDateTime : startDateTime;
    const bookingEnd = isSingleDayShoot ? selectedProject.endDateTime : endDateTime;

    if (new Date(bookingStart) >= new Date(bookingEnd)) {
        setError('End time must be after start time.');
        return;
    }
    
    setError('');

    if (!force) {
      const conflictingProject = checkConflict(equipmentId, bookingStart, bookingEnd);
      if (conflictingProject) {
        setConflict(conflictingProject);
        return;
      }
    }
    
    onAddBooking({ equipmentId, startDateTime: bookingStart, endDateTime: bookingEnd }, { force });
    setActiveBookingForm(null);
    setConflict(null);
  };
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Book Equipment</h2>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
              activeCategory === category
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map(item => {
          const isBookedInProject = projectBookingIds.has(item.id);
          const isFormOpen = activeBookingForm === item.id;

          return (
            <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col transition-shadow hover:shadow-md">
              <img src={item.imageUrl} alt={item.name} className="h-40 w-full object-cover" />
              <div className="p-4 flex-grow flex flex-col">
                <h4 className="font-bold text-gray-800">{item.name}</h4>
                <p className="text-sm text-gray-500 mb-2 flex-grow">{item.category}</p>
                 {isBookedInProject && <div className="text-sm font-semibold text-green-600">Booked in this project</div>}
              </div>

              {isFormOpen && (
                 <div className="p-4 bg-gray-50 border-t space-y-3">
                   {!isSingleDayShoot && (
                     <>
                      <div>
                          <label className="text-xs font-medium text-gray-600">Booking Start</label>
                          <input type="datetime-local" value={startDateTime} onChange={e => setStartDateTime(e.target.value)} className="mt-1 block w-full text-xs px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                      </div>
                      <div>
                          <label className="text-xs font-medium text-gray-600">Booking End</label>
                          <input type="datetime-local" value={endDateTime} onChange={e => setEndDateTime(e.target.value)} className="mt-1 block w-full text-xs px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                      </div>
                     </>
                   )}

                   {error && <p className="text-red-500 text-xs">{error}</p>}
                   {conflict && (
                    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 text-xs rounded-r-lg">
                        <p className="flex items-start"><WarningIcon className="h-4 w-4 inline mr-1.5 flex-shrink-0 mt-0.5"/>
                          <span>
                            <strong>{conflict.type === 'buffer' ? 'Buffer Conflict:' : 'Direct Conflict:'}</strong> This item is booked for "<strong>{conflict.conflictingProject.name}</strong>". You can override to double-book.
                          </span>
                        </p>
                        <button onClick={() => handleAddBooking(item.id, true)} className="w-full mt-2 py-1.5 px-3 rounded-md text-xs font-medium transition-colors bg-yellow-500 text-white hover:bg-yellow-600">
                          Override & Book
                        </button>
                    </div>
                   )}
                   <button onClick={() => handleAddBooking(item.id)} className="w-full py-1.5 px-3 rounded-md text-sm font-medium transition-colors bg-indigo-600 text-white hover:bg-indigo-700">
                     Confirm Booking
                   </button>
                 </div>
              )}
              
              <div className="p-4 bg-gray-50 border-t">
                <button
                  onClick={() => handleToggleBookingForm(item.id)}
                  disabled={isBookedInProject}
                  className="w-full py-2 px-4 rounded-md text-sm font-medium text-gray-700 transition-colors border border-gray-300 bg-white hover:bg-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {isFormOpen ? 'Cancel' : isBookedInProject ? 'Already Booked' : 'Book This Item'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EquipmentManager;