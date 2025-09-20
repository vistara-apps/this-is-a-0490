import React, { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error Boundary caught an error:', error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg flex items-center justify-center p-lg">
          <div className="card p-xl text-center max-w-md">
            <div className="flex justify-center mb-lg">
              <AlertTriangle className="text-red-400" size={48} />
            </div>
            
            <h2 className="text-2xl font-bold text-text-primary mb-sm">
              Something went wrong
            </h2>
            
            <p className="text-text-secondary mb-lg leading-relaxed">
              We encountered an unexpected error. This has been logged and we're working to fix it.
            </p>

            <div className="space-y-md">
              <button
                onClick={this.handleRetry}
                className="btn-primary w-full flex items-center justify-center space-x-sm"
              >
                <RefreshCw size={16} />
                <span>Try Again</span>
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary w-full"
              >
                Reload Page
              </button>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-lg text-left">
                <summary className="cursor-pointer text-text-secondary text-sm mb-sm">
                  Error Details (Development)
                </summary>
                <div className="bg-surface p-sm rounded text-xs text-text-secondary overflow-auto">
                  <pre>{this.state.error.toString()}</pre>
                  <pre>{this.state.errorInfo.componentStack}</pre>
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;