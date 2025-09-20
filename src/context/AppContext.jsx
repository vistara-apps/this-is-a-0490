import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const initialState = {
  user: null,
  watchlist: [],
  watchHistory: [],
  subscriptionTier: 'free',
  preferences: {
    favoriteGenres: [],
    moodPreferences: [],
  },
  watchParties: [],
  currentMood: null,
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER':
      return { 
        ...state, 
        user: action.payload,
        subscriptionTier: action.payload?.subscriptionTier || state.subscriptionTier
      };
    case 'ADD_TO_WATCHLIST':
      return {
        ...state,
        watchlist: [...state.watchlist, action.payload]
      };
    case 'REMOVE_FROM_WATCHLIST':
      return {
        ...state,
        watchlist: state.watchlist.filter(item => item.contentId !== action.payload)
      };
    case 'SET_MOOD':
      return { ...state, currentMood: action.payload };
    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: { ...state.preferences, ...action.payload }
      };
    case 'ADD_WATCH_PARTY':
      return {
        ...state,
        watchParties: [...state.watchParties, action.payload]
      };
    case 'ADD_TO_WATCH_HISTORY':
      return {
        ...state,
        watchHistory: [action.payload, ...state.watchHistory.filter(item => item.contentId !== action.payload.contentId)].slice(0, 50)
      };
    case 'UPDATE_SUBSCRIPTION_TIER':
      return { 
        ...state, 
        subscriptionTier: action.payload,
        user: state.user ? { ...state.user, subscriptionTier: action.payload } : null
      };
    case 'LOAD_STORED_DATA':
      return { ...state, ...action.payload };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load stored data on mount
  useEffect(() => {
    const storedData = localStorage.getItem('screensync-data');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        dispatch({ type: 'LOAD_STORED_DATA', payload: parsed });
      } catch (error) {
        console.error('Error loading stored data:', error);
      }
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('screensync-data', JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};