import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao carregar o jogo.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Natal no Mato Grosso] Erro capturado pelo ErrorBoundary:', error, info);
  }

  handleReload2D = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', '2d');
      window.location.href = url.toString();
    } catch {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen w-screen bg-gradient-to-b from-[#0b1329] via-[#101c3a] to-[#0a1020] text-slate-100 flex items-center justify-center p-6">
        <div
          role="alert"
          className="w-full max-w-lg rounded-2xl bg-[#0e172a] border border-amber-400/50 shadow-2xl p-6 sm:p-8 space-y-5 text-center"
        >
          <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-amber-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-50">Natal no Mato Grosso</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Não foi possível iniciar os gráficos 3D neste navegador. Você pode continuar jogando
              imediatamente no modo 2D com todas as cidades, desafios da BNCC e pontuação.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload2D}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Abrir no Modo 2D
            </button>
          </div>
        </div>
      </div>
    );
  }
}
