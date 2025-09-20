import React, { useState } from 'react';
import { User, Settings, Heart, Clock, Crown, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ContentCard from '../components/ContentCard';

const Profile = () => {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('watchlist');

  const tabs = [
    { id: 'watchlist', label: 'My Watchlist', icon: Heart },
    { id: 'history', label: 'Watch History', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Mock watch history
  const watchHistory = [
    { ...state.watchlist[0], watchedAt: new Date('2024-01-15'), progress: 100 },
    { ...state.watchlist[1], watchedAt: new Date('2024-01-14'), progress: 75 },
  ].filter(Boolean);

  const SubscriptionCard = () => (
    <div className="card p-lg mb-xl">
      <div className="flex items-center justify-between mb-lg">
        <div className="flex items-center space-x-md">
          <div className={`p-md rounded-lg ${
            state.subscriptionTier === 'free' ? 'bg-primary/20' : 'bg-accent/20'
          }`}>
            <Crown className={
              state.subscriptionTier === 'free' ? 'text-primary' : 'text-accent'
            } size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary capitalize">
              {state.subscriptionTier} Plan
            </h3>
            <p className="text-text-secondary text-sm">
              {state.subscriptionTier === 'free' 
                ? 'Limited features with ads'
                : 'Full access to all features'
              }
            </p>
          </div>
        </div>
        {state.subscriptionTier === 'free' && (
          <button className="btn-primary">Upgrade</button>
        )}
      </div>

      {state.subscriptionTier === 'free' && (
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-lg">
          <h4 className="font-semibold text-text-primary mb-sm">Upgrade to Premium</h4>
          <ul className="text-sm text-text-secondary space-y-1 mb-lg">
            <li>• Advanced AI mood recommendations</li>
            <li>• Unlimited watch parties</li>
            <li>• Ad-free experience</li>
            <li>• Interactive companion content</li>
          </ul>
          <div className="flex items-center justify-between">
            <span className="text-text-primary font-semibold">$7.99/month</span>
            <button className="btn-primary text-sm px-lg py-sm">Start Free Trial</button>
          </div>
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'watchlist':
        return (
          <div>
            <h2 className="text-2xl font-semibold text-text-primary mb-lg">
              My Watchlist ({state.watchlist.length})
            </h2>
            {state.watchlist.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-lg">
                {state.watchlist.map((content) => (
                  <ContentCard key={content.contentId} content={content} onPlay={() => {}} />
                ))}
              </div>
            ) : (
              <div className="text-center py-xl">
                <Heart size={48} className="mx-auto text-text-secondary mb-lg" />
                <h3 className="text-xl font-semibold text-text-primary mb-sm">Your watchlist is empty</h3>
                <p className="text-text-secondary">Add movies and shows you want to watch later</p>
              </div>
            )}
          </div>
        );

      case 'history':
        return (
          <div>
            <h2 className="text-2xl font-semibold text-text-primary mb-lg">
              Watch History
            </h2>
            {watchHistory.length > 0 ? (
              <div className="space-y-lg">
                {watchHistory.map((item, index) => (
                  <div key={index} className="card p-lg">
                    <div className="flex items-center space-x-lg">
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="w-16 h-24 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-text-primary mb-sm">
                          {item.title}
                        </h3>
                        <p className="text-text-secondary text-sm mb-sm">
                          Watched on {item.watchedAt.toLocaleDateString()}
                        </p>
                        <div className="flex items-center space-x-lg">
                          <div className="flex items-center space-x-sm">
                            <div className="w-24 h-2 bg-surface rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-accent rounded-full"
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-text-secondary">{item.progress}%</span>
                          </div>
                          <button className="btn-secondary text-sm px-md py-1">
                            Continue Watching
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-xl">
                <Clock size={48} className="mx-auto text-text-secondary mb-lg" />
                <h3 className="text-xl font-semibold text-text-primary mb-sm">No watch history</h3>
                <p className="text-text-secondary">Start watching to see your history here</p>
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div>
            <h2 className="text-2xl font-semibold text-text-primary mb-xl">Settings</h2>
            
            <div className="space-y-xl">
              <section className="card p-lg">
                <h3 className="text-lg font-semibold text-text-primary mb-lg">Profile Information</h3>
                <div className="space-y-lg">
                  <div>
                    <label className="block text-text-secondary text-sm font-medium mb-sm">
                      Username
                    </label>
                    <input
                      type="text"
                      defaultValue={state.user?.username}
                      className="input-field w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-text-secondary text-sm font-medium mb-sm">
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue={state.user?.email}
                      className="input-field w-full"
                    />
                  </div>
                  <button className="btn-primary">Save Changes</button>
                </div>
              </section>

              <section className="card p-lg">
                <h3 className="text-lg font-semibold text-text-primary mb-lg">Preferences</h3>
                <div className="space-y-lg">
                  <div>
                    <label className="block text-text-secondary text-sm font-medium mb-sm">
                      Favorite Genres
                    </label>
                    <div className="flex flex-wrap gap-sm">
                      {['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror', 'Romance'].map(genre => (
                        <button
                          key={genre}
                          className={`px-md py-sm rounded text-sm transition-colors duration-200 ${
                            state.preferences.favoriteGenres.includes(genre)
                              ? 'bg-accent text-white'
                              : 'bg-surface text-text-secondary hover:bg-surface/80'
                          }`}
                          onClick={() => {
                            const newGenres = state.preferences.favoriteGenres.includes(genre)
                              ? state.preferences.favoriteGenres.filter(g => g !== genre)
                              : [...state.preferences.favoriteGenres, genre];
                            dispatch({
                              type: 'UPDATE_PREFERENCES',
                              payload: { favoriteGenres: newGenres }
                            });
                          }}
                        >
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="card p-lg">
                <h3 className="text-lg font-semibold text-text-primary mb-lg">Notifications</h3>
                <div className="space-y-lg">
                  <label className="flex items-center space-x-md">
                    <input type="checkbox" className="w-4 h-4 text-accent" defaultChecked />
                    <span className="text-text-primary">New content recommendations</span>
                  </label>
                  <label className="flex items-center space-x-md">
                    <input type="checkbox" className="w-4 h-4 text-accent" defaultChecked />
                    <span className="text-text-primary">Watch party invitations</span>
                  </label>
                  <label className="flex items-center space-x-md">
                    <input type="checkbox" className="w-4 h-4 text-accent" />
                    <span className="text-text-primary">Weekly digest emails</span>
                  </label>
                </div>
              </section>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!state.user) {
    return (
      <div className="container mx-auto py-xl px-lg lg:px-0">
        <div className="text-center py-xl">
          <User size={64} className="mx-auto text-text-secondary mb-lg" />
          <h2 className="text-2xl font-bold text-text-primary mb-sm">Sign in to view your profile</h2>
          <p className="text-text-secondary mb-lg">Access your watchlist, preferences, and more</p>
          <button className="btn-primary">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-xl px-lg lg:px-0">
      {/* Profile Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-xl">
        <div className="flex items-center space-x-lg mb-lg lg:mb-0">
          <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
            <span className="text-white text-2xl font-bold">
              {state.user.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{state.user.username}</h1>
            <p className="text-text-secondary">{state.user.email}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-lg text-text-secondary">
          <div className="text-center">
            <div className="text-2xl font-bold text-text-primary">{state.watchlist.length}</div>
            <div className="text-sm">Watchlist</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-text-primary">{state.watchParties.length}</div>
            <div className="text-sm">Parties</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-text-primary flex items-center justify-center">
              <Star className="text-yellow-400 mr-1" size={20} />
              4.8
            </div>
            <div className="text-sm">Rating</div>
          </div>
        </div>
      </div>

      <SubscriptionCard />

      {/* Navigation Tabs */}
      <div className="border-b border-text-secondary/20 mb-xl">
        <nav className="flex space-x-xl overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center space-x-sm py-lg px-sm border-b-2 transition-colors duration-200 whitespace-nowrap ${
                activeTab === id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <Icon size={18} />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
};

export default Profile;