import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import AccountPage from './components/AccountPage';
import Scheduler from './components/Scheduler';
import EquipmentInventoryPage from './components/EquipmentInventoryPage';
import Header from './components/Header';
import GoogleSignInPage from './components/GoogleSignInPage';
import CanceledAndTrashPage from './components/CanceledAndTrashPage';

export type Page = 'scheduler' | 'account' | 'equipment' | 'archive';

const App: React.FC = () => {
  const { currentUser } = useAuth();
  const [page, setPage] = useState<Page>('scheduler');

  const navigate = (targetPage: Page) => {
    if (currentUser) {
      setPage(targetPage);
    }
  };

  if (!currentUser) {
    return <GoogleSignInPage />;
  }
  
  const renderPage = () => {
    switch (page) {
      case 'account':
        return <AccountPage />;
      case 'equipment':
        return <EquipmentInventoryPage />;
      case 'archive':
        return <CanceledAndTrashPage />;
      case 'scheduler':
      default:
        return <Scheduler />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header activePage={page} onNavigate={navigate} />
      <div className="flex-grow">
        {renderPage()}
      </div>
    </div>
  );
};

export default App;