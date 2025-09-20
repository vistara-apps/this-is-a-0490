import React, { useState, useEffect } from 'react';
import { X, Lightbulb, Info, Star } from 'lucide-react';

const CompanionOverlay = ({ data, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    // Auto-hide after 8 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for fade out animation
    }, 8000);

    return () => clearTimeout(timer);
  }, [data, onClose]);

  const getIcon = () => {
    switch (data.type) {
      case 'trivia':
        return <Star className="text-yellow-400" size={20} />;
      case 'fact':
        return <Info className="text-blue-400" size={20} />;
      default:
        return <Lightbulb className="text-accent" size={20} />;
    }
  };

  const getBackgroundColor = () => {
    switch (data.type) {
      case 'trivia':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'fact':
        return 'bg-blue-500/10 border-blue-500/30';
      default:
        return 'bg-accent/10 border-accent/30';
    }
  };

  return (
    <div className={`absolute top-lg right-lg max-w-sm transition-all duration-300 ${
      isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
    }`}>
      <div className={`card border ${getBackgroundColor()} backdrop-blur-sm`}>
        <div className="p-lg">
          <div className="flex items-start justify-between mb-sm">
            <div className="flex items-center space-x-sm">
              {getIcon()}
              <h4 className="font-semibold text-text-primary">{data.title}</h4>
            </div>
            <button
              onClick={() => {
                setIsVisible(false);
                setTimeout(onClose, 300);
              }}
              className="text-text-secondary hover:text-text-primary transition-colors duration-200"
            >
              <X size={16} />
            </button>
          </div>
          <p className="text-text-secondary text-sm leading-relaxed">{data.content}</p>
        </div>
      </div>
    </div>
  );
};

export default CompanionOverlay;