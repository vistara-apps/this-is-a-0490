import React, { useState } from 'react';
import { X, Check, Crown, Star, Users, Zap, Shield, Download } from 'lucide-react';
import subscriptionService from '../services/subscriptionService';
import { useApp } from '../context/AppContext';

const UpgradeModal = ({ onClose, suggestedTier = 'premium', reason = null }) => {
  const { state, dispatch } = useApp();
  const [selectedTier, setSelectedTier] = useState(suggestedTier);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const tiers = subscriptionService.getAllTiers().filter(tier => tier.id !== 'free');
  const currentTier = subscriptionService.getTier(state.subscriptionTier);
  
  const getFeatureIcon = (feature) => {
    const icons = {
      aiRecommendations: <Zap className="text-accent" size={16} />,
      companionContent: <Star className="text-yellow-400" size={16} />,
      adFree: <Shield className="text-green-400" size={16} />,
      limitedWatchParties: <Users className="text-blue-400" size={16} />,
      downloadContent: <Download className="text-purple-400" size={16} />,
      multipleProfiles: <Users className="text-orange-400" size={16} />,
      parentalControls: <Shield className="text-red-400" size={16} />
    };
    return icons[feature] || <Check className="text-accent" size={16} />;
  };

  const getFeatureList = (tier) => {
    const features = [];
    
    if (tier.features.aiRecommendations) {
      features.push({
        key: 'aiRecommendations',
        name: 'AI-Powered Mood Recommendations',
        description: 'Get personalized content suggestions based on your current mood'
      });
    }
    
    if (tier.features.companionContent) {
      features.push({
        key: 'companionContent',
        name: 'Interactive Companion Content',
        description: 'Behind-the-scenes facts, trivia, and insights during playback'
      });
    }
    
    if (tier.features.adFree) {
      features.push({
        key: 'adFree',
        name: 'Ad-Free Experience',
        description: 'Enjoy uninterrupted viewing without advertisements'
      });
    }
    
    if (!tier.features.limitedWatchParties) {
      features.push({
        key: 'limitedWatchParties',
        name: 'Unlimited Watch Parties',
        description: `Host parties with up to ${tier.features.maxPartyParticipants} friends`
      });
    }
    
    if (tier.features.downloadContent) {
      features.push({
        key: 'downloadContent',
        name: 'Offline Downloads',
        description: 'Download content to watch offline anywhere'
      });
    }
    
    if (tier.features.multipleProfiles) {
      features.push({
        key: 'multipleProfiles',
        name: 'Family Profiles',
        description: `Create up to ${tier.restrictions.maxProfiles} separate user profiles`
      });
    }
    
    if (tier.features.parentalControls) {
      features.push({
        key: 'parentalControls',
        name: 'Parental Controls',
        description: 'Content filtering and viewing restrictions for kids'
      });
    }

    return features;
  };

  const handleUpgrade = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update user subscription
      dispatch({ 
        type: 'SET_USER', 
        payload: { 
          ...state.user, 
          subscriptionTier: selectedTier 
        } 
      });
      
      // Show success message
      setTimeout(() => {
        onClose();
      }, 1000);
      
    } catch (error) {
      console.error('Upgrade failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const TierCard = ({ tier, isSelected, onSelect }) => {
    const isCurrentTier = tier.id === state.subscriptionTier;
    const features = getFeatureList(tier);
    const valueProps = subscriptionService.getValueProposition(state.subscriptionTier, tier.id);
    
    return (
      <div 
        className={`card p-lg cursor-pointer transition-all duration-200 ${
          isSelected 
            ? 'border-accent shadow-lg scale-105' 
            : 'border-text-secondary/20 hover:border-accent/50'
        } ${isCurrentTier ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => !isCurrentTier && onSelect(tier.id)}
      >
        <div className="text-center mb-lg">
          <div className="flex items-center justify-center mb-sm">
            <Crown className={tier.id === 'family' ? 'text-yellow-400' : 'text-accent'} size={24} />
            <h3 className="text-xl font-bold text-text-primary ml-sm">{tier.name}</h3>
          </div>
          
          <div className="text-3xl font-bold text-text-primary mb-sm">
            ${tier.price}
            <span className="text-sm text-text-secondary font-normal">/month</span>
          </div>
          
          {valueProps.monthlyIncrease > 0 && (
            <div className="text-sm text-accent">
              +${valueProps.monthlyIncrease}/month from current plan
            </div>
          )}
          
          {isCurrentTier && (
            <div className="bg-accent/20 text-accent px-sm py-1 rounded-full text-xs font-medium mt-sm">
              Current Plan
            </div>
          )}
        </div>

        <div className="space-y-md mb-lg">
          {features.map((feature) => (
            <div key={feature.key} className="flex items-start space-x-sm">
              {getFeatureIcon(feature.key)}
              <div className="flex-1">
                <div className="text-text-primary font-medium text-sm">{feature.name}</div>
                <div className="text-text-secondary text-xs">{feature.description}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          {isCurrentTier ? (
            <div className="text-text-secondary text-sm">Your current plan</div>
          ) : (
            <div className="text-accent text-sm font-medium">
              {isSelected ? 'Selected' : 'Select Plan'}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-lg">
      <div className="card w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="p-xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-xl">
            <div>
              <h2 className="text-3xl font-bold text-text-primary mb-sm">
                Upgrade Your Experience
              </h2>
              {reason && (
                <p className="text-text-secondary">{reason}</p>
              )}
            </div>
            <button 
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary"
            >
              <X size={24} />
            </button>
          </div>

          {/* Tier Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg mb-xl">
            {tiers.map((tier) => (
              <TierCard
                key={tier.id}
                tier={tier}
                isSelected={selectedTier === tier.id}
                onSelect={setSelectedTier}
              />
            ))}
          </div>

          {/* Benefits Summary */}
          {selectedTier !== state.subscriptionTier && (
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-lg mb-xl">
              <h3 className="text-lg font-semibold text-text-primary mb-md">
                What you'll get with {subscriptionService.getTier(selectedTier).name}:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {getFeatureList(subscriptionService.getTier(selectedTier)).map((feature) => (
                  <div key={feature.key} className="flex items-center space-x-sm">
                    <Check className="text-accent flex-shrink-0" size={16} />
                    <span className="text-text-primary text-sm">{feature.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-md">
            <button
              onClick={onClose}
              className="btn-secondary"
              disabled={isProcessing}
            >
              Maybe Later
            </button>
            
            {selectedTier !== state.subscriptionTier && (
              <button
                onClick={handleUpgrade}
                className="btn-primary flex items-center space-x-sm"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Crown size={16} />
                    <span>Upgrade to {subscriptionService.getTier(selectedTier).name}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Trust Indicators */}
          <div className="mt-lg pt-lg border-t border-text-secondary/20">
            <div className="flex items-center justify-center space-x-xl text-text-secondary text-sm">
              <div className="flex items-center space-x-sm">
                <Shield size={16} />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center space-x-sm">
                <Star size={16} />
                <span>Cancel Anytime</span>
              </div>
              <div className="flex items-center space-x-sm">
                <Zap size={16} />
                <span>Instant Activation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;