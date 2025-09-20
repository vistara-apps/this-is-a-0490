import React, { useState, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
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
  const [showPlayer, setShowPlayer] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    setShowPlayer(false);
  };

  const handlePlayContent = (content) => {
    setSelectedContent(content);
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
              onClose={() => setShowPlayer(false)}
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
  );
}

export default App;