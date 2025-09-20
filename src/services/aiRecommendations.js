import OpenAI from 'openai';
import { mockContent } from '../data/mockContent.js';
import subscriptionService from './subscriptionService.js';

// Initialize OpenAI client (will use environment variable if available)
const openai = process.env.VITE_OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
}) : null;

/**
 * Enhanced AI-powered mood recommendations
 * Falls back to rule-based recommendations if OpenAI is not available
 */
export class AIRecommendationService {
  
  /**
   * Get content recommendations based on user's current mood and context
   * @param {string} mood - Current mood (happy, sad, excited, etc.)
   * @param {Object} userContext - Additional context about user preferences
   * @param {Array} watchHistory - User's watch history for better personalization
   * @param {string} userId - User ID for usage tracking
   * @returns {Promise<Array>} Array of recommended content
   */
  static async getMoodBasedRecommendations(mood, userContext = {}, watchHistory = [], userId = null) {
    // Check subscription access for AI recommendations
    const subscriptionTier = userContext.subscriptionTier || 'free';
    const dailyUsage = userId ? this.getDailyAIUsage(userId) : 0;
    
    const accessCheck = subscriptionService.validateAIRecommendationsAccess(subscriptionTier, dailyUsage);
    
    if (!accessCheck.allowed) {
      // Return rule-based recommendations with upgrade prompt
      const ruleBasedRecs = this.getRuleBasedRecommendations(mood, userContext, watchHistory);
      return ruleBasedRecs.map(item => ({
        ...item,
        upgradePrompt: {
          reason: accessCheck.reason,
          requiredTier: accessCheck.upgradeRequired
        }
      }));
    }

    try {
      // Try AI-powered recommendations first
      if (openai && process.env.VITE_OPENAI_API_KEY) {
        const recommendations = await this.getAIRecommendations(mood, userContext, watchHistory);
        
        // Track usage
        if (userId) {
          subscriptionService.trackUsage(userId, 'aiRecommendations', 1);
        }
        
        return recommendations.map(item => ({
          ...item,
          remainingAI: accessCheck.remaining - 1
        }));
      }
    } catch (error) {
      console.warn('AI recommendations failed, falling back to rule-based:', error);
    }
    
    // Fallback to enhanced rule-based recommendations
    return this.getRuleBasedRecommendations(mood, userContext, watchHistory);
  }

  /**
   * AI-powered recommendations using OpenAI
   */
  static async getAIRecommendations(mood, userContext, watchHistory) {
    const prompt = this.buildRecommendationPrompt(mood, userContext, watchHistory);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert entertainment curator who understands human emotions and viewing preferences. Your job is to recommend content that perfectly matches someone's current mood and context."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    return this.parseAIRecommendations(aiResponse, mood);
  }

  /**
   * Build a detailed prompt for AI recommendations
   */
  static buildRecommendationPrompt(mood, userContext, watchHistory) {
    const availableContent = mockContent.map(item => 
      `${item.title} (${item.type}) - ${item.genres.join(', ')} - ${item.description}`
    ).join('\n');

    const watchHistoryText = watchHistory.length > 0 
      ? `Recently watched: ${watchHistory.map(item => item.title).join(', ')}`
      : 'No recent watch history';

    const preferencesText = userContext.favoriteGenres?.length > 0
      ? `Favorite genres: ${userContext.favoriteGenres.join(', ')}`
      : 'No genre preferences specified';

    return `
I'm feeling ${mood} right now and looking for something to watch. Here's my context:

${preferencesText}
${watchHistoryText}
Current time: ${new Date().toLocaleTimeString()}
Subscription tier: ${userContext.subscriptionTier || 'free'}

Available content:
${availableContent}

Please recommend 4-6 pieces of content from the available list that would be perfect for my current ${mood} mood. Consider:
- How each piece of content matches my emotional state
- Variety in content types and genres
- My viewing history to avoid repetition
- Time of day appropriateness

Respond with just the content titles, one per line, in order of best match.
    `.trim();
  }

  /**
   * Parse AI response and match with available content
   */
  static parseAIRecommendations(aiResponse, mood) {
    const recommendedTitles = aiResponse
      .split('\n')
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(line => line.length > 0);

    const recommendations = [];
    
    for (const title of recommendedTitles) {
      const content = mockContent.find(item => 
        item.title.toLowerCase().includes(title.toLowerCase()) ||
        title.toLowerCase().includes(item.title.toLowerCase())
      );
      
      if (content && !recommendations.find(r => r.contentId === content.contentId)) {
        recommendations.push({
          ...content,
          aiRecommendationReason: `Perfect for when you're feeling ${mood}`
        });
      }
      
      if (recommendations.length >= 6) break;
    }

    // Fill remaining slots with rule-based recommendations if needed
    if (recommendations.length < 4) {
      const ruleBasedRecs = this.getRuleBasedRecommendations(mood, {}, [])
        .filter(item => !recommendations.find(r => r.contentId === item.contentId));
      
      recommendations.push(...ruleBasedRecs.slice(0, 4 - recommendations.length));
    }

    return recommendations;
  }

  /**
   * Enhanced rule-based recommendations with more sophisticated logic
   */
  static getRuleBasedRecommendations(mood, userContext = {}, watchHistory = []) {
    const moodMappings = {
      happy: {
        primaryMoods: ['funny', 'lighthearted', 'comforting'],
        genres: ['Comedy', 'Romance', 'Adventure'],
        avoidGenres: ['Horror', 'Thriller'],
        timeBoost: this.getTimeOfDayBoost('uplifting')
      },
      sad: {
        primaryMoods: ['comforting', 'nostalgic', 'heartwarming'],
        genres: ['Drama', 'Romance', 'Comedy'],
        avoidGenres: ['Horror'],
        timeBoost: this.getTimeOfDayBoost('comforting')
      },
      excited: {
        primaryMoods: ['thrilling', 'adventurous', 'epic'],
        genres: ['Action', 'Adventure', 'Sci-Fi'],
        avoidGenres: [],
        timeBoost: this.getTimeOfDayBoost('energetic')
      },
      thoughtful: {
        primaryMoods: ['thought-provoking', 'complex', 'mind-bending'],
        genres: ['Sci-Fi', 'Drama', 'Thriller'],
        avoidGenres: ['Comedy'],
        timeBoost: this.getTimeOfDayBoost('cerebral')
      },
      relaxed: {
        primaryMoods: ['comforting', 'lighthearted'],
        genres: ['Comedy', 'Romance'],
        avoidGenres: ['Horror', 'Thriller'],
        timeBoost: this.getTimeOfDayBoost('chill')
      },
      energetic: {
        primaryMoods: ['epic', 'adventurous', 'thrilling'],
        genres: ['Action', 'Adventure', 'Sci-Fi'],
        avoidGenres: [],
        timeBoost: this.getTimeOfDayBoost('high-energy')
      }
    };

    const mapping = moodMappings[mood] || moodMappings.happy;
    const watchedIds = new Set(watchHistory.map(item => item.contentId));
    
    // Score each content item
    const scoredContent = mockContent.map(item => {
      let score = 0;
      
      // Mood tag matching (highest weight)
      const moodMatches = item.moodTags.filter(tag => mapping.primaryMoods.includes(tag));
      score += moodMatches.length * 10;
      
      // Genre preference matching
      const genreMatches = item.genres.filter(genre => mapping.genres.includes(genre));
      score += genreMatches.length * 7;
      
      // Avoid unwanted genres
      const avoidMatches = item.genres.filter(genre => mapping.avoidGenres.includes(genre));
      score -= avoidMatches.length * 5;
      
      // User's favorite genres bonus
      if (userContext.favoriteGenres?.length > 0) {
        const userGenreMatches = item.genres.filter(genre => 
          userContext.favoriteGenres.includes(genre)
        );
        score += userGenreMatches.length * 5;
      }
      
      // Trending bonus
      if (item.trending) score += 3;
      
      // Rating bonus
      score += (item.rating - 7) * 2; // Boost highly rated content
      
      // Time of day considerations
      score += mapping.timeBoost(item);
      
      // Penalize recently watched
      if (watchedIds.has(item.contentId)) score -= 15;
      
      // Variety bonus (prefer different types)
      const recentTypes = watchHistory.slice(0, 3).map(item => item.type);
      if (!recentTypes.includes(item.type)) score += 2;
      
      return { ...item, recommendationScore: score };
    });

    // Sort by score and return top recommendations
    return scoredContent
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 6)
      .map(item => ({
        ...item,
        aiRecommendationReason: this.generateRecommendationReason(mood, item)
      }));
  }

  /**
   * Time-of-day based content boosting
   */
  static getTimeOfDayBoost(energyType) {
    return (content) => {
      const hour = new Date().getHours();
      
      // Morning (6-12): Light, uplifting content
      if (hour >= 6 && hour < 12) {
        if (energyType === 'uplifting' && content.genres.includes('Comedy')) return 3;
        if (energyType === 'comforting' && content.runtime < 120) return 2;
      }
      
      // Afternoon (12-17): Varied content, slightly energetic
      if (hour >= 12 && hour < 17) {
        if (energyType === 'energetic' && content.type === 'series') return 2;
        if (energyType === 'cerebral' && content.genres.includes('Sci-Fi')) return 2;
      }
      
      // Evening (17-22): Prime time, all content types
      if (hour >= 17 && hour < 22) {
        if (content.type === 'movie' && content.runtime < 150) return 2;
        if (content.trending) return 1;
      }
      
      // Night (22-6): Shorter, lighter content
      if (hour >= 22 || hour < 6) {
        if (energyType === 'chill' && content.runtime < 60) return 3;
        if (content.type === 'series' && content.runtime < 45) return 2;
      }
      
      return 0;
    };
  }

  /**
   * Generate human-readable recommendation reasons
   */
  static generateRecommendationReason(mood, content) {
    const reasons = {
      happy: [
        `This ${content.type} will keep your spirits high`,
        `Perfect feel-good ${content.genres[0].toLowerCase()} content`,
        `Great for maintaining your positive mood`
      ],
      sad: [
        `This comforting ${content.type} might lift your spirits`,
        `Sometimes a good ${content.genres[0].toLowerCase()} helps`,
        `Perfect for when you need emotional support`
      ],
      excited: [
        `This thrilling ${content.type} matches your energy`,
        `High-octane ${content.genres[0].toLowerCase()} for your excitement`,
        `Perfect adrenaline rush content`
      ],
      thoughtful: [
        `This thought-provoking ${content.type} will engage your mind`,
        `Complex ${content.genres[0].toLowerCase()} for deep thinking`,
        `Perfect for intellectual stimulation`
      ],
      relaxed: [
        `Easy-going ${content.type} for your chill mood`,
        `Light ${content.genres[0].toLowerCase()} to keep you relaxed`,
        `Perfect for unwinding`
      ],
      energetic: [
        `High-energy ${content.type} to match your vibe`,
        `Dynamic ${content.genres[0].toLowerCase()} content`,
        `Perfect for your energetic state`
      ]
    };

    const moodReasons = reasons[mood] || reasons.happy;
    return moodReasons[Math.floor(Math.random() * moodReasons.length)];
  }

  /**
   * Get daily AI usage for a user
   */
  static getDailyAIUsage(userId) {
    const usage = subscriptionService.getUserUsage(userId, 'daily');
    return usage.get('aiRecommendations') || 0;
  }

  /**
   * Get personalized recommendations based on user's complete profile
   */
  static async getPersonalizedRecommendations(user, watchHistory = [], limit = 8) {
    const userContext = {
      favoriteGenres: user.preferences?.favoriteGenres || [],
      subscriptionTier: user.subscriptionTier || 'free'
    };

    // Get diverse recommendations
    const recommendations = [];
    
    // If user has a current mood, prioritize that
    if (user.currentMood) {
      const moodRecs = await this.getMoodBasedRecommendations(
        user.currentMood, 
        userContext, 
        watchHistory
      );
      recommendations.push(...moodRecs.slice(0, 4));
    }

    // Add trending content the user hasn't seen
    const trending = mockContent
      .filter(item => item.trending && !watchHistory.find(h => h.contentId === item.contentId))
      .slice(0, 2);
    recommendations.push(...trending);

    // Add genre-based recommendations
    if (userContext.favoriteGenres.length > 0) {
      const genreRecs = mockContent
        .filter(item => 
          item.genres.some(genre => userContext.favoriteGenres.includes(genre)) &&
          !recommendations.find(r => r.contentId === item.contentId) &&
          !watchHistory.find(h => h.contentId === item.contentId)
        )
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 2);
      recommendations.push(...genreRecs);
    }

    // Remove duplicates and limit results
    const uniqueRecs = recommendations
      .filter((item, index, self) => 
        index === self.findIndex(t => t.contentId === item.contentId)
      )
      .slice(0, limit);

    return uniqueRecs;
  }
}

export default AIRecommendationService;