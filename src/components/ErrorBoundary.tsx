import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          friendlyMessage = `Database ${parsed.operationType || 'operation'} error on ${parsed.path || 'record'}: ${parsed.error}`;
        }
      } catch {
        // Keep plain string message
      }

      return (
        <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DFDBD2] rounded-lg p-8">
            <div className="flex items-center gap-3 text-[#9A3412] mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                Unable to Complete Request
              </h2>
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Civic Ledger
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
