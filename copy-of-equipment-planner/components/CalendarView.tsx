import React, { useState, useMemo, DragEvent } from 'react';
import { Project, Booking, Equipment, GoogleCalendarEvent } from '../types';
import MaximizeIcon from './icons/MaximizeIcon';
import MinimizeIcon from './icons/MinimizeIcon';
import SearchIcon from './icons/SearchIcon';
import { useGoogleCalendar } from '../contexts/GoogleCalendarContext';
import ToggleSwitch from './ToggleSwitch';
import GoogleCalendarIcon from './icons/GoogleCalendarIcon';

interface CalendarViewProps {
  projects: Project[];
  bookings: Booking[];
  allEquipment: Equipment[];
  onSelectProject: (id: string) => void;
  onSelectGoogleEvent: (event: GoogleCalendarEvent) => void;
  onUpdateProjectDates: (projectId: string, newStart: Date) => void;
  onDayClick: (date: Date) => void;
  searchText: string;
  onSearchChange: (text: string) => void;
}

const datesOverlap = (start1: Date, end1: Date, start2: Date, end2: Date) => start1 < end2 && start2 < end1;
const dayDiff = (start: Date, end: Date) => {
    const msPerDay = 1000 * 60 * 60 * 24;
    const startUTC = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const endUTC = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    return Math.floor((endUTC - startUTC) / msPerDay) + 1;
};
const getDayKey = (date: Date) => date.toISOString().split('T')[0];

const getContrastingTextColor = (hex: string): string => {
  if (!hex) return '#000000';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 128) ? '#000000' : '#FFFFFF';
};

