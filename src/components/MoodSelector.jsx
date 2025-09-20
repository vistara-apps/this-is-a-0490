import React from 'react';

const MoodSelector = ({ onMoodSelect, currentMood }) => {
  const moods = [
    { id: 'happy', label: 'Happy', emoji: '😊', color: 'bg-yellow-500' },
    { id: 'sad', label: 'Sad', emoji: '😢', color: 'bg-blue-500' },
    { id: 'excited', label: 'Excited', emoji: '🤩', color: 'bg-orange-500' },
    { id: 'thoughtful', label: 'Thoughtful', emoji: '🤔', color: 'bg-purple-500' },
    { id: 'relaxed', label: 'Relaxed', emoji: '😌', color: 'bg-green-500' },
    { id: 'energetic', label: 'Energetic', emoji: '⚡', color: 'bg-red-500' },
  ];

  return (
    <div className="overflow-x-auto pb-sm">
      <div className="flex space-x-md px-lg lg:px-0 min-w-max lg:min-w-0 lg:justify-start">
        {moods.map((mood) => (
          <button
            key={mood.id}
            onClick={() => onMoodSelect(mood.id)}
            className={`flex flex-col items-center p-lg rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
              currentMood === mood.id
                ? 'bg-accent text-white shadow-lg'
                : 'bg-surface text-text-secondary hover:bg-surface/80'
            }`}
          >
            <span className="text-2xl mb-sm">{mood.emoji}</span>
            <span className="text-sm font-medium whitespace-nowrap">{mood.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodSelector;