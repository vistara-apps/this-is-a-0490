import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import ContentCard from '../components/ContentCard';
import MoodSelector from '../components/MoodSelector';
import { getTrendingContent, getMoodRecommendations, getPopularOnNetflix, getNewReleases } from '../data/mockContent';

const Home = ({ onPlayContent }) => {
  const { state, dispatch } = useApp();
  const [moodRecommendations, setMoodRecommendations] = useState([]);

  useEffect(() => {
    if (state.currentMood) {
      setMoodRecommendations(getMoodRecommendations(state.currentMood));
    }
  }, [state.currentMood]);

  const handleMoodSelect = (mood) => {
    dispatch({ type: 'SET_MOOD', payload: mood });
  };

  const ContentSection = ({ title, content, className = "" }) => (
    <section className={`mb-xl ${className}`}>
      <h2 className="text-2xl font-bold text-text-primary mb-lg px-lg lg:px-0">{title}</h2>
      <div className="overflow-x-auto pb-sm">
        <div className="flex space-x-lg px-lg lg:px-0 min-w-max lg:min-w-0 lg:grid lg:grid-cols-2 xl:grid-cols-4 lg:gap-lg lg:space-x-0">
          {content.map((item) => (
            <ContentCard
              key={item.contentId}
              content={item}
              onPlay={onPlayContent}
              className="flex-shrink-0 w-48 lg:w-auto"
            />
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="relative h-64 lg:h-96 bg-gradient-to-r from-accent/20 to-primary/30 flex items-center">
        <div className="container mx-auto px-lg">
          <div className="max-w-2xl">
            <h1 className="text-3xl lg:text-5xl font-bold text-text-primary mb-lg tracking-tight">
              Your personalized entertainment hub
            </h1>
            <p className="text-lg text-text-secondary mb-xl leading-7">
              Discover content that matches your mood, watch together with friends, and enhance your viewing experience.
            </p>
            {!state.user && (
              <button className="btn-primary text-lg px-xl py-lg">
                Get Started Free
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto py-xl">
        {/* Mood Selector */}
        <section className="mb-xl">
          <h2 className="text-2xl font-bold text-text-primary mb-lg px-lg lg:px-0">
            How are you feeling today?
          </h2>
          <MoodSelector onMoodSelect={handleMoodSelect} currentMood={state.currentMood} />
        </section>

        {/* Mood-based Recommendations */}
        {state.currentMood && moodRecommendations.length > 0 && (
          <ContentSection
            title={`Perfect for when you're feeling ${state.currentMood}`}
            content={moodRecommendations}
          />
        )}

        {/* Trending Now */}
        <ContentSection
          title="Trending Now"
          content={getTrendingContent()}
        />

        {/* Popular on Netflix */}
        <ContentSection
          title="Popular on Netflix"
          content={getPopularOnNetflix()}
        />

        {/* New Releases */}
        <ContentSection
          title="New Releases"
          content={getNewReleases()}
        />
      </div>
    </div>
  );
};

export default Home;