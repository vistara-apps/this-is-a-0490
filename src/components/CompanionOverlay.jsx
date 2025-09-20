import React, { useState, useEffect } from 'react';
import { X, Lightbulb, Info, Star, Play, ExternalLink, ThumbsUp, ThumbsDown } from 'lucide-react';
import companionContentService from '../services/companionContentService';
import { useApp } from '../context/AppContext';

const CompanionOverlay = ({ data, onClose, content = null, onUpgradeRequest = null }) => {
  const { state } = useApp();
  const [isVisible, setIsVisible] = useState(true);
  const [showActions, setShowActions] = useState(false);
  const [interactionResponse, setInteractionResponse] = useState(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    setShowActions(false);
    setHasInteracted(false);
    setInteractionResponse(null);
    
    // Show actions after 2 seconds if content is interactive
    if (data.interactive) {
      const actionsTimer = setTimeout(() => {
        setShowActions(true);
      }, 2000);
      
      // Auto-hide after 12 seconds (longer for interactive content)
      const hideTimer = setTimeout(() => {
        if (!hasInteracted) {
          setIsVisible(false);
          setTimeout(onClose, 300);
        }
      }, 12000);

      return () => {
        clearTimeout(actionsTimer);
        clearTimeout(hideTimer);
      };
    } else {
      // Auto-hide after 8 seconds for non-interactive content
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [data, onClose, hasInteracted]);

  const handleInteraction = async (actionType, actionData) => {
    setHasInteracted(true);
    
    // Handle upgrade requests
    if (actionType === 'upgrade' && onUpgradeRequest) {
      onUpgradeRequest(actionData, data.upgradePrompt?.reason);
      return;
    }
    
    try {
      const response = companionContentService.handleInteraction(
        content?.contentId || 'unknown',
        actionType,
        actionData,
        state.user?.userId || 'anonymous'
      );
      
      setInteractionResponse(response);
      
      // Hide response after 3 seconds
      setTimeout(() => {
        setInteractionResponse(null);
      }, 3000);
      
    } catch (error) {
      console.error('Failed to handle interaction:', error);
    }
  };

  const getIcon = () => {
    switch (data.type) {
      case 'trivia':
      case 'easter_egg':
        return <Star className="text-yellow-400" size={20} />;
      case 'fact':
      case 'behind_scenes':
        return <Info className="text-blue-400" size={20} />;
      case 'character_insight':
        return <Play className="text-purple-400" size={20} />;
      case 'cultural_context':
      case 'symbolism':
        return <ExternalLink className="text-green-400" size={20} />;
      case 'ai_insight':
        return <Lightbulb className="text-accent" size={20} />;
      case 'upgrade_prompt':
        return <Star className="text-yellow-400" size={20} />;
      default:
        return <Lightbulb className="text-accent" size={20} />;
    }
  };

  const getBackgroundColor = () => {
    switch (data.type) {
      case 'trivia':
      case 'easter_egg':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'fact':
      case 'behind_scenes':
        return 'bg-blue-500/10 border-blue-500/30';
      case 'character_insight':
        return 'bg-purple-500/10 border-purple-500/30';
      case 'cultural_context':
      case 'symbolism':
        return 'bg-green-500/10 border-green-500/30';
      case 'ai_insight':
        return 'bg-accent/10 border-accent/30';
      case 'upgrade_prompt':
        return 'bg-gradient-to-r from-yellow-500/10 to-accent/10 border-yellow-500/30';
      default:
        return 'bg-accent/10 border-accent/30';
    }
  };

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'feedback':
        return actionType.includes('positive') ? <ThumbsUp size={14} /> : <ThumbsDown size={14} />;
      case 'learn_more':
      case 'more_like_this':
        return <ExternalLink size={14} />;
      case 'vfx_breakdown':
      case 'cast_interview':
        return <Play size={14} />;
      default:
        return null;
    }
  };

  return (
    <div className={`absolute top-lg right-lg max-w-sm transition-all duration-300 z-10 ${
      isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
    }`}>
      <div className={`card border ${getBackgroundColor()} backdrop-blur-sm shadow-modal`}>
        <div className="p-lg">
          <div className="flex items-start justify-between mb-sm">
            <div className="flex items-center space-x-sm">
              {getIcon()}
              <div>
                <h4 className="font-semibold text-text-primary">{data.title}</h4>
                {data.aiGenerated && (
                  <span className="text-xs text-accent font-medium">AI Generated</span>
                )}
              </div>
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
          
          <p className="text-text-secondary text-sm leading-relaxed mb-md">{data.content}</p>

          {/* Interactive Actions */}
          {data.interactive && showActions && !interactionResponse && (
            <div className="space-y-sm">
              <div className="border-t border-text-secondary/20 pt-md">
                <div className="flex flex-wrap gap-sm">
                  {data.actions?.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleInteraction(action.type, action.data)}
                      className="flex items-center space-x-1 px-sm py-1 bg-surface/50 hover:bg-surface rounded text-xs text-text-secondary hover:text-text-primary transition-all duration-200"
                    >
                      {getActionIcon(action.type)}
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Interaction Response */}
          {interactionResponse && (
            <div className="border-t border-text-secondary/20 pt-md animate-slide-up">
              <div className="bg-accent/10 rounded p-sm">
                <h5 className="text-xs font-medium text-accent mb-1">{interactionResponse.title}</h5>
                <p className="text-xs text-text-secondary">{interactionResponse.content}</p>
              </div>
            </div>
          )}

          {/* Progress indicator for auto-hide */}
          {!hasInteracted && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-text-secondary/10 rounded-b">
              <div 
                className="h-full bg-accent rounded-b transition-all duration-300"
                style={{ 
                  width: data.interactive ? '100%' : '100%',
                  animation: data.interactive ? 
                    'shrink 12s linear forwards' : 
                    'shrink 8s linear forwards'
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanionOverlay;