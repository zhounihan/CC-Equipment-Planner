import React, { useState, useMemo } from 'react';
import { useProjects } from '../contexts/ProjectContext';
import { Project } from '../types';
import TrashIcon from './icons/TrashIcon';
import RestoreIcon from './icons/RestoreIcon';
import CancelIcon from './icons/CancelIcon';
import Modal from './Modal';
import SearchIcon from './icons/SearchIcon';
import Avatar from './Avatar';

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
};

const ArchiveCard: React.FC<{ project: Project; children: React.ReactNode }> = ({ project, children }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h3 className="font-bold text-gray-800">{project.name}</h3>
            <p className="text-sm text-gray-500">
                <span className="font-semibold">Duration:</span> {formatDate(project.startDateTime)} to {formatDate(project.endDateTime)}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <Avatar user={{ name: project.creatorName, avatar: project.creatorAvatar }}/>
                <span>Created by {project.creatorName}</span>
            </div>
        </div>
        <div className="flex-shrink-0 w-full sm:w-auto">
            {children}
        </div>
    </div>
);

const CanceledAndTrashPage: React.FC = () => {
    const { projects, restoreProject, permanentlyDeleteProject } = useProjects();
    const [searchTerm, setSearchTerm] = useState('');
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

    const filteredProjects = useMemo(() => {
        if (!searchTerm) return projects;
        const lower = searchTerm.toLowerCase();
        return projects.filter(p => p.name.toLowerCase().includes(lower) || p.creatorName.toLowerCase().includes(lower));
    }, [projects, searchTerm]);

    const canceledProjects = useMemo(() => filteredProjects.filter(p => p.status === 'canceled'), [filteredProjects]);
    const trashedProjects = useMemo(() => filteredProjects.filter(p => p.status === 'trashed'), [filteredProjects]);

    const handleConfirmDelete = () => {
        if (projectToDelete) {
            permanentlyDeleteProject(projectToDelete.id);
            setProjectToDelete(null);
        }
    };

    return (
        <>
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="mb-6 px-4 sm:px-0">
                    <h1 className="text-3xl font-bold text-gray-900">Archive</h1>
                    <p className="text-gray-600 mt-1">View canceled projects and manage items in the trash.</p>
                </div>

                <div className="relative mb-6 px-4 sm:px-0">
                    <input
                        type="text"
                        placeholder="Search archived projects..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <SearchIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 ml-4 sm:ml-0" />
                </div>
                
                <div className="space-y-8">
                    {/* Canceled Projects Section */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2 px-4 sm:px-0">
                            <CancelIcon className="h-6 w-6 text-yellow-600" />
                            Canceled Projects
                        </h2>
                        <div className="space-y-4 px-4 sm:px-0">
                            {canceledProjects.length > 0 ? canceledProjects.map(p => (
                                <ArchiveCard key={p.id} project={p}>
                                    <div className="w-full space-y-2">
                                        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm p-3 rounded-md w-full">
                                            <p><span className="font-semibold">Reason:</span> {p.cancellationReason || 'No reason provided.'}</p>
                                            <p className="text-xs mt-1">Canceled on: {formatDate(p.canceledAt)}</p>
                                        </div>
                                        <button 
                                            onClick={() => restoreProject(p.id)}
                                            className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            <RestoreIcon className="h-4 w-4" /> Reschedule
                                        </button>
                                    </div>
                                </ArchiveCard>
                            )) : <p className="text-gray-500 bg-white p-6 rounded-lg shadow-sm text-center">No canceled projects found.</p>}
                        </div>
                    </section>

                    {/* Trashed Projects Section */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2 px-4 sm:px-0">
                            <TrashIcon className="h-6 w-6 text-red-600" />
                            Trash Bin
                        </h2>
                        <p className="text-sm text-gray-500 mb-4 px-4 sm:px-0">Items in the trash will be automatically deleted after 30 days.</p>
                        <div className="space-y-4 px-4 sm:px-0">
                            {trashedProjects.length > 0 ? trashedProjects.map(p => (
                                <ArchiveCard key={p.id} project={p}>
                                     <div className="flex items-center gap-2 w-full">
                                        <button 
                                            onClick={() => restoreProject(p.id)}
                                            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            <RestoreIcon className="h-4 w-4" /> Restore
                                        </button>
                                        <button 
                                            onClick={() => setProjectToDelete(p)}
                                            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50"
                                        >
                                            <TrashIcon className="h-4 w-4" /> Delete Forever
                                        </button>
                                    </div>
                                </ArchiveCard>
                            )) : <p className="text-gray-500 bg-white p-6 rounded-lg shadow-sm text-center">The trash bin is empty.</p>}
                        </div>
                    </section>
                </div>
            </main>

            <Modal
                isOpen={!!projectToDelete}
                onClose={() => setProjectToDelete(null)}
                onConfirm={handleConfirmDelete}
                title="Permanently Delete Project?"
                variant="warning"
                confirmText="Yes, Delete Forever"
            >
                Are you sure you want to permanently delete "<strong>{projectToDelete?.name}</strong>"? This action cannot be undone. All associated bookings will be lost.
            </Modal>
        </>
    );
};

export default CanceledAndTrashPage;