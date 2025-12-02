import React, { useState, useMemo } from 'react';
import { Project } from '../types';
import CalendarIcon from './icons/CalendarIcon';
import Avatar from './Avatar';
import WarningIcon from './icons/WarningIcon';
import SearchIcon from './icons/SearchIcon';

interface ProjectListProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onShowOverrides: (projectId: string) => void;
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

const ProjectList: React.FC<ProjectListProps> = ({ projects, selectedProjectId, onSelectProject, onShowOverrides }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProjects = useMemo(() => {
    if (!searchTerm.trim()) return projects;
    const lowerCaseSearch = searchTerm.toLowerCase();
    return projects.filter(p => p.name.toLowerCase().includes(lowerCaseSearch));
  }, [projects, searchTerm]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Projects</h2>
      </div>
      
      <div className="relative mb-4">
        <input
          type="text"
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full text-sm focus:ring-indigo-500 focus:border-indigo-500"
        />
        <SearchIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {filteredProjects.length === 0 ? (
        <p className="text-gray-500 text-center py-4">{projects.length > 0 ? 'No projects match your search.' : 'No active projects yet.'}</p>
      ) : (
        <ul className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {filteredProjects.map(project => (
            <li key={project.id}>
              <button
                onClick={() => onSelectProject(project.id)}
                className={`w-full flex items-center gap-3 text-left p-3 rounded-lg border-2 transition-all duration-200 ${
                  selectedProjectId === project.id 
                    ? 'bg-indigo-50 border-indigo-500 shadow-md' 
                    : 'bg-gray-50 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                <div
                  className="w-1.5 h-10 rounded-full flex-shrink-0"
                  style={{ backgroundColor: project.color }}
                  aria-hidden="true"
                ></div>
                <div className="flex-grow">
                    <h3 className="font-bold text-gray-900">{project.name}</h3>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>{formatDate(project.startDateTime)} to {formatDate(project.endDateTime)}</span>
                    </div>
                </div>
                {project.overrideLogs && project.overrideLogs.length > 0 && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onShowOverrides(project.id); }} 
                    className="p-1 rounded-full hover:bg-yellow-100 flex-shrink-0"
                    title="This project has booking overrides"
                    aria-label="Show booking overrides"
                  >
                    <WarningIcon className="h-5 w-5 text-yellow-500" />
                  </button>
                )}
                <div className="flex-shrink-0" title={`Created by ${project.creatorName}`}>
                    <Avatar user={{ name: project.creatorName, avatar: project.creatorAvatar }} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProjectList;