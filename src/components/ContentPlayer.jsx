import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, X, MessageCircle, Users, Lightbulb, Crown } from 'lucide-react';
import ChatWindow from './ChatWindow';
import CompanionOverlay from './CompanionOverlay';
import UpgradeModal from './UpgradeModal';
import { useApp } from '../context/AppContext';
import watchPartyService from '../services/watchPartyService';
import companionContentService from '../services/companionContentService';

const ContentPlayer = ({ content, onClose, watchParty = null }) => {
  const { state, dispatch } = useApp();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(content.runtime * 60); // Convert minutes to seconds
  const [showChat, setShowChat] = useState(!!watchParty);
  const [showCompanion, setShowCompanion] = useState(true);
  const [companionData, setCompanionData] = useState(null);
  const [hasStartedWatching, setHasStartedWatching] = useState(false);
  const [participantCount, setParticipantCount] = useState(watchParty ? 1 : 0);
  const [isHost, setIsHost] = useState(false);
  const [syncStatus, setSyncStatus] = useState('synced'); // 'synced', 'syncing', 'out_of_sync'
  const lastSyncTime = useRef(0);
  const syncThreshold = 3; // seconds
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState(null);
  const [suggestedTier, setSuggestedTier] = useState('premium');

  // Mock companion data that appears at specific timestamps
  const mockCompanionData = [
    {
      timestamp: 30,
      type: 'trivia',
      title: 'Did you know?',
      content: 'This scene was filmed in a real location in Atlanta, Georgia.',
    },
    {
      timestamp: 120,
      type: 'fact',
      title: 'Behind the Scenes',
      content: 'The special effects in this sequence took over 6 months to complete.',
    },
    {
      timestamp: 300,
      type: 'trivia',
      title: 'Cast Fact',
      content: 'The lead actor performed their own stunts in this scene.',
    },
  ];

  // Initialize watch party if provided
  useEffect(() => {
    if (watchParty && state.user) {
      const initializeParty = async () => {
        try {
          if (watchParty.hostUserId === state.user.userId) {
            // User is the host
            setIsHost(true);
            await watchPartyService.createParty(watchParty, state.user);
          } else {
            // User is joining
            setIsHost(false);
            await watchPartyService.joinParty(watchParty.partyId, state.user);
          }
          setParticipantCount(watchPartyService.getParticipantCount());
        } catch (error) {
          console.error('Failed to initialize watch party:', error);
        }
      };

      initializeParty();
    }

    // Clean up on unmount
    return () => {
      if (watchParty) {
        watchPartyService.leaveParty();
      }
    };
  }, [watchParty, state.user]);

  // Set up watch party event listeners
  useEffect(() => {
    if (!watchParty) return;

    const handlePartyJoined = (data) => {
      setParticipantCount(data.participantCount);
    };

    const handlePartyLeft = (data) => {
      setParticipantCount(data.participantCount);
    };

    const handlePlaybackSync = (data) => {
      const timeDiff = Math.abs(currentTime - data.currentTime);
      
      if (timeDiff > syncThreshold) {
        setSyncStatus('syncing');
        setCurrentTime(data.currentTime);
        setIsPlaying(data.isPlaying);
        lastSyncTime.current = data.timestamp;
        
        setTimeout(() => setSyncStatus('synced'), 1000);
      }
    };

    const handleHostChanged = (data) => {
      setIsHost(data.newHostId === state.user?.userId);
    };

    watchPartyService.on('party-joined', handlePartyJoined);
    watchPartyService.on('party-left', handlePartyLeft);
    watchPartyService.on('playback-sync', handlePlaybackSync);
    watchPartyService.on('host-changed', handleHostChanged);

    return () => {
      watchPartyService.off('party-joined', handlePartyJoined);
      watchPartyService.off('party-left', handlePartyLeft);
      watchPartyService.off('playback-sync', handlePlaybackSync);
      watchPartyService.off('host-changed', handleHostChanged);
    };
  }, [watchParty, currentTime, state.user]);

  // Add to watch history when user starts watching
  useEffect(() => {
    if (isPlaying && !hasStartedWatching) {
      setHasStartedWatching(true);
      const historyItem = {
        ...content,
        watchedAt: new Date(),
        progress: 0
      };
      dispatch({ type: 'ADD_TO_WATCH_HISTORY', payload: historyItem });
    }
  }, [isPlaying, hasStartedWatching, content, dispatch]);

  // Simulate video playback
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = Math.min(prev + 1, duration);
          
          // Check for companion data at current timestamp
          const mockCompanion = mockCompanionData.find(item => item.timestamp === newTime);
          if (mockCompanion && showCompanion) {
            // Use enhanced companion content service
            const loadEnhancedCompanion = async () => {
              try {
                const enhancedCompanion = await companionContentService.getCompanionContent(
                  content,
                  newTime,
                  state.user ? { 
                    ...state.preferences, 
                    subscriptionTier: state.subscriptionTier 
                  } : { subscriptionTier: 'free' },
                  state.user?.userId
                );
                setCompanionData(enhancedCompanion);
              } catch (error) {
                console.warn('Enhanced companion content failed, using fallback:', error);
                setCompanionData(mockCompanion);
              }
            };
            
            loadEnhancedCompanion();
          }
          
          // Update watch progress periodically
          if (hasStartedWatching && newTime % 30 === 0) { // Every 30 seconds
            const progress = Math.round((newTime / duration) * 100);
            const historyItem = {
              ...content,
              watchedAt: new Date(),
              progress
            };
            dispatch({ type: 'ADD_TO_WATCH_HISTORY', payload: historyItem });
          }
          
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, showCompanion, hasStartedWatching, content, dispatch]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    const newPlayState = !isPlaying;
    
    // Only hosts can control playback in watch parties
    if (watchParty && !isHost) {
      return;
    }
    
    setIsPlaying(newPlayState);
    
    // Sync with watch party if active
    if (watchParty && isHost) {
      watchPartyService.syncPlayback({
        currentTime,
        isPlaying: newPlayState
      });
    }
  };

  const handleSeek = (e) => {
    // Only hosts can seek in watch parties
    if (watchParty && !isHost) {
      return;
    }
    
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(percent * duration);
    
    setCurrentTime(newTime);
    
    // Sync with watch party if active
    if (watchParty && isHost) {
      watchPartyService.syncPlayback({
        currentTime: newTime,
        isPlaying
      });
    }
  };

  const handleRequestHost = () => {
    if (watchParty && state.user) {
      watchPartyService.requestHost(state.user);
    }
  };

  const handleUpgradeRequest = (tierName, reason) => {
    setSuggestedTier(tierName);
    setUpgradeReason(reason);
    setShowUpgradeModal(true);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-lg bg-black/80 backdrop-blur-sm">
        <div>
          <div className="flex items-center space-x-md mb-sm">
            <h1 className="text-xl font-bold text-white">{content.title}</h1>
            {watchParty && (
              <div className="flex items-center space-x-sm">
                <div className="flex items-center space-x-1 bg-accent/20 px-sm py-1 rounded-full">
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-white font-medium">PARTY</span>
                </div>
                {isHost && (
                  <div className="flex items-center space-x-1 bg-yellow-500/20 px-sm py-1 rounded-full">
                    <Crown size={12} className="text-yellow-400" />
                    <span className="text-xs text-yellow-400 font-medium">HOST</span>
                  </div>
                )}
                {syncStatus !== 'synced' && (
                  <div className="flex items-center space-x-1 bg-orange-500/20 px-sm py-1 rounded-full">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-orange-400 font-medium">
                      {syncStatus === 'syncing' ? 'SYNCING' : 'OUT OF SYNC'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          <p className="text-white/70 text-sm">{content.description}</p>
          {watchParty && !isHost && (
            <p className="text-white/50 text-xs mt-1">
              Only the host can control playback • 
              <button 
                onClick={handleRequestHost}
                className="text-accent hover:underline ml-1"
              >
                Request control
              </button>
            </p>
          )}
        </div>
        <div className="flex items-center space-x-md">
          <button
            onClick={() => setShowCompanion(!showCompanion)}
            className={`p-sm rounded hover:bg-white/20 transition-colors duration-200 ${
              showCompanion ? 'text-accent' : 'text-white/70'
            }`}
            title="Toggle companion content"
          >
            <Lightbulb size={20} />
          </button>
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-sm rounded hover:bg-white/20 transition-colors duration-200 ${
              showChat ? 'text-accent' : 'text-white/70'
            }`}
            title="Toggle chat"
          >
            <MessageCircle size={20} />
          </button>
          <button
            onClick={onClose}
            className="p-sm rounded hover:bg-white/20 transition-colors duration-200 text-white/70 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Video Player */}
        <div className="flex-1 relative bg-black flex items-center justify-center">
          {/* Mock Video Content */}
          <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center relative">
            <div className="text-center">
              <div className="w-32 h-32 bg-accent/20 rounded-full flex items-center justify-center mb-lg mx-auto">
                <Play size={48} className="text-accent ml-2" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-sm">{content.title}</h2>
              <p className="text-white/70">Simulated video player</p>
            </div>

            {/* Companion Content Overlay */}
            {companionData && showCompanion && (
              <CompanionOverlay 
                data={companionData}
                content={content}
                onClose={() => setCompanionData(null)}
                onUpgradeRequest={handleUpgradeRequest}
              />
            )}
          </div>

          {/* Player Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-lg">
            {/* Progress Bar */}
            <div 
              className="w-full h-2 bg-white/20 rounded-full mb-lg cursor-pointer"
              onClick={handleSeek}
            >
              <div 
                className="h-full bg-accent rounded-full transition-all duration-200"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-lg">
                <button
                  onClick={handlePlayPause}
                  className={`text-white hover:text-accent transition-colors duration-200 ${
                    watchParty && !isHost ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  disabled={watchParty && !isHost}
                  title={watchParty && !isHost ? 'Only host can control playback' : ''}
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white hover:text-accent transition-colors duration-200"
                >
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>

                <div className="text-white text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              <div className="flex items-center space-x-lg">
                <div className="flex items-center space-x-sm text-white/70">
                  <Users size={16} />
                  <span className="text-sm">
                    {watchParty ? `${participantCount} watching` : '1 watching'}
                  </span>
                </div>
                
                <button className="text-white hover:text-accent transition-colors duration-200">
                  <Maximize size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="w-80 bg-surface border-l border-text-secondary/20">
            <ChatWindow contentId={content.contentId} currentTime={currentTime} />
          </div>
        )}
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <UpgradeModal
          onClose={() => setShowUpgradeModal(false)}
          suggestedTier={suggestedTier}
          reason={upgradeReason}
        />
      )}
    </div>
  );
};

export default ContentPlayer;