const CalendarView: React.FC<CalendarViewProps> = ({ projects, bookings, allEquipment, onSelectProject, onSelectGoogleEvent, onUpdateProjectDates, onDayClick, searchText, onSearchChange }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isMaximized, setIsMaximized] = useState(false);
  const { googleCalendarEvents, showGoogleCalendar, toggleShowGoogleCalendar } = useGoogleCalendar();
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);

  const { year, month } = useMemo(() => ({ year: currentDate.getFullYear(), month: currentDate.getMonth() }), [currentDate]);
  
  const filteredProjects = useMemo(() => {
    if (!searchText.trim()) return projects;
    const lowerCaseSearch = searchText.toLowerCase();
    return projects.filter(project => {
      const nameMatch = project.name.toLowerCase().includes(lowerCaseSearch);
      const creatorMatch = project.creatorName.toLowerCase().includes(lowerCaseSearch);
      const locationMatch = project.location.toLowerCase().includes(lowerCaseSearch);
      const descriptionMatch = project.description.toLowerCase().includes(lowerCaseSearch);
      const equipmentMatch = bookings
        .filter(b => b.projectId === project.id)
        .some(booking => {
          const equipment = allEquipment.find(e => e.id === booking.equipmentId);
          return equipment ? equipment.name.toLowerCase().includes(lowerCaseSearch) : false;
        });
      return nameMatch || creatorMatch || locationMatch || descriptionMatch || equipmentMatch;
    });
  }, [projects, searchText, bookings, allEquipment]);

  const { daysInMonth, firstDayOfMonth, monthGrid } = useMemo(() => {
    const date = new Date(year, month, 1);
    const days: Date[] = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    const firstDay = days.length > 0 ? days[0].getDay() : 0;
    
    const allCells = [...Array(firstDay).fill(null), ...days];
    const grid: (Date | null)[][] = [];
    while(allCells.length < 42) { // Ensure 6 weeks for consistent layout
        allCells.push(null);
    }
    while(allCells.length) {
      grid.push(allCells.splice(0, 7));
    }

    return { daysInMonth: days, firstDayOfMonth: firstDay, monthGrid: grid };
  }, [year, month]);

  const calculateLayout = <T extends {id: string; startDateTime: string; endDateTime: string;}>(events: T[]) => {
    const layout = new Map<string, { track: number; event: T }>();
    monthGrid.forEach((week, weekIndex) => {
        const weekStart = week.find(d => d);
        if (!weekStart) return;
        const weekEnd = new Date(week.filter(d => d).pop()!);
        weekEnd.setHours(23, 59, 59, 999);
        const eventsInWeek = events.filter(e => datesOverlap(new Date(e.startDateTime), new Date(e.endDateTime), weekStart, weekEnd));
        const tracks: T[][] = [];
        eventsInWeek.sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime());
        eventsInWeek.forEach(event => {
            let placed = false;
            for (let i = 0; i < tracks.length; i++) {
                if (!tracks[i].some(existing => existing && datesOverlap(new Date(existing.startDateTime), new Date(existing.endDateTime), new Date(event.startDateTime), new Date(event.endDateTime)))) {
                    tracks[i].push(event);
                    layout.set(`${event.id}_w${weekIndex}`, { track: i, event });
                    placed = true;
                    break;
                }
            }
            if (!placed) {
                tracks.push([event]);
                layout.set(`${event.id}_w${weekIndex}`, { track: tracks.length - 1, event });
            }
        });
    });
    return layout;
  };

  const projectLayout = useMemo(() => calculateLayout(filteredProjects), [filteredProjects, monthGrid]);
  const googleEventLayout = useMemo(() => showGoogleCalendar ? calculateLayout(googleCalendarEvents) : new Map(), [googleCalendarEvents, showGoogleCalendar, monthGrid]);

  const changeMonth = (offset: number) => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  
  const handleDragStart = (e: DragEvent<HTMLDivElement>, project: Project) => {
    e.dataTransfer.setData('application/json', JSON.stringify(project));
    e.currentTarget.classList.add('opacity-50');
  };
  
  const handleDragEnd = (e: DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('opacity-50');
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => e.preventDefault();
  
  const handleDrop = (e: DragEvent<HTMLDivElement>, day: Date) => {
    e.preventDefault();
    setDragOverDay(null);
    try {
      const projectData = JSON.parse(e.dataTransfer.getData('application/json')) as Project;
      onUpdateProjectDates(projectData.id, day);
    } catch (error) {
      console.error("Failed to parse dropped data", error);
    }
  };

  const renderTimelineEvent = <T extends { id: string, name?: string, title?: string, color?: string, startDateTime: string, endDateTime: string } >
    (event: T, layoutInfo: { track: number }, weekIndex: number, day: Date, dayOfWeek: number, isGoogleEvent: boolean) => {
      
    const projStart = new Date(event.startDateTime);
    projStart.setHours(0,0,0,0);
    if (getDayKey(projStart) !== getDayKey(day)) return null;

    const projEnd = new Date(event.endDateTime);
    projEnd.setHours(23,59,59,999);
    
    const duration = dayDiff(projStart, projEnd);
    const span = Math.min(duration, 7 - dayOfWeek);

    const color = isGoogleEvent ? '#4285F4' : (event as unknown as Project).color;
    const textColor = getContrastingTextColor(color!);
    const title = isGoogleEvent ? event.title : event.name;

    return (
        <div
            key={event.id}
            draggable={!isGoogleEvent}
            onDragStart={!isGoogleEvent ? (e) => handleDragStart(e, event as unknown as Project) : undefined}
            onDragEnd={!isGoogleEvent ? (e) => handleDragEnd(e as DragEvent<HTMLDivElement>) : undefined}
            onClick={(e) => { 
                e.stopPropagation(); 
                if (isGoogleEvent) {
                    onSelectGoogleEvent(event as GoogleCalendarEvent);
                } else {
                    onSelectProject(event.id);
                }
            }}
            className="absolute h-6 px-2 text-xs font-semibold rounded overflow-hidden flex items-center transition-all shadow-sm border border-black/10 cursor-pointer hover:ring-2 hover:ring-black/20"
            style={{
                top: `${(layoutInfo.track * 1.75)}rem`, // 1.75rem = 28px
                width: `calc(${span * 100}% - 4px)`,
                left: '2px',
                backgroundColor: color,
                color: textColor,
            }}
            title={title}
        >
          {isGoogleEvent && <GoogleCalendarIcon className="h-4 w-4 mr-1.5 flex-shrink-0" />}
          <span className="truncate">{title}</span>
        </div>
    );
  };
  
  const calendarClasses = isMaximized ? 'fixed inset-0 z-40 bg-gray-100 p-4 sm:p-8 flex flex-col' : 'bg-white p-6 rounded-lg shadow-lg';
  const gridHeightClass = isMaximized ? 'flex-grow min-h-0' : 'h-[32rem]'; 

  return (
    <div className={calendarClasses}>
      <header className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors" aria-label="Previous month">&lt;</button>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors" aria-label="Next month">&gt;</button>
            </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search calendar..."
              value={searchText}
              onChange={e => onSearchChange(e.target.value)}
              className="border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 pl-10 pr-4 py-2 w-40 sm:w-56 rounded-full shadow-sm text-sm"
            />
            <SearchIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <GoogleCalendarIcon className="h-5 w-5 text-gray-500" />
            <span>Google Calendar</span>
            <ToggleSwitch isOn={showGoogleCalendar} handleToggle={toggleShowGoogleCalendar} />
          </div>
           <button onClick={() => setIsMaximized(!isMaximized)} className="p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors">
              {isMaximized ? <MinimizeIcon className="h-5 w-5"/> : <MaximizeIcon className="h-5 w-5"/>}
            </button>
        </div>
      </header>
      
      <div className="grid grid-cols-7 gap-px text-center text-xs sm:text-sm font-semibold text-gray-500 pb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
      </div>

      <div className={`grid grid-cols-7 grid-rows-6 gap-px bg-gray-200 border-l border-t border-gray-200 ${gridHeightClass}`}>
        {monthGrid.flat().map((day, index) => {
          if (!day) return <div key={`empty-${index}`} className="bg-gray-50"></div>;
          
          const dayKey = getDayKey(day);
          const isToday = getDayKey(new Date()) === dayKey;
          
          const dayStart = new Date(day);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(day);
          dayEnd.setHours(23, 59, 59, 999);

          const todaysProjects = filteredProjects.filter(p => {
              const projectStart = new Date(p.startDateTime);
              const projectEnd = new Date(p.endDateTime);
              return projectStart <= dayEnd && projectEnd >= dayStart;
          });

          const todaysGoogleEvents = showGoogleCalendar ? googleCalendarEvents.filter(e => {
              const eventStart = new Date(e.startDateTime);
              const eventEnd = new Date(e.endDateTime);
              return eventStart <= dayEnd && eventEnd >= dayStart;
          }) : [];

          return (
            <div key={dayKey} className="bg-white relative pt-1 px-1 cursor-pointer group hover:bg-indigo-50" onClick={() => onDayClick(day)}>
              <span className={`mx-auto mb-1 flex items-center justify-center h-6 w-6 rounded-full text-xs sm:text-sm transition-colors ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-700 group-hover:bg-gray-200'}`}>
                {day.getDate()}
              </span>
              {!isMaximized && (
                <div className="flex justify-center items-center flex-wrap gap-1 mt-1">
                    {todaysProjects.slice(0, 3).map(p => (
                      <button key={p.id} onClick={(e) => { e.stopPropagation(); onSelectProject(p.id); }} className="h-2 w-2 rounded-full" style={{backgroundColor: p.color}} title={p.name}></button>
                    ))}
                    {todaysGoogleEvents.slice(0, 3).map(gEvent => <button key={gEvent.id} onClick={(e) => {e.stopPropagation(); onSelectGoogleEvent(gEvent);}} className="h-2 w-2 rounded-full" style={{backgroundColor: '#4285F4'}} title={gEvent.title}></button>)}
                    {(todaysProjects.length + todaysGoogleEvents.length) > 3 && <span className="text-xs text-gray-500">+ more</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {isMaximized && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-4 sm:p-8 mt-40">
            <div className={`grid grid-cols-7 grid-rows-6 gap-px h-full`}>
            {monthGrid.flat().map((day, index) => {
                if (!day) return <div key={`placeholder-${index}`} className="pointer-events-auto"></div>;
                const dayKey = getDayKey(day);
                const weekIndex = Math.floor(index / 7);
                const dayOfWeek = day.getDay();
                return (
                    <div 
                      key={dayKey} 
                      className={`relative h-full pointer-events-auto transition-colors ${dragOverDay === dayKey ? 'bg-indigo-100' : ''}`}
                      onDragEnter={() => setDragOverDay(dayKey)}
                      onDragLeave={() => setDragOverDay(null)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, day)}
                    >
                        {filteredProjects.map(p => {
                            const layoutInfo = projectLayout.get(`${p.id}_w${weekIndex}`);
                            if (!layoutInfo) return null;
                            return renderTimelineEvent(p, layoutInfo, weekIndex, day, dayOfWeek, false);
                        })}
                        {showGoogleCalendar && googleCalendarEvents.map(e => {
                            const layoutInfo = googleEventLayout.get(`${e.id}_w${weekIndex}`);
                            if (!layoutInfo) return null;
                            return renderTimelineEvent(e, layoutInfo, weekIndex, day, dayOfWeek, true);
                        })}
                    </div>
                );
            })}
            </div>
        </div>
    )}
    </div>
  );
};

export default CalendarView;