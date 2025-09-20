import React, { useState } from 'react';
import { Play, Plus, Check, Clock, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ContentCard = ({ content, onPlay, className = "" }) => {
  const { state, dispatch } = useApp();
  const [isHovered, setIsHovered] = useState(false);
  
  const isInWatchlist = state.watchlist.some(item => item.contentId === content.contentId);

  const handleAddToWatchlist = (e) => {
    e.stopPropagation();
    if (isInWatchlist) {
      dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: content.contentId });
    } else {
      dispatch({ type: 'ADD_TO_WATCHLIST', payload: content });
    }
  };

  const handlePlay = (e) => {
    e.stopPropagation();
    onPlay(content);
  };

  return (
    <div 
      className={`card cursor-pointer transition-all duration-300 hover:scale-105 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        <img
          src={content.posterUrl}
          alt={content.title}
          className="w-full h-64 lg:h-72 object-cover"
        />
        
        {/* Overlay on hover */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center animate-fade-in">
            <div className="flex space-x-md">
              <button
                onClick={handlePlay}
                className="bg-accent text-white p-md rounded-full hover:bg-accent/80 transition-colors duration-200"
              >
                <Play size={20} fill="white" />
              </button>
              <button
                onClick={handleAddToWatchlist}
                className="bg-surface text-text-primary p-md rounded-full hover:bg-surface/80 transition-colors duration-200"
              >
                {isInWatchlist ? <Check size={20} /> : <Plus size={20} />}
              </button>
            </div>
          </div>
        )}

        {/* Rating badge */}
        <div className="absolute top-sm right-sm bg-black/70 text-white px-sm py-1 rounded-md flex items-center space-x-1">
          <Star size={12} fill="gold" className="text-yellow-400" />
          <span className="text-xs font-medium">{content.rating}</span>
        </div>

        {/* Trending badge */}
        {content.trending && (
          <div className="absolute top-sm left-sm bg-accent text-white px-sm py-1 rounded-md">
            <span className="text-xs font-bold">TRENDING</span>
          </div>
        )}
      </div>

      <div className="p-lg">
        <h3 className="text-lg font-semibold text-text-primary mb-sm line-clamp-1">
          {content.title}
        </h3>
        
        <p className="text-text-secondary text-sm mb-md line-clamp-2 leading-relaxed">
          {content.description}
        </p>

        <div className="flex items-center justify-between text-xs text-text-secondary mb-md">
          <span className="capitalize">{content.type}</span>
          <div className="flex items-center space-x-1">
            <Clock size={12} />
            <span>{content.runtime}min</span>
          </div>
          <span>{content.year}</span>
        </div>

        <div className="flex flex-wrap gap-1 mb-md">
          {content.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="bg-primary/30 text-text-secondary px-sm py-1 rounded text-xs"
            >
              {genre}
            </span>
          ))}
        </div>

        <div className="text-xs text-text-secondary">
          Available on: {content.streamingServices.join(', ')}
        </div>
      </div>
    </div>
  );
};

export default ContentCard;