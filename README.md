# ScreenSync - Your Personalized Entertainment Hub

ScreenSync is a modern web application that aggregates streaming content and facilitates synchronized watch parties with contextual chat for a unified discovery and shared viewing experience.

## 🚀 Features Implemented

### ✅ Core Features (Fully Implemented)

#### 1. Unified Content Aggregation
- Centralized content database with metadata from various streaming services
- Search functionality across titles, descriptions, and genres
- Filter by content type, genre, and streaming service
- Trending content and new releases sections

#### 2. AI-Powered Mood Recommendations
- **Enhanced AI Integration**: Uses OpenAI API for personalized content suggestions
- **Mood-Based Discovery**: Select your current mood to get matching content
- **Fallback System**: Rule-based recommendations when AI is unavailable
- **Subscription Gating**: Free tier gets basic recommendations, Premium+ gets AI-powered suggestions

#### 3. Synchronized Watch Parties
- **Real-time Synchronization**: WebSocket-based party system with fallback to mock mode
- **Host Controls**: Only party hosts can control playback (play/pause/seek)
- **Live Participant Count**: Real-time updates of party members
- **Party Status Indicators**: Visual indicators for party status, host role, and sync status
- **Host Migration**: Request host controls if needed

#### 4. Interactive Companion Content
- **Dynamic Content**: Contextual insights, trivia, and behind-the-scenes facts
- **Interactive Elements**: Click actions for more information, ratings, and feedback
- **AI-Generated Insights**: When available, provides AI-powered content analysis
- **Subscription-Based**: Premium feature with usage limits based on tier

#### 5. Personalized Profiles & Watchlists
- **User Profiles**: Complete user management with preferences
- **Smart Watchlists**: Add/remove content with subscription limits
- **Watch History**: Automatic tracking of viewing progress
- **Preference Learning**: System learns from user interactions

### 🎨 Design System Implementation

#### Visual Design
- **Dark Theme**: Modern dark UI optimized for viewing
- **Color Palette**: Consistent use of primary, accent, and surface colors
- **Typography**: Clear hierarchy with display, headline, body, and caption styles
- **Spacing**: Systematic spacing using design tokens (xs, sm, md, lg, xl)
- **Border Radius**: Consistent corner radius (4px, 8px, 12px, 16px)

#### Component Library
- **Navbar**: Desktop and mobile responsive navigation
- **Cards**: Content, profile, and party card variants
- **Buttons**: Primary, secondary, outline, and icon variants
- **Inputs**: Text, search, and select field variants
- **Modals**: Settings, party invite, and upgrade modals
- **Player Controls**: Full-featured video player interface
- **Chat Window**: Real-time chat with reactions and timestamps

#### Responsive Design
- **Mobile-First**: Optimized for all screen sizes
- **Touch-Friendly**: Large tap targets and swipe gestures
- **Adaptive Layout**: Desktop sidebar navigation, mobile bottom tabs

### 💰 Subscription System

#### Three-Tier Model
1. **Free Tier**
   - Basic recommendations
   - Limited watchlist (20 items)
   - 1 watch party per month (max 3 participants)
   - Ads during playback
   - No companion content or AI recommendations

2. **Premium Tier ($7.99/month)**
   - AI-powered mood recommendations (20/day)
   - Ad-free experience
   - Unlimited watch parties (max 8 participants)
   - Interactive companion content (50/session)
   - Extended watchlist (100 items)
   - Parental controls

3. **Family Tier ($14.99/month)**
   - All Premium features
   - Multiple profiles (up to 4)
   - Larger watch parties (max 12 participants)
   - Higher usage limits (50 AI recs/day, 100 companion/session)
   - Download content for offline viewing
   - Extended watchlist (500 items)

#### Smart Upgrade Prompts
- **Contextual Suggestions**: Upgrade prompts appear when users hit limits
- **Feature-Specific**: Different prompts for AI recommendations, companion content, etc.
- **Usage Analytics**: System tracks user behavior to suggest relevant upgrades

### 🛠 Technical Implementation

#### Architecture
- **React 18**: Modern React with hooks and context
- **Vite**: Fast development and build tooling
- **Tailwind CSS**: Utility-first styling with design system integration
- **Context API**: Global state management for user data and preferences

#### Services
- **AI Recommendations Service**: OpenAI integration with fallback logic
- **Watch Party Service**: WebSocket-based real-time synchronization
- **Companion Content Service**: Dynamic content generation and interaction tracking
- **Subscription Service**: Feature access control and usage tracking

#### Real-time Features
- **WebSocket Integration**: socket.io-client for real-time party features
- **Fallback Mode**: Mock implementation when WebSocket server unavailable
- **Auto-sync**: Automatic playback synchronization with conflict resolution

#### Data Persistence
- **Local Storage**: User preferences, watchlist, and session data
- **Usage Tracking**: Subscription limits and feature usage analytics

## 🔧 Setup & Development

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Environment Variables (Optional)
Create a `.env` file for enhanced features:
```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_WEBSOCKET_URL=ws://localhost:3001
```

### Development Features
- **Mock Mode**: All services work without external dependencies
- **Hot Reload**: Instant updates during development
- **Error Boundaries**: Graceful error handling and recovery
- **Loading States**: Smooth loading experiences throughout the app

## 📱 User Experience

### Onboarding Flow
1. **Welcome Screen**: Hero section with value proposition
2. **Mood Selection**: Choose current mood for personalized recommendations
3. **Account Creation**: Optional sign-up for enhanced features
4. **Preference Setup**: Select favorite genres and content types

### Core User Journeys
1. **Content Discovery**: Browse → Filter → Preview → Add to Watchlist
2. **Mood-Based Viewing**: Select Mood → Get Recommendations → Watch
3. **Watch Party**: Create/Join Party → Synchronized Viewing → Real-time Chat
4. **Companion Experience**: Enable Companion → Interactive Insights → Deeper Engagement

### Accessibility
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Semantic HTML and ARIA labels
- **High Contrast**: Accessible color combinations
- **Focus Management**: Clear focus indicators and logical tab order

## 🚧 Future Enhancements

### Planned Features
- **Real API Integration**: Trakt.tv and streaming service APIs
- **Advanced Analytics**: Viewing behavior and recommendation improvement
- **Social Features**: Friend connections and shared watchlists
- **Content Ratings**: User ratings and review system
- **Offline Support**: PWA features and offline content access

### Technical Improvements
- **Performance**: Code splitting and lazy loading
- **Testing**: Unit tests and end-to-end testing
- **Monitoring**: Error tracking and performance monitoring
- **CI/CD**: Automated testing and deployment pipeline

## 📄 License

This project is part of a demonstration and is not intended for commercial use. All streaming service names and content references are used for demonstration purposes only.

---

**Built with ❤️ for the ScreenSync UI/UX Review**