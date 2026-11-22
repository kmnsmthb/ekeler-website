import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <p className="font-['Inter'] text-lg text-neutral-600">
            Nimadir xato ketdi. Sahifani yangilang yoki bosh sahifaga qayting.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-6 py-2.5 font-['Inter'] text-sm text-[#1B1D20] transition-colors hover:border-[#E88029] hover:text-[#E88029]"
            onClick={() => this.setState({ hasError: false })}
          >
            Bosh sahifaga qaytish
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}
