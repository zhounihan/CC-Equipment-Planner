
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { INITIAL_TEAM_MEMBERS } from '../constants';
import { loadData, saveData } from '../services/api';

// ---- TYPES ---- //
interface AuthContextType {
  currentUser: User | null;
  teamMembers: User[];
  signInWithGoogle: () => Promise<User>;
  logout: () => void;
  updateUser: (updatedUser: Partial<Pick<User, 'name'>>) => Promise<User>;
  login: (email: string, password: string) => Promise<User>;
  signUp: (name: string, email: string, password: string) => Promise<User>;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

// ---- CONTEXT ---- //
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---- HOOK ---- //
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ---- PROVIDER ---- //
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);

  // Initial Data Load for Users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // loadData now handles seeding if the DB is empty,
        // so we can just blindly trust the return value.
        const data = await loadData();
        setTeamMembers(data.users);
      } catch (e) {
        console.error("Failed to fetch users during auth init:", e);
        // Fallback to local constants if network completely fails
        setTeamMembers(INITIAL_TEAM_MEMBERS);
      }
    };
    fetchUsers();
  }, []);

  const signInWithGoogle = async (): Promise<User> => {
    const mockUser: User = {
      id: 'user-google-12345',
      name: 'Corpcapture User',
      email: 'info@corpcapture.com',
      avatar: `https://i.pravatar.cc/150?u=info@corpcapture.com`,
    };
    setCurrentUser(mockUser);
    
    try {
        // Sync with backend
        const data = await loadData();
        const userExists = data.users.some((u: User) => u.id === mockUser.id);
        
        if (!userExists) {
            const updatedUsers = [...data.users, mockUser];
            await saveData({ ...data, users: updatedUsers });
            setTeamMembers(updatedUsers);
        } else {
            // Ensure we have latest list
            setTeamMembers(data.users); 
        }
    } catch (e) {
        console.error("Failed to sync user with backend:", e);
        // We still allow login locally
    }

    return mockUser;
  };

  const login = async (email: string, password: string): Promise<User> => {
    // Always fetch fresh data for login
    const data = await loadData();
    setTeamMembers(data.users);
    
    const user = data.users.find(u => u.email === email);
    if (!user) {
      throw new Error('No account found with that email.');
    }
    setCurrentUser(user);
    return user;
  };

  const signUp = async (name: string, email: string, password: string): Promise<User> => {
    const data = await loadData();
    if (data.users.some(u => u.email === email)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      avatar: `https://i.pravatar.cc/150?u=${email}`,
    };
    
    const updatedUsers = [...data.users, newUser];
    await saveData({ ...data, users: updatedUsers });
    
    setTeamMembers(updatedUsers);
    setCurrentUser(newUser);
    return newUser;
  };

  const logout = () => {
    setCurrentUser(null);
  };
  
  const updateUser = async (updatedData: Partial<Pick<User, 'name'>>): Promise<User> => {
    if (!currentUser) throw new Error('No user is logged in');

    const updatedUser: User = { ...currentUser, ...updatedData };
    
    const data = await loadData();
    const userIndex = data.users.findIndex(u => u.id === currentUser.id);
    
    let newUsersList = data.users;
    if (userIndex !== -1) {
        newUsersList = [...data.users];
        newUsersList[userIndex] = updatedUser;
        await saveData({ ...data, users: newUsersList });
        setTeamMembers(newUsersList);
    }

    setCurrentUser(updatedUser);
    return updatedUser;
  };

  const value = {
    currentUser,
    teamMembers,
    signInWithGoogle,
    logout,
    updateUser,
    login,
    signUp,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
