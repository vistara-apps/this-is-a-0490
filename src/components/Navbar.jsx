import React from 'react';
import { Home, Search, Users, User, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Navbar = ({ currentPage, onNavigate, onShowAuth }) => {
  const { state } = useApp();

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'party', label: 'Parties', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:flex items-center justify-between p-lg bg-surface shadow-card">
        <div className="flex items-center space-x-xl">
          <div className="flex items-center space-x-md">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-2xl font-bold text-text-primary">ScreenSync</span>
          </div>
          
          <div className="flex space-x-lg">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`flex items-center space-x-sm px-lg py-sm rounded-md transition-all duration-200 ${
                  currentPage === id
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-md">
          {state.user ? (
            <div className="flex items-center space-x-md">
              <span className="text-text-secondary text-sm">
                {state.subscriptionTier.charAt(0).toUpperCase() + state.subscriptionTier.slice(1)}
              </span>
              <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {state.user.username.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          ) : (
            <button
              onClick={onShowAuth}
              className="btn-primary"
            >
              Sign In
            </button>
          )}
          <Settings className="text-text-secondary hover:text-text-primary cursor-pointer" size={20} />
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-text-secondary/20 z-50">
        <div className="flex justify-around items-center py-sm">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center space-y-1 p-sm rounded-md transition-all duration-200 ${
                currentPage === id
                  ? 'text-accent'
                  : 'text-text-secondary'
              }`}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between p-lg bg-surface shadow-card">
        <div className="flex items-center space-x-md">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="text-xl font-bold text-text-primary">ScreenSync</span>
        </div>
        
        {state.user ? (
          <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {state.user.username.charAt(0).toUpperCase()}
            </span>
          </div>
        ) : (
          <button
            onClick={onShowAuth}
            className="btn-primary text-sm px-md py-1"
          >
            Sign In
          </button>
        )}
      </header>
    </>
  );
};

export default Navbar;