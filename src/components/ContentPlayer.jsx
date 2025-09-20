import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, X, MessageCircle, Users, Lightbulb } from 'lucide-react';
import ChatWindow from './ChatWindow';
import CompanionOverlay from './CompanionOverlay';

const ContentPlayer = ({ content, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(content.runtime * 60); // Convert minutes to seconds
  const [showChat, setShowChat] = useState(false);
  const [showCompanion, setShowCompanion] = useState(true);
  const [companionData, setCompanionData] = useState(null);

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

  // Simulate video playback
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = Math.min(prev + 1, duration);
          
          // Check for companion data at current timestamp
          const companion = mockCompanionData.find(item => item.timestamp === newTime);
          if (companion && showCompanion) {
            setCompanionData(companion);
            setTimeout(() => setCompanionData(null), 8000); // Hide after 8 seconds
          }
          
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, showCompanion]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setCurrentTime(Math.floor(percent * duration));
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-lg bg-black/80 backdrop-blur-sm">
        <div>
          <h1 className="text-xl font-bold text-white">{content.title}</h1>
          <p className="text-white/70 text-sm">{content.description}</p>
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
                onClose={() => setCompanionData(null)}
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
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="text-white hover:text-accent transition-colors duration-200"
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
                  <span className="text-sm">3 watching</span>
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
    </div>
  );
};

export default ContentPlayer;