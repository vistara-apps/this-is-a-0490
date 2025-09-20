import React, { useState, useEffect } from 'react';
import { Users, Plus, Calendar, Clock, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { mockContent } from '../data/mockContent';

const WatchParty = ({ onPlayContent }) => {
  const { state, dispatch } = useApp();
  const [showCreateParty, setShowCreateParty] = useState(false);
  const [selectedContent, setSelectedContent] = useState('');
  const [partyName, setPartyName] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  // Mock active parties
  const [activeParties] = useState([
    {
      partyId: 1,
      name: "Stranger Things Marathon",
      hostUsername: "alice_m",
      contentTitle: "Stranger Things",
      participants: 5,
      maxParticipants: 8,
      scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      status: "scheduled"
    },
    {
      partyId: 2,
      name: "Movie Night",
      hostUsername: "bob_k",
      contentTitle: "Inception",
      participants: 3,
      maxParticipants: 6,
      scheduledTime: new Date(Date.now() - 30 * 60 * 1000), // Started 30 minutes ago
      status: "live"
    }
  ]);

  const handleCreateParty = (e) => {
    e.preventDefault();
    
    const content = mockContent.find(item => item.contentId === parseInt(selectedContent));
    if (!content) return;

    const newParty = {
      partyId: Date.now(),
      name: partyName,
      hostUserId: state.user?.userId,
      hostUsername: state.user?.username || 'Guest',
      contentId: content.contentId,
      contentTitle: content.title,
      participants: 1,
      maxParticipants: 8,
      scheduledTime: scheduledTime ? new Date(scheduledTime) : new Date(),
      status: scheduledTime ? 'scheduled' : 'live',
      chatMessages: []
    };

    dispatch({ type: 'ADD_WATCH_PARTY', payload: newParty });
    setShowCreateParty(false);
    setPartyName('');
    setSelectedContent('');
    setScheduledTime('');
  };

  const formatTime = (date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const PartyCard = ({ party }) => (
    <div className="card p-lg hover:bg-surface/80 transition-colors duration-200">
      <div className="flex items-start justify-between mb-md">
        <div>
          <h3 className="text-lg font-semibold text-text-primary mb-sm">{party.name}</h3>
          <p className="text-text-secondary text-sm">Hosted by @{party.hostUsername}</p>
        </div>
        <div className={`px-sm py-1 rounded text-xs font-medium ${
          party.status === 'live' 
            ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
            : 'bg-accent/20 text-accent border border-accent/30'
        }`}>
          {party.status === 'live' ? '🔴 LIVE' : '📅 SCHEDULED'}
        </div>
      </div>

      <div className="mb-lg">
        <p className="text-text-primary font-medium mb-sm">{party.contentTitle}</p>
        <div className="flex items-center space-x-lg text-text-secondary text-sm">
          <div className="flex items-center space-x-1">
            <Users size={14} />
            <span>{party.participants}/{party.maxParticipants}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock size={14} />
            <span>{formatTime(party.scheduledTime)}</span>
          </div>
        </div>
      </div>

      <button 
        className={`w-full ${party.status === 'live' ? 'btn-primary' : 'btn-secondary'}`}
        onClick={() => {
          const content = mockContent.find(item => item.title === party.contentTitle);
          if (content) onPlayContent(content, party);
        }}
      >
        {party.status === 'live' ? (
          <>
            <Play size={16} className="mr-sm" />
            Join Party
          </>
        ) : (
          'Join When Live'
        )}
      </button>
    </div>
  );

  if (!state.user) {
    return (
      <div className="container mx-auto py-xl px-lg lg:px-0">
        <div className="text-center py-xl">
          <Users size={64} className="mx-auto text-text-secondary mb-lg" />
          <h2 className="text-2xl font-bold text-text-primary mb-sm">Join the Party!</h2>
          <p className="text-text-secondary mb-lg">Sign in to create and join watch parties with friends.</p>
          <button className="btn-primary">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-xl px-lg lg:px-0">
      <div className="flex items-center justify-between mb-xl">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-sm">Watch Parties</h1>
          <p className="text-text-secondary">Watch together, chat in real-time</p>
        </div>
        <button
          onClick={() => setShowCreateParty(true)}
          className="btn-primary flex items-center space-x-sm"
        >
          <Plus size={20} />
          <span>Create Party</span>
        </button>
      </div>

      {/* Your Parties */}
      {state.watchParties.length > 0 && (
        <section className="mb-xl">
          <h2 className="text-2xl font-semibold text-text-primary mb-lg">Your Parties</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {state.watchParties.map(party => (
              <PartyCard key={party.partyId} party={party} />
            ))}
          </div>
        </section>
      )}

      {/* Active Parties */}
      <section>
        <h2 className="text-2xl font-semibold text-text-primary mb-lg">Join a Party</h2>
        {activeParties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {activeParties.map(party => (
              <PartyCard key={party.partyId} party={party} />
            ))}
          </div>
        ) : (
          <div className="text-center py-xl">
            <Users size={48} className="mx-auto text-text-secondary mb-lg" />
            <h3 className="text-xl font-semibold text-text-primary mb-sm">No active parties</h3>
            <p className="text-text-secondary">Be the first to start a watch party!</p>
          </div>
        )}
      </section>

      {/* Create Party Modal */}
      {showCreateParty && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-lg">
          <div className="card w-full max-w-md p-xl animate-slide-up">
            <h2 className="text-2xl font-bold text-text-primary mb-lg">Create Watch Party</h2>
            
            <form onSubmit={handleCreateParty} className="space-y-lg">
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-sm">
                  Party Name
                </label>
                <input
                  type="text"
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  className="input-field w-full"
                  placeholder="Movie Night with Friends"
                  required
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm font-medium mb-sm">
                  Select Content
                </label>
                <select
                  value={selectedContent}
                  onChange={(e) => setSelectedContent(e.target.value)}
                  className="input-field w-full"
                  required
                >
                  <option value="">Choose content...</option>
                  {mockContent.map(content => (
                    <option key={content.contentId} value={content.contentId}>
                      {content.title} ({content.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-text-secondary text-sm font-medium mb-sm">
                  Schedule Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="input-field w-full"
                  min={new Date().toISOString().slice(0, 16)}
                />
                <p className="text-xs text-text-secondary mt-1">
                  Leave empty to start immediately
                </p>
              </div>

              <div className="flex space-x-md">
                <button type="submit" className="btn-primary flex-1">
                  Create Party
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateParty(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchParty;