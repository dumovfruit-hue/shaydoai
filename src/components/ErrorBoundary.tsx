import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Kutilmagan xatolik yuz berdi.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#07100D] text-[#F5F2EB] p-6">
          <div className="max-w-lg w-full rounded-xl border border-[#D4AF37]/25 bg-[#0E1F1A] p-6 space-y-4">
            <h1 className="font-display text-2xl font-semibold text-[#D4AF37]">
              SHAYDO ISLAM AI
            </h1>
            <p className="text-sm text-[#C7D3CE]">
              Ilova ishlashida vaqtinchalik xatolik yuz berdi. Sahifani qayta yuklab ko‘ring.
            </p>
            <div className="text-xs font-mono bg-[#07100D] border border-white/10 rounded-lg p-3 overflow-auto max-h-36 text-rose-300">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#07100D] text-sm font-semibold hover:bg-[#E2C05B] transition-colors"
            >
              Sahifani yangilash
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
