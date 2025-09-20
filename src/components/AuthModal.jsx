import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const AuthModal = ({ onClose }) => {
  const { dispatch } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mock authentication
    const user = {
      userId: Date.now(),
      username: formData.username || formData.email.split('@')[0],
      email: formData.email,
      subscriptionTier: 'free'
    };

    dispatch({ type: 'SET_USER', payload: user });
    onClose();
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-lg">
      <div className="card w-full max-w-md p-xl animate-slide-up">
        <div className="flex items-center justify-between mb-lg">
          <h2 className="text-2xl font-bold text-text-primary">
            {isLogin ? 'Welcome Back' : 'Join ScreenSync'}
          </h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-lg">
          {!isLogin && (
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-sm">
                Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                className="input-field w-full"
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-sm">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="input-field w-full"
              required
            />
          </div>

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-sm">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="input-field w-full"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-lg text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-accent hover:underline text-sm"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;