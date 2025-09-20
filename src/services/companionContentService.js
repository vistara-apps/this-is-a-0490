import OpenAI from 'openai';
import subscriptionService from './subscriptionService.js';

// Initialize OpenAI client (will use environment variable if available)
const openai = process.env.VITE_OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
}) : null;

/**
 * Enhanced Companion Content Service
 * Provides contextual, interactive content during video playback
 */
export class CompanionContentService {
  constructor() {
    this.contentDatabase = new Map();
    this.userInteractions = new Map();
    this.mockMode = !openai;
    
    // Initialize mock companion data
    this.initializeMockData();
  }

  /**
   * Initialize mock companion data for different content types
   */
  initializeMockData() {
    // Sci-Fi content companion data
    this.contentDatabase.set('sci-fi', [
      {
        timestamp: 30,
        type: 'trivia',
        title: 'Science Fact',
        content: 'The physics concepts shown here are based on real quantum mechanics theories.',
        interactive: true,
        actions: [
          { type: 'learn_more', label: 'Learn More', url: '#' },
          { type: 'related_content', label: 'Similar Shows', data: ['Black Mirror', 'Westworld'] }
        ]
      },
      {
        timestamp: 120,
        type: 'behind_scenes',
        title: 'Behind the Scenes',
        content: 'This scene required 200+ VFX artists working for 6 months.',
        interactive: true,
        actions: [
          { type: 'vfx_breakdown', label: 'VFX Breakdown', data: 'vfx_video_id' },
          { type: 'cast_interview', label: 'Cast Interview', data: 'interview_id' }
        ]
      },
      {
        timestamp: 300,
        type: 'character_insight',
        title: 'Character Development',
        content: 'This moment reveals the protagonist\'s hidden motivation.',
        interactive: true,
        actions: [
          { type: 'character_arc', label: 'Character Journey', data: 'character_timeline' },
          { type: 'theory_discussion', label: 'Fan Theories', data: 'theories' }
        ]
      }
    ]);

    // Horror content companion data
    this.contentDatabase.set('horror', [
      {
        timestamp: 45,
        type: 'easter_egg',
        title: 'Hidden Detail',
        content: 'Notice the painting in the background - it appears in every horror scene.',
        interactive: true,
        actions: [
          { type: 'spot_detail', label: 'Highlight Detail', data: 'painting_location' },
          { type: 'all_easter_eggs', label: 'All Easter Eggs', data: 'easter_egg_list' }
        ]
      },
      {
        timestamp: 180,
        type: 'genre_insight',
        title: 'Horror Technique',
        content: 'The director uses "negative space" to create tension without showing the threat.',
        interactive: true,
        actions: [
          { type: 'technique_examples', label: 'More Examples', data: 'horror_techniques' },
          { type: 'director_style', label: 'Director\'s Style', data: 'director_analysis' }
        ]
      }
    ]);

    // Drama content companion data
    this.contentDatabase.set('drama', [
      {
        timestamp: 60,
        type: 'cultural_context',
        title: 'Cultural Background',
        content: 'This scene reflects the social dynamics of 1960s America.',
        interactive: true,
        actions: [
          { type: 'historical_context', label: 'Historical Context', data: 'history_1960s' },
          { type: 'social_impact', label: 'Social Impact', data: 'cultural_analysis' }
        ]
      },
      {
        timestamp: 240,
        type: 'symbolism',
        title: 'Visual Symbolism',
        content: 'The recurring red objects symbolize passion and danger throughout the film.',
        interactive: true,
        actions: [
          { type: 'symbol_tracker', label: 'Track Symbols', data: 'symbol_timeline' },
          { type: 'meaning_analysis', label: 'Deeper Meaning', data: 'symbolism_analysis' }
        ]
      }
    ]);

    // Comedy content companion data
    this.contentDatabase.set('comedy', [
      {
        timestamp: 15,
        type: 'reference',
        title: 'Pop Culture Reference',
        content: 'This joke references a famous 1980s movie that many viewers might miss.',
        interactive: true,
        actions: [
          { type: 'reference_explanation', label: 'Explain Reference', data: 'reference_details' },
          { type: 'all_references', label: 'All References', data: 'reference_list' }
        ]
      },
      {
        timestamp: 90,
        type: 'improv_moment',
        title: 'Improvised Scene',
        content: 'This entire conversation was improvised by the actors!',
        interactive: true,
        actions: [
          { type: 'original_script', label: 'Original Script', data: 'script_comparison' },
          { type: 'improv_moments', label: 'More Improv', data: 'improv_scenes' }
        ]
      }
    ]);
  }

  /**
   * Get companion content for a specific timestamp and content
   */
  async getCompanionContent(content, timestamp, userPreferences = {}, userId = null) {
    // Check subscription access for companion content
    const subscriptionTier = userPreferences.subscriptionTier || 'free';
    const sessionUsage = userId ? this.getSessionUsage(userId) : 0;
    
    const accessCheck = subscriptionService.validateCompanionContentAccess(subscriptionTier, sessionUsage);
    
    if (!accessCheck.allowed) {
      return {
        timestamp,
        type: 'upgrade_prompt',
        title: 'Unlock Companion Content',
        content: 'Get fascinating insights, trivia, and behind-the-scenes content with Premium.',
        interactive: true,
        actions: [
          { type: 'upgrade', label: 'Upgrade to Premium', data: accessCheck.upgradeRequired }
        ],
        upgradePrompt: {
          reason: accessCheck.reason,
          requiredTier: accessCheck.upgradeRequired
        }
      };
    }

    try {
      // Try AI-generated companion content first
      if (!this.mockMode && openai) {
        const aiContent = await this.generateAICompanionContent(content, timestamp, userPreferences);
        
        // Track usage
        if (userId) {
          this.trackSessionUsage(userId, 1);
        }
        
        return {
          ...aiContent,
          remainingContent: accessCheck.remaining - 1
        };
      }
    } catch (error) {
      console.warn('AI companion content failed, using mock data:', error);
    }

    // Track usage for mock content too
    if (userId) {
      this.trackSessionUsage(userId, 1);
    }

    // Fallback to mock data
    const mockContent = this.getMockCompanionContent(content, timestamp, userPreferences);
    return {
      ...mockContent,
      remainingContent: accessCheck.remaining - 1
    };
  }

  /**
   * Generate AI-powered companion content
   */
  async generateAICompanionContent(content, timestamp, userPreferences) {
    const prompt = this.buildCompanionPrompt(content, timestamp, userPreferences);

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert entertainment curator who provides fascinating, contextual insights about movies and TV shows. Your insights should be engaging, educational, and perfectly timed to enhance the viewing experience."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.8
    });

    const aiResponse = completion.choices[0].message.content;
    return this.parseAICompanionContent(aiResponse, timestamp);
  }

  /**
   * Build prompt for AI companion content
   */
  buildCompanionPrompt(content, timestamp, userPreferences) {
    const minutes = Math.floor(timestamp / 60);
    const seconds = timestamp % 60;
    
    return `
I'm watching "${content.title}" (${content.genres.join(', ')}) and I'm currently at ${minutes}:${seconds.toString().padStart(2, '0')}.

Content description: ${content.description}
Genres: ${content.genres.join(', ')}
Year: ${content.year}
User interests: ${userPreferences.favoriteGenres?.join(', ') || 'General'}

Please provide a fascinating insight, trivia, or behind-the-scenes fact that would be relevant at this point in the content. This could be:
- Production trivia or behind-the-scenes facts
- Cultural or historical context
- Technical filmmaking insights
- Easter eggs or hidden details
- Character development insights
- Genre-specific analysis

Keep it engaging and under 100 words. Format as: Title|Content
    `.trim();
  }

  /**
   * Parse AI-generated companion content
   */
  parseAICompanionContent(aiResponse, timestamp) {
    const parts = aiResponse.split('|');
    const title = parts[0]?.trim() || 'Did You Know?';
    const content = parts[1]?.trim() || aiResponse;

    return {
      timestamp,
      type: 'ai_insight',
      title,
      content,
      interactive: true,
      actions: [
        { type: 'feedback', label: '👍 Interesting', data: 'positive' },
        { type: 'feedback', label: '👎 Not Relevant', data: 'negative' },
        { type: 'more_like_this', label: 'More Like This', data: 'similar_insights' }
      ],
      aiGenerated: true
    };
  }

  /**
   * Get mock companion content based on genres
   */
  getMockCompanionContent(content, timestamp, userPreferences) {
    // Determine primary genre for content selection
    const primaryGenre = content.genres[0]?.toLowerCase();
    let companionData = [];

    // Get base companion data for the genre
    if (primaryGenre === 'sci-fi' && this.contentDatabase.has('sci-fi')) {
      companionData = this.contentDatabase.get('sci-fi');
    } else if (primaryGenre === 'horror' && this.contentDatabase.has('horror')) {
      companionData = this.contentDatabase.get('horror');
    } else if (primaryGenre === 'drama' && this.contentDatabase.has('drama')) {
      companionData = this.contentDatabase.get('drama');
    } else if (primaryGenre === 'comedy' && this.contentDatabase.has('comedy')) {
      companionData = this.contentDatabase.get('comedy');
    }

    // Find content for the current timestamp (within 30 seconds)
    const relevantContent = companionData.find(item => 
      Math.abs(item.timestamp - timestamp) <= 30
    );

    if (relevantContent) {
      return {
        ...relevantContent,
        personalizedFor: userPreferences.favoriteGenres?.includes(primaryGenre) ? 'genre_match' : null
      };
    }

    // Generate generic companion content if no specific match
    return this.generateGenericCompanionContent(content, timestamp);
  }

  /**
   * Generate generic companion content
   */
  generateGenericCompanionContent(content, timestamp) {
    const genericInsights = [
      {
        type: 'production_fact',
        title: 'Production Insight',
        content: `"${content.title}" was filmed over ${Math.floor(Math.random() * 6) + 3} months with a budget of $${Math.floor(Math.random() * 100) + 20}M.`
      },
      {
        type: 'cast_trivia',
        title: 'Cast Trivia',
        content: `The lead actor spent ${Math.floor(Math.random() * 6) + 2} months preparing for this role, including specialized training.`
      },
      {
        type: 'technical_detail',
        title: 'Technical Achievement',
        content: `This scene showcases innovative ${content.genres.includes('Sci-Fi') ? 'CGI' : 'cinematography'} techniques that were groundbreaking for ${content.year}.`
      },
      {
        type: 'cultural_impact',
        title: 'Cultural Impact',
        content: `"${content.title}" influenced many later works in the ${content.genres[0]} genre and remains highly regarded by critics.`
      }
    ];

    const randomInsight = genericInsights[Math.floor(Math.random() * genericInsights.length)];

    return {
      timestamp,
      ...randomInsight,
      interactive: true,
      actions: [
        { type: 'more_trivia', label: 'More Trivia', data: 'trivia_list' },
        { type: 'rate_content', label: 'Rate This Content', data: 'rating' }
      ]
    };
  }

  /**
   * Handle user interaction with companion content
   */
  handleInteraction(contentId, actionType, actionData, userId) {
    // Track user interactions for personalization
    if (!this.userInteractions.has(userId)) {
      this.userInteractions.set(userId, {
        preferences: new Map(),
        interactions: []
      });
    }

    const userProfile = this.userInteractions.get(userId);
    userProfile.interactions.push({
      contentId,
      actionType,
      actionData,
      timestamp: Date.now()
    });

    // Update preferences based on interactions
    if (actionType === 'feedback') {
      const contentType = actionData.includes('positive') ? 'liked' : 'disliked';
      userProfile.preferences.set(contentId, contentType);
    }

    // Return appropriate response based on action type
    return this.getInteractionResponse(actionType, actionData);
  }

  /**
   * Get response for user interactions
   */
  getInteractionResponse(actionType, actionData) {
    const responses = {
      learn_more: {
        type: 'modal',
        title: 'Learn More',
        content: 'Here\'s additional information about this topic...'
      },
      vfx_breakdown: {
        type: 'video',
        title: 'VFX Breakdown',
        content: 'Watch how this scene was created with visual effects.'
      },
      character_arc: {
        type: 'timeline',
        title: 'Character Journey',
        content: 'Explore this character\'s development throughout the story.'
      },
      feedback: {
        type: 'acknowledgment',
        title: 'Thanks for your feedback!',
        content: actionData === 'positive' ? 
          'We\'ll show you more insights like this.' : 
          'We\'ll adjust future recommendations.'
      },
      spot_detail: {
        type: 'highlight',
        title: 'Detail Highlighted',
        content: 'The detail has been highlighted on screen.'
      }
    };

    return responses[actionType] || {
      type: 'info',
      title: 'Feature Coming Soon',
      content: 'This interactive feature is coming soon!'
    };
  }

  /**
   * Get personalized companion content based on user history
   */
  getPersonalizedContent(userId, content, timestamp) {
    const userProfile = this.userInteractions.get(userId);
    
    if (!userProfile) {
      return this.getCompanionContent(content, timestamp);
    }

    // Analyze user preferences to personalize content
    const likedTypes = [];
    userProfile.interactions.forEach(interaction => {
      if (interaction.actionType === 'feedback' && interaction.actionData === 'positive') {
        likedTypes.push(interaction.contentId);
      }
    });

    // Adjust companion content based on preferences
    const preferences = {
      favoriteGenres: content.genres,
      likedTypes,
      interactionHistory: userProfile.interactions
    };

    return this.getCompanionContent(content, timestamp, preferences);
  }

  /**
   * Track session usage for subscription limits
   */
  trackSessionUsage(userId, amount = 1) {
    subscriptionService.trackUsage(userId, 'companionContent', amount);
  }

  /**
   * Get session usage for a user
   */
  getSessionUsage(userId) {
    const usage = subscriptionService.getUserUsage(userId, 'daily');
    return usage.get('companionContent') || 0;
  }

  /**
   * Get companion content statistics
   */
  getContentStats(contentId) {
    return {
      totalInteractions: this.userInteractions.size,
      popularActions: ['learn_more', 'vfx_breakdown', 'character_arc'],
      averageRating: 4.2,
      engagementRate: 0.78
    };
  }
}

// Singleton instance
export const companionContentService = new CompanionContentService();
export default companionContentService;