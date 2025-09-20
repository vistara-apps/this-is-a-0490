import React, { useState, useEffect, useRef } from 'react';
import { Send, Heart, Laugh, Surprised } from 'lucide-react';
import { useApp } from '../context/AppContext';
import watchPartyService from '../services/watchPartyService';

const ChatWindow = ({ contentId, currentTime }) => {
  const { state } = useApp();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // Mock chat messages
  const mockMessages = [
    {
      id: 1,
      username: 'alice_m',
      message: 'This scene gives me chills every time!',
      timestamp: 45,
      timeAgo: '2m ago',
      reactions: { heart: 3, laugh: 0, surprised: 1 }
    },
    {
      id: 2,
      username: 'bob_k',
      message: 'The cinematography here is incredible 🎬',
      timestamp: 67,
      timeAgo: '1m ago',
      reactions: { heart: 5, laugh: 0, surprised: 0 }
    },
    {
      id: 3,
      username: 'charlie_r',
      message: 'Wait did anyone else catch that easter egg?',
      timestamp: 89,
      timeAgo: '30s ago',
      reactions: { heart: 1, laugh: 0, surprised: 2 }
    }
  ];

  useEffect(() => {
    setMessages(mockMessages);
    
    // Set up watch party chat listeners
    const handleChatMessage = (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
    };

    watchPartyService.on('chat-message', handleChatMessage);

    return () => {
      watchPartyService.off('chat-message', handleChatMessage);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !state.user) return;

    // Send via watch party service if in a party
    const currentParty = watchPartyService.getCurrentParty();
    if (currentParty) {
      watchPartyService.sendChatMessage(message.trim(), state.user, currentTime);
    } else {
      // Local message for single viewing
      const newMessage = {
        id: Date.now(),
        username: state.user.username,
        message: message.trim(),
        timestamp: currentTime,
        timeAgo: 'now',
        reactions: { heart: 0, laugh: 0, surprised: 0 },
        isOwn: true
      };

      setMessages(prev => [...prev, newMessage]);
    }
    
    setMessage('');
  };

  const addReaction = (messageId, reactionType) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? {
            ...msg,
            reactions: {
              ...msg.reactions,
              [reactionType]: msg.reactions[reactionType] + 1
            }
          }
        : msg
    ));
  };

  const formatTimestamp = (timestamp) => {
    const minutes = Math.floor(timestamp / 60);
    const seconds = timestamp % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-lg border-b border-text-secondary/20">
        <h3 className="text-lg font-semibold text-text-primary">Party Chat</h3>
        <p className="text-text-secondary text-sm">3 members watching</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-lg space-y-lg">
        {messages.map((msg) => (
          <div key={msg.id} className={`${msg.isOwn ? 'ml-lg' : ''}`}>
            <div className="flex items-start space-x-sm mb-sm">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                msg.isOwn ? 'bg-accent text-white' : 'bg-primary text-text-primary'
              }`}>
                {msg.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-sm mb-1">
                  <span className={`text-sm font-medium ${
                    msg.isOwn ? 'text-accent' : 'text-text-primary'
                  }`}>
                    {msg.username}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {formatTimestamp(msg.timestamp)}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {msg.timeAgo}
                  </span>
                </div>
                <p className="text-text-primary text-sm">{msg.message}</p>
              </div>
            </div>

            {/* Reactions */}
            <div className="flex items-center space-x-sm ml-8">
              <button
                onClick={() => addReaction(msg.id, 'heart')}
                className="flex items-center space-x-1 px-sm py-1 rounded text-xs bg-surface hover:bg-surface/80 transition-colors duration-200"
              >
                <Heart size={12} className="text-red-400" />
                <span className="text-text-secondary">{msg.reactions.heart}</span>
              </button>
              <button
                onClick={() => addReaction(msg.id, 'laugh')}
                className="flex items-center space-x-1 px-sm py-1 rounded text-xs bg-surface hover:bg-surface/80 transition-colors duration-200"
              >
                <Laugh size={12} className="text-yellow-400" />
                <span className="text-text-secondary">{msg.reactions.laugh}</span>
              </button>
              <button
                onClick={() => addReaction(msg.id, 'surprised')}
                className="flex items-center space-x-1 px-sm py-1 rounded text-xs bg-surface hover:bg-surface/80 transition-colors duration-200"
              >
                <Surprised size={12} className="text-blue-400" />
                <span className="text-text-secondary">{msg.reactions.surprised}</span>
              </button>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-lg border-t border-text-secondary/20">
        {state.user ? (
          <form onSubmit={handleSendMessage} className="flex space-x-sm">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="input-field flex-1 text-sm py-sm"
              maxLength={200}
            />
            <button
              type="submit"
              disabled={!message.trim()}
              className="btn-primary p-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
            </button>
          </form>
        ) : (
          <div className="text-center py-lg">
            <p className="text-text-secondary text-sm mb-sm">Sign in to chat</p>
            <button className="btn-primary text-sm px-lg py-sm">Sign In</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;