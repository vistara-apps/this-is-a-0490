import { io } from 'socket.io-client';

/**
 * Watch Party Service - Handles real-time synchronization for watch parties
 * Falls back to mock implementation if WebSocket server is not available
 */
export class WatchPartyService {
  constructor() {
    this.socket = null;
    this.currentParty = null;
    this.isHost = false;
    this.eventListeners = new Map();
    this.mockMode = false;
    this.mockParticipants = [];
    
    // Try to connect to WebSocket server
    this.initializeConnection();
  }

  /**
   * Initialize WebSocket connection
   */
  initializeConnection() {
    try {
      // Try to connect to WebSocket server (would be configurable in production)
      const serverUrl = process.env.VITE_WEBSOCKET_URL || 'ws://localhost:3001';
      
      this.socket = io(serverUrl, {
        transports: ['websocket', 'polling'],
        timeout: 5000,
        forceNew: true
      });

      this.socket.on('connect', () => {
        console.log('Connected to watch party server');
        this.mockMode = false;
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from watch party server');
      });

      this.socket.on('connect_error', (error) => {
        console.warn('Watch party server not available, using mock mode:', error.message);
        this.mockMode = true;
        this.setupMockMode();
      });

      // Set up event handlers
      this.setupEventHandlers();

    } catch (error) {
      console.warn('WebSocket not available, using mock mode:', error);
      this.mockMode = true;
      this.setupMockMode();
    }
  }

  /**
   * Set up WebSocket event handlers
   */
  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('party-joined', (data) => {
      this.emit('party-joined', data);
    });

    this.socket.on('party-left', (data) => {
      this.emit('party-left', data);
    });

    this.socket.on('playback-sync', (data) => {
      this.emit('playback-sync', data);
    });

    this.socket.on('chat-message', (data) => {
      this.emit('chat-message', data);
    });

    this.socket.on('party-updated', (data) => {
      this.emit('party-updated', data);
    });

    this.socket.on('host-changed', (data) => {
      this.emit('host-changed', data);
    });
  }

  /**
   * Set up mock mode for development/fallback
   */
  setupMockMode() {
    console.log('Running in mock mode - watch party sync will be simulated');
    
    // Simulate other participants
    this.mockParticipants = [
      { id: 'user1', username: 'alice_m', avatar: 'A' },
      { id: 'user2', username: 'bob_k', avatar: 'B' },
      { id: 'user3', username: 'charlie_r', avatar: 'C' }
    ];

    // Simulate periodic sync events
    setInterval(() => {
      if (this.currentParty && !this.isHost) {
        // Simulate host sending sync updates
        this.emit('playback-sync', {
          currentTime: Math.random() * 1000,
          isPlaying: Math.random() > 0.5,
          timestamp: Date.now()
        });
      }
    }, 10000); // Every 10 seconds

    // Simulate chat messages
    const mockMessages = [
      "This scene is amazing! 🔥",
      "Did anyone else catch that reference?",
      "The cinematography here is incredible",
      "This is my favorite part!",
      "Great choice for movie night!"
    ];

    setInterval(() => {
      if (this.currentParty && Math.random() > 0.7) {
        const participant = this.mockParticipants[Math.floor(Math.random() * this.mockParticipants.length)];
        const message = mockMessages[Math.floor(Math.random() * mockMessages.length)];
        
        this.emit('chat-message', {
          id: Date.now(),
          username: participant.username,
          message,
          timestamp: Date.now(),
          timeAgo: 'now'
        });
      }
    }, 15000); // Every 15 seconds
  }

  /**
   * Create a new watch party
   */
  async createParty(partyData, user) {
    const party = {
      ...partyData,
      id: partyData.partyId || Date.now().toString(),
      hostId: user.userId,
      hostUsername: user.username,
      participants: [user],
      createdAt: new Date(),
      playbackState: {
        currentTime: 0,
        isPlaying: false,
        lastSync: Date.now()
      }
    };

    this.currentParty = party;
    this.isHost = true;

    if (this.mockMode) {
      // In mock mode, add some fake participants
      setTimeout(() => {
        this.mockParticipants.forEach(participant => {
          this.emit('party-joined', {
            party: this.currentParty,
            participant,
            participantCount: this.currentParty.participants.length + 1
          });
        });
      }, 2000);
      
      return party;
    }

    // Real WebSocket implementation
    return new Promise((resolve, reject) => {
      this.socket.emit('create-party', party, (response) => {
        if (response.success) {
          resolve(response.party);
        } else {
          reject(new Error(response.error));
        }
      });
    });
  }

  /**
   * Join an existing watch party
   */
  async joinParty(partyId, user) {
    if (this.mockMode) {
      // Mock implementation
      this.currentParty = {
        id: partyId,
        name: 'Mock Party',
        hostId: 'host123',
        hostUsername: 'host_user',
        participants: [...this.mockParticipants, user],
        playbackState: {
          currentTime: 0,
          isPlaying: false,
          lastSync: Date.now()
        }
      };
      
      this.isHost = false;
      
      setTimeout(() => {
        this.emit('party-joined', {
          party: this.currentParty,
          participant: user,
          participantCount: this.currentParty.participants.length
        });
      }, 1000);
      
      return this.currentParty;
    }

    // Real WebSocket implementation
    return new Promise((resolve, reject) => {
      this.socket.emit('join-party', { partyId, user }, (response) => {
        if (response.success) {
          this.currentParty = response.party;
          this.isHost = response.party.hostId === user.userId;
          resolve(response.party);
        } else {
          reject(new Error(response.error));
        }
      });
    });
  }

  /**
   * Leave the current watch party
   */
  leaveParty() {
    if (!this.currentParty) return;

    if (!this.mockMode && this.socket) {
      this.socket.emit('leave-party', { partyId: this.currentParty.id });
    }

    this.currentParty = null;
    this.isHost = false;
  }

  /**
   * Sync playback state (only hosts can do this)
   */
  syncPlayback(playbackState) {
    if (!this.currentParty || !this.isHost) return;

    const syncData = {
      partyId: this.currentParty.id,
      currentTime: playbackState.currentTime,
      isPlaying: playbackState.isPlaying,
      timestamp: Date.now()
    };

    if (this.mockMode) {
      // In mock mode, just emit to local listeners
      setTimeout(() => {
        this.emit('playback-sync', syncData);
      }, 100);
      return;
    }

    if (this.socket) {
      this.socket.emit('sync-playback', syncData);
    }
  }

  /**
   * Send a chat message
   */
  sendChatMessage(message, user, currentTime) {
    if (!this.currentParty) return;

    const chatMessage = {
      id: Date.now(),
      partyId: this.currentParty.id,
      userId: user.userId,
      username: user.username,
      message,
      timestamp: currentTime || 0,
      sentAt: Date.now(),
      timeAgo: 'now'
    };

    if (this.mockMode) {
      // In mock mode, just emit locally
      setTimeout(() => {
        this.emit('chat-message', chatMessage);
      }, 100);
      return;
    }

    if (this.socket) {
      this.socket.emit('chat-message', chatMessage);
    }
  }

  /**
   * Add reaction to a message
   */
  addReaction(messageId, reactionType, user) {
    if (!this.currentParty) return;

    const reactionData = {
      messageId,
      reactionType,
      userId: user.userId,
      partyId: this.currentParty.id
    };

    if (this.mockMode) {
      this.emit('message-reaction', reactionData);
      return;
    }

    if (this.socket) {
      this.socket.emit('add-reaction', reactionData);
    }
  }

  /**
   * Request to become host (for host migration)
   */
  requestHost(user) {
    if (!this.currentParty) return;

    if (this.mockMode) {
      this.isHost = true;
      this.emit('host-changed', {
        newHostId: user.userId,
        newHostUsername: user.username
      });
      return;
    }

    if (this.socket) {
      this.socket.emit('request-host', {
        partyId: this.currentParty.id,
        userId: user.userId
      });
    }
  }

  /**
   * Get current party info
   */
  getCurrentParty() {
    return this.currentParty;
  }

  /**
   * Check if current user is host
   */
  isCurrentHost() {
    return this.isHost;
  }

  /**
   * Get participant count
   */
  getParticipantCount() {
    if (!this.currentParty) return 0;
    return this.currentParty.participants?.length || 0;
  }

  /**
   * Event listener management
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Cleanup
   */
  disconnect() {
    this.leaveParty();
    
    if (this.socket) {
      this.socket.disconnect();
    }
    
    this.eventListeners.clear();
  }
}

// Singleton instance
export const watchPartyService = new WatchPartyService();
export default watchPartyService;