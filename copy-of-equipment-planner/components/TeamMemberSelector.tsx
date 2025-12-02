import React, { useState, useRef, useEffect, useMemo } from 'react';
import { User } from '../types';
import Avatar from './Avatar';
import XIcon from './icons/XIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';

interface TeamMemberSelectorProps {
  allTeamMembers: User[];
  selectedMemberIds: string[];
  onChange: (ids: string[]) => void;
}

const TeamMemberSelector: React.FC<TeamMemberSelectorProps> = ({ allTeamMembers, selectedMemberIds, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [wrapperRef]);
  
  const selectedMembers = useMemo(() => {
    return allTeamMembers.filter(member => selectedMemberIds.includes(member.id));
  }, [allTeamMembers, selectedMemberIds]);

  const availableMembers = useMemo(() => {
    return allTeamMembers
      .filter(member => !selectedMemberIds.includes(member.id))
      .filter(member => member.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allTeamMembers, selectedMemberIds, searchTerm]);

  const toggleMember = (memberId: string) => {
    const newSelection = selectedMemberIds.includes(memberId)
      ? selectedMemberIds.filter(id => id !== memberId)
      : [...selectedMemberIds, memberId];
    onChange(newSelection);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <div 
        className="w-full bg-white border border-gray-300 rounded-md shadow-sm flex flex-wrap items-center gap-2 p-2 min-h-[42px] cursor-text"
        onClick={() => setIsOpen(true)}
      >
        {selectedMembers.map(member => (
          <div key={member.id} className="flex items-center gap-2 bg-indigo-100 text-indigo-800 text-sm font-medium pl-2 pr-1 py-1 rounded-full">
            <Avatar user={member} />
            <span>{member.name}</span>
            <button 
              type="button" 
              onClick={(e) => { e.stopPropagation(); toggleMember(member.id); }} 
              className="p-0.5 rounded-full hover:bg-indigo-200"
            >
              <XIcon className="h-3 w-3" />
            </button>
          </div>
        ))}
        {!selectedMembers.length && (
            <span className="text-gray-500 px-2">Select team members...</span>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
          <div className="p-2">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search team members..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <ul>
            {availableMembers.map(member => (
              <li
                key={member.id}
                onClick={() => { toggleMember(member.id); setSearchTerm(''); }}
                className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-indigo-50 text-gray-900 flex items-center gap-3"
              >
                <Avatar user={member} />
                <span className="font-normal block truncate">{member.name}</span>
              </li>
            ))}
             {availableMembers.length === 0 && <li className="text-center text-gray-500 py-2">No members found.</li>}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TeamMemberSelector;