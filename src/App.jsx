import React, { useState, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Search from './pages/Search';
import WatchParty from './pages/WatchParty';
import Profile from './pages/Profile';
import ContentPlayer from './components/ContentPlayer';
import AuthModal from './components/AuthModal';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedContent, setSelectedContent] = useState(null);
  const [currentWatchParty, setCurrentWatchParty] = useState(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    setShowPlayer(false);
  };

  const handlePlayContent = (content, watchParty = null) => {
    setSelectedContent(content);
    setCurrentWatchParty(watchParty);
    setShowPlayer(true);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onPlayContent={handlePlayContent} />;
      case 'search':
        return <Search onPlayContent={handlePlayContent} />;
      case 'party':
        return <WatchParty onPlayContent={handlePlayContent} />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onPlayContent={handlePlayContent} />;
    }
  };

  return (
    <ErrorBoundary>
      <AppProvider>
        <div className="min-h-screen bg-bg">
          <Navbar 
            currentPage={currentPage} 
            onNavigate={handleNavigate}
            onShowAuth={() => setShowAuth(true)}
          />
          
          <main className="pb-20 lg:pb-4">
            {showPlayer ? (
              <ContentPlayer 
                content={selectedContent}
                watchParty={currentWatchParty}
                onClose={() => {
                  setShowPlayer(false);
                  setCurrentWatchParty(null);
                }}
              />
            ) : (
              renderCurrentPage()
            )}
          </main>

          {showAuth && (
            <AuthModal onClose={() => setShowAuth(false)} />
          )}
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;