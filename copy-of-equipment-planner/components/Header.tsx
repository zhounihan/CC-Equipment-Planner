import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';
import Avatar from './Avatar';
import UserIcon from './icons/UserIcon';
import LogoutIcon from './icons/LogoutIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import CubeIcon from './icons/CubeIcon';
import PlusIcon from './icons/PlusIcon';
import LogoIcon from './icons/LogoIcon';
import { Page } from '../App';

interface HeaderProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const Header: React.FC<HeaderProps> = ({ activePage, onNavigate }) => {
  const { currentUser, logout } = useAuth();
  const { openProjectModal } = useUI();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const NavLink: React.FC<{ page: Page, children: React.ReactNode }> = ({ page, children }) => (
     <a
        href="#"
        onClick={(e) => { e.preventDefault(); onNavigate(page); }}
        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          activePage === page 
            ? 'bg-indigo-600 text-white' 
            : 'text-gray-700 hover:bg-gray-200'
        }`}
      >
        {children}
      </a>
  );

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('scheduler')}>
                <LogoIcon className="h-7 w-7 text-indigo-600" />
                <span className="text-xl font-bold tracking-tight text-gray-900">
                    Equipment Planner
                </span>
            </div>
            <div className="h-6 w-px bg-gray-200 hidden md:block" aria-hidden="true"></div>
            <nav className="hidden md:flex items-center gap-2">
                <NavLink page="scheduler">Planner</NavLink>
                <NavLink page="equipment">Equipment</NavLink>
                <NavLink page="archive">Archive</NavLink>
            </nav>
          </div>
        
          {currentUser && (
            <div className="flex items-center gap-4">
              <button
                onClick={() => openProjectModal()}
                className="hidden sm:flex items-center gap-2 py-2 px-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <PlusIcon className="h-5 w-5" />
                Create Project
              </button>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <Avatar user={currentUser} />
                  <span className="hidden sm:inline font-medium text-gray-700">{currentUser.name}</span>
                  <ChevronDownIcon className={`h-5 w-5 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <div className={`absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5 transition-all duration-150 ease-out origin-top-right ${isDropdownOpen ? 'transform scale-100 opacity-100' : 'transform scale-95 opacity-0 pointer-events-none'}`}>
                     <div className="md:hidden border-b border-gray-100 mb-1">
                        <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('scheduler'); setIsDropdownOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Planner</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('equipment'); setIsDropdownOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Equipment</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('archive'); setIsDropdownOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Archive</a>
                     </div>
                    <button
                      onClick={() => { onNavigate('account'); setIsDropdownOpen(false); }}
                      className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <UserIcon className="h-5 w-5" />
                      My Account
                    </button>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={() => { logout(); setIsDropdownOpen(false); }}
                      className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogoutIcon className="h-5 w-5" />
                      Logout
                    </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;