import React from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <div className="flex flex-col items-center justify-center py-lg">
      <div 
        className={`animate-spin rounded-full border-b-2 border-accent ${sizeClasses[size]} mb-md`}
      />
      <span className={`text-text-secondary ${textSizes[size]}`}>
        {text}
      </span>
    </div>
  );
};

export default LoadingSpinner;