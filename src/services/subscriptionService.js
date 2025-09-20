/**
 * Subscription Service - Manages user subscription tiers and feature access
 */
export class SubscriptionService {
  constructor() {
    this.tiers = {
      free: {
        name: 'Free',
        price: 0,
        features: {
          basicRecommendations: true,
          watchlist: true,
          singleViewingSession: true,
          limitedWatchParties: 1, // max 1 party per month
          maxPartyParticipants: 3,
          companionContent: false,
          aiRecommendations: false,
          adFree: false,
          hdStreaming: false,
          downloadContent: false,
          multipleProfiles: false,
          parentalControls: false
        },
        restrictions: {
          maxWatchlistItems: 20,
          maxWatchHistory: 50,
          adsPerSession: 3,
          companionContentLimit: 0,
          aiRecommendationsPerDay: 0
        }
      },
      premium: {
        name: 'Premium',
        price: 7.99,
        features: {
          basicRecommendations: true,
          watchlist: true,
          singleViewingSession: true,
          limitedWatchParties: false, // unlimited
          maxPartyParticipants: 8,
          companionContent: true,
          aiRecommendations: true,
          adFree: true,
          hdStreaming: true,
          downloadContent: false,
          multipleProfiles: false,
          parentalControls: true
        },
        restrictions: {
          maxWatchlistItems: 100,
          maxWatchHistory: 500,
          adsPerSession: 0,
          companionContentLimit: 50, // per viewing session
          aiRecommendationsPerDay: 20
        }
      },
      family: {
        name: 'Family',
        price: 14.99,
        features: {
          basicRecommendations: true,
          watchlist: true,
          singleViewingSession: true,
          limitedWatchParties: false, // unlimited
          maxPartyParticipants: 12,
          companionContent: true,
          aiRecommendations: true,
          adFree: true,
          hdStreaming: true,
          downloadContent: true,
          multipleProfiles: true,
          parentalControls: true
        },
        restrictions: {
          maxWatchlistItems: 500,
          maxWatchHistory: 1000,
          adsPerSession: 0,
          companionContentLimit: 100, // per viewing session
          aiRecommendationsPerDay: 50,
          maxProfiles: 4
        }
      }
    };

    this.userUsage = new Map(); // Track user usage for restrictions
  }

  /**
   * Get subscription tier information
   */
  getTier(tierName) {
    return this.tiers[tierName] || this.tiers.free;
  }

  /**
   * Get all available tiers
   */
  getAllTiers() {
    return Object.entries(this.tiers).map(([key, tier]) => ({
      id: key,
      ...tier
    }));
  }

  /**
   * Check if user has access to a specific feature
   */
  hasFeatureAccess(userTier, feature) {
    const tier = this.getTier(userTier);
    return tier.features[feature] || false;
  }

  /**
   * Check if user has reached usage limits
   */
  checkUsageLimit(userId, userTier, limitType, currentUsage = 0) {
    const tier = this.getTier(userTier);
    const limit = tier.restrictions[limitType];
    
    if (limit === undefined || limit === 0) {
      return { allowed: true, remaining: Infinity };
    }

    const remaining = Math.max(0, limit - currentUsage);
    return {
      allowed: currentUsage < limit,
      remaining,
      limit
    };
  }

  /**
   * Get feature comparison for upgrade prompts
   */
  getFeatureComparison(currentTier, targetTier) {
    const current = this.getTier(currentTier);
    const target = this.getTier(targetTier);
    
    const improvements = [];
    const restrictions = [];

    // Compare features
    Object.keys(target.features).forEach(feature => {
      if (target.features[feature] && !current.features[feature]) {
        improvements.push(this.getFeatureDescription(feature));
      }
    });

    // Compare restrictions
    Object.keys(target.restrictions).forEach(restriction => {
      const currentLimit = current.restrictions[restriction];
      const targetLimit = target.restrictions[restriction];
      
      if (targetLimit > currentLimit) {
        restrictions.push({
          type: restriction,
          current: currentLimit,
          target: targetLimit,
          description: this.getRestrictionDescription(restriction)
        });
      }
    });

    return { improvements, restrictions };
  }

  /**
   * Get user-friendly feature descriptions
   */
  getFeatureDescription(feature) {
    const descriptions = {
      aiRecommendations: 'AI-powered mood recommendations',
      companionContent: 'Interactive companion content during playback',
      adFree: 'Ad-free viewing experience',
      hdStreaming: 'High-definition streaming',
      downloadContent: 'Download content for offline viewing',
      multipleProfiles: 'Multiple user profiles',
      parentalControls: 'Parental controls and content filtering',
      limitedWatchParties: 'Unlimited watch parties'
    };

    return descriptions[feature] || feature;
  }

  /**
   * Get user-friendly restriction descriptions
   */
  getRestrictionDescription(restriction) {
    const descriptions = {
      maxWatchlistItems: 'watchlist items',
      maxWatchHistory: 'watch history entries',
      companionContentLimit: 'companion insights per session',
      aiRecommendationsPerDay: 'AI recommendations per day'
    };

    return descriptions[restriction] || restriction;
  }

  /**
   * Validate watch party access
   */
  validateWatchPartyAccess(userTier, currentParties = 0, participantCount = 1) {
    const tier = this.getTier(userTier);
    
    // Check if user has watch party access
    if (userTier === 'free' && currentParties >= 1) {
      return {
        allowed: false,
        reason: 'Free tier limited to 1 watch party per month',
        upgradeRequired: 'premium'
      };
    }

    // Check participant limits
    if (participantCount > tier.features.maxPartyParticipants) {
      return {
        allowed: false,
        reason: `${tier.name} tier limited to ${tier.features.maxPartyParticipants} participants`,
        upgradeRequired: participantCount <= 8 ? 'premium' : 'family'
      };
    }

    return { allowed: true };
  }

  /**
   * Validate companion content access
   */
  validateCompanionContentAccess(userTier, sessionUsage = 0) {
    if (!this.hasFeatureAccess(userTier, 'companionContent')) {
      return {
        allowed: false,
        reason: 'Companion content requires Premium or Family subscription',
        upgradeRequired: 'premium'
      };
    }

    const usageCheck = this.checkUsageLimit(null, userTier, 'companionContentLimit', sessionUsage);
    if (!usageCheck.allowed) {
      return {
        allowed: false,
        reason: `Companion content limit reached (${usageCheck.limit} per session)`,
        upgradeRequired: userTier === 'premium' ? 'family' : null
      };
    }

    return { allowed: true, remaining: usageCheck.remaining };
  }

  /**
   * Validate AI recommendations access
   */
  validateAIRecommendationsAccess(userTier, dailyUsage = 0) {
    if (!this.hasFeatureAccess(userTier, 'aiRecommendations')) {
      return {
        allowed: false,
        reason: 'AI recommendations require Premium or Family subscription',
        upgradeRequired: 'premium'
      };
    }

    const usageCheck = this.checkUsageLimit(null, userTier, 'aiRecommendationsPerDay', dailyUsage);
    if (!usageCheck.allowed) {
      return {
        allowed: false,
        reason: `Daily AI recommendations limit reached (${usageCheck.limit} per day)`,
        upgradeRequired: userTier === 'premium' ? 'family' : null
      };
    }

    return { allowed: true, remaining: usageCheck.remaining };
  }

  /**
   * Get upgrade suggestions based on user behavior
   */
  getUpgradeSuggestions(userTier, userBehavior = {}) {
    if (userTier === 'family') {
      return []; // Already on highest tier
    }

    const suggestions = [];
    const currentTier = this.getTier(userTier);

    // Analyze user behavior for suggestions
    if (userBehavior.watchPartyAttempts > currentTier.restrictions.limitedWatchParties) {
      suggestions.push({
        feature: 'Unlimited Watch Parties',
        reason: 'You\'ve tried to create more watch parties than your plan allows',
        targetTier: 'premium'
      });
    }

    if (userBehavior.companionContentInterest && !currentTier.features.companionContent) {
      suggestions.push({
        feature: 'Interactive Companion Content',
        reason: 'Get fascinating insights and trivia while watching',
        targetTier: 'premium'
      });
    }

    if (userBehavior.aiRecommendationRequests > 0 && !currentTier.features.aiRecommendations) {
      suggestions.push({
        feature: 'AI-Powered Recommendations',
        reason: 'Get personalized content suggestions based on your mood',
        targetTier: 'premium'
      });
    }

    if (userBehavior.adSkipAttempts > 0 && !currentTier.features.adFree) {
      suggestions.push({
        feature: 'Ad-Free Experience',
        reason: 'Enjoy uninterrupted viewing without ads',
        targetTier: 'premium'
      });
    }

    if (userBehavior.profileRequests > 1 && !currentTier.features.multipleProfiles) {
      suggestions.push({
        feature: 'Multiple Profiles',
        reason: 'Create separate profiles for family members',
        targetTier: 'family'
      });
    }

    return suggestions;
  }

  /**
   * Calculate subscription value proposition
   */
  getValueProposition(currentTier, targetTier) {
    const current = this.getTier(currentTier);
    const target = this.getTier(targetTier);
    
    const monthlyIncrease = target.price - current.price;
    const yearlyIncrease = monthlyIncrease * 12;
    
    const { improvements } = this.getFeatureComparison(currentTier, targetTier);
    
    return {
      monthlyIncrease,
      yearlyIncrease,
      newFeatures: improvements.length,
      features: improvements,
      valuePerFeature: improvements.length > 0 ? (monthlyIncrease / improvements.length).toFixed(2) : 0
    };
  }

  /**
   * Track user usage for analytics and restrictions
   */
  trackUsage(userId, usageType, amount = 1) {
    if (!this.userUsage.has(userId)) {
      this.userUsage.set(userId, {
        daily: new Map(),
        monthly: new Map(),
        session: new Map()
      });
    }

    const userStats = this.userUsage.get(userId);
    const today = new Date().toDateString();
    const thisMonth = `${new Date().getFullYear()}-${new Date().getMonth()}`;
    
    // Track daily usage
    if (!userStats.daily.has(today)) {
      userStats.daily.set(today, new Map());
    }
    const dailyStats = userStats.daily.get(today);
    dailyStats.set(usageType, (dailyStats.get(usageType) || 0) + amount);
    
    // Track monthly usage
    if (!userStats.monthly.has(thisMonth)) {
      userStats.monthly.set(thisMonth, new Map());
    }
    const monthlyStats = userStats.monthly.get(thisMonth);
    monthlyStats.set(usageType, (monthlyStats.get(usageType) || 0) + amount);
  }

  /**
   * Get user usage statistics
   */
  getUserUsage(userId, period = 'daily') {
    if (!this.userUsage.has(userId)) {
      return new Map();
    }

    const userStats = this.userUsage.get(userId);
    const key = period === 'daily' ? new Date().toDateString() : `${new Date().getFullYear()}-${new Date().getMonth()}`;
    
    return userStats[period].get(key) || new Map();
  }
}

// Singleton instance
export const subscriptionService = new SubscriptionService();
export default subscriptionService;