import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import ContentCard from '../components/ContentCard';
import MoodSelector from '../components/MoodSelector';
import UpgradeModal from '../components/UpgradeModal';
import { getTrendingContent, getMoodRecommendations, getPopularOnNetflix, getNewReleases } from '../data/mockContent';
import AIRecommendationService from '../services/aiRecommendations';
import subscriptionService from '../services/subscriptionService';

const Home = ({ onPlayContent }) => {
  const { state, dispatch } = useApp();
  const [moodRecommendations, setMoodRecommendations] = useState([]);
  const [personalizedRecs, setPersonalizedRecs] = useState([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState(null);
  const [suggestedTier, setSuggestedTier] = useState('premium');

  useEffect(() => {
    const loadMoodRecommendations = async () => {
      if (state.currentMood) {
        setIsLoadingRecommendations(true);
        try {
          const userContext = {
            favoriteGenres: state.preferences?.favoriteGenres || [],
            subscriptionTier: state.subscriptionTier
          };
          
          const recommendations = await AIRecommendationService.getMoodBasedRecommendations(
            state.currentMood,
            userContext,
            state.watchHistory || [],
            state.user?.userId
          );
          
          setMoodRecommendations(recommendations);
          
          // Check if any recommendations have upgrade prompts
          const hasUpgradePrompt = recommendations.some(rec => rec.upgradePrompt);
          if (hasUpgradePrompt && !showUpgradeModal) {
            const upgradePrompt = recommendations.find(rec => rec.upgradePrompt)?.upgradePrompt;
            setUpgradeReason(upgradePrompt.reason);
            setSuggestedTier(upgradePrompt.requiredTier);
          }
          
        } catch (error) {
          console.error('Failed to load mood recommendations:', error);
          // Fallback to basic recommendations
          setMoodRecommendations(getMoodRecommendations(state.currentMood));
        } finally {
          setIsLoadingRecommendations(false);
        }
      }
    };

    loadMoodRecommendations();
  }, [state.currentMood, state.preferences, state.subscriptionTier]);

  // Load personalized recommendations for logged-in users
  useEffect(() => {
    const loadPersonalizedRecommendations = async () => {
      if (state.user) {
        try {
          const recommendations = await AIRecommendationService.getPersonalizedRecommendations(
            state.user,
            state.watchHistory || [],
            6
          );
          setPersonalizedRecs(recommendations);
        } catch (error) {
          console.error('Failed to load personalized recommendations:', error);
        }
      }
    };

    loadPersonalizedRecommendations();
  }, [state.user, state.watchHistory]);

  const handleMoodSelect = (mood) => {
    dispatch({ type: 'SET_MOOD', payload: mood });
  };

  const ContentSection = ({ title, content, className = "", isLoading = false, showRecommendationReason = false }) => (
    <section className={`mb-xl ${className}`}>
      <h2 className="text-2xl font-bold text-text-primary mb-lg px-lg lg:px-0">{title}</h2>
      {isLoading ? (
        <div className="flex items-center justify-center py-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
          <span className="ml-md text-text-secondary">Finding perfect matches...</span>
        </div>
      ) : (
        <div className="overflow-x-auto pb-sm">
          <div className="flex space-x-lg px-lg lg:px-0 min-w-max lg:min-w-0 lg:grid lg:grid-cols-2 xl:grid-cols-4 lg:gap-lg lg:space-x-0">
            {content.map((item) => (
              <div key={item.contentId} className="flex-shrink-0 w-48 lg:w-auto">
                <ContentCard
                  content={item}
                  onPlay={onPlayContent}
                />
                {showRecommendationReason && item.aiRecommendationReason && (
                  <div className="mt-sm px-sm">
                    <p className="text-xs text-accent italic">
                      {item.aiRecommendationReason}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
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

        {/* Personalized Recommendations for logged-in users */}
        {state.user && personalizedRecs.length > 0 && (
          <ContentSection
            title="Recommended Just for You"
            content={personalizedRecs}
            showRecommendationReason={true}
          />
        )}

        {/* Mood-based Recommendations */}
        {state.currentMood && (
          <div>
            {/* Upgrade Banner for AI Recommendations */}
            {upgradeReason && state.subscriptionTier === 'free' && (
              <div className="mb-lg mx-lg lg:mx-0">
                <div className="bg-gradient-to-r from-accent/20 to-primary/20 border border-accent/30 rounded-lg p-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary mb-sm">
                        Unlock AI-Powered Recommendations
                      </h3>
                      <p className="text-text-secondary text-sm">
                        Get personalized content suggestions that perfectly match your mood with Premium.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowUpgradeModal(true)}
                      className="btn-primary whitespace-nowrap"
                    >
                      Upgrade Now
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <ContentSection
              title={`Perfect for when you're feeling ${state.currentMood}`}
              content={moodRecommendations}
              isLoading={isLoadingRecommendations}
              showRecommendationReason={true}
            />
          </div>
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

export default Home;