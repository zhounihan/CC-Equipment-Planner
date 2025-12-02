import React, { useState, useMemo } from 'react';
import { useEquipment } from '../contexts/EquipmentContext';
import { useProjects } from '../contexts/ProjectContext';
import { Equipment } from '../types';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import PlusIcon from './icons/PlusIcon';
import Modal from './Modal';
import EquipmentForm from './EquipmentForm';
import XIcon from './icons/XIcon';

const EquipmentInventoryPage: React.FC = () => {
  const { allEquipment, addEquipment, updateEquipment, deleteEquipment } = useEquipment();
  const { bookings, projects } = useProjects();
  
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [equipmentToDelete, setEquipmentToDelete] = useState<Equipment | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => ['All', ...new Set(allEquipment.map(e => e.category))], [allEquipment]);

  const filteredEquipment = useMemo(() => {
    if (activeCategory === 'All') {
      return allEquipment;
    }
    return allEquipment.filter(e => e.category === activeCategory);
  }, [allEquipment, activeCategory]);

  const handleOpenAddForm = () => {
    setEditingEquipment(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditForm = (equipment: Equipment) => {
    setEditingEquipment(equipment);
    setIsFormModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormModalOpen(false);
    setEditingEquipment(null);
  };

  const handleSaveEquipment = (data: Omit<Equipment, 'id'>) => {
    if (editingEquipment) {
      updateEquipment(editingEquipment.id, data);
    } else {
      addEquipment(data);
    }
    handleCloseForm();
  };

  const handleDeleteClick = (equipment: Equipment) => {
    setEquipmentToDelete(equipment);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (equipmentToDelete) {
      deleteEquipment(equipmentToDelete.id);
    }
    setIsConfirmModalOpen(false);
    setEquipmentToDelete(null);
  };

  const getConflictingProjectsMessage = () => {
    if (!equipmentToDelete) return '';
    const conflictingBookings = bookings.filter(b => b.equipmentId === equipmentToDelete.id);
    if (conflictingBookings.length === 0) return '';
    
    const projectNames = new Set(conflictingBookings.map(b => projects.find(p => p.id === b.projectId)?.name).filter(Boolean));
    return `This will remove it from ${projectNames.size} project(s): ${Array.from(projectNames).join(', ')}.`;
  };

  return (
    <>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Equipment Inventory</h1>
          <button
            onClick={handleOpenAddForm}
            className="flex items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PlusIcon className="h-5 w-5" />
            Add New Equipment
          </button>
        </div>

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

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEquipment.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{item.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <img src={item.imageUrl} alt={item.name} className="h-10 w-16 rounded-md object-cover" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleOpenEditForm(item)} className="text-indigo-600 hover:text-indigo-900 p-2">
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button onClick={() => handleDeleteClick(item)} className="text-red-600 hover:text-red-900 p-2 ml-2">
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                 {filteredEquipment.length === 0 && (
                    <tr>
                        <td colSpan={4} className="text-center py-10 text-gray-500">
                           {activeCategory === 'All' 
                            ? 'No equipment in inventory. Add some to get started.' 
                            : `No equipment found in the "${activeCategory}" category.`}
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full m-4 relative">
             <button onClick={handleCloseForm} className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-800 rounded-full">
                <XIcon className="h-6 w-6" />
             </button>
            <EquipmentForm
              initialData={editingEquipment}
              onSave={handleSaveEquipment}
              onCancel={handleCloseForm}
            />
          </div>
        </div>
      )}

      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        variant="warning"
        confirmText="Yes, Delete It"
      >
        Are you sure you want to delete <strong>{equipmentToDelete?.name}</strong>? This action cannot be undone.
        <p className="mt-2 font-semibold text-yellow-800">{getConflictingProjectsMessage()}</p>
      </Modal>
    </>
  );
};

export default EquipmentInventoryPage